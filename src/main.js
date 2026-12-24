import '@fontsource/julius-sans-one/latin-400.css'
import '@fontsource/sorts-mill-goudy/latin-400.css'
import '@fontsource/sorts-mill-goudy/latin-400-italic.css'
import '@fontsource-variable/jost/wght.css'
import './style.css'
import { h, s } from './ui/dom.js'
import { MOVEMENTS } from './data/movements.js'
import { PLATES } from './data/plates.js'
import { POSITIONS, theme } from './data/tones.js'
import { exhibit, stageFigure, motionButton } from './ui/exhibit.js'
import { formula } from './ui/formula.js'
import { melting } from './ui/melting.js'
import { argument } from './ui/argument.js'
import { laws, library } from './ui/reference.js'
import { plateRoom, platesOf, plateLink, startViewer } from './ui/plates.js'

const AFTER = { formula, melting, argument, laws }
const RISE = [0, 1, 2, 3, 4, 3, 2, 1, 0]

// 3D labels are painted to canvas, so the faces must be ready before any scene starts.
await Promise.all(['400 20px "Julius Sans One"', '400 20px "Jost Variable"', '500 20px "Jost Variable"', '400 20px "Sorts Mill Goudy"'].map((f) => document.fonts.load(f).catch(() => {})))

const vars = (i, prev = i) => {
  const t = theme(i)
  return { '--bg': t.bg, '--prev': POSITIONS[prev].bg, '--ink': t.ink, '--dim': t.dim, '--line': t.line, '--accent': t.accent, 'color-scheme': t.light ? 'light' : 'dark' }
}

// ---- header: the octave wave is the navigation
const X = (i) => 4 + (i / 8) * 92
const nav = h('nav.wave', { 'aria-label': 'The nine movements' },
  s('svg', { viewBox: '0 0 100 40', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, s('path', { d: `M${X(0)} 32 C${X(2)} 32 ${X(2.2)} 9 ${X(4)} 9 S${X(6)} 32 ${X(8)} 32`, 'vector-effect': 'non-scaling-stroke' })),
  MOVEMENTS.map((m, i) => h('a', { href: `#${m.id}`, title: m.title, 'aria-label': `${POSITIONS[i].label}: ${m.title}`, style: { left: `${X(i)}%`, '--rise': [0, 0.28, 0.66, 0.93, 1, 0.93, 0.66, 0.28, 0][i], '--hue': POSITIONS[i].hue } }, POSITIONS[i].label)))
document.getElementById('bar').append(h('a.brand', { href: '#top' }, 'The octave wave'), nav, h('div.bar-links', h('a', { href: '#library' }, 'Books'), h('a', { href: '#index' }, 'Plates'), motionButton()))

// ---- hero
const app = document.getElementById('app')
const count = MOVEMENTS.reduce((n, m) => n + m.exhibits.length, 0)
const hero = stageFigure('hero', 0, 'A wave drawn as a whirlpool of light winding from one corner of a cube to the opposite corner.')
app.append(h('section.hero', { id: 'top', style: vars(0) },
  h('div.hero-stage', hero.canvas),
  h('div.hero-text', h('h1', 'The octave wave'),
    h('p.hero-lead', 'Walter Russell spent thirty years drawing the universe as one wave that winds up into matter and unwinds into space. Here are his diagrams in three dimensions, each tied to the page it came from.'),
    h('p.hero-note', 'This is Russell’s cosmology, told on his terms. It is not accepted physics, and every exhibit says where the two part company.'),
    h('div.hero-links', h('a.cta', { href: '#rest' }, 'Start at rest'), h('a.cta.quiet', { href: '#index' }, `Browse all ${PLATES.length} plates`))),
  h('ol.contents', { 'aria-label': `Contents: nine movements, ${count} exhibits` }, MOVEMENTS.map((m, i) => h('li', { style: { '--rise': RISE[i], '--hue': POSITIONS[i].hue } }, h('a', { href: `#${m.id}` }, h('b', POSITIONS[i].label), h('span', m.title)))))))

// ---- movements
MOVEMENTS.forEach((m, i) => {
  const sec = h('section.movement', { id: m.id, 'data-pos': i, style: vars(m.pos, i ? MOVEMENTS[i - 1].pos : 0), 'aria-labelledby': `${m.id}-h` },
    h('header.move-head', h('div.numeral', { 'aria-hidden': 'true' }, POSITIONS[i].label), h('div', h('h2', { id: `${m.id}-h` }, m.title), h('p', m.lead))),
    m.exhibits.map((e) => {
      const el = exhibit(e, m.pos); const more = platesOf(e.id)
      if (more.length) el.querySelector('.notes').append(h('details.more-plates', h('summary', `${more.length} more ${more.length > 1 ? 'plates' : 'plate'} on this idea`), h('ul', more.map((p) => h('li', plateLink(p))))))
      return el
    }))
  if (m.after) sec.append(AFTER[m.after]())
  if (i === 8) sec.append(library(), plateRoom())
  app.append(sec)
})

document.getElementById('foot').append(h('div.foot', { style: vars(0) },
  h('p', 'Walter Russell (1871–1963) was an American painter, sculptor and self-taught natural philosopher. With Lao Russell he founded what is now the University of Science and Philosophy, which publishes his books at ', h('a.out', { href: 'https://www.philosophy.org', rel: 'noopener', target: '_blank' }, 'philosophy.org'), '.'),
  h('p', 'Every model here was redrawn from scratch. The summaries are paraphrased, and no scans are reproduced. This is an independent study guide with no connection to the publisher.')))

// ---- keep the bar in step with the page
const links = [...nav.querySelectorAll('a')]
const bar = document.getElementById('bar')
const secs = [...document.querySelectorAll('.movement')]
let now = -2
function locate () {
  const y = window.innerHeight * 0.35
  let i = -1
  secs.forEach((el, k) => { if (el.getBoundingClientRect().top <= y) i = k })
  if (i === now) return
  now = i
  links.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')))
  for (const [k, v] of Object.entries(vars(i < 0 ? 0 : i))) bar.style.setProperty(k, v)
}
addEventListener('scroll', locate, { passive: true }); locate()

// The page is built after load, so honour a deep link now.
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
startViewer()
