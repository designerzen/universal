// The Universal One: the octave wheels of the ten-octave cycle (pp. 107-115).
// Each octave is one half-turn, drawn as a semicircle on the vertical line; its two ends are
// the inert gases. Right and left halves alternate. Pages are laid out in the plate's own
// pixels (y down) and turned into units by T.k. In 3D every half-turn rises one landing.
import { vec, zero, arrowOn, THREE, UI } from './kit.js'
import { ELEMENTS } from '../data/elements.js'

const PI = Math.PI
// Where the plate spells a name differently from the table in data/elements.js.
const SAY = { Blackton: 'Blacton', Helenon: 'Helenine', Beryllium: 'Berylium', Dysprosium: 'Disbrossium', Tomium: 'Tomion' }
const MAIN = { '1+': 1, '2+': 2, '3+': 3, 4: 4, '3-': 5, '2-': 6, '1-': 7 }
const el = (oct, key) => ELEMENTS.find((e) => e.oct === oct && e.key === String(key))
const ord = (n) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`
const code = (e) => (e.key === '0' || e.key === '0e' ? `${e.key === '0e' ? 100 : e.oct * 100}=`
  : e.mid ? e.key.replace('-', '−') : `${e.oct * 100 + parseInt(e.key)}${e.key === '4' ? '‡' : e.key.endsWith('-') ? '−' : '+'}`)

// All lettering of a figure on one canvas and one mesh. items: { s, x, y, z, rot, h (em), maxw }
function sheet (S, items, parent) {
  const px = 52; const rowh = Math.round(px * 1.3); const Wd = 2048; const f = `600 ${px}px "${UI}", sans-serif`
  const m = document.createElement('canvas').getContext('2d'); m.font = f
  let x = 0; let y = 0
  const put = items.map((it) => {
    const w = Math.ceil(m.measureText(it.s).width) + 10
    if (x + w > Wd) { x = 0; y += rowh }
    const p = { it, x, y, w }; x += w; return p
  })
  const c = document.createElement('canvas'); c.width = Wd; c.height = y + rowh
  const g = c.getContext('2d'); g.font = f; g.textBaseline = 'middle'; g.fillStyle = S.theme.ink
  const pos = []; const uv = []; const idx = []
  put.forEach(({ it, x: tx, y: ty, w }, i) => {
    g.fillText(it.s, tx + 5, ty + rowh / 2 + 2)
    let h = it.h; const tw = ((w - 10) / px) * h
    if (it.maxw && tw > it.maxw) h *= it.maxw / tw
    const hw = ((w / px) * h) / 2; const hh = (rowh / px) * h / 2; const co = Math.cos(it.rot || 0); const si = Math.sin(it.rot || 0)
    for (const [a, b] of [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]]) pos.push(it.x + a * co - b * si, it.y + a * si + b * co, it.z)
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

// The arc a0-a1 as drawn pieces, leaving out the gaps [centre, half-width] where boxes sit.
function pieces (a0, a1, gaps) {
  const cut = gaps.map(([a, d]) => [a - d, a + d]).sort((p, q) => p[0] - q[0]); const out = []; let at = a0
  for (const [s, e] of cut) { if (s > at + 0.004) out.push([at, Math.min(s, a1)]); at = Math.max(at, e) }
  if (at < a1 - 0.004) out.push([at, a1])
  return out
}
const sample = ([a, b], f) => { const n = Math.max(2, Math.ceil((b - a) / 0.03)); return Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n)) }

function wheel (S, T) {
  const k = T.k; const W = S.group(); const ink = S.theme.ink
  const n0 = T.oct[0][0]; const nO = T.oct.length; const dz = Math.min(3.4 / nO, 1.3)
  const zAt = (n, a) => (n - n0 + a / PI) * dz
  const X = (x) => (x - T.cx) * k; const Y = (y) => (T.cy - y) * k
  const words = []; const boxes = {}; const ticks = {}; const plus = []; const minus = []; const thin = []; const dim = []
  const em = (th, len, s) => Math.min(th * 0.62, (len * 0.92) / (s.length * 0.56))

  // One lettered box centred on c, long axis along `out`; code sits past its outer end.
  function item (c, out, z, o) {
    const L = o.len * k; const H = o.th * k; const [ux, uy] = out; const vx = -uy; const vy = ux
    const q = (a, b) => [c[0] + ux * a + vx * b, c[1] + uy * a + vy * b, z]
    const A = q(-L / 2, -H / 2); const B = q(L / 2, -H / 2); const C = q(L / 2, H / 2); const D = q(-L / 2, H / 2)
    ;(boxes[o.tone] ??= []).push(A, B, B, C, C, D, D, A)
    const f = ux < -1e-6 ? -1 : 1; const rot = Math.atan2(uy * f, ux * f)
    words.push({ s: o.name, x: c[0], y: c[1], z, rot, h: (o.em || em(o.th, o.len, o.name)) * k, maxw: L * 0.94 })
    if (o.code) { const d = (o.len / 2 + 9 + (o.code.length * 0.56 * o.cem) / 2) * k; words.push({ s: o.code, x: c[0] + ux * d, y: c[1] + uy * d, z, rot, h: o.cem * k }) }
    if (o.lost && T.stars) {
      const sx = c[0] - ux * (L / 2 + 16 * k) + vx * (H / 2 + 6 * k); const sy = c[1] - uy * (L / 2 + 16 * k) + vy * (H / 2 + 6 * k); const r = 7 * k
      for (let i = 0; i < 3; i++) { const a = (i * PI) / 3; thin.push([sx + Math.cos(a) * r, sy + Math.sin(a) * r, z], [sx - Math.cos(a) * r, sy - Math.sin(a) * r, z]) }
    }
  }
  const nameOf = (e, s) => (s || SAY[e.name] || e.name).toUpperCase()

  // ---- magnified arc (Figs. of the ninth and tenth octaves): its tones, ticks and the map to the main wheel
  const M = T.mag; let mag = null
  if (M) {
    const sorted = M.items.map((i) => i[1]).sort((a, b) => a - b)
    const e3 = M.items.find((i) => i[0] === '3+'); const th = Math.asin(Math.abs(e3[1] - M.y) / M.R)
    const toMain = (y) => PI / 2 + M.plusDir * (Math.asin((y - M.y) / M.R) / th) * (PI / 8)
    mag = { toMain, th, sorted }
  }

  // ---- octaves
  T.oct.forEach(([n, side, ys, ye], oi) => {
    const yc = (ys + ye) / 2; const R = Math.abs(ye - ys) / 2; const up = ys - yc; const dir = Math.sign(ye - ys)
    const P = (a) => [X(T.lx + side * R * Math.sin(a)), Y(yc + up * Math.cos(a))]
    const out = (a) => [side * Math.sin(a), -(up / R) * Math.cos(a)]
    const gaps = [[0, Math.asin(T.gas[1] / 2 / R)], [PI, Math.asin(T.gas[1] / 2 / R)]]
    const [bl, bt] = T.box
    const mids = ELEMENTS.filter((e) => e.oct === n && e.mid)
    const place = (e, a, len, th, o = {}) => {
      item(P(a), out(a), zAt(n, a), { len, th, tone: e.pos, name: nameOf(e, o.name), code: code(e), cem: o.cem || 25, lost: e.lost && e.name !== 'Unknown', ...o })
      gaps.push([a, (th / 2 + 4) / R])
    }
    for (const e of ELEMENTS.filter((q) => q.oct === n && !q.mid && q.key !== '0' && q.key !== '0e')) place(e, (MAIN[e.key] * PI) / 8, bl, bt)
    if (T.mids === 'boxes') {
      const m = mids.length / 2
      for (const e of mids) {
        const i = e.key.charCodeAt(0) - 65; const d = (71.1 + (84.5 - 71.1) * (i / (m - 1))) * PI / 180
        place(e, e.key.endsWith('+') ? d : PI - d, T.mid[0], T.mid[1], { cem: 17, em: T.mid[1] * 0.64 })
      }
    } else if (mag) {
      const ys2 = M.items.filter((i) => /^[A-M]/.test(i[0])).map((i) => i[1]).concat(M.ticks)
      for (const y of ys2) { const a = mag.toMain(y); const c = P(a); const o = out(a); const z = zAt(n, a); const h = 45 * k; const tn = a < PI / 2 ? 3 : 5
        ;if (Math.abs(a - PI / 2) > (bt / 2 + 6) / R) (ticks[tn] ??= []).push([c[0] - o[0] * h, c[1] - o[1] * h, z], [c[0] + o[0] * h, c[1] + o[1] * h, z]) }
    }
    // ring and chord, drawn between the boxes
    for (const pc of pieces(0, PI, gaps)) S.line(sample(pc, (a) => [...P(a), zAt(n, a)]), { width: 3.4, parent: W })
    const hg = (T.gas[0] / 2) * dir
    S.line([[X(T.lx), Y(ys + hg), zAt(n, 0)], [X(T.lx), Y(ye - hg), zAt(n, PI)]], { width: 1.5, parent: W })
    // quarter-turn marks: the two-bar sign on the chord of the first octave
    if (oi === 0) for (const q of [0.25, 0.75]) for (const dy of [-8, 8]) { const y = ys + (ye - ys) * q + dy; const z = zAt(n, PI * q); dim.push([X(T.lx - 35), Y(y), z], [X(T.lx + 35), Y(y), z]) }
    // the octave's own line, its caption and the double-bar sign beside the fourth tone
    const zc = zAt(n, PI / 2); const inner = R - bl / 2; const cap = `${ord(n)} OCTAVE`; const ce = Math.min(24, (inner * 0.55) / (cap.length * 0.6)); const cw = cap.length * 0.6 * ce
    if (oi < 2) {
      const mid = inner * 0.5 - 14
      dim.push([X(T.lx), Y(yc), zc], [X(T.lx + side * (mid - cw / 2)), Y(yc), zc], [X(T.lx + side * (mid + cw / 2)), Y(yc), zc], [X(T.lx + side * (inner + 2)), Y(yc), zc])
      words.push({ s: cap, x: X(T.lx + side * mid), y: Y(yc), z: zc, rot: 0, h: ce * k })
      const sx = T.lx + side * (inner - 26)
      thin.push([X(sx), Y(yc - 38), zc], [X(sx), Y(yc + 38), zc], [X(sx - 20), Y(yc - 11), zc], [X(sx + 20), Y(yc - 11), zc], [X(sx - 20), Y(yc + 11), zc], [X(sx + 20), Y(yc + 11), zc])
    } else words.push({ s: cap, x: X(T.lx + side * (R - bl * 0.15 - cw / 2)), y: Y(yc - bt * 1.2), z: zc, rot: 0, h: ce * k })
    // big signs in the half-disc: a plus over a bar near the start, a bar over a plus near the end
    const arm = oi < 2 ? 0.14 * R : Math.min(0.12 * R, 50); const rs = oi < 2 ? 0.47 * R : (Math.abs(T.oct[oi - 2][3] - T.oct[oi - 2][2]) * 0.4 + R * 0.6)
    ;[[PI * 0.31, 1], [PI * 0.69, -1]].forEach(([a, s]) => {
      const c = [X(T.lx + side * rs * Math.sin(a)), Y(yc + (rs / R) * up * Math.cos(a))]; const z = zAt(n, a); const pl = s * arm * 0.6; const mn = -s * arm * 0.95
      plus.push([c[0] - arm * k, c[1] + pl * k, z], [c[0] + arm * k, c[1] + pl * k, z], [c[0], c[1] + (pl - arm) * k, z], [c[0], c[1] + (pl + arm) * k, z])
      minus.push([c[0] - arm * k, c[1] + mn * k, z], [c[0] + arm * k, c[1] + mn * k, z])
    })
  })

  // ---- inert gases: boxes on the vertical line, each a landing
  const gl = [[el(n0, '0'), T.oct[0][2], 0]]
  T.oct.forEach(([n, , , ye]) => gl.push([n === 10 ? el(10, '0e') : el(n + 1, '0'), ye, n - n0 + 1]))
  for (const [e, y, s] of gl) {
    const z = s * dz; const top = Y(y) > 0
    item([X(T.lx), Y(y)], [0, 1], z, { len: T.gas[0], th: T.gas[1], tone: 0, name: nameOf(e), code: null, lost: e.lost && T.stars })
    words.push({ s: code(e), x: X(T.lx), y: Y(y) + (top ? 1 : -1) * (T.gas[0] / 2 + 20) * k, z, rot: 0, h: 24 * k })
    const p = S.plane((T.gas[1] + 70) * k, (T.gas[0] + 30) * k, { opacity: 0.07, parent: W }); p.position.set(X(T.lx), Y(y), z - 0.01)
  }

  // ---- magnified arc, with its arrows to the main wheel
  if (M) {
    const [n, side] = T.oct[0]; const cxm = M.x - M.bulge * M.R
    const ay = (y) => Math.asin((y - M.y) / M.R)
    const PM = (t) => [X(cxm + M.bulge * M.R * Math.cos(t)), Y(M.y + M.R * Math.sin(t))]
    const OM = (t) => [M.bulge * Math.cos(t), -Math.sin(t)]
    const ZM = (y) => zAt(n, mag.toMain(y))
    const at = {}; const gaps = []
    M.items.forEach(([key, y, nm], i) => {
      const e = el(n, key); const big = ['3+', '4', '3-'].includes(key); const t = ay(y)
      const gap = Math.min(...mag.sorted.filter((v) => v !== y).map((v) => Math.abs(v - y)))
      const th = big ? 46 : nm === 'X' ? 24 : Math.min(30, Math.max(16, gap * 0.9)); const len = big ? 190 : nm === 'X' ? 26 : 145
      item(PM(t), OM(t), ZM(y), { len, th, tone: e.pos, name: nameOf(e, nm), code: nm === 'X' ? 'E−' : code(e), cem: big ? 25 : 17, lost: e.lost && e.name !== 'Unknown', em: nm === 'X' ? 22 : undefined })
      gaps.push([t, (th / 2 + 3) / M.R]); at[key] = { t, len }
    })
    const ts = M.items.map((i) => ay(i[1]))
    for (const pc of pieces(Math.min(...ts) - 0.03, Math.max(...ts) + 0.03, gaps)) S.line(sample(pc, (t) => [...PM(t), ZM(M.y + M.R * Math.sin(t))]), { width: 3.4, parent: W })
    for (const y of M.ticks) { const t = ay(y); const c = PM(t); const o = OM(t); const h = 40 * k; const z = ZM(y); (ticks[(y < M.y) === (M.plusDir > 0) ? 3 : 5] ??= []).push([c[0] - o[0] * h, c[1] - o[1] * h, z], [c[0] + o[0] * h, c[1] + o[1] * h, z]) }
    // arrows: from the main tone's outer end to the inner end of its magnified twin
    const [, , ys, ye] = T.oct[0]; const yc = (ys + ye) / 2; const R = Math.abs(ye - ys) / 2; const up = ys - yc
    for (const [key, p1, p2] of M.arrows) {
      const a = key === '4' ? PI / 2 : key === '3+' ? (3 * PI) / 8 : (5 * PI) / 8
      const c = [X(T.lx + side * R * Math.sin(a)), Y(yc + up * Math.cos(a))]; const o = [side * Math.sin(a), -(up / R) * Math.cos(a)]
      const t = at[key].t; const cm = PM(t); const om = OM(t); const z = zAt(n, a)
      const A = [c[0] + o[0] * (T.box[0] / 2 + p1) * k, c[1] + o[1] * (T.box[0] / 2 + p1) * k, z]
      const B = [cm[0] - om[0] * (at[key].len / 2 + p2) * k, cm[1] - om[1] * (at[key].len / 2 + p2) * k, z]
      arrowOn(S, [A, B], { both: true, head: 0.17, width: 1.5, parent: W })
    }
  }

  // ---- lettering, zero signs and the batches of lines
  const zEnd = T.oct.length * dz
  for (const [s, x, y, h, end] of T.deco || []) words.push({ s, x: X(x), y: Y(y), z: end ? zEnd : 0, rot: 0, h: h * k })
  for (const [x, y, size, end] of T.zeros || []) zero(S, vec(X(x), Y(y), end ? zEnd : 0), { size, parent: W })
  sheet(S, words, W)
  for (const [t, pts] of Object.entries(boxes)) S.segments(pts, { color: S.tone(+t), width: 2.4, parent: W })
  for (const [t, pts] of Object.entries(ticks)) S.segments(pts, { color: S.tone(+t), width: 1.5, parent: W })
  if (plus.length) S.segments(plus, { color: S.tone(2), width: 3.4, parent: W })
  if (minus.length) S.segments(minus, { color: S.tone(6), width: 3.4, parent: W })
  if (thin.length) S.segments(thin, { color: ink, width: 1.4, parent: W })
  if (dim.length) S.segments(dim, { color: ink, width: 1.8, parent: W })

  // ---- the Rise control squeezes the stair flat; the group is kept centred in depth
  const half = (nO * dz) / 2; let tgt = 0.5; let cur = tgt; let shown = -1
  const apply = (r) => { W.scale.z = Math.max(r, 0.001); W.position.z = -half * Math.max(r, 0.001) }
  apply(cur); shown = cur
  return {
    set (key, v) { if (key === 'rise') tgt = v / 100 },
    update (t, dt) { cur = S.ease(cur, tgt, dt, 4); if (Math.abs(cur - tgt) < 0.001) cur = tgt; if (cur !== shown) { shown = cur; apply(cur) } }
  }
}

const plate = (T, note) => {
  const D = Math.max((T.view[1] * T.k) / 0.69, (T.view[0] * T.k) / (0.69 * 1.27)) * 1.08
  return {
    camera: [D * 0.26, D * 0.16, D * 0.95], target: [0, 0, 0], note,
    controls: [{ k: 'rise', type: 'range', label: 'Rise', min: 0, max: 100, step: 1, value: 50, unit: '%', ends: ['Flat', 'Stair'] }],
    build: (S) => wheel(S, T)
  }
}

export default {
  'u1-107': plate({
    k: 0.0045, cx: 850, cy: 1000, lx: 895, view: [1380, 1480], stars: true,
    oct: [[1, 1, 790, 1415], [2, -1, 1415, 585], [3, 1, 585, 1615], [4, -1, 1615, 375]],
    box: [180, 46], gas: [185, 40],
    deco: [['ABSOLUTE', 820, 738, 24], ['THE BEGINNING', 690, 790, 24], ['* undiscovered, placed by Russell', 360, 1735, 20]], zeros: [[838, 790, 0.3]]
  }, ['The first four octaves as Russell printed them. Each half-turn runs from one inert gas on the vertical line to the next, and the octaves nest like rings, starting from Alphanon, his beginning.', 'Stars mark elements he held to be undiscovered. Here each half-turn rises one landing, so the four octaves climb as a stair. Slide Rise to zero to flatten it to the printed plate.']),

  'u1-109': plate({
    k: 0.0048, cx: 855, cy: 930, lx: 925, view: [1250, 1300], stars: true,
    oct: [[4, -1, 1250, 740], [5, 1, 740, 1460], [6, -1, 1460, 410]],
    box: [165, 40], gas: [180, 38],
    deco: [['* undiscovered, placed by Russell', 380, 1505, 20]]
  }, ['Octaves four to six. Hydrogen opens the fourth octave and helium closes it, so the known elements begin on the fifth ring. Russell puts his unknown companions on the fourth.', 'Rise lifts each half-turn one landing above the last, with the inert gases as the landings.']),

  'u1-111': plate({
    k: 0.0048, cx: 820, cy: 945, lx: 900, view: [1250, 1520],
    oct: [[7, 1, 728, 1500], [8, -1, 1500, 385]],
    box: [165, 34], gas: [175, 36], mids: 'boxes', mid: [140, 21],
    deco: [['INERTIA LINE', 890, 232, 24, 1]]
  }, ['The seventh and eighth octaves. At the crest of each, Russell says, opposition forms ten mid-tones, which crowd round cobalt and rhodium.', 'Metals sit on the plus side of the fourth tone and metalloids on the minus side. Raise the stair to see each crowd stand on its own landing.']),

  'u1-113': plate({
    k: 0.0042, cx: 800, cy: 1067, lx: 190, view: [1330, 1720],
    oct: [[9, 1, 427, 1675]],
    box: [170, 40], gas: [175, 36], mids: 'ticks',
    mag: {
      x: 1330, y: 1070, R: 1355, bulge: 1, plusDir: 1,
      items: [['3+', 300], ['A+', 395], ['B+', 540], ['C+', 665], ['D+', 780], ['E+', 815], ['F+', 840], ['G+', 880], ['H+', 910], ['I+', 940], ['J+', 962], ['K+', 985], ['L+', 1004], ['M+', 1026], ['4', 1068],
        ['L-', 1100, 'Unknown'], ['K-', 1128], ['J-', 1155], ['I-', 1178], ['H-', 1200], ['G-', 1232], ['F-', 1255], ['E-', 1292, 'X'], ['D-', 1352], ['C-', 1488], ['B-', 1630], ['A-', 1750], ['3-', 1840]],
      ticks: [], arrows: [['3+', 95, 25], ['4', 55, 45], ['3-', 95, 25]]
    }
  }, ['The ninth octave. Its many mid-tones are drawn as ticks on the main arc and named only on the second, magnified arc beside it.', 'Arrows join the three main tones to their enlargements. The plate shows one unknown where the table has two, marked L and M.']),

  'u1-115': plate({
    k: 0.0042, cx: 835, cy: 1110, lx: 1432, view: [1400, 1820], stars: true,
    oct: [[10, -1, 1800, 452]],
    box: [170, 40], gas: [165, 34], mids: 'ticks',
    mag: {
      x: 270, y: 1135, R: 1307, bulge: -1, plusDir: -1,
      items: [['3-', 440], ['A-', 535], ['B-', 650], ['C-', 765], ['D-', 885], ['E-', 1010], ['4', 1135], ['E+', 1255], ['D+', 1385], ['C+', 1495], ['B+', 1620], ['A+', 1740], ['3+', 1830]],
      ticks: [858, 940, 955, 970, 1040, 1048, 1056, 1064, 1072, 1080, 1088, 1096, 1104, 1165, 1173, 1181, 1189, 1197, 1205, 1213, 1221, 1229, 1300, 1312, 1324, 1405, 1417, 1429],
      arrows: [['3-', 95, 25], ['3+', 95, 25]]
    },
    deco: [['ABSOLUTE', 1440, 297, 24, 1], ['THE', 1510, 392, 26, 1], ['END', 1510, 522, 26, 1]], zeros: [[1535, 297, 0.26, 1], [1510, 460, 0.34, 1]]
  }, ['The tenth octave closes the cycle. Its last tones are the overlapping negative reactions of the first octave, so the end meets the beginning at zero.', 'The magnified arc names the mid-tones and shows tick bundles where Russell says an unknown number of extra vortices form. Rise lifts the last half-turn off the page.'])
}
