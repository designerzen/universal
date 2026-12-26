import { h } from './dom.js'
import { drawControls, viewTools } from './controls.js'
import { Stage, motion } from '../stage.js'
import { SCENES } from '../scenes/index.js'
import { theme, POSITIONS } from '../data/tones.js'
import { BOOK } from '../data/library.js'
import { ELEMENTS, OCTAVES, byId } from '../data/elements.js'
import { imbalance } from '../scenes/union.js'
import { pageLink } from './reference.js'

const readouts = {
  mates (state) {
    const a = byId[state.pos]; const b = byId[state.neg]; const d = imbalance(a, b)
    const verdict = d.total === 0 ? 'Balanced. Same tone, same octave: a true cube.'
      : d.tone === 0 ? `Same tone, ${Math.abs(d.octave)} octave${Math.abs(d.octave) > 1 ? 's' : ''} apart: stable, with a strained crystal.`
        : 'Different tones. The beam cannot settle, so the bond is weak or needs extra partners.'
    return [h('b', `${a.name} and ${b.name}`), h('span', verdict)]
  },
  ratios (state) {
    const t = { length: ['8 + 4 + 2 + 1 = 15', 'Each distance is half the one before.'], area: ['64 + 16 + 4 + 1 = 85', 'Each face is a quarter of the one before.'], volume: ['512 + 64 + 8 + 1 = 585', 'Each volume is an eighth of the one before.'] }[state.mode]
    return [h('b', t[0]), h('span', t[1])]
  }
}

function elementCard (stage, state) {
  const box = h('div.element-card', { 'aria-live': 'polite' })
  const pickO = h('select', { id: 'el-oct', onchange: () => choose(`${pickO.value}-4`) }, OCTAVES.map((o) => h('option', { value: String(o.n) }, `Octave ${o.n}, ${o.seed} to ${o.crest}`)))
  const step = (d) => { const i = ELEMENTS.findIndex((e) => e.id === state.select); choose(ELEMENTS[(i + d + ELEMENTS.length) % ELEMENTS.length].id) }
  const body = h('div.element-body')
  function choose (id) {
    state.select = id
    const e = byId[id]; const p = POSITIONS[e.pos]; const mate = e.mate && byId[e.mate]
    pickO.value = String(e.oct)
    stage()?.set('select', id)
    const row = (t, v) => [h('dt', t), h('dd', v)]
    const side = e.pos === 0 ? 'Equilibrium (inert gas)' : e.pos === 4 ? 'Bi-sexual crest (equal charge & discharge)' : e.pos < 4 ? 'Male preponderance · Electric domination (charging)' : 'Female preponderance · Magnetic domination (discharging)'
    const valence = e.pos === 0 ? '0 (zero valence)' : e.pos === 4 ? '4± (double tone)' : `${p.label} (seeking ${p.n}${e.pos < 4 ? '−' : '+'})`
    body.style.setProperty('--hue', p.hue)
    body.replaceChildren(
      h('div.el-head', h('span.el-sym', { style: { '--deep': p.deep } }, e.sym || '?'), h('div', h('h4', e.name), h('p', `Octave ${e.oct}, position ${e.label}`))),
      h('dl', row('Status in 1926', e.lost ? 'Placed by Russell, not observed' : 'Known'),
        row('His atomic mass', e.mass === null ? 'Not given' : String(e.mass)), row('His melting point', e.melt === null ? 'Not given' : `${e.melt.toLocaleString('en')} °C`),
        row('Tone & spectrum', e.mid ? `Mid-tone between ${e.key.endsWith('+') ? '3+ and 4' : '4 and 3−'}` : `${p.note}, ${p.colour}`),
        row('Sex & sphere', side),
        row('Valence & crystal', `${valence} · ${p.crystal}`),
        row('Mate', mate ? (mate.name === 'Unknown' ? `Unknown, at ${mate.label}` : h('button.link', { type: 'button', onclick: () => choose(mate.id) }, mate.name)) : e.pos === 4 ? 'Itself: a double tone' : 'None: at rest')),
      e.note ? h('p.el-note', e.note) : null)
  }
  box.append(h('div.el-nav', h('label', { for: 'el-oct' }, h('span', 'Octave'), pickO), h('button.square', { type: 'button', 'aria-label': 'Previous element', onclick: () => step(-1) }, '‹'), h('button.square', { type: 'button', 'aria-label': 'Next element', onclick: () => step(1) }, '›')), body)
  return { box, choose }
}

export function stageFigure (key, pos, label, extra = {}) {
  const def = SCENES[key]
  const canvas = h('canvas', { tabindex: '0', role: 'img', 'aria-label': label })
  const stage = new Stage(canvas, { ...def, theme: theme(pos), ...extra })
  return { canvas, stage }
}

export function exhibit (ex, pos) {
  const state = Object.fromEntries((ex.controls || []).map((c) => [c.k, c.value]))
  const id = (k) => `${ex.id}-${k}`
  let stage = null
  const inputs = {}
  let card = null
  if (ex.id === 'elements') card = elementCard(() => stage, state)
  const read = ex.readout ? h('p.readout', { role: 'status' }) : null
  const refresh = () => read?.replaceChildren(...readouts[ex.readout](state))
  const send = (k, v) => { state[k] = v; stage.set(k, v); refresh() }

  const extra = {}
  if (card) { extra.onPick = (i) => card.choose(i); extra.onHover = (i) => stage.set('hover', i) }
  if (ex.id === 'harp') extra.onPick = (n) => stage.set('pluck', n)
  const made = stageFigure(ex.scene, pos, `${ex.plate}. ${ex.caption} Interactive 3D model. Arrow keys turn it, plus and minus zoom.`, extra)
  stage = made.stage

  const draw = drawControls({ list: ex.controls || [], id, state, inputs, send, stage: () => stage, figure: () => figure })
  const controls = h('div.controls', (ex.controls || []).map((c) => draw[c.type](c)))
  // A slider that takes over from a running toggle must wait until it is touched.
  for (const c of ex.controls || []) if (!['button', 'strings'].includes(c.type) && !(c.frees && state[c.frees])) stage.set(c.k, c.value)
  if (card) card.choose('5-4')
  refresh()

  const view = h('div.view', made.canvas,
    viewTools(() => stage, () => figure),
    h('p.nogl', 'This model needs WebGL, which your browser has turned off. The text beside it covers the same ground.'))
  const figure = h('figure.plate', h('h4.plate-title', ex.plate), view, controls, h('figcaption', ex.caption))
  document.addEventListener('fullscreenchange', () => { if (stage.controls) stage.controls.enableZoom = document.fullscreenElement === figure })

  return h(`article.exhibit${ex.wide ? '.wide' : ''}`, { id: ex.id, 'aria-labelledby': `${ex.id}-h` }, figure,
    h('div.notes', h('h3', { id: `${ex.id}-h` }, ex.title), ex.body.map((p) => h('p', p)), read, card?.box,
      h('div.physics', h('h5', 'Against modern physics'), h('p', ex.physics)),
      h('div.cites', h('h5', 'In the books'), h('ul', ex.cites.map(([b, p, t]) => h('li', h('a.out', { href: pageLink(b, p), target: '_blank', rel: 'noopener' }, `${BOOK[b].short}, ${BOOK[b].cite} ${p}`), h('span', t)))))))
}

export function motionButton () {
  const b = h('button.motion', { type: 'button', onclick: () => motion.set(!motion.playing) })
  const show = (v) => { b.textContent = v ? 'Pause motion' : 'Play motion' }
  motion.listeners.add(show); show(motion.playing)
  return b
}
