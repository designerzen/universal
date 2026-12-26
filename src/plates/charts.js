// The Universal One: the three master periodic chart plates (scan pp. 15, 56, 105).
// u1-15: Russell Periodic Chart No. 1 (circular spiral with all concentric dimension rings).
// u1-56: Chart No. 2 (ten octaves of integrating light, with nested harmonic waves and insets).
// u1-105: The ten-octave spiral cycle (with polarity signs and enlarged inner-octave inset).
import { TAU, lerp, vec, THREE, path, arc, flat, border, zero, UI } from './kit.js'
import { ELEMENTS, OCTAVES } from '../data/elements.js'
import { periodicDimensions } from '../periodicRings.js'

const PI = Math.PI
const pol = (r, a, z = 0) => [Math.cos(a) * r, Math.sin(a) * r, z]

// Single-atlas crisp text mesh for dense chart lettering (same pattern as octaves.js).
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
  const c = document.createElement('canvas'); c.width = Wd; c.height = Math.max(rowh, y + rowh)
  const g = c.getContext('2d'); g.textBaseline = 'middle'
  const pos = []; const uv = []; const idx = []
  put.forEach(({ it, x: tx, y: ty, w }, i) => {
    g.font = f(it.weight); g.fillStyle = it.color || S.theme.ink
    g.fillText(it.s, tx + 5, ty + rowh / 2 + 1)
    let h = it.h; const tw = ((w - 10) / px) * h
    if (it.maxw && tw > it.maxw) h *= it.maxw / tw
    const hw = ((w / px) * h) / 2; const hh = (rowh / px) * h / 2
    const co = Math.cos(it.rot || 0); const si = Math.sin(it.rot || 0)
    const ox = it.align === 'left' ? hw : it.align === 'right' ? -hw : 0
    for (const [a, b] of [[-hw + ox, -hh], [hw + ox, -hh], [hw + ox, hh], [-hw + ox, hh]]) {
      pos.push(it.x + a * co - b * si, it.y + a * si + b * co, it.z || 0)
    }
    uv.push(tx / Wd, 1 - (ty + rowh) / c.height, (tx + w) / Wd, 1 - (ty + rowh) / c.height, (tx + w) / Wd, 1 - ty / c.height, tx / Wd, 1 - ty / c.height)
    idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3)
  })
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geo.setIndex(idx)
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide }))
  mesh.renderOrder = 8; mesh.frustumCulled = false
  return S.add(mesh, parent)
}

// ===================================================================== u1-15
// Russell Periodic Chart No. 1 ("Periodicity is an absolute characteristic of
// all phenomena of nature", scan p. 15).
function buildChart1 (S) {
  const root = S.group()
  const spiralG = S.group(root)
  const ink = S.theme.ink
  const red = S.tone(2); const blue = S.tone(6)

  // Spiral geometry: 10 half-turns (5 full rotations), starting from Alphanon at center
  // and ending at Omeganon on the far left of the Inertia Line, matching periodicity.png:
  // odd octaves (1,3,5,7,9) run counter-clockwise through the bottom (Carbon at 270°);
  // even octaves (2,4,6,8,10) run counter-clockwise through the top (Silicon at 90°).
  const rIn = 4.95
  const R = 8.45
  const spiralAt = (oct, f) => {
    const q = oct - 1 + f // 0 .. 10
    const a = PI + q * PI // starts at left/center -> bottom (odd) -> right (Betanon, Hydron, Neon, Krypton, Niton) -> top (even) -> left (Omeganon)
    const r = q === 0 ? 0 : 0.48 + q * 0.435
    const z = q * 0.24
    return { x: Math.cos(a) * r, y: Math.sin(a) * r, z, a, r, q }
  }

  // Draw the ten-octave spiral ribbon, coloured along each octave
  for (const o of OCTAVES) {
    const n = 56
    const pts = path(n, (u) => { const p = spiralAt(o.n, u); return [p.x, p.y, p.z] })
    const cols = path(n, (u) => S.toneAt(u * 8))
    S.line(pts, { colors: cols, width: 2.6, parent: spiralG })
  }

  // Place every element along the spiral with radial lettering & inert-gas rings
  const words = []
  const dotPts = []
  const gasG = S.group(spiralG)
  for (const e of ELEMENTS) {
    const p = spiralAt(e.oct, e.f)
    const isGas = e.key === '0' || e.key === '0e'
    if (isGas) {
      const gr = e.key === '0' && e.oct === 1 ? 0.36 : e.key === '0e' ? 0.4 : 0.25
      const disc = S.add(new THREE.Mesh(new THREE.CircleGeometry(gr, 32), new THREE.MeshBasicMaterial({ color: S.theme.bg, side: THREE.DoubleSide })), gasG)
      disc.position.set(p.x, p.y, p.z + 0.005)
      S.line(arc(gr, 0, TAU, { n: 36, c: [p.x, p.y, p.z + 0.015] }), { width: 1.9, color: ink, parent: gasG })
      const lbl = e.key === '0e' ? 'OMEGANON' : e.name.toUpperCase()
      words.push({ s: lbl, x: p.x, y: p.y, z: p.z + 0.025, h: gr * 0.44, maxw: gr * 1.82, weight: 700 })
      if (e.key === '0' && e.oct === 1) {
        words.push({ s: 'ABSOLUTE ZERO', x: 0, y: 0.2, z: 0.03, h: 0.11, weight: 600, color: S.theme.dim })
        words.push({ s: 'IN MASS, TEMP. & INERTIA', x: 0, y: -0.2, z: 0.03, h: 0.095, weight: 500, color: S.theme.dim })
      }
      if (e.key === '0e') {
        words.push({ s: 'WHICH IS ALPHANON', x: p.x, y: p.y - 0.15, z: p.z + 0.025, h: 0.085, maxw: gr * 1.7, weight: 500 })
        words.push({ s: 'THE END WHICH IS', x: p.x + 0.15, y: p.y - 0.56, z: p.z + 0.025, h: 0.11, weight: 600, color: S.theme.dim })
        words.push({ s: 'THE BEGINNING', x: p.x + 0.15, y: p.y - 0.7, z: p.z + 0.025, h: 0.11, weight: 600, color: S.theme.dim })
      }
    } else {
      // Radial spoke tick & element name aligned along radius
      const ca = Math.cos(p.a); const sa = Math.sin(p.a)
      const tick = e.mid ? 0.07 : 0.12
      dotPts.push([p.x - ca * tick, p.y - sa * tick, p.z + 0.01], [p.x + ca * tick, p.y + sa * tick, p.z + 0.01])
      // Keep text readable (never upside down)
      const flip = ca < -0.05
      const rot = Math.atan2(sa, ca) + (flip ? PI : 0)
      const off = e.mid ? (e.many ? 0.16 : 0.2) : 0.22
      const h = e.mid ? (e.many ? 0.095 : 0.115) : 0.135
      const label = (e.lost && e.name !== 'Unknown' ? '*' : '') + e.name.toUpperCase()
      const rx = p.x + ca * off; const ry = p.y + sa * off
      words.push({ s: label, x: rx, y: ry, z: p.z + 0.02, rot, h, maxw: 0.62, align: flip ? 'right' : 'left', color: e.pos === 4 ? S.tone(4) : e.pos < 4 ? red : blue, weight: e.pos === 4 ? 700 : 600 })
    }
  }
  S.segments(dotPts, { width: 1.5, color: ink, parent: spiralG })
  atlas(S, words, spiralG)

  // All concentric dimension rings wrapping the spiral
  const dims = periodicDimensions(S, { rIn, R, parent: root, full: true })
  flat(S, 'PERIODICITY IS AN ABSOLUTE CHARACTERISTIC OF ALL PHENOMENA OF NATURE', { pos: [0, R + 1.05, 0], size: 0.34, weight: 600, parent: root })

  const FOCUS = {
    all: null,
    elements: [],
    tones: ['tones', 'lines', 'spec'],
    form: ['form', 'volume'],
    energy: ['heat', 'charge'],
    sex: ['sex', 'dom']
  }
  const layerOrder = ['dom', 'sex', 'charge', 'heat', 'volume', 'form', 'spec', 'lines', 'tones']

  let riseT = 0.25; let riseC = 0.25; let focus = 'all'; let appliedR = -1
  const applyRise = (v) => {
    const s = Math.max(v, 0.001)
    spiralG.scale.z = s
    spiralG.position.z = -1.2 * s
    layerOrder.forEach((lk, i) => { dims.layers[lk].position.z = (-0.5 + i * 0.14) * v })
  }
  applyRise(riseC); appliedR = riseC

  return {
    set (k, v) {
      if (k === 'rise') riseT = v / 100
      if (k === 'dims') {
        focus = v
        const keep = FOCUS[focus]
        for (const [lk, grp] of Object.entries(dims.layers)) {
          const on = !keep || keep.includes(lk)
          S.fade(grp, on ? 1 : 0.12)
        }
      }
    },
    update (t, dt) {
      riseC = S.ease(riseC, riseT, dt, 5)
      if (Math.abs(riseC - riseT) < 0.001) riseC = riseT
      if (riseC !== appliedR) { appliedR = riseC; applyRise(riseC) }
    }
  }
}

// ===================================================================== u1-56
// Chart No. 2: Ten octaves of integrating light, one octave within the other (scan p. 56).
function buildChart2 (S) {
  const root = S.group()
  const ink = S.theme.ink; const dim = S.theme.dim; const line = S.theme.line
  const wr = (n) => [0, 0.24, 0.28, 0.34, 0.42, 0.56, 0.68, 0.94, 1.04, 1.48, 1.24][n]
  const wy = (n) => { let y = 0; for (let i = 1; i < n; i++) y += 2 * wr(i); return y }
  const totalH = wy(11)
  const y0 = 4.6; const yScale = 9.0 / totalH

  // Central inertia line
  S.line([[0, y0 + 0.35, 0], [0, y0 - totalH * yScale - 0.35, 0]], { width: 1.8, color: ink, parent: root })
  flat(S, 'INERTIA LINE', { pos: [0, y0 + 0.58, 0], size: 0.22, weight: 600, parent: root })
  flat(S, 'INERTIA LINE', { pos: [0, y0 - totalH * yScale - 0.56, 0], size: 0.22, weight: 600, parent: root })

  const waveCurves = []
  const words = []
  const nestedSegs = []

  // Main ten-octave serpentine wave with nested harmonic loops
  for (const o of OCTAVES) {
    const r = wr(o.n); const yc = y0 - (wy(o.n) + r) * yScale; const ry = r * yScale; const rx = r * 1.15
    const s = o.n % 2 ? -1 : 1 // odd octaves swing left, even octaves swing right (matching p. 56)
    const n = 44
    const pts = path(n, (u) => { const a = u * PI; return vec(s * Math.sin(a) * rx, yc + Math.cos(a) * ry, 0) })
    const l = S.line(pts, { colors: path(n, (u) => S.toneAt(u * 8)), width: 3.0, parent: root })
    waveCurves.push({ o, rx, ry, yc, s, n, pts, l })
    // Inner nested circles ("one octave within the other")
    for (let k = 1; k <= Math.min(3, Math.floor(o.n / 2)); k++) {
      const f = 1 - k * 0.24
      for (let i = 0; i < 36; i++) {
        const a0 = (i / 36) * TAU; const a1 = ((i + 1) / 36) * TAU
        nestedSegs.push([Math.cos(a0) * rx * f * 0.48, yc + Math.sin(a0) * ry * f * 0.9, -0.05], [Math.cos(a1) * rx * f * 0.48, yc + Math.sin(a1) * ry * f * 0.9, -0.05])
      }
    }
    // Octave label beside crest
    words.push({ s: `${o.n}${o.n === 1 ? 'ST' : o.n === 2 ? 'ND' : o.n === 3 ? 'RD' : 'TH'} OCTAVE`, x: s * (rx + 0.85), y: yc, z: 0.02, h: 0.16, weight: 700, align: s < 0 ? 'right' : 'left' })
    // Master inert gas dot on the inertia line
    const gy = y0 - wy(o.n) * yScale
    S.solid(new THREE.SphereGeometry(0.08, 12, 10), { color: ink, parent: root }).position.set(0, gy, 0.03)
    const gas = ELEMENTS.find((e) => e.oct === o.n && e.key === '0')
    if (o.n >= 4) words.push({ s: gas.name.toUpperCase(), x: -s * 1.15, y: gy, z: 0.03, h: 0.14, weight: 700, align: -s > 0 ? 'left' : 'right' })
  }
  S.solid(new THREE.SphereGeometry(0.09, 12, 10), { color: ink, parent: root }).position.set(0, y0 - totalH * yScale, 0.03)
  words.push({ s: '*OMEGANON*', x: -1.35, y: y0 - totalH * yScale + 0.05, z: 0.03, h: 0.14, weight: 700, align: 'right' })
  S.segments(nestedSegs, { width: 0.9, color: line, opacity: 0.55, parent: root })

  // Element ticks & key element labels on octaves 5–10
  const tickSegs = []
  for (const e of ELEMENTS) {
    if (e.oct < 5 || e.key === '0' || e.key === '0e') continue
    const r = wr(e.oct); const yc = y0 - (wy(e.oct) + r) * yScale; const ry = r * yScale; const rx = r * 1.15
    const s = e.oct % 2 ? -1 : 1; const a = e.f * PI
    const px = s * Math.sin(a) * rx; const py = yc + Math.cos(a) * ry
    tickSegs.push([px - s * 0.08, py, 0.02], [px + s * 0.08, py, 0.02])
    if (!e.mid || e.key === 'E+' || e.key === 'A+' || e.key === 'A-' || e.key === 'D-') {
      const nearEnd = e.key === '1+' || e.key === '1-'
      words.push({ s: e.name.toUpperCase(), x: px + s * (nearEnd ? 0.34 : 0.22), y: py + (e.key === '1+' ? -0.06 : e.key === '1-' ? 0.06 : 0), z: 0.03, h: e.mid ? 0.095 : 0.11, weight: e.pos === 4 ? 700 : 500, align: s < 0 ? 'right' : 'left', color: e.pos === 4 ? S.tone(4) : ink })
    }
  }
  S.segments(tickSegs, { width: 1.4, color: ink, parent: root })

  // ---- Left inset: Enlarged diagram of the first three octaves
  const leftG = S.group(root); leftG.position.set(-4.35, 1.85, 0)
  S.line([[0, 2.3, 0], [0, -2.5, 0]], { width: 1.4, color: ink, parent: leftG })
  flat(S, 'INERTIA LINE', { pos: [0, 2.5, 0], size: 0.17, weight: 600, parent: leftG })
  const lr = [0.55, 0.72, 0.95]
  let ly = 2.0
  lr.forEach((r, idx) => {
    const yc = ly - r; const s = idx % 2 ? 1 : -1
    S.line(path(32, (u) => { const a = u * PI; return [s * Math.sin(a) * r, yc + Math.cos(a) * r, 0] }), { width: 2.2, colors: path(32, (u) => S.toneAt(u * 8)), parent: leftG })
    S.line(arc(r * 0.92, 0, TAU, { n: 40, c: [0, yc, -0.02] }), { width: 0.9, color: line, opacity: 0.6, parent: leftG })
    S.solid(new THREE.SphereGeometry(0.06, 10, 8), { color: ink, parent: leftG }).position.set(0, ly, 0.02)
    flat(S, `${idx + 1}${idx === 0 ? 'st' : idx === 1 ? 'nd' : 'rd'}`, { pos: [s * (r * 0.5), yc, 0.02], size: 0.14, color: dim, parent: leftG })
    ly -= 2 * r
  })
  S.solid(new THREE.SphereGeometry(0.06, 10, 8), { color: ink, parent: leftG }).position.set(0, ly, 0.02)
  flat(S, 'ENLARGED FIRST 3 OCTAVES', { pos: [0, -2.85, 0], size: 0.16, weight: 600, color: dim, parent: leftG })

  // ---- Upper-right inset: Ellipsoid view ("The octaves are ellipsoids")
  const rightG = S.group(root); rightG.position.set(4.3, 2.45, 0)
  S.line([[0, 1.9, 0], [0, -2.1, 0]], { width: 1.4, color: ink, parent: rightG })
  flat(S, 'INERTIA LINE', { pos: [0, 2.1, 0], size: 0.17, weight: 600, parent: rightG })
  for (let i = 0; i < 9; i++) {
    const y = 1.65 - i * 0.42; const rx = 0.25 + i * 0.22; const s = i % 2 ? 1 : -1
    S.line(path(32, (u) => { const a = u * PI; return [s * Math.sin(a) * rx, y - (1 - Math.cos(a)) * 0.21, Math.sin(a) * rx * 0.32] }), { width: 1.8, color: i % 2 ? S.tone(6) : S.tone(2), parent: rightG })
  }
  flat(S, 'OCTAVES ARE ELLIPSOIDS', { pos: [0, -2.4, 0], size: 0.16, weight: 600, color: dim, parent: rightG })

  atlas(S, words, root)
  border(S, 11.8, 10.6, { z: -0.15, parent: root })

  let depT = 0.45; let depC = 0.45; let shown = -1
  const applyDepth = (d) => {
    for (const c of waveCurves) {
      c.pts.forEach((p, i) => {
        const a = (i / c.n) * PI
        p.set(c.s * Math.sin(a) * c.rx, c.yc + Math.cos(a) * c.ry, Math.sin(a) * c.rx * 0.55 * d * (c.o.n % 4 < 2 ? 1 : -1))
      })
      S.setLine(c.l, c.pts, c.pts.map((_, i) => S.toneAt((i / c.n) * 8)))
    }
  }
  applyDepth(depC); shown = depC

  return {
    set (k, v) { if (k === 'depth') depT = v / 100 },
    update (t, dt) {
      depC = S.ease(depC, depT, dt, 5)
      if (Math.abs(depC - depT) < 0.001) depC = depT
      if (depC !== shown) { shown = depC; applyDepth(depC) }
    }
  }
}

// ===================================================================== u1-105
// Diagram of the ten-octave cycle of integrating and disintegrating light units (scan p. 105).
function buildChart3 (S) {
  const root = S.group()
  const spiralG = S.group(root)
  const ink = S.theme.ink; const red = S.tone(2); const blue = S.tone(6)

  // Vertical inertia line
  S.line([[0, 4.45, 0], [0, -4.45, 0]], { width: 1.7, color: ink, parent: root })
  flat(S, 'INERTIA LINE', { pos: [0, 4.7, 0], size: 0.24, weight: 600, parent: root })
  flat(S, 'INERTIA LINE', { pos: [0, -4.7, 0], size: 0.24, weight: 600, parent: root })

  // Ten alternating semicircles of growing radius about the vertical axis, matching p. 105
  // Radii increase exponentially from octave 1 (tiny center) to octave 10 (outer right half)
  const radii = [0.06, 0.1, 0.16, 0.26, 0.42, 0.68, 1.08, 1.65, 2.55, 3.9]
  let yCur = 0
  const ticks = []; const plusSegs = []; const minusSegs = []; const crestSegs = []
  const drawSign = (arr, cx, cy, z, arm, isPlus) => {
    arr.push([cx - arm, cy, z], [cx + arm, cy, z])
    if (isPlus) arr.push([cx, cy - arm, z], [cx, cy + arm, z])
  }

  radii.forEach((R, idx) => {
    const oct = idx + 1
    const side = oct % 2 ? -1 : 1 // 9th left, 10th right (matching p. 105!)
    const dir = oct % 2 ? -1 : 1  // top-to-bottom on odd, bottom-to-top on even
    const yc = yCur + dir * R * 0.18
    const ys = yc - dir * R; const ye = yc + dir * R
    const z0 = idx * 0.22; const z1 = (idx + 1) * 0.22
    const P = (a) => [side * Math.sin(a) * R, yc - dir * Math.cos(a) * R, lerp(z0, z1, a / PI)]
    S.line(path(44, (u) => P(u * PI)), { colors: path(44, (u) => S.toneAt(u * 8)), width: oct >= 7 ? 3.0 : 2.0, parent: spiralG })
    // Inert gas dot on vertical axis
    S.solid(new THREE.SphereGeometry(oct >= 7 ? 0.11 : 0.06, 12, 10), { color: ink, parent: spiralG }).position.set(0, ye, z1)
    // Tone ticks along arc
    const nTicks = oct >= 9 ? 17 : 7
    for (let k = 1; k <= nTicks; k++) {
      const a = (k / (nTicks + 1)) * PI
      const p = P(a); const ox = side * Math.sin(a); const oy = -dir * Math.cos(a); const tl = oct >= 8 ? 0.13 : 0.07
      ticks.push([p[0] - ox * tl, p[1] - oy * tl, p[2]], [p[0] + ox * tl, p[1] + oy * tl, p[2]])
    }
    // Polarity signs inside the larger half-discs (octaves 6–10)
    if (oct >= 6) {
      const arm = Math.min(0.42, R * 0.12)
      const zc = (z0 + z1) / 2
      // Charging quarter: big + over -
      const p1 = P(PI * 0.28)
      drawSign(plusSegs, p1[0] * 0.56, yc + (p1[1] - yc) * 0.56 + arm * 0.3, zc, arm, true)
      drawSign(minusSegs, p1[0] * 0.56, yc + (p1[1] - yc) * 0.56 - arm * 0.85, zc, arm * 0.55, false)
      // Discharging quarter: big - over +
      const p2 = P(PI * 0.72)
      drawSign(minusSegs, p2[0] * 0.56, yc + (p2[1] - yc) * 0.56 + arm * 0.35, zc, arm, false)
      drawSign(plusSegs, p2[0] * 0.56, yc + (p2[1] - yc) * 0.56 - arm * 0.65, zc, arm * 0.5, true)
      // Crest double-cross ‡
      const pc = P(PI / 2); const cx = pc[0] + side * (arm * 1.1)
      crestSegs.push([cx, pc[1] - arm, zc], [cx, pc[1] + arm, zc], [cx - arm * 0.55, pc[1] - arm * 0.35, zc], [cx + arm * 0.55, pc[1] - arm * 0.35, zc], [cx - arm * 0.55, pc[1] + arm * 0.35, zc], [cx + arm * 0.55, pc[1] + arm * 0.35, zc])
      if (oct >= 8) flat(S, `${oct}th OCTAVE`, { pos: [side * R * 0.72, yc, zc + 0.02], size: Math.min(0.24, R * 0.11), weight: 600, parent: spiralG })
    }
    yCur = yc
  })

  S.segments(ticks, { width: 1.4, color: ink, parent: spiralG })
  S.segments(plusSegs, { width: 2.8, color: red, parent: spiralG })
  S.segments(minusSegs, { width: 2.8, color: blue, parent: spiralG })
  S.segments(crestSegs, { width: 2.2, color: S.tone(4), parent: spiralG })

  // Bottom-left inset: Enlarged diagram of the three inner octave constants
  const ins = S.group(root); ins.position.set(-3.1, -2.55, 0)
  S.line([[0, 1.15, 0], [0, -1.25, 0]], { width: 1.2, color: ink, parent: ins })
  ;[[0.22, 1, 0.25, '1st'], [0.45, -1, 0.05, '2nd'], [0.85, 1, -0.15, '3rd OCTAVE']].forEach(([r, s, yc, lbl]) => {
    S.line(path(28, (u) => [s * Math.sin(u * PI) * r, yc + Math.cos(u * PI) * r, 0]), { width: 2.0, color: ink, parent: ins })
    flat(S, lbl, { pos: [s * r * 0.52, yc, 0.02], size: 0.14, weight: 600, parent: ins })
  })
  flat(S, 'ENLARGED 3 INNER OCTAVES', { pos: [0, -1.55, 0], size: 0.15, weight: 600, color: S.theme.dim, parent: ins })
  border(S, 9.6, 10.2, { z: -0.15, parent: root })

  let riseT = 0.4; let riseC = 0.4; let shown = -1
  const apply = (r) => { const s = Math.max(r, 0.001); spiralG.scale.z = s; spiralG.position.z = -1.1 * s }
  apply(riseC); shown = riseC
  return {
    set (k, v) { if (k === 'rise') riseT = v / 100 },
    update (t, dt) { riseC = S.ease(riseC, riseT, dt, 5); if (Math.abs(riseC - riseT) < 0.001) riseC = riseT; if (riseC !== shown) { shown = riseC; apply(riseC) } }
  }
}

export default {
  'u1-15': {
    look: 'paper',
    camera: [2.2, -1.8, 27.5],
    target: [0, 0.1, 0],
    note: [
      'Russell Periodic Chart No. 1, uniting his ten-octave spiral of the elements with concentric rings for all his other periodicities: gravitational and radiational tones, spectrum colours, musical notes, atomic and solar formation, stability and volume, heat, electric and magnetic charge, sex preponderance and crystallization.',
      'Use Rise to pull the spiral and dimension bands into three-dimensional layers, or filter the rings to read each dimension clearly.'
    ],
    controls: [
      { k: 'rise', type: 'range', label: 'Rise', min: 0, max: 100, step: 1, value: 25, unit: '%', ends: ['Flat', 'Layered'] },
      { k: 'dims', type: 'choice', label: 'Dimension rings', value: 'all', options: [{ v: 'all', t: 'All rings' }, { v: 'tones', t: 'Spectrum & tones' }, { v: 'form', t: 'Formation & volume' }, { v: 'energy', t: 'Heat & charge' }, { v: 'sex', t: 'Sex & domination' }, { v: 'elements', t: 'Spiral only' }] }
    ],
    build: buildChart1
  },
  'u1-56': {
    look: 'paper',
    camera: [2.4, 0.6, 17.2],
    target: [0, 0, 0],
    note: [
      'Chart No. 2 plots the same ten octaves along a central inertia line, each octave nesting harmonic rings inside the next. The left inset enlarges the first three sub-hydrogen octaves; the upper-right inset shows Russell’s note that the waves are really three-dimensional ellipsoids.',
      'Slide Depth to bend the flat semicircular waves into their ellipsoid form.'
    ],
    controls: [{ k: 'depth', type: 'range', label: 'Ellipsoid depth', min: 0, max: 100, step: 1, value: 45, unit: '%', ends: ['Flat', '3D'] }],
    build: buildChart2
  },
  'u1-105': {
    look: 'paper',
    camera: [2.4, 1.2, 16.4],
    target: [0, 0, 0],
    note: [
      'The ten-octave spiral cycle of integrating and disintegrating light units. Each half-turn alternates across the inertia line, with plus-over-minus marking the charging electric side, minus-over-plus the discharging magnetic side, and the double cross marking the carbon crest.',
      'The bottom-left inset enlarges the three inner octaves. Slide Rise to lift each octave into a stepped spiral.'
    ],
    controls: [{ k: 'rise', type: 'range', label: 'Rise', min: 0, max: 100, step: 1, value: 40, unit: '%', ends: ['Flat', 'Stair'] }],
    build: buildChart3
  }
}
