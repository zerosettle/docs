import { createHmac, timingSafeEqual } from 'node:crypto'
import { reply as botReply } from '../bot.js'

const SEND_URL = 'https://portal.zerosettle.io/api/imessage/send'
const MAX_BYTES = 128 * 1024

function result(status, outcome, headers) {
  return Response.json({ outcome }, { status, headers })
}

// Verify the exact signed bytes, including whitespace and UTF-8 characters.
function verified(raw, header, secret) {
  const match = /^t=(\d+),v1=([a-f0-9]{64})$/.exec(header ?? '')
  if (!match || Math.abs(Date.now() / 1000 - Number(match[1])) > 300) return false
  const digest = createHmac('sha256', secret).update(match[1] + '.').update(raw).digest()
  return timingSafeEqual(digest, Buffer.from(match[2], 'hex'))
}

async function readBody(request) {
  if (Number(request.headers.get('content-length')) > MAX_BYTES) return null
  const chunks = []
  let size = 0
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength
    if (size > MAX_BYTES) return null
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

// Ignore opt-out requests locally too. ZeroSettle enforces the account-wide block.
const quiet = new Set([
  'stop', 'stop all', 'stopall', 'unsubscribe', 'unsubscribe me', 'quit', 'opt out',
  'optout', 'stop please', 'please stop', 'stop texting me', 'stop messaging me',
  'take me off your list', 'remove me', 'dont text me', 'no more texts',
  'wrong number', 'leave me alone', 'cancel', 'end', 'start', 'unstop',
])

function directText(message) {
  if (!Number.isSafeInteger(message?.id) || message.id <= 0 || message.test) return false
  if (message.direction !== 'in' || message.chat_id != null || message.opted_out) return false
  if ((message.kind ?? 'message') !== 'message' || (message.service ?? 'iMessage') !== 'iMessage') return false
  if (message.status != null && message.status !== 'received') return false
  if (typeof message.handle !== 'string' || !message.handle.trim() || message.handle.length > 128) return false
  if (message.line_id != null && (typeof message.line_id !== 'string' || !message.line_id.trim())) return false
  if (typeof message.text !== 'string' || !message.text.trim()) return false
  const first = message.text.trim().split(/[.!?;,\r\n]/, 1)[0]
    .toLowerCase().replace(/['’]/g, '').replace(/[\s-]+/g, ' ').trim()
  return !quiet.has(first)
}

async function send(message, text, apiKey, sendRequest) {
  const body = { to: message.handle, text }
  if (message.line_id) body.line_id = message.line_id
  try {
    const response = await sendRequest(SEND_URL, {
      method: 'POST',
      redirect: 'error',
      // Leave room for the webhook's 10-second deadline.
      signal: AbortSignal.timeout(7500),
      headers: {
        'Authorization': 'Bearer ' + apiKey,
        'Content-Type': 'application/json',
        // Same event, same key across retries, cold starts and replicas for 24 hours.
        'Idempotency-Key': 'message.received:' + message.id,
      },
      body: JSON.stringify(body),
    })
    const data = await response.json().catch(() => null)
    if (response.ok && data?.ok === true) return result(200, 'accepted')

    // Ask for redelivery only when a repeat with the same key could succeed.
    if (response.status >= 400 && response.status < 500 &&
        ![408, 429].includes(response.status) && data?.error?.code !== 'send_in_progress') {
      // Keep message data, response bodies, and credentials out of host logs.
      console.warn('ZeroSettle declined the reply. Check the console. HTTP', response.status)
      return result(200, 'declined')
    }
  } catch {
    // A lost response doesn't mean a failed send. Never issue a new key here.
  }
  return result(503, 'retry')
}

export async function handleWebhook(request, { env = process.env, fetch = globalThis.fetch, reply = botReply } = {}) {
  if (request.method !== 'POST') return result(405, 'post_required', { Allow: 'POST' })
  const apiKey = env.ZEROSETTLE_API_KEY?.trim()
  const secret = env.ZEROSETTLE_WEBHOOK_SECRET?.trim()
  if (!apiKey || !secret) return result(503, 'setup_required')

  let payload
  try {
    const raw = await readBody(request)
    if (!raw) return result(413, 'too_large')
    if (!verified(raw, request.headers.get('X-ZeroSettle-Signature'), secret)) {
      return result(401, 'invalid_signature')
    }
    payload = JSON.parse(raw.toString('utf8'))
  } catch {
    return result(400, 'invalid_request')
  }
  if (request.headers.has('X-ZeroSettle-Test') || payload?.event !== 'message.received' ||
      !directText(payload.message)) return result(200, 'ignored')

  let text
  try {
    text = reply(payload.message.text.trim(), env)
  } catch {
    return result(503, 'setup_required')
  }
  if (text == null) return result(200, 'ignored')
  if (typeof text !== 'string' || !text.trim() || text.length > 4000) return result(503, 'invalid_reply')
  return send(payload.message, text.trim(), apiKey, fetch)
}

export default {
  fetch(request) {
    return handleWebhook(request)
  },
}
