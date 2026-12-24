import { h, s } from './dom.js'
import { ELEMENTS } from '../data/elements.js'

// Russell's own melting points, one small chart per octave on a shared scale.
export function melting () {
  const W = 300; const H = 190; const L = 38; const B = 24; const T = 26; const R = 8
  const y = (v) => T + (3700 - v) / 4000 * (H - T - B)
  const x = (f) => L + f * (W - L - R)
  const tip = h('div.tip', { role: 'status', hidden: true })
  const panels = [5, 6, 7, 8, 9].map((o) => {
    const es = ELEMENTS.filter((e) => e.oct === o && e.melt !== null)
    const top = es.reduce((a, b) => (b.melt > a.melt ? b : a)); const crest = es.find((e) => e.key === '4')
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `Octave ${o}: highest melting point is ${top.name}, ${top.melt} degrees` })
    for (const v of [0, 1000, 2000, 3000]) svg.append(s('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: 'grid' }), s('text', { x: L - 6, y: y(v) + 4, class: 'tick', 'text-anchor': 'end' }, v === 3000 ? '3,000' : v ? v.toLocaleString('en') : '0'))
    svg.append(s('line', { x1: x(0.5), x2: x(0.5), y1: T, y2: H - B, class: 'crest' }))
    for (const [f, t] of [[0, '0'], [0.5, '4'], [1, '0']]) svg.append(s('text', { x: x(f), y: H - 7, class: 'tick', 'text-anchor': 'middle' }, t))
    svg.append(s('polyline', { points: es.map((e) => `${x(e.f)},${y(e.melt)}`).join(' '), class: 'trace' }))
    es.forEach((e) => {
      const hit = e === top || e === crest
      const g = s('g', { class: hit ? 'dot key' : 'dot' }, s('circle', { cx: x(e.f), cy: y(e.melt), r: hit ? 5 : 3.5 }), s('circle', { cx: x(e.f), cy: y(e.melt), r: 11, class: 'hit' }))
      const show = () => { tip.hidden = false; tip.textContent = `${e.name}, ${e.label}: ${e.melt.toLocaleString('en')} °C`; const b = g.getBoundingClientRect(); const p = tip.offsetParent.getBoundingClientRect(); tip.style.left = `${Math.min(Math.max(b.left + b.width / 2 - p.left, 80), p.width - 80)}px`; tip.style.top = `${b.top - p.top - 6}px` }
      g.addEventListener('pointerenter', show); g.addEventListener('pointerleave', () => { tip.hidden = true })
      svg.append(g)
    })
    svg.append(s('text', { x: x(top.f), y: y(top.melt) - 11, class: 'name', 'text-anchor': 'middle' }, top.name))
    const ok = top === crest
    return h('figure.mini', h('figcaption', h('b', `Octave ${o}`), h('span', ok ? 'Hottest at 4' : `Hottest is ${top.name}, not position 4`)), svg)
  })
  const rows = ELEMENTS.filter((e) => e.oct >= 5 && e.oct <= 9 && e.melt !== null).map((e) => h('tr', h('td', String(e.oct)), h('td', e.label), h('td', e.name), h('td.num', e.melt.toLocaleString('en'))))
  return h('section.panel', { id: 'melting', 'aria-labelledby': 'melting-h' },
    h('div.panel-head', h('h3', { id: 'melting-h' }, 'Does the crest really burn hottest?'),
      h('p', 'Russell says melting points peak where the wave does, at position 4. These are the figures from his own tables, in degrees Celsius. The claim holds for carbon and silicon. In the three longer octaves the peak falls on titanium, molybdenum and tungsten instead.')),
    h('div.minis', panels, tip),
    h('details.data', h('summary', 'Show the figures as a table'), h('div.scroll', h('table', h('thead', h('tr', ['Octave', 'Position', 'Element', '°C'].map((t) => h('th', { scope: 'col' }, t)))), h('tbody', rows)))),
    h('p.source', 'The Universal One, tables of the elements, scan pp. 110 to 118. He printed no melting point for some elements, and they are left out. Modern values differ in places: titanium melts at 1,668 °C and tantalum at 3,017 °C.'))
}
