// The Universal One: the three master charts of the elements (scan pp. 15, 56 and 105).
import { TAU, lerp, THREE, path, arc, border, UI } from './kit.js'
import { ELEMENTS, OCTAVES } from '../data/elements.js'
import { periodicDimensions } from '../periodicRings.js'

const PI = Math.PI
const isGas = (e) => e.key === '0' || e.key === '0e'
const nameOf = (e) => (e.lost ? '*' : '') + e.name.toUpperCase()
const ball = (S, r, p, parent) => { S.solid(new THREE.SphereGeometry(r, 20, 14), { parent }).position.set(...p) }

// All the small lettering of a chart on one canvas and one mesh.
// items: { s, x, y, z, rot, h (em height), maxw, align, color, weight }
function atlas (S, items, parent) {
  const px = 48; const rowh = Math.round(px * 1.28); const Wd = 2048
  const f = (wt) => `${wt || 600} ${px}px "${UI}", sans-serif`
  const m = document.createElement('canvas').getContext('2d')
  let x = 0; let y = 0
  const put = items.map((it) => {
    m.font = f(it.weight)
    const w = Math.ceil(m.measureText(it.s).width) + 10
    if (x + w > Wd) { x = 0; y += rowh }
    const p = { it, x, y, w }; x += w; return p
  })
  const c = document.createElement('canvas'); c.width = Wd; c.height = y + rowh
  const g = c.getContext('2d'); g.textBaseline = 'middle'
  const pos = []; const uv = []; const idx = []
  put.forEach(({ it, x: tx, y: ty, w }, i) => {
    g.font = f(it.weight); g.fillStyle = it.color || S.theme.ink; g.fillText(it.s, tx + 5, ty + rowh / 2 + 1)
    let h = it.h; const tw = ((w - 10) / px) * h
    if (it.maxw && tw > it.maxw) h *= it.maxw / tw
    const hw = ((w / px) * h) / 2; const hh = (rowh / px) * h / 2; const co = Math.cos(it.rot || 0); const si = Math.sin(it.rot || 0)
    const ox = it.align === 'left' ? hw : it.align === 'right' ? -hw : 0
    for (const [a, b] of [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]]) pos.push(it.x + (a + ox) * co - b * si, it.y + (a + ox) * si + b * co, it.z || 0)
    uv.push(tx / Wd, 1 - (ty + rowh) / c.height, (tx + w) / Wd, 1 - (ty + rowh) / c.height, (tx + w) / Wd, 1 - ty / c.height, tx / Wd, 1 - ty / c.height)
    idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3)
  })
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx)
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide }))
  mesh.renderOrder = 8; mesh.frustumCulled = false
  return S.add(mesh, parent)
}

// Eases one value toward a slider and applies it only when it has moved.
function slider (S, key, first, apply) {
  let to = first; let now = first; let shown = null
  return {
    set (k, v) { if (k === key) to = v / 100 },
    update (t, dt) { now = S.ease(now, to, dt, 5); if (Math.abs(now - to) < 0.001) now = to; if (now !== shown) { shown = now; apply(Math.max(now, 0.001)) } }
  }
}

// ===================================================================== u1-15
function chartOne (S) {
  const G = S.group()
  // ten half turns: odd octaves pass through the foot, even ones through the top
  const at = (q, d = 0) => { const a = PI + q * PI; const r = q === 0 ? 0 : 0.52 + q * 0.405 + d; return [Math.cos(a) * r, Math.sin(a) * r, q * 0.2] }
  for (const o of OCTAVES) {
    const q0 = o.n - 1; const from = o.n === 1 ? 0.02 : 0
    S.line(path(60, (u) => at(q0 + lerp(from, 1, u))), { colors: path(60, (u) => S.toneAt(u * 8)), width: 5, parent: G })
    if (o.n > 2) for (const d of [-0.065, 0.065]) S.line(path(60, (u) => at(q0 + u, d)), { width: o.n > 6 ? 1.8 : 1.2, parent: G })
  }
  const words = []; const ticks = []
  for (const e of ELEMENTS) {
    const q = e.oct - 1 + e.f; const [x, y, z] = at(q); const a = PI + q * PI
    if (isGas(e)) {
      const last = e.key === '0e'; const gr = q === 0 ? 0.3 : last ? 0.42 : 0.29
      S.add(new THREE.Mesh(new THREE.CircleGeometry(gr, 40), new THREE.MeshBasicMaterial({ color: S.theme.bg, side: THREE.DoubleSide })), G).position.set(x, y, z + 0.02)
      S.line(arc(gr, 0, TAU, { n: 40, c: [x, y, z + 0.03] }), { width: 2.6, parent: G })
      words.push({ s: last ? 'OMEGANON' : e.name.toUpperCase(), x, y, z: z + 0.04, h: 0.19, maxw: gr * 1.8, weight: 700 })
      if (last) words.push({ s: 'WHICH IS', x, y: y - 0.13, z: z + 0.04, h: 0.1 }, { s: 'ALPHANON', x, y: y - 0.24, z: z + 0.04, h: 0.1 })
      continue
    }
    const ca = Math.cos(a); const sa = Math.sin(a); const flip = ca < -0.05; const t = e.mid ? 0.08 : 0.12
    ticks.push([x - ca * t, y - sa * t, z + 0.01], [x + ca * t, y + sa * t, z + 0.01])
    words.push({ s: nameOf(e), x: x + ca * 0.15, y: y + sa * 0.15, z: z + 0.02, rot: Math.atan2(sa, ca) + (flip ? PI : 0), h: e.many ? 0.115 : e.mid ? 0.135 : 0.17, maxw: 0.6, align: flip ? 'right' : 'left', weight: e.mid ? 600 : 700 })
  }
  S.segments(ticks, { width: 2.4, parent: G }); atlas(S, words, G)
  const rings = periodicDimensions(S, { rIn: 5.3, R: 8.55 })
  const order = ['dom', 'sex', 'charge', 'heat', 'volume', 'form', 'spec', 'lines', 'tones']
  const FOCUS = { elements: [], tones: ['tones', 'lines', 'spec'], form: ['form', 'volume'], energy: ['heat', 'charge'], sex: ['sex', 'dom'] }
  const rise = slider(S, 'rise', 0.15, (v) => { G.scale.z = v; G.position.z = 0.02; order.forEach((n, i) => { rings.layers[n].position.z = i * 0.22 * v }) })
  return {
    set (k, v) { rise.set(k, v); if (k === 'dims') for (const n of order) S.fade(rings.layers[n], !FOCUS[v] || FOCUS[v].includes(n) ? 1 : 0.1) },
    update: rise.update
  }
}

// ===================================================================== u1-56
function chartTwo (S) {
  // Positions are read off the plate in its own pixels. Lettering is spread a little wider than printed.
  const k = 1 / 140; const X = (px) => (px - 640) * k * 1.3; const Y = (py) => (730 - py) * k
  const G = S.group(); const words = []; const leads = []; const ticks = []; const thin = []
  const node = [27, 50, 78, 125, 197, 302, 437, 617, 820, 1070, 1358]
  const semi = (side, r, yc, u, z = 1) => [side * Math.sin(u * PI) * r, yc + Math.cos(u * PI) * r, Math.sin(u * PI) * r * 0.55 * z]
  const tones = (n) => path(n, (u) => S.toneAt(u * 8))
  S.line([[0, Y(15), 0], [0, Y(1395), 0]], { width: 2 })
  const word = (s, px, py, h, o = {}) => words.push({ s, x: X(px), y: Y(py), z: 0.02, h, ...o })
  word('INERTIA LINE', 640, 2, 0.17, { weight: 700 }); word('INERTIA LINE', 640, 1412, 0.17, { weight: 700 })
  const ARC = OCTAVES.map((o, i) => ({ s: o.n % 2 ? -1 : 1, r: (node[i + 1] - node[i]) * k / 2, yc: Y((node[i + 1] + node[i]) / 2) }))
  // the smaller octaves inside each larger one: chains of 1, 2, 4, 8 … half circles across its width
  const chain = (top, len, n, side) => {
    const r = len / n / 2
    for (let i = 0; i < n; i++) { const p = path(20, (u) => semi(i % 2 ? -side : side, r, top - r * (2 * i + 1), u, 0.8)); for (let j = 0; j < 20; j++) thin.push(p[j], p[j + 1]) }
  }
  OCTAVES.forEach((o, i) => {
    const { s, r, yc } = ARC[i]
    S.line(path(56, (u) => semi(s, r, yc, u)), { colors: tones(56), width: o.n > 4 ? 5 : 3, parent: G })
    if (o.n > 3) for (const d of [-0.045, 0.045]) S.line(path(56, (u) => semi(s, r + d, yc, u)), { width: 1.1, parent: G })
    for (let n = 1, m = 1; m <= Math.min(5, o.n - 3); m++, n *= 2) { chain(yc + r, 2 * r, n, -s); if (m > 1) chain(yc + r, 2 * r, n, s) }
    ball(S, 0.035 + 0.008 * o.n, [0, yc + r, 0.03])
  })
  ball(S, 0.12, [0, Y(1358), 0.03])
  S.segments(thin, { width: 0.8, opacity: 0.55, parent: G })
  // the names in columns, each joined to its place on the curve: x, first y, last y
  const COL = { 4: [700, 113, 205], 5: [548, 200, 300], 6: [752, 292, 456], 7: [508, 397, 665], 8: [792, 583, 852], 9: [462, 681, 1177], 10: [818, 1000, 1414] }
  for (const [n, [px, y0, y1]] of Object.entries(COL)) {
    const list = ELEMENTS.filter((e) => e.oct === +n && !isGas(e)); const { s, r, yc } = ARC[n - 1]
    list.forEach((e, i) => {
      const py = lerp(y0, y1, i / (list.length - 1)); const q = semi(s, r + 0.07, yc, e.f)
      ticks.push(semi(s, r - 0.07, yc, e.f), q); leads.push(q, [X(px) - s * 0.04, Y(py), 0])
      word(nameOf(e), px, py, 0.128, { align: s > 0 ? 'left' : 'right', color: e.pos === 4 ? S.tone(2) : undefined, weight: e.pos === 4 ? 800 : 600 })
    })
    // the brace and the number of the octave; the two short columns between the insets carry it in line
    if (n === '5' || n === '6') { word(`${n}th OCTAVE`, px + (n === '5' ? 14 : 0), n === '5' ? y0 - 20 : y1 + 21, 0.16, { align: s > 0 ? 'left' : 'right', weight: 700 }); continue }
    const bx = X(px) + s * 1.02; const ya = Y(y0) + 0.07; const yb = Y(y1) - 0.07; const m = (ya + yb) / 2; const w = 0.09 * s; const c = Math.min(0.09, (ya - yb) / 5)
    S.line([[bx - w, ya, 0], [bx, ya - c, 0], [bx, m + c, 0], [bx + w, m, 0], [bx, m - c, 0], [bx, yb + c, 0], [bx - w, yb, 0]], { width: 2.4 })
    words.push({ s: `${n}th`, x: bx + s * 0.38, y: m + 0.05, z: 0.02, h: 0.36, weight: 700 }, { s: 'OCTAVE', x: bx + s * 0.38, y: m - 0.18, z: 0.02, h: 0.13 })
  }
  // the inert gases in boxes on the open side, with lines to the inertia line
  const box = (rows, cx, cy, to, w = 0.86) => {
    const x = X(cx); const y = Y(cy); const h = 0.13 * rows.length + 0.02
    S.line([[x - w / 2, y - h, 0], [x + w / 2, y - h, 0], [x + w / 2, y + h, 0], [x - w / 2, y + h, 0]], { closed: true, width: 2.6 })
    rows.forEach((s, i) => words.push({ s, x, y: y + ((rows.length - 1) / 2 - i) * 0.21, z: 0.02, h: 0.15, weight: 700 }))
    for (const [tx, ty] of to) { const dx = tx - x; const dy = ty - y; const q = Math.min(Math.abs(w / 2 / (dx || 1e-6)), Math.abs(h / (dy || 1e-6))); leads.push([x + dx * q, y + dy * q, 0], [tx, ty, 0]) }
  }
  box(['HELIUM'], 742, 236, [[0, Y(197)]]); box(['NEON'], 556, 352, [[0, Y(302)]]); box(['ARGON'], 742, 532, [[0, Y(437)]]); box(['KRYPTON'], 556, 706, [[0, Y(617)]])
  box(['XENON', 'NITON'], 756, 940, [[0, Y(820)], [0, Y(1070)]]); box(['*OMEGANON'], 500, 1262, [[0, Y(1358)]], 1.1)
  for (const [s, px, py, align] of [['1ST', 612, 36, 'right'], ['2ND', 664, 64, 'left'], ['3RD', 608, 98, 'right'], ['*HYDRON', 622, 130, 'right']]) word(s, px, py, 0.13, { align })
  S.segments(ticks, { width: 1.8, parent: G }); S.segments(leads, { width: 0.9, opacity: 0.8, parent: G })

  // ---- left: the first three octaves, enlarged
  const lx = X(248); const ln = [43, 155, 323, 558]; const lt = []; const ghost = []; const shift = (p) => [p[0] + lx, p[1], p[2]]
  S.line([[lx, Y(30), 0], [lx, Y(735), 0]], { width: 1.6 }); words.push({ s: 'INERTIA LINE', x: lx, y: Y(14), z: 0.02, h: 0.15, weight: 700 })
  for (let n = 1; n <= 3; n++) {
    const s = n % 2 ? -1 : 1; const r = (ln[n] - ln[n - 1]) * k / 2; const yc = Y((ln[n] + ln[n - 1]) / 2); const lead = []
    S.line(path(50, (u) => shift(semi(s, r, yc, u))), { colors: tones(50), width: 5, parent: G })
    if (n > 1) for (const side of [1, -1]) for (const i of [0, 1]) ghost.push(path(24, (u) => shift(semi(i ? -side : side, r / 2, yc + (i ? -r / 2 : r / 2), u))))
    ELEMENTS.filter((e) => e.oct === n && !isGas(e)).forEach((e, i) => {
      const b = shift(semi(s, r + 0.06, yc, e.f)); const spread = r * (n === 1 ? 1.02 : 0.9); const y = lerp(yc + spread, yc - spread, i / 6)
      lt.push(shift(semi(s, r - 0.06, yc, e.f)), b); lead.push(b, [lx + s * (r + 0.16), y, 0])
      words.push({ s: nameOf(e), x: lx + s * (r + 0.2), y, z: 0.02, h: 0.132, align: s < 0 ? 'right' : 'left' })
    })
    S.segments(lead, { width: 0.9, opacity: 0.8, parent: G })
    words.push({ s: ['1st', '2nd', '3rd'][n - 1], x: lx + s * r * 0.45, y: yc, z: 0.02, h: 0.17, weight: 700 })
  }
  for (const side of [1, -1]) ghost.push(path(40, (u) => shift(semi(side, 0.55, Y(558) - 0.55, u))))
  for (const g of ghost) S.line(g, { width: 1.3, dashed: true, dash: 0.035, gap: 0.045, parent: G })
  for (const y of ln) ball(S, 0.075, [lx, Y(y), 0.03])
  S.segments(lt, { width: 2, parent: G })
  box(['*ALPHANON'], 330, 62, [[lx, Y(43)]], 1.0); box(['*BETANON', '*GAMMANON'], 128, 225, [[lx, Y(155)], [lx, Y(323)]], 1.05); box(['*HYDRON'], 128, 625, [[lx, Y(558)]])
  ;['THE FIRST THREE OCTAVES,', 'ENLARGED, ONE WAVE', 'WITHIN THE OTHER'].forEach((s, i) => words.push({ s, x: lx - 0.75, y: Y(842 + i * 28), z: 0.02, h: 0.15 }))

  // ---- right: the same octaves as he says they really are, ellipsoids seen from the side
  const E = S.group(); const ex = X(1010); const en = [35, 43, 56, 75, 92, 125, 170, 222, 287, 358, 443]; const half = [14, 20, 42, 74, 106, 150, 166, 180, 198, 218]; const et = []
  S.line([[ex, Y(20), 0], [ex, Y(455), 0]], { width: 1.6 }); words.push({ s: 'INERTIA LINE', x: ex, y: Y(6), z: 0.02, h: 0.15, weight: 700 })
  half.forEach((h, i) => {
    const s = i % 2 ? 1 : -1; const r = h * k * 1.02; const y0 = Y(en[i]); const y1 = Y(en[i + 1])
    const f = (u, d = 1) => [ex + s * Math.sin(u * PI) * r * d, (y0 + y1) / 2 + Math.cos(u * PI) * (y0 - y1) / 2 * d, Math.sin(2 * u * PI) * r * 0.7]
    S.line(path(50, (u) => f(u)), { colors: tones(50), width: 3.6, parent: E })
    if (i > 3) for (const e of ELEMENTS) if (e.oct === i + 1 && !isGas(e)) et.push(f(e.f, 1 - 0.05 / r), f(e.f, 1 + 0.05 / r))
    ball(S, 0.05, [ex, y0, 0]); if (i > 3) words.push({ s: `${i + 1}th OCTAVE`, x: ex + s * r * 0.45, y: (y0 + y1) / 2, z: 0.02, h: 0.12 })
  })
  ball(S, 0.05, [ex, Y(443), 0]); S.segments(et, { width: 1.4, parent: E })
  ;['THE OCTAVES ARE NOT HALF', 'CIRCLES BUT ELLIPSOIDS,', 'AS SHOWN ABOVE'].forEach((s, i) => words.push({ s, x: ex, y: Y(486 + i * 28), z: 0.02, h: 0.15 }))
  word('* PLACED BY RUSSELL, NOT YET FOUND', 96, 1392, 0.13, { align: 'left' })
  atlas(S, words)
  border(S, 11.9, 10.6, { pos: [0.05, 0.05], z: -0.05, width: 2 })
  // light runs down the main curve
  S.flow(60, (u, i, o) => { const n = Math.min(9, Math.floor(u * 10)); const { s, r, yc } = ARC[n]; o.set(...semi(s, r, yc, u * 10 - n)) }, { size: 0.12, speed: 0.012, color: S.tone(2), parent: G })
  return slider(S, 'depth', 0.45, (v) => { G.scale.z = v; E.scale.z = v })
}

// ===================================================================== u1-105
function chartThree (S) {
  const k = 1 / 128; const X = (px) => (px - 625) * k; const Y = (py) => (658 - py) * k; const G = S.group(); const ax = X(545)
  // One line of ten half turns. Each octave starts on the inertia line where the last one ended.
  const ends = [652, 643, 658, 634, 680, 586, 760, 495, 848, 172, 1168]; const z = (q) => (10 - q) * 0.32
  const T = []
  for (let n = 1; n <= 10; n++) {
    const a = ends[n - 1]; const b = ends[n]; const s = n % 2 ? -1 : 1; const r = Math.abs(b - a) * k / 2; const yc = Y((a + b) / 2); const d = b > a ? 1 : -1
    T[n] = { r, at: (u, m = 1) => [ax + s * Math.sin(u * PI) * r * m, yc + d * Math.cos(u * PI) * r * m, z(n - 1 + u)] }
  }
  const ticks = []; const words = []
  for (let n = 1; n <= 10; n++) {
    S.line(path(90, (u) => T[n].at(u)), { colors: path(90, (u) => S.toneAt(u * 8)), width: n > 6 ? 6 : n > 4 ? 4.4 : 2.6, parent: G })
    if (n > 3) for (const e of ELEMENTS) if (e.oct === n && !isGas(e)) { const l = (e.mid ? 0.06 : 0.1) * (n < 6 ? 0.8 : 1); ticks.push(T[n].at(e.f, 1 - l / T[n].r), T[n].at(e.f, 1 + l / T[n].r)) }
    if (n > 3) ball(S, 0.03 + 0.009 * n, T[n].at(1), G)
  }
  S.segments(ticks, { width: 2, parent: G })
  S.line([[ax, Y(150), 0], [ax, Y(1190), 0]], { width: 2 })
  const word = (s, px, py, h, zz = 0, o = {}) => words.push({ s, x: X(px), y: Y(py), z: zz, h, ...o })
  // the signs: plus over minus where an octave charges, minus over plus where it discharges
  const plus = []; const minus = []; const cross = []
  const sign = (kind, px, py, a, q) => {
    const x = X(px); const y = Y(py); const s = a * 0.4; const zz = z(q)
    const h = (l, yy, w) => l.push([x - w, yy, zz], [x + w, yy, zz]); const v = (l, yy, w) => l.push([x, yy - w, zz], [x, yy + w, zz])
    if (kind === '‡') { v(cross, y, a); h(cross, y + a * 0.35, a * 0.5); h(cross, y - a * 0.35, a * 0.5) } else if (kind === '+') { h(plus, y, a); v(plus, y, a); h(minus, y - a - s * 0.5, s) } else { h(minus, y, a); h(plus, y - s * 1.6, s); v(plus, y - s * 1.6, s) }
  }
  for (const q of [['+', 757, 415, 0.36, 9.5], ['-', 710, 922, 0.42, 9.5], ['-', 398, 380, 0.34, 8.5], ['+', 320, 626, 0.19, 8.5], ['+', 594, 540, 0.13, 7.5], ['-', 638, 764, 0.15, 7.5], ['-', 486, 556, 0.12, 6.5], ['+', 488, 698, 0.11, 6.5], ['+', 577, 618, 0.07, 5.5], ['-', 573, 709, 0.09, 5.5], ['‡', 1102, 672, 0.4, 9.5], ['‡', 160, 507, 0.34, 8.5], ['‡', 767, 673, 0.32, 7.5]]) sign(...q)
  S.segments(plus, { width: 4, color: S.tone(2), parent: G }); S.segments(minus, { width: 4, color: S.tone(6), parent: G }); S.segments(cross, { width: 4, parent: G })
  atlas(S, [['10th OCTAVE', 905, 678, 0.26, 9.5], ['9th OCTAVE', 318, 519, 0.24, 8.5], ['8th', 666, 588, 0.17, 7.5], ['7th', 450, 634, 0.17, 6.5], ['6th', 604, 676, 0.12, 5.5], ['5th', 523, 630, 0.1, 4.5]].map(([s, px, py, h, q]) => ({ s, x: X(px), y: Y(py), z: z(q), h, weight: 700 })), G)
  word('INERTIA LINE', 545, 132, 0.24, 0, { weight: 700 }); word('INERTIA LINE', 545, 1212, 0.24, 0, { weight: 700 })
  word('THE CREATED UNIVERSE IS MIND CONCENTRATED INTO FORM, THEN RELEASED', 625, 62, 0.23); word('CHARGING SYSTEMS CONTRACT, DISCHARGING SYSTEMS EXPAND', 625, 1262, 0.23)
  // the three inner octaves, enlarged: the same line, three half turns
  const I = S.group(); const ix = X(255); const inn = [937, 1008, 878, 1178]; const it = []
  for (let n = 1; n <= 3; n++) {
    const a = inn[n - 1]; const b = inn[n]; const s = n % 2 ? 1 : -1; const r = Math.abs(b - a) * k / 2; const yc = Y((a + b) / 2); const d = b > a ? 1 : -1
    const f = (u, m = 1) => [ix + s * Math.sin(u * PI) * r * m, yc + d * Math.cos(u * PI) * r * m, (4 - n - u) * 0.3]
    S.line(path(60, (u) => f(u)), { colors: path(60, (u) => S.toneAt(u * 8)), width: 4.6, parent: I }); if (n === 1) ball(S, 0.045, f(0), I)
    ball(S, 0.045 + 0.012 * n, f(1), I)
    for (let i = 1; i < 8; i++) it.push(f(i / 8, 1 - 0.07 / r), f(i / 8, 1 + 0.07 / r))
  }
  S.segments(it, { width: 1.8, parent: I }); S.line([[ix, Y(862), 0], [ix, Y(1192), 0]], { width: 1.5 })
  word('1st', 270, 973, 0.11, 0.3, { weight: 700 }); word('2nd', 222, 942, 0.14, 0.2, { weight: 700 }); word('3rd OCTAVE', 330, 1046, 0.15, 0.1, { weight: 700 })
  ;['THE THREE', 'INNER OCTAVES,', 'ENLARGED'].forEach((s, i) => word(s, 148, 1086 + i * 30, 0.16))
  S.line([[62, 1062], [234, 1062], [234, 1170], [62, 1170]].map(([a, b]) => [X(a), Y(b), 0]), { closed: true, width: 1.8 })
  atlas(S, words)
  for (const y of [95, 1238]) S.line([[X(50), Y(y), 0], [X(1200), Y(y), 0]], { width: 1.6 })
  border(S, 1150 * k, 1260 * k, { width: 2.2 })
  S.flow(70, (u, i, o) => { const n = 4 + Math.min(6, Math.floor(u * 7)); o.set(...T[n].at(u * 7 - n + 4)) }, { size: 0.14, speed: 0.012, color: S.tone(2), parent: G })
  return slider(S, 'rise', 0.4, (v) => { G.scale.z = v; I.scale.z = v })
}

export default {
  'u1-15': {
    look: 'paper',
    camera: [1.6, -2.2, 26],
    target: [0, -0.1, 0],
    note: [
      'Russell Periodic Chart No. 1. The elements wind outward from Alphanon in ten half turns, with the inert gases on the level line and the carbon line upright. The rings outside read the same turn as sex, charge, heat, volume, formation, colour, element line and tone.',
      'Rise lifts the spiral into a bowl with the rings standing in steps round it. The ring filter leaves one group of dimensions in full ink.'
    ],
    controls: [
      { k: 'rise', type: 'range', label: 'Rise', min: 0, max: 100, step: 1, value: 15, unit: '%', ends: ['Flat', 'Layered'] },
      { k: 'dims', type: 'choice', label: 'Dimension rings', value: 'all', options: [{ v: 'all', t: 'All rings' }, { v: 'tones', t: 'Spectrum & tones' }, { v: 'form', t: 'Formation & volume' }, { v: 'energy', t: 'Heat & charge' }, { v: 'sex', t: 'Sex & domination' }, { v: 'elements', t: 'Spiral only' }] }
    ],
    build: chartOne
  },
  'u1-56': {
    look: 'paper',
    camera: [1.0, 0.4, 15.6],
    target: [0.05, -0.1, 0],
    note: [
      'Chart No. 2 hangs the ten octaves on one inertia line, each a half circle larger than the last, with the smaller waves running inside it. The inert gases sit in boxes at the crossings. The first three octaves are enlarged at the left.',
      'Russell adds that the octaves are not half circles but ellipsoids, drawn at the upper right. Depth swings both drawings out of the page.'
    ],
    controls: [{ k: 'depth', type: 'range', label: 'Depth', min: 0, max: 100, step: 1, value: 45, unit: '%', ends: ['Flat', 'Ellipsoid'] }],
    build: chartTwo
  },
  'u1-105': {
    look: 'paper',
    camera: [1.6, 1.0, 15.8],
    target: [0, -0.25, 0],
    note: [
      'The ten octaves as one unbroken line. Every octave is a half turn that ends at a black dot, an inert gas, on the inertia line, and the next begins there. Plus stands over minus in the quarter that charges and minus over plus in the quarter that discharges, with the double cross at the crest between.',
      'The three innermost octaves are enlarged at the lower left. Rise lifts the line into a winding stair with the first octave at the top.'
    ],
    controls: [{ k: 'rise', type: 'range', label: 'Rise', min: 0, max: 100, step: 1, value: 40, unit: '%', ends: ['Flat', 'Stair'] }],
    build: chartThree
  }
}
