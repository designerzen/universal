import { h } from './dom.js'
import { drawControls, viewTools } from './controls.js'
import { motionButton } from './exhibit.js'
import { pageLink } from './reference.js'
import { Stage } from '../stage.js'
import { SCENES } from '../scenes/index.js'
import { theme } from '../data/tones.js'
import { BOOK } from '../data/library.js'
import { PLATES } from '../data/plates.js'
import { EXHIBITS, MOVEMENTS } from '../data/movements.js'
import { loadPlate } from '../plates/index.js'

const cite = (p) => `${BOOK[p.b].short}, ${BOOK[p.b].cite} ${p.p}`
const href = (p) => (p.room ? `#plate-${p.id}` : `#${p.ex}`)
const place = Object.fromEntries(MOVEMENTS.flatMap((m) => m.exhibits.map((e) => [e.id, m.pos])))
const vars = (t) => ({ '--bg': t.bg, '--ink': t.ink, '--dim': t.dim, '--line': t.line, '--accent': t.accent, 'color-scheme': t.light ? 'light' : 'dark' })

// ---------------------------------------------------------------- thumbnails
// Each picture is drawn once, when its card comes near the screen, one per idle moment.
const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 400 }) : (f) => setTimeout(f, 30)
const queue = []; let busy = false
async function pump () {
  if (busy) return
  busy = true
  while (queue.length) {
    const { canvas, p } = queue.shift()
    if (!canvas.isConnected) { near.observe(canvas); continue }
    await new Promise((resolve) => idle(resolve))
    try {
      const def = p.room ? await loadPlate(p) : { ...SCENES[EXHIBITS[p.ex].scene], theme: theme(place[p.ex]) }
      canvas.parentElement.style.background = def.theme.bg
      new Stage(canvas, { ...def, still: true }).snapshot()
      canvas.classList.add('done')
    } catch (e) { console.error(p.id, e) }
  }
  busy = false
}
const near = new IntersectionObserver((list) => {
  for (const e of list) if (e.isIntersecting) { near.unobserve(e.target); queue.push({ canvas: e.target, p: e.target.__plate }) }
  pump()
}, { rootMargin: '200px 0px' })

const cards = new Map()
function card (p) {
  if (cards.has(p)) return cards.get(p)
  const k = Math.min(window.devicePixelRatio || 1, 1.5)
  const canvas = h('canvas', { width: Math.round(320 * k), height: Math.round(240 * k), 'aria-hidden': 'true' })
  canvas.__plate = p; near.observe(canvas)
  const el = h('li', h('a.card', { href: href(p) }, h('span.thumb', canvas), h('b', p.t), h('span', `${p.b === 'U1' ? '' : `${p.ref}. `}${cite(p)}`), p.room ? null : h('span.in', 'A main exhibit')))
  cards.set(p, el)
  return el
}

// ---------------------------------------------------------------- the room
export function plateRoom () {
  const STEP = 24
  let book = 'all'; let q = ''; let shown = STEP; let hit = PLATES
  const grid = h('ol.cards'); const count = h('p.count', { role: 'status' })
  const more = h('button.act.more', { type: 'button', onclick: () => { const from = shown; shown = Infinity; draw(); grid.children[from]?.firstChild.focus() } })
  const draw = () => {
    hit = PLATES.filter((p) => (book === 'all' || p.b === book) && (!q || `${p.t} ${p.ref} ${cite(p)} ${EXHIBITS[p.ex].plate}`.toLowerCase().includes(q)))
    count.textContent = hit.length ? `${hit.length} of ${PLATES.length} plates` : 'No plate matches. Try a shorter word, or choose all books.'
    grid.replaceChildren(...hit.slice(0, shown).map(card))
    more.hidden = hit.length <= shown; more.textContent = `Show all ${hit.length}`
  }
  const pills = [['all', 'All books'], ...['U1', 'GR', 'SL', 'NCU', 'AS'].map((b) => [b, BOOK[b].short])].map(([k, t]) => h('button.pill', { type: 'button', 'aria-pressed': String(k === book), onclick: (e) => { book = k; shown = STEP; pills.forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); draw() } }, t))
  draw()
  const drawn = PLATES.filter((p) => p.room).length
  return h('section.panel', { id: 'index', 'aria-labelledby': 'index-h' },
    h('div.panel-head', h('h3', { id: 'index-h' }, 'The plate room'),
      h('p', `Every plate in The Universal One, and the numbered figures of four later books, rebuilt in three dimensions. ${PLATES.length - drawn} of them are covered by the main exhibits above. The other ${drawn} open here, with each figure drawn separately.`)),
    h('div.index-tools', h('div.pills', { role: 'group', 'aria-label': 'Filter by book' }, pills),
      h('label.search', { for: 'plate-q' }, h('span', 'Search'), h('input', { id: 'plate-q', type: 'search', placeholder: 'tornado, octave, Fig. 42', oninput: (e) => { q = e.target.value.trim().toLowerCase(); shown = STEP; draw() } }))),
    count, grid, more)
}

// ---------------------------------------------------------------- the viewer
const drawnPlates = PLATES.filter((p) => p.room)
const viewer = h('dialog.viewer', { 'aria-labelledby': 'viewer-h' })
let stage = null; let asked = null
const clear = () => { stage?.dispose(); stage = null }

async function open (p) {
  asked = p
  const def = await loadPlate(p)
  if (asked !== p) return
  clear()
  for (const [k, v] of Object.entries(vars(def.theme))) viewer.style.setProperty(k, v)
  const at = drawnPlates.indexOf(p); const go = (d) => drawnPlates[(at + d + drawnPlates.length) % drawnPlates.length]
  const canvas = h('canvas', { tabindex: '0', role: 'img', 'aria-label': `${p.t}. Interactive 3D drawing. Arrow keys turn it, plus and minus zoom.` })
  const state = Object.fromEntries(def.controls.map((c) => [c.k, c.value])); const inputs = {}
  const notes = h('div.viewer-note', { 'aria-live': 'polite' }); const panel = h('div.controls')
  const tell = () => { const f = def.figs?.find((x) => x.v === state.fig); notes.replaceChildren(...[f?.note, f ? null : def.note].flat().filter(Boolean).map((x) => h('p', x))) }
  // A control may belong to some figures only: { figs: ['12', '13'] }.
  const sort = () => { for (const [i, c] of def.controls.entries()) panel.children[i].hidden = !!c.figs && !c.figs.includes(state.fig) }
  const made = stage = new Stage(canvas, def)
  const send = (k, v) => { state[k] = v; made.set(k, v); if (k === 'fig') { tell(); sort() } }
  const draw = drawControls({ list: def.controls, id: (k) => `pl-${k}`, state, inputs, send, stage: () => made, figure: () => figure })
  panel.append(...def.controls.map((c) => draw[c.type](c)))
  for (const c of def.controls) if (c.type !== 'button' && !(c.frees && state[c.frees])) made.set(c.k, c.value)
  const figure = h('figure.plate', h('div.view', canvas, viewTools(() => made, () => figure), h('p.nogl', 'This drawing needs WebGL, which your browser has turned off.')), def.controls.length ? panel : null)
  const turn = (d, t) => h('a.pill', { href: href(go(d)), onclick: (e) => { e.preventDefault(); location.replace(href(go(d))) } }, t)
  viewer.replaceChildren(
    h('header.viewer-bar', h('p', cite(p), p.b === 'U1' ? null : `, ${p.ref}`), h('div', turn(-1, 'Previous'), turn(1, 'Next'), motionButton(), h('button.pill', { type: 'button', onclick: () => viewer.close() }, 'Close'))),
    figure,
    h('div.notes', h('h3', { id: 'viewer-h' }, p.t), def.figs && def.note ? h('p', def.note) : null, notes,
      h('div.cites', h('h5', 'In the book'), h('p', h('a.out', { href: pageLink(p.b, p.p), target: '_blank', rel: 'noopener' }, cite(p)))),
      h('div.cites', h('h5', 'The idea explained'), h('p', h('a.goto', { href: `#${p.ex}` }, EXHIBITS[p.ex].plate)), h('p.source', 'Each exhibit also says where Russell and modern physics part company.'))))
  tell(); sort()
  if (!viewer.open) { viewer.showModal(); document.documentElement.classList.add('locked') }
  viewer.scrollTop = 0
}

viewer.addEventListener('close', () => {
  clear(); asked = null
  document.documentElement.classList.remove('locked')
  if (location.hash.startsWith('#plate-')) history.replaceState(null, '', '#index')
})

function follow () {
  const p = drawnPlates.find((x) => `#plate-${x.id}` === location.hash)
  if (p) open(p).catch((e) => console.error(e))
  else if (viewer.open) { viewer.close(); document.getElementById(location.hash.slice(1))?.scrollIntoView() }
}

export function startViewer () {
  document.body.append(viewer)
  addEventListener('hashchange', follow)
  document.addEventListener('fullscreenchange', () => { if (stage?.controls) stage.controls.enableZoom = !!document.fullscreenElement && viewer.contains(document.fullscreenElement) })
  follow()
}

// Links under an exhibit to the plates that belong with it.
export const platesOf = (ex) => drawnPlates.filter((p) => p.ex === ex)
export const plateLink = (p) => h('a.goto', { href: href(p) }, p.t)
