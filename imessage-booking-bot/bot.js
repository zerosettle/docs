// Only send the link on a booking request. Your scheduler owns availability.
function answer(text, env) {
  const url = new URL(env.BOOKING_URL || '')
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Use a public HTTPS booking URL')

  if (/\b(cancel\w*|reschedul\w*|change|move|already|confirm\w*|existing|don['’]?t|do not|no longer)\b/i.test(text)) {
    return null
  }
  if (/\b(book(ing)?|appointment|schedul(e|ing)|availab(le|ility)|slots?|reserve|reservation|consultation)\b/i.test(text)) {
    return 'Pick a time here and finish booking on the calendar. ' + url.href
  }
  if (/^(hi|hey|hello|help|menu)[.?!\s]*$/i.test(text)) {
    return 'Looking for a time? Text BOOK for the current calendar.'
  }
  return null
}

export function reply(text, env) {
  const name = env.BUSINESS_NAME?.trim()
  if (!name) throw new Error('Set BUSINESS_NAME')
  const response = answer(text, env)
  return response ? name + ' — ' + response : null
}
