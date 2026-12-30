// Edit these matches to teach the FAQ bot a new topic.
function answer(text, env) {
  const hours = env.BUSINESS_HOURS?.trim()
  const address = env.BUSINESS_ADDRESS?.trim()
  if (!hours || !address) throw new Error('Set BUSINESS_HOURS and BUSINESS_ADDRESS')

  const answers = []
  if (/\b(hours?|open|opening|close[ds]?|closing|weekends?|saturday|sunday|what time)\b/i.test(text)) {
    answers.push(hours)
  }
  if (/\b(where|address|directions?|location|located|find you)\b/i.test(text)) {
    answers.push(address)
  }
  if (answers.length) return answers.join('\n')
  if (/\b(hi|hey|hello|help|menu|info)\b/i.test(text)) {
    return 'I can help with hours and directions. Text HOURS or ADDRESS.'
  }
  // Leave other requests for a person to answer in the inbox.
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
