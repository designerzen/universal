import { h } from './dom.js'
import { LAWS, THEMES } from '../data/laws.js'
import { BOOKS, BOOK } from '../data/library.js'
import { EXHIBITS } from '../data/movements.js'

export const pageLink = (b, p) => (b === 'U1' ? `${BOOK.U1.link}/page/n${p - 1}/mode/1up` : BOOK[b].link)
const goto = (id) => h('a.goto', { href: `#${id}` }, EXHIBITS[id].plate)

export function laws () {
  let theme = 'all'
  const list = h('ol.laws')
  const draw = () => list.replaceChildren(...LAWS.filter((l) => theme === 'all' || l.theme === theme).map((l) => h('li', h('span.law-n', String(l.n)), h('p', l.text), h('a.goto', { href: `#${l.ex}` }, EXHIBITS[l.ex].plate))))
  const tabs = Object.entries(THEMES).map(([k, t]) => h('button.pill', { type: 'button', 'aria-pressed': String(k === theme), onclick: (e) => { theme = k; tabs.forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); draw() } }, t))
  draw()
  return h('section.panel', { id: 'laws', 'aria-labelledby': 'laws-h' },
    h('div.panel-head', h('h3', { id: 'laws-h' }, 'The laws he left'),
      h('p', `The Universal One ends with a numbered list of nearly two hundred “new laws and principles”. These ${LAWS.length} carry the argument. The numbers are his and the wording is ours. Each one leads to the exhibit that shows it at work.`)),
    h('div.pills', { role: 'group', 'aria-label': 'Filter laws by theme' }, tabs), list)
}

export function library () {
  return h('section.panel', { id: 'library', 'aria-labelledby': 'library-h' },
    h('div.panel-head', h('h3', { id: 'library-h' }, 'The books'),
      h('p', 'Thirty-one years, one idea. Read in order, they show Russell simplifying: ten octaves become nine, particles become rings, and the attraction of opposites becomes a push from outside.')),
    h('ol.books', BOOKS.map((b) => h('li.book', { id: `book-${b.id}` },
      h('div.book-year', b.year),
      h('div.book-main', h('h4', b.short), h('p.by', b.by), h('p', b.about), h('ul', b.parts.map((p) => h('li', p)))),
      h('div.book-side', h('h5', 'Shown here in'), h('div.links', b.ex.map(goto)), h('a.out', { href: b.link, rel: 'noopener', target: '_blank' }, 'Read the scan at the Internet Archive'))))))
}
