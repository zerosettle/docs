// Require team-size context so codes and unrelated numbers never trigger a link.
// Change the patterns or threshold to match your qualification process.
function answer(text, env) {
  const threshold = Number(env.MIN_TEAM_SIZE || 10)
  if (!Number.isSafeInteger(threshold) || threshold < 1 || threshold > 99999) {
    throw new Error('Set a team size between 1 and 99999')
  }
  const links = [env.SALES_URL, env.SELF_SERVE_URL].map(value => {
    const url = new URL(value || '')
    if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Use public HTTPS links')
    return url.href
  })
  const count = !/^\d+[.!]?$/.test(text) && text.match(/^(?:team of |we (?:have|are) |there are )?([1-9]\d{0,4})(?: (?:of us|people|users|employees|seats|members))?[.!]?$/i)
  if (count) {
    return Number(count[1]) >= threshold
      ? 'For a team that size, you can book a call with sales here. ' + links[0]
      : 'You can get started with the self-service plan here. ' + links[1]
  }
  if (/\b(pric(e|ing)|plans?|quote|cost|demo|sales|how much|help)\b/i.test(text)) {
    return 'How many people would use the product? Reply with your team size, like “5 people” or “team of 20”.'
  }
  return null
}

export function reply(text, env) {
  const name = env.BUSINESS_NAME?.trim()
  if (!name) throw new Error('Set BUSINESS_NAME')
  const response = answer(text, env)
  return response ? name + ' — ' + response : null
}

// Ignore opt-out requests locally too. ZeroSettle enforces the account-wide block.
const quiet = new Set([
  'stop', 'stop all', 'stopall', 'unsubscribe', 'unsubscribe me', 'quit', 'opt out',
  'optout', 'stop please', 'please stop', 'stop texting me', 'stop messaging me',
  'take me off your list', 'remove me', 'dont text me', 'no more texts',
  'wrong number', 'leave me alone', 'cancel', 'end', 'start', 'unstop',
])

export function isQuiet(text) {
  const first = text.trim().split(/[.!?;,\r\n]/, 1)[0]
    .toLowerCase().replace(/['’]/g, '').replace(/[\s-]+/g, ' ').trim()
  return quiet.has(first)
}
