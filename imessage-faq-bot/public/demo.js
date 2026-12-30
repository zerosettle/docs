import { reply, isQuiet } from './bot.js'

// All sample values live in this page. Keep credentials in the Vercel project.
const settings = document.querySelector('#settings')
const history = document.querySelector('#history')
const composer = document.querySelector('#composer')
const draft = document.querySelector('#draft')
const sample = document.querySelectorAll('[data-sample]')
const alert = document.querySelector('#problem')
const contact = document.querySelector('#contact')
const send = document.querySelector('#send')
const questions = []

function bubble(kind, label, text) {
  const item = document.createElement('p')
  item.className = kind
  const prefix = document.createElement('span')
  prefix.className = 'sr'
  prefix.textContent = label + ' '
  item.append(prefix, document.createTextNode(text))
  return item
}

function render(append = false) {
  const values = Object.fromEntries(new FormData(settings))
  contact.textContent = values.BUSINESS_NAME.trim() || 'Your business'
  const answers = []
  try {
    if (!settings.checkValidity()) throw new Error()
    for (const text of questions) {
      answers.push(isQuiet(text) ? null : reply(text, values))
    }
    alert.hidden = true
  } catch {
    alert.hidden = false
    history.replaceChildren(bubble('note', '', 'Finish the sample settings to see replies.'))
    return false
  }

  const start = append && history.childElementCount ? questions.length - 1 : 0
  if (!start) history.replaceChildren()
  for (let i = start; i < questions.length; i++) {
    const message = bubble('out', 'You.', questions[i])
    const response = answers[i]
      ? bubble('in', 'Bot.', answers[i])
      : bubble('note', '', 'No automatic reply. The message stays in the inbox.')
    history.append(message, response)
  }
  history.scrollTop = history.scrollHeight
  return true
}

function ask(input) {
  const text = input.trim()
  if (!text) return
  if (!alert.hidden) {
    if (settings.reportValidity()) settings.querySelector('input').focus()
    return
  }
  questions.push(text)
  if (questions.length > 16) {
    questions.shift()
    history.firstElementChild?.remove()
    history.firstElementChild?.remove()
  }
  render(true)
}

function reset() {
  settings.reset()
  composer.reset()
  send.disabled = true
  questions.length = 0
  questions.push(sample[0].dataset.sample)
  render()
}

settings.addEventListener('input', () => render())
settings.addEventListener('submit', event => event.preventDefault())
for (const option of sample) {
  option.addEventListener('click', () => ask(option.dataset.sample))
}
draft.addEventListener('input', () => { send.disabled = !draft.value.trim() })
composer.addEventListener('submit', event => {
  event.preventDefault()
  ask(draft.value)
  if (alert.hidden) {
    draft.value = ''
    send.disabled = true
    draft.focus({ preventScroll: true })
  }
})
document.querySelector('#reset').addEventListener('click', reset)
reset()
