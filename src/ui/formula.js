import { h } from './dom.js'
import { POSITIONS } from '../data/tones.js'

// All eighteen dimensions listed in The Universal One, scan p. 51 ("Concerning Dimension"),
// mapped onto the nine octave stations 0 1+ 2+ 3+ 4 3− 2− 1− 0.
const DIMS = {
  // 1–3: Length, breadth, thickness (spatial volume ratio 8 : 4 : 2 : 1)
  space: ['Expanded inertia (8)', 'Contracting (4)', 'Contracting (2)', 'Tight (1)', 'Minimum volume', 'Expanding (1→2)', 'Expanding (2→4)', 'Expanded (4→8)', 'Returned to inertia'],
  // 4: Duration / time
  time: ['Zero motion', 'Fast, low power', 'Slowing', 'High power, slow', 'Maximum power-time', 'Speeding up', 'Faster, lower power', 'Very fast, tenuous', 'Zero motion'],
  // 5: Sex
  sex: ['Sexless (zero)', '1+ male rising', '2+ male', '3+ male', '4± bi-sexual balance', '3− female', '2− female', '1− female waning', 'Sexless (zero)'],
  // 6: Pressures
  pressure: ['Equalized (zero)', 'Low, rising', 'Medium, rising', 'High, rising', 'Maximum resistance', 'High, falling', 'Medium, falling', 'Low, falling', 'Equalized (zero)'],
  // 7: Potentials
  potential: ['0= inertia', '1+ low charging', '2+ charging', '3+ high charging', '4± highest potential', '3− high discharging', '2− discharging', '1− low discharging', '0= inertia'],
  // 8: Temperature
  temp: ['Absolute cold', 'Warming', 'Hot', 'Very hot', 'Incandescent crest', 'Cooling fast', 'Cold gas', 'Deep cold', 'Absolute cold'],
  // 9: Ionization
  ion: ['Inert (0%)', 'Low positive', 'Rising positive', 'High positive', 'Balanced union', 'High negative', 'Falling negative', 'Low negative', 'Inert (0%)'],
  // 11: Valence
  valence: ['Zero valence', '1+ (seeks 1−)', '2+ (seeks 2−)', '3+ (seeks 3−)', '4± (mates with itself)', '3− (seeks 3+)', '2− (seeks 2+)', '1− (seeks 1+)', 'Zero valence'],
  // 12: Axial rotation
  rot: ['Still', 'Very fast', 'Fast', 'Slowing', 'Slowest, dense', 'Accelerating', 'Fast, oblate', 'Very fast, flat', 'Still'],
  // 13: Orbital revolution
  rev: ['None', 'Wide, slow', 'Tightening', 'Fast orbit', 'Fastest, tightest', 'Widening', 'Slower orbit', 'Wide, tenuous', 'None'],
  // 18: Ecliptic
  ecliptic: ['Inertial plane (0°)', '22.5° from inertia', '45° inclined', '67.5° inclined', '90° true equator', '67.5° unwinding', '45° widening', '22.5° flattening', 'Inertial plane (180°)']
}

const ROWS = [
  ['Element (carbon octave)', (p) => p.element],
  ['1–3. Length, breadth & thickness', (_, i) => DIMS.space[i]],
  ['4. Duration (time)', (_, i) => DIMS.time[i]],
  ['5. Sex', (_, i) => DIMS.sex[i]],
  ['6. Pressures', (_, i) => DIMS.pressure[i]],
  ['7. Potentials', (_, i) => DIMS.potential[i]],
  ['8. Temperature', (_, i) => DIMS.temp[i]],
  ['9. Ionization', (_, i) => DIMS.ion[i]],
  ['10. Crystallization', (p) => p.crystal],
  ['11. Valence', (_, i) => DIMS.valence[i]],
  ['12. Axial rotation', (_, i) => DIMS.rot[i]],
  ['13. Orbital revolution', (_, i) => DIMS.rev[i]],
  ['14. Mass (cumulative across octaves)', (p) => p.mass],
  ['15. Colour', (p) => p.colour],
  ['16. Plane (tilt of equator)', (p) => `${p.tilt}°`],
  ['17. Tone (musical note)', (p) => p.note],
  ['18. Ecliptic', (_, i) => DIMS.ecliptic[i]]
]

export function formula () {
  let sel = 4
  const chips = POSITIONS.map((p, i) => h('button.stop', { type: 'button', style: { '--hue': p.hue, '--rise': p.potential }, 'aria-label': `Position ${p.label}, ${p.element}`, onclick: () => pick(i) }, p.label))
  const cells = []
  const body = ROWS.map(([name, f]) => h('tr', h('th', { scope: 'row' }, name), POSITIONS.map((p, i) => { const c = h('td', { onclick: () => pick(i) }, f(p, i)); (cells[i] ||= []).push(c); return c })))
  const card = h('dl.formula-card')
  function pick (i) {
    sel = i
    chips.forEach((c, k) => c.setAttribute('aria-pressed', String(k === sel)))
    cells.forEach((col, k) => col.forEach((c) => c.classList.toggle('on', k === sel)))
    card.style.setProperty('--hue', POSITIONS[i].hue)
    card.replaceChildren(...ROWS.flatMap(([n, f]) => [h('dt', n), h('dd', f(POSITIONS[i], i))]))
  }
  pick(4)
  return h('section.panel', { id: 'formula', 'aria-labelledby': 'formula-h' },
    h('div.panel-head', h('h3', { id: 'formula-h' }, 'One formula for all eighteen dimensions'),
      h('p', 'In The Universal One (scan p. 51) Russell listed eighteen “dimensions”, from length and time to sex, pressure, colour, valence, tone and ecliptic. All but two follow the same nine stations; mass and musical pitch accumulate across all ten octaves. Choose a station and read down.')),
    h('div.stops', { role: 'group', 'aria-label': 'Octave position' }, chips),
    h('div.formula-table', h('table', h('tbody', body))),
    card,
    h('p.source', 'Compiled from The Universal One, scan pp. 15, 51, 55, 122, 194, 225, 251 and 265; Atomic Suicide?, p. 163; The Secret of Light, footer pp. 133 and 134.'))
}
