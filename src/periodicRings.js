// The rings of Russell Periodic Chart No. 1 (The Universal One, scan p. 15): every
// periodicity he read off the ten-octave spiral, from sex and charge out to colour and
// tone. Used by the #elements exhibit and by the plate #plate-u1-15.
import { TAU, lerp, arc, arcText, flat, arrowOn, path, THREE } from './plates/kit.js'

const PI = Math.PI
const pol = (r, a, z = 0) => [Math.cos(a) * r, Math.sin(a) * r, z]

// Bands from the spiral outward, with their share of the width.
const BANDS = [['dom', 0.42], ['sex', 0.36], ['charge', 0.36], ['heat', 0.36], ['turn', 0.24], ['volume', 0.36], ['form', 0.36], ['spec', 0.27], ['lines', 0.52], ['tones', 0.3]]
const TOTAL = BANDS.reduce((s, b) => s + b[1], 0)

// Draws the rings between radius rIn and R. Returns { root, layers }; each layer can be
// dimmed or lifted on its own.
export function periodicDimensions (S, { rIn = 4.65, R = 7.9, parent } = {}) {
  const root = S.group(parent); const ink = S.theme.ink; const red = S.tone(2); const blue = S.tone(6)
  const k = (R - rIn) / TOTAL; const band = {}; let edge = rIn
  for (const [name, w] of BANDS) { band[name] = { r0: edge, r1: edge + w * k, mid: edge + w * k / 2, w: w * k }; edge += w * k }
  const layers = Object.fromEntries(['dom', 'sex', 'charge', 'heat', 'volume', 'form', 'spec', 'lines', 'tones'].map((n) => [n, S.group(root)]))
  const lay = (name) => layers[name === 'turn' ? 'volume' : name]
  for (const [name] of BANDS) S.line(arc(band[name].r0, 0, TAU, { n: 160 }), { width: name === 'dom' || name === 'lines' ? 2.6 : 1.2, parent: lay(name) })
  for (const [d, width] of [[0, 1.2], [0.07 * k, 1.2], [0.13 * k, 2.6]]) S.line(arc(R + d, 0, TAU, { n: 160 }), { width, parent: layers.tones })

  // Lettering round a band, upright in both halves. The words shrink to fit `span`.
  const put = (str, name, a, span, size, o = {}) => {
    const n = ((a % TAU) + TAU) % TAU
    arcText(S, str, { r: band[name].mid, a, span, size: size * k, weight: 600, under: n > PI * 1.02 && n < PI * 1.98, parent: lay(name), ...o })
  }

  // ---- the axes, and an arrowhead on the line of every tone
  for (const a of [0, PI / 2]) S.line([pol(R, a + PI, 0.01), pol(R, a, 0.01)], { width: 3, parent: layers.dom })
  const heads = []; const stems = []
  for (let i = 0; i < 16; i++) {
    const a = i * PI / 8; const big = i % 4 === 0; const tip = big ? R : band.lines.r0 + band.lines.w * 0.86; const back = band.lines.r0 - (big ? 0.1 : 0.02) * k; const w = (big ? 0.27 : 0.2) * k
    const at = (r, s) => { const [x, y] = pol(r, a); return [x - Math.sin(a) * s, y + Math.cos(a) * s, 0.02] }
    const notch = lerp(back, tip, 0.22)
    heads.push(...at(tip, 0), ...at(back, w), ...at(notch, 0), ...at(tip, 0), ...at(notch, 0), ...at(back, -w))
    if (!big) stems.push(pol(rIn, a, 0), pol(back, a, 0))
  }
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(heads, 3))
  S.add(new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ color: ink, side: THREE.DoubleSide, transparent: true })), layers.lines)
  S.segments(stems, { width: 1, opacity: 0.22, parent: layers.lines })

  // ---- tones, on the rim
  const marks = ['0', '1+', '2+', '3+', '4‡', '3−', '2−', '1−']; const count = ['', 'FIRST', 'SECOND', 'THIRD']
  for (let i = 0; i < 16; i++) {
    const a = i * PI / 8; const t = i % 8
    flat(S, marks[t], { pos: pol(R + 0.5 * k, a, 0.02), size: 0.5 * k, weight: 600, color: t ? S.tone(t) : ink, parent: layers.tones })
    const name = t === 0 ? 'EQUILIBRIUM LINE' : t === 4 ? 'FOURTH BI-SEXUAL TONE' : `${count[t < 4 ? t : 8 - t]} ${t < 4 ? 'GRAVITATIONAL' : 'RADIATIONAL'} TONE`
    put(name, 'tones', a, 0.36, 0.23)
  }
  // plus over minus outside the charging quarters, minus over plus outside the others
  for (const [i, charging] of [[1, true], [3, false], [5, true], [7, false]]) {
    const [x, y] = pol(R + 1.45 * k, i * PI / 4); const b = 0.42 * k; const s = 0.17 * k; const y2 = y - (charging ? 0.62 : 0.34) * k
    const main = [[x - b, y, 0], [x + b, y, 0]]; const small = [[x - s, y2, 0], [x + s, y2, 0]]
    if (charging) main.push([x, y - b, 0], [x, y + b, 0]); else small.push([x, y2 - s, 0], [x, y2 + s, 0])
    S.segments(main, { width: 4.5, color: charging ? red : blue, parent: layers.tones }); S.segments(small, { width: 3, color: charging ? blue : red, parent: layers.tones })
  }

  // ---- element lines: the name, the arrowhead, then LINE
  const names = ['LINE OF THE', 'LITHIUM', 'BERYLLIUM', 'BORON', 'CARBON', 'NITROGEN', 'OXYGEN', 'FLUORINE']
  for (let i = 0; i < 16; i++) {
    const a = i * PI / 8; const turn = i > 8 ? -1 : 1; const gas = i % 8 === 0
    const word = (s, from, span) => put(s, 'lines', a + turn * from, span, gas ? 0.27 : 0.36, { weight: 700, spacing: 0.01 })
    if (gas) { word(names[0], 0.105, 0.125); word('INERT GASES', -0.105, 0.125) } else { word(names[i % 8], 0.112, 0.155); word('LINE', -0.085, 0.085) }
  }

  // ---- the spectrum: infra-red up to yellow, then yellow on to ultra-violet
  const spec = [['INFRA-RED', 0, 0.2, 1], ['RED', 0.2, 0.5, 2], ['ORANGE', 0.5, 0.78, 3], ['YELLOW', 0.78, 1, 4], ['YELLOW', 1, 1.2, 4], ['GREEN', 1.2, 1.44, 5], ['BLUE', 1.44, 1.64, 6], ['INDIGO', 1.64, 1.79, 6], ['VIOLET', 1.79, 1.9, 7], ['ULTRA-V.', 1.9, 2, 7]]
  for (const half of [0, PI]) {
    for (const [s, u0, u1, t] of spec) {
      const a0 = half + u0 * PI / 2; const a1 = half + u1 * PI / 2
      S.add(new THREE.Mesh(new THREE.RingGeometry(band.spec.r0, band.spec.r1, 24, 1, a0, a1 - a0), new THREE.MeshBasicMaterial({ color: S.tone(t), transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false })), layers.spec).position.z = -0.02
      put(s, 'spec', (a0 + a1) / 2, (a1 - a0) * 0.86, 0.23)
    }
  }

  // ---- the five statements, one to a quarter. Charging quarters run up to 4‡, discharging ones away from it.
  const says = {
    form: ['Systems form inward, toward the spiral, by electric force', 'Systems form outward, toward nebulosity, by magnetic force'],
    volume: ['Lessening stability and volume by contraction · C-DO', 'Increasing stability and volume by expansion · D-RE'],
    heat: ['Increasing heat: heat expands, contraction heats · B-CI', 'Decreasing heat: expansion cools, cold contracts · E-MI'],
    charge: ['Increasing electric charge and gravitation · A-LA', 'Decreasing charge and magnetic energy · F-FA'],
    sex: ['Increasing male preponderance and hardness', 'Decreasing female preponderance and hardness']
  }
  for (const [name, [up, down]] of Object.entries(says)) for (let q = 0; q < 4; q++) put(q % 2 ? down : up, name, q * PI / 2 + PI / 4, 1.3, 0.29, { weight: 500 })
  for (let q = 0; q < 4; q++) {
    const a = q * PI / 2 + PI / 4; const color = q % 2 ? blue : red
    // a heavy arrow a quarter turn long, always counter-clockwise
    arrowOn(S, path(40, (u) => pol(band.turn.mid, q * PI / 2 + lerp(0.09, PI / 2 - 0.05, u), 0.02)), { width: 3.6, head: 0.62 * k, color, parent: layers.volume })
    put(`SPHERE OF ${q % 2 ? 'MAGNETIC' : 'ELECTRIC'} DOMINATION`, 'dom', a, 1.3, 0.4, { weight: 700, color })
    arcText(S, q % 2 ? 'FEMALE' : 'MALE', { r: rIn * 0.62, a, span: q % 2 ? 1.36 : 1.1, under: q > 1, size: 1.75 * k, spacing: 0.12, color, weight: 300, opacity: 0.4, parent: layers.dom })
  }
  return { root, layers }
}
