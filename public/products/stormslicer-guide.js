const contents = document.querySelector('#contents')
const toggle = document.querySelector('#toggle')
const compact = window.matchMedia('(max-width: 54rem)')
const outline = contents.querySelector('ol')
const links = [...outline.querySelectorAll('a')]
const chapters = links.map(link => document.querySelector(link.hash))
const search = contents.querySelector('input')
const statusText = contents.querySelector('#status')
const results = contents.querySelector('#results')
const printButton = document.querySelector('#print')

printButton.hidden = false
printButton.addEventListener('click', () => window.print())

// Index each heading with the paragraphs up to the next heading. Nothing leaves the page.
const topics = [...document.querySelectorAll('article h2, article h3')].map(heading => {
  const id = heading.id || heading.parentElement.id
  const title = heading.textContent
  let text = title + ' ' + (links.find(link => link.hash === '#' + id)?.textContent ?? '')
  let node = heading.nextElementSibling
  while (node && node.tagName !== 'H3') {
    text += ' ' + node.textContent
    node = node.nextElementSibling
  }
  return { id, title, text: text.toLowerCase() }
})

function findTopics() {
  results.replaceChildren()
  const query = search.value.trim().toLowerCase()
  outline.hidden = Boolean(query)
  statusText.textContent = ''
  if (!query) return
  const words = query.split(/\s+/)
  const matches = topics.filter(topic => words.every(word => topic.text.includes(word)))
  matches.sort((a, b) => Number(b.title.toLowerCase().includes(query)) - Number(a.title.toLowerCase().includes(query)))
  statusText.textContent = matches.length
    ? matches.length + (matches.length === 1 ? ' matching topic' : ' matching topics')
    : 'No matching topics. Try a shorter search.'
  for (const { id, title } of matches) {
    const li = document.createElement('li')
    const link = document.createElement('a')
    link.href = '#' + id
    link.textContent = title
    li.append(link)
    results.append(li)
  }
}

search.closest('label').hidden = false
search.addEventListener('input', findTopics)
search.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.isComposing) results.querySelector('a')?.click()
})

function setExpanded(open) {
  toggle.setAttribute('aria-expanded', String(open))
}
function setLayout() {
  toggle.hidden = !compact.matches
  setExpanded(false)
}
setLayout()
compact.addEventListener('change', setLayout)
toggle.addEventListener('click', () => setExpanded(toggle.getAttribute('aria-expanded') !== 'true'))
contents.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return
  if (search.value) {
    search.value = ''
    findTopics()
    search.focus()
  } else if (compact.matches) {
    setExpanded(false)
    toggle.focus()
  }
})
document.addEventListener('click', event => {
  if (!contents.contains(event.target) || event.target.closest('a')) setExpanded(false)
})
contents.addEventListener('focusout', event => {
  if (event.relatedTarget && !contents.contains(event.relatedTarget)) setExpanded(false)
})

let current
function showChapter() {
  const index = chapters.findLastIndex(chapter => chapter.getBoundingClientRect().top <= 125)
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
  const active = atEnd ? links.at(-1) : links[Math.max(0, index)]
  if (active === current) return
  current?.removeAttribute('aria-current')
  current = active
  current.setAttribute('aria-current', 'location')
  toggle.querySelector('span').textContent = current.textContent
}
showChapter()
window.addEventListener('scroll', showChapter, { passive: true })
window.addEventListener('resize', showChapter)
