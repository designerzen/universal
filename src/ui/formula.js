import { h } from './dom.js'
import { POSITIONS } from '../data/tones.js'

const ROWS = [
  ['Element, carbon octave', (p) => p.element], ['Colour', (p) => p.colour], ['Note', (p) => p.note], ['Form of the mass', (p) => p.mass],
  ['Crystal', (p) => p.crystal], ['Age', (p) => p.age], ['Direction', (p) => p.direction], ['Tilt of the equator', (p) => `${p.tilt}°`]
]

export function formula () {
  let sel = 4
  const chips = POSITIONS.map((p, i) => h('button.stop', { type: 'button', style: { '--hue': p.hue, '--rise': p.potential }, 'aria-label': `Position ${p.label}, ${p.element}`, onclick: () => pick(i) }, p.label))
  const cells = []
  const body = ROWS.map(([name, f]) => h('tr', h('th', { scope: 'row' }, name), POSITIONS.map((p, i) => { const c = h('td', { onclick: () => pick(i) }, f(p)); (cells[i] ||= []).push(c); return c })))
  const card = h('dl.formula-card')
  function pick (i) {
    sel = i
    chips.forEach((c, k) => c.setAttribute('aria-pressed', String(k === sel)))
    cells.forEach((col, k) => col.forEach((c) => c.classList.toggle('on', k === sel)))
    card.style.setProperty('--hue', POSITIONS[i].hue)
    card.replaceChildren(...ROWS.flatMap(([n, f]) => [h('dt', n), h('dd', f(POSITIONS[i]))]))
  }
  pick(4)
  return h('section.panel', { id: 'formula', 'aria-labelledby': 'formula-h' },
    h('div.panel-head', h('h3', { id: 'formula-h' }, 'One formula for every dimension'),
      h('p', 'Russell listed eighteen “dimensions”, from length and time to colour, valence and tone. All but two follow the same nine stations. Choose a station and read down to see what it means in each of them. The two exceptions, mass and musical pitch, run through all ten octaves without turning back.')),
    h('div.stops', { role: 'group', 'aria-label': 'Octave position' }, chips),
    h('div.formula-table', h('table', h('tbody', body))),
    card,
    h('p.source', 'Compiled from The Universal One, scan pp. 55, 122, 194, 225 and 251; Atomic Suicide?, p. 163; The Secret of Light, footer pp. 133 and 134. The tilt is worked out from his “four efforts” to 90 degrees.'))
}
