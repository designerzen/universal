// The tonal arch and its relatives: Explanatory Charts 1 to 4 of The Universal One, the
// ionization plates, the cosmic pendulum, and the sex-division drawings of Atomic Suicide?
import { TAU, lerp, vec, path, arc, UI, text, textOn, arcText, zero, tag, arrowOn, cone, coil, dust, gauss, random, person, border, THREE } from './kit.js'

// ---------------------------------------------------------------- the arch
// Each octave is one arch. Its tones climb the sides: 1+ 2+ 3+ on the red right, 1- 2- 3-
// on the blue left, then the mid-tones, to carbon on top. The octaves stand one behind another.
const RIGHT = {
  4: { leg: ['H'] }, 5: { leg: ['Li', 'Be', 'B'] }, 6: { leg: ['Na', 'Mg', 'Al'] },
  7: { leg: ['K', 'Ca', 'Sc'], mid: ['Ti', 'V', 'Cr', 'Mn', 'Fe'] },
  8: { leg: ['Rb', 'Sr', 'Y'], mid: ['Zr', 'Nb', 'Mo', '?', 'Ru'] },
  9: { leg: ['Cs', 'Ba', 'La'], mid: ['Ce', 'Pr', 'Nd', '?', 'Gd'] },
  10: { leg: ['?', 'Rd', 'Ac'], mid: ['Th', 'Ux', 'U'] }
}
const LEFT = {
  4: { leg: ['Hi'] }, 5: { leg: ['F', 'O', 'N'] }, 6: { leg: ['Cl', 'S', 'P'] },
  7: { leg: ['Br', 'Se', 'As'], mid: ['Ge', 'Ga', 'Zn', 'Cu', 'Ni'] },
  8: { leg: ['I', 'Te', 'Sb'], mid: ['Sn', 'In', 'Cd', 'Ag', 'Pd'] },
  9: { leg: ['?', 'Po', 'Bi'], mid: ['Pb', 'Tl', 'Hg', 'Au', 'Ir'] }
}
const TOP = { 5: 'C', 6: 'Si', 7: 'Co', 8: 'Rh', 9: 'Lu' }

// Many lettered circles as one mesh: a small atlas, and quads that always face the viewer.
function badges (S, list, { r = 0.14 } = {}) {
  const cell = 96; const cols = 12
  const keys = [...new Set(list.map((b) => `${b.s}|${b.c}|${b.d ? 1 : 0}`))]
  const rows = Math.ceil(keys.length / cols)
  const cv = document.createElement('canvas'); cv.width = cols * cell; cv.height = rows * cell
  const g = cv.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'
  keys.forEach((k, i) => {
    const [s, c, d] = k.split('|'); const x = (i % cols + 0.5) * cell; const y = (Math.floor(i / cols) + 0.5) * cell
    g.beginPath(); g.arc(x, y, cell / 2 - 5, 0, TAU); g.fillStyle = S.theme.bg; g.fill()
    g.setLineDash(d === '1' ? [9, 7] : []); g.lineWidth = 6; g.strokeStyle = c; g.stroke()
    g.fillStyle = S.theme.ink; g.font = `600 ${s.length > 1 ? 38 : 46}px "${UI}", sans-serif`; g.fillText(s, x, y + 2)
  })
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4
  const pos = new Float32Array(list.length * 12); const uv = new Float32Array(list.length * 8); const cor = new Float32Array(list.length * 8); const idx = []
  const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
  list.forEach((b, j) => {
    const i = keys.indexOf(`${b.s}|${b.c}|${b.d ? 1 : 0}`); const u0 = (i % cols) / cols; const v1 = 1 - Math.floor(i / cols) / rows
    q.forEach(([x, y], n) => {
      pos.set([b.p.x, b.p.y, b.p.z], (j * 4 + n) * 3); cor.set([x, y], (j * 4 + n) * 2)
      uv.set([u0 + (x > 0) / cols, v1 - (y < 0) / rows], (j * 4 + n) * 2)
    })
    idx.push(j * 4, j * 4 + 1, j * 4 + 2, j * 4, j * 4 + 2, j * 4 + 3)
  })
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('corner', new THREE.BufferAttribute(cor, 2)); geo.setIndex(idx)
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { map: { value: tex }, size: { value: r } },
    vertexShader: `attribute vec2 corner; varying vec2 vUv; uniform float size;
void main() { vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); mv.xy += corner * size; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform sampler2D map; varying vec2 vUv;
void main() { gl_FragColor = texture2D(map, vUv); if (gl_FragColor.a < 0.02) discard;
#include <colorspace_fragment>
}`
  }))
  m.frustumCulled = false; m.renderOrder = 7
  return S.add(m)
}

function arch (S, { R5 = 2.4, dR = 0.31, gap = 1.5, y3 = 0.5, lift = 0.18, dz = 0.22, cut = 1, legsOnly = false, dots = false, r = 0.165, rings = true } = {}) {
  const R = (o) => (o < 5 ? R5 - (5 - o) * 0.45 : R5 + (o - 5) * dR)
  const yL = (L) => y3 - (3 - L) * gap
  const zOf = (o) => -(o - 4) * dz
  const onRing = (o, s, a) => vec(s * R(o) * Math.cos(a), y3 + R(o) * Math.sin(a) + lift * (o - 5) * Math.cos(a), zOf(o))
  const leg = (o, s, L) => vec(s * R(o), yL(L) + lift * (o - 5), zOf(o))
  const mid = (o, s, i) => onRing(o, s, (i / 6) * Math.PI / 2)
  const top = (o) => onRing(o, 1, Math.PI / 2)
  const red = S.tone(2); const blue = S.tone(6); const ink = S.theme.ink
  const els = []; const where = {}
  for (const s of [1, -1]) {
    const data = s > 0 ? RIGHT : LEFT; const c = s > 0 ? red : blue
    for (const [o, d] of Object.entries(data)) {
      d.leg.forEach((t, i) => els.push({ s: t, p: leg(+o, s, i + 1), c }))
      if (!legsOnly) (d.mid || []).forEach((t, i) => els.push({ s: t, p: mid(+o, s, i + 1), c }))
    }
    if (!legsOnly) for (const i of [4, 5]) els.push({ s: '', p: mid(10, s, i), c: ink, d: true })
  }
  if (!legsOnly) {
    for (const [o, t] of Object.entries(TOP)) els.push({ s: t, p: top(+o), c: ink })
    els.push({ s: '', p: top(10), c: ink, d: true })
    if (dots) for (let k = 0; k < 3; k++) els.push({ s: '', p: vec(0, y3 + R(4) - k * 0.3, zOf(4)), c: ink, d: true })
  }
  els.forEach((e) => { if (e.s && e.s !== '?') where[e.s] = e.p })
  if (rings) {
    const n = Math.max(6, Math.round(28 * cut))
    for (let o = 4; o <= 10; o++) for (const s of [1, -1]) {
      if (o === 10 && s < 0) continue
      const pts = [vec(s * R(o), yL(1) + lift * (o - 5) - 0.6, zOf(o)), ...path(n, (u) => onRing(o, s, u * cut * Math.PI / 2))]
      S.line(pts, { width: 1.3, color: S.theme.line })
    }
    if (!legsOnly) S.line([[0, y3 + R(9), zOf(7)], [0, yL(1) - 0.6, zOf(7)]], { width: 1.2, color: S.theme.line })
  }
  badges(S, els, { r })
  return { R, yL, zOf, onRing, leg, mid, top, where, y3, r, gap, lift, els }
}

// Short fixed-size arrowheads and strokes, merged into one drawing call.
const barb = (out, tip, d, k = 0.11) => { const n = vec(-d.y, d.x, 0); out.push(tip, tip.clone().addScaledVector(d, -k).addScaledVector(n, k * 0.5), tip, tip.clone().addScaledVector(d, -k).addScaledVector(n, -k * 0.5)) }
const pull = (p, q, d) => p.clone().lerp(q, d / p.distanceTo(q))

// Heavy double-headed bars joining the tonal mates of every octave, level by level.
function mateBars (S, A, { width = 3.2, head = 0.2, split = 0 } = {}) {
  for (let o = 4; o <= 10; o++) for (let L = 1; L <= (o === 4 ? 1 : 3); L++) {
    const a = A.leg(o, 1, L); const b = A.leg(o, -1, L); const k = A.r + 0.03; const has = o < 10
    if (!split) { arrowOn(S, has ? [pull(a, b, k), pull(b, a, k)] : [b, pull(a, b, k)], { both: has, width, head }); continue }
    const c = (s) => vec(s * split, A.yL(L) + 0.07 * (o - 7), A.zOf(o))
    arrowOn(S, [c(1), pull(a, c(1), k)], { width, head })
    if (has) arrowOn(S, [c(-1), pull(b, c(-1), k)], { width, head })
  }
}

// The fan of mid-tone pairs, each pair meeting at one point of its own octave.
function fan (S, A, { width = 2.2, head = 0.17, dy = 0.1 } = {}) {
  for (let o = 7; o <= 10; o++) for (let i = 1; i <= (o === 10 ? 3 : 5); i++) {
    const a = A.mid(o, 1, i); const b = A.mid(o, -1, i); const e = vec(0, A.y3 + dy, A.zOf(o)); const k = A.r + 0.03
    if (o === 10) { arrowOn(S, [e, pull(a, e, k)], { width, head }); continue }
    const a2 = pull(a, e, k); const b2 = pull(b, e, k)
    arrowOn(S, [a2, a2.clone().lerp(e, 0.5), e, e.clone().lerp(b2, 0.5), b2], { both: true, width, head })
  }
}

// The small crossed signs that stand beside the arch.
function ornaments (S, A, x = A.R(10) + 0.8) {
  const seg = []
  for (const s of [1, -1]) for (const y of [A.y3 + 1.8, A.y3, A.yL(2) - 0.1, A.yL(1) - 0.2]) {
    const v = (px, py) => vec(s * x + px, y + py, 0)
    seg.push(v(0, -0.35), v(0, 0.35), v(-0.4, 0.05), v(0.4, 0.05), v(-0.4, -0.03), v(-0.4, 0.13), v(0.4, -0.03), v(0.4, 0.13), v(-0.15, -0.35), v(0.15, -0.35))
  }
  S.segments(seg, { width: 1.4, color: S.theme.dim })
}

const T = (S, str, x, y, z = 0, o = {}) => text(S, str, { pos: [x, y, z], ...o })
const stability = (S, A, size = 0.17) => [1, 2, 3].forEach((L) => T(S, 'S T A B I L I T Y', 0, A.yL(L) + 0.17, A.zOf(5), { size, color: S.theme.dim }))
const signs = (S, A, n = 3) => [1, 2, 3].forEach((L) => { T(S, '+ '.repeat(L === 3 ? n : n).trim(), 1.3, A.yL(L) + 0.45, A.zOf(5), { size: 0.2, color: S.tone(2), weight: 600 }); T(S, '– '.repeat(n).trim(), -1.3, A.yL(L) + 0.45, A.zOf(5), { size: 0.2, color: S.tone(6), weight: 600 }) })
const equilibrium = (S, A) => {
  const y = A.yL(1) - 1.2
  T(S, 'EQUILIBRIUM', 0, y, 0, { size: 0.5, weight: 600 })
  for (const s of [1, -1]) arrowOn(S, [[s * 2.5, y + 0.35, 0], [s * 3.1, y + 0.35, 0], [s * 3.1, y - 0.05, 0], [s * 2.5, y - 0.05, 0]], { width: 2.2, head: 0.2 })
}
const midTones = (S, A) => [1, -1].forEach((s) => {
  // reads clockwise along the outside of the tenth octave, as on the plate
  const [a0, a1] = s > 0 ? [1.2, 0.35] : [0.35, 1.2]
  textOn(S, 'MID-TONES', (u) => { const a = lerp(a0, a1, u); const p = A.onRing(10, s, a); return [p.x + s * Math.cos(a) * 0.5, p.y + Math.sin(a) * 0.5, p.z] }, { size: 0.27, color: S.theme.dim, spacing: 0.3 })
})

// Thick zigzag arrows of Chart 4 and Fig. 77: one row of elements runs across the octaves,
// each with an outer arrow going down (softness) and an inner arrow going up (hardness).
function hardness (S, A, { both = false } = {}) {
  const rows = [1, 2, 3].map((L) => (o, s) => A.leg(o, s, L).add(vec(0, -0.2, 0)))
  for (let i = 1; i <= 5; i++) rows.push((o, s) => A.onRing(o, s, (i / 6) * Math.PI / 2 - 0.07))
  const W = 3.8; const head = 0.3
  for (const s of [1, -1]) {
    const out = s > 0 ? 10.7 : 9.7; const I = rows.map((f) => f(4.6, s)); const O = rows.map((f) => f(out, s))
    rows.forEach((f, k) => {
      S.line([I[k], O[k]], { width: W })
      arrowOn(S, [O[k], k ? O[k].clone().lerp(O[k - 1], 0.78) : O[k].clone().add(vec(0, -A.gap * 0.7, 0))], { width: W, head })
      if (k < rows.length - 1) arrowOn(S, [I[k], I[k].clone().lerp(I[k + 1], 0.78)], { width: W, head })
    })
    const Ro = A.R(out) + 0.55; const z = A.zOf(out)
    S.line([[0, A.y3 + A.R(9) + 0.1, z], [0, A.y3 + Ro, z]], { width: W })
    arrowOn(S, path(10, (u) => { const a = Math.PI / 2 - u * 0.5; return vec(s * Ro * Math.cos(a), A.y3 + Ro * Math.sin(a), z) }), { width: W, head })
  }
  // small arrows along every octave line, one way on each, and two ways at every element
  const seg = []
  for (let o = 4; o <= 10; o++) for (const s of [1, -1]) {
    if (o === 10 && s < 0) continue
    const d = s > 0 ? RIGHT[o] : LEFT[o]; const p = [vec(s * A.R(o), A.yL(1) - 0.45 + A.lift * (o - 5), A.zOf(o)), A.leg(o, s, 1)]
    if (o > 4) { p.push(A.leg(o, s, 2), A.leg(o, s, 3)); for (let i = 1; i <= (d.mid ? 5 : 0); i++) p.push(A.mid(o, s, i)); p.push(A.top(o)) }
    for (let i = 0; i < p.length - 1; i++) {
      const dir = p[i + 1].clone().sub(p[i]).normalize(); const up = o % 2 === 1 ? 1 : -1
      barb(seg, p[i].clone().lerp(p[i + 1], 0.5).addScaledVector(dir, 0.1 * up), dir.clone().multiplyScalar(up))
    }
    if (both) p.slice(1, -1).forEach((q, i) => { const dir = p[i + 2].clone().sub(p[i]).normalize(); barb(seg, q.clone().addScaledVector(dir, 0.25), dir); barb(seg, q.clone().addScaledVector(dir, -0.25), dir.clone().negate()) })
  }
  S.segments(seg, { width: 1.1 })
}

// The arch as bars: each pair meets in a zero at the centre of its level.
function splitArch (S, A) {
  mateBars(S, A, { split: 0.7, width: 3 }); fan(S, A)
  ;[3, 2, 1].forEach((L) => {
    zero(S, [0, A.yL(L), A.zOf(7)], { size: L === 1 ? 0.7 : 0.55 })
    T(S, `${L}−`, -1.55, A.yL(L), 0, { size: 0.5, weight: 700, plate: S.theme.bg }); T(S, `${L}+`, 1.55, A.yL(L), 0, { size: 0.5, weight: 700, plate: S.theme.bg })
  })
  T(S, '4‡ 0 4‡', 0, A.y3 + 0.95, 0, { size: 0.5, weight: 700, plate: S.theme.bg })
}

// The octave as a row of nine, rest to rest: 0 1+ 2+ 3+ 4 0 4 3- 2- 1- 0. The middle one is the long pill.
function octaveRow (S, { r = 0.5, rise = 0, dx = 1.2, y0 = 0 } = {}) {
  const keys = ['', '1+', '2+', '3+', '4‡ 0 4‡', '3−', '2−', '1−', '']
  const pts = keys.map((k, i) => {
    const x = (i - 4) * dx * (i === 4 ? 1 : 1.0) + (i < 4 ? -0.35 : i > 4 ? 0.35 : 0); const y = y0 + rise * Math.sin(Math.PI * i / 8)
    const g = S.globe(r, { color: S.tone(i), lines: 9 }); g.position.set(x, y, 0); if (i === 4) g.scale.x = r * 1.9
    if (!k) zero(S, [x, y, r + 0.08], { size: 0.62 }); else T(S, k, x, y, r + 0.08, { size: i === 4 ? 0.34 : 0.4, weight: 600, plate: S.theme.bg })
    return vec(x, y, 0)
  })
  return pts
}

// Figs. 9 and 10: man's cosmogony against God's. Charges as boxes, a magnet as a bar or as two points.
function cosmogony (S, god) {
  const red = S.tone(2); const blue = S.tone(6); const ink = S.theme.ink
  T(S, god ? 'GOD\'S COSMOGONY' : 'MAN\'S COSMOGONY', 0, 5.4, 0, { size: 0.42, weight: 700 })
  const crate = (x, sign, col) => {
    const g = S.group(); g.position.set(x, 3.4, 0); g.rotation.y = x < 0 ? 0.35 : -0.35
    S.box([1.1, 1.8, 0.7], { parent: g }); S.solid(new THREE.BoxGeometry(1.1, 1.8, 0.7), { color: col, opacity: 0.22, parent: g }); T(S, sign, 0, 0, 0.4, { size: 0.7, weight: 600, parent: g })
  }
  const lead = (x0, x1) => coil(S, { a: [x0, 4.4, 0], b: [x1, 3.9, 0], r: 0.2, turns: 4, squash: 0.7, width: 1.4 })
  if (god) {
    crate(-2.7, '+', red); crate(2.7, '+', blue); lead(-2.5, -0.9); lead(2.5, 0.9)
    zero(S, [0, 3.5, 0], { size: 0.45 }); T(S, 'ZERO', 0, 3.1, 0, { size: 0.25 }); T(S, '+', -1.1, 3.3, 0, { size: 0.3, color: red }); T(S, '+', 1.1, 3.3, 0, { size: 0.3, color: blue })
    T(S, 'RED', -2.7, 4.95, 0, { size: 0.3, color: red, weight: 600 }); T(S, 'BLUE', 2.7, 4.95, 0, { size: 0.3, color: blue, weight: 600 })
    T(S, 'Positive charge\nThe red half of\nthe spectrum', -2.7, 2.1, 0, { size: 0.25 }); T(S, 'Positive charge\nThe blue half of\nthe spectrum', 2.7, 2.1, 0, { size: 0.25 })
    T(S, 'M A L E', -2.7, 1.2, 0, { size: 0.3, weight: 600, color: red }); T(S, 'F E M A L E', 2.7, 1.2, 0, { size: 0.3, weight: 600, color: blue })
  } else {
    crate(-2.7, '+', red); crate(2.7, '−', blue); lead(-2.5, -0.9); lead(0.9, 2.5)
    T(S, '+', -1.0, 3.2, 0, { size: 0.3, color: red }); T(S, '−', 1.0, 3.2, 0, { size: 0.3, color: blue })
    T(S, 'Positive\ncharge', -2.7, 2.15, 0, { size: 0.27 }); T(S, 'Negative\ncharge', 2.7, 2.15, 0, { size: 0.27 })
    T(S, 'ELECTRICITY IS NATURE\'S SEX FORCE', 0, 1.35, 0, { size: 0.28, weight: 600 })
  }
  // the first magnet
  const y1 = 0.2; const ends = [-2.9, 2.9]
  if (god) {
    ends.forEach((x, i) => { S.glow(1.2, { opacity: 0.8 }).position.set(x, y1, 0); T(S, '+', x, y1, 0.1, { size: 0.4, weight: 700, color: i ? blue : red }) })
    coil(S, { a: [-2.7, y1, 0], b: [2.7, y1, 0], r: (u) => 0.06 + 0.8 * Math.sin(Math.PI * u) ** 0.9, turns: 9, squash: 0.45, width: 1.4, colorAt: (u) => new THREE.Color(u < 0.5 ? red : blue) })
    S.line([[-2.9, y1, 0], [0, y1 + 1.05, 0], [2.9, y1, 0], [0, y1 - 1.05, 0]], { closed: true, width: 1, dashed: true, color: S.theme.dim })
    zero(S, [0, y1, 0.1], { size: 0.4 }); zero(S, [0, y1 + 1.15, 0], { size: 0.18 }); zero(S, [0, y1 - 1.15, 0], { size: 0.18 })
  } else {
    S.box([5.8, 0.34, 0.34]).position.set(0, y1, 0); S.solid(new THREE.BoxGeometry(2.9, 0.34, 0.34), { color: red, opacity: 0.25 }).position.set(-1.45, y1, 0); S.solid(new THREE.BoxGeometry(2.9, 0.34, 0.34), { color: blue, opacity: 0.25 }).position.set(1.45, y1, 0)
    T(S, '+', -2.55, y1, 0.2, { size: 0.36, weight: 700 }); T(S, '−', 2.55, y1, 0.2, { size: 0.36, weight: 700 }); zero(S, [0, y1, 0.2], { size: 0.25 })
    const seg = []; ends.forEach((x) => { for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.3; const d = vec(Math.cos(a), Math.sin(a), 0); const o = vec(x, y1, 0); const tip = o.clone().addScaledVector(d, 0.5); seg.push(o.clone().addScaledVector(d, 1.0), tip); barb(seg, tip, d.clone().negate(), 0.14) } })
    S.segments(seg, { width: 1.1 })
  }
  T(S, god ? 'GOD\'S MAGNET' : 'MAN\'S MAGNET', 0, god ? -1.55 : -0.9, 0, { size: 0.4, weight: 700 })
  // the second: lines of force, or curved planes
  const y2 = god ? -3.4 : -3.0; const g = S.group(); g.position.set(0, y2, 0)
  const loops = []; const hs = god ? [0.6, 1.1, 1.6] : [0.6, 1.2]; const n = god ? 4 : 6
  hs.forEach((h) => { for (let k = 0; k < n; k++) { const f = k * Math.PI / (god ? 2 : 3); loops.push(S.line(path(48, (u) => { const t = u * Math.PI; return [-2.9 * Math.cos(t), h * Math.sin(t) * Math.cos(f), h * Math.sin(t) * Math.sin(f)] }), { width: 1.2, dashed: true, dash: 0.12, gap: 0.1, parent: g })) } })
  if (god) {
    hs.forEach((h) => { const m = new THREE.Mesh(new THREE.LatheGeometry(path(24, (u) => new THREE.Vector2(h * Math.sin(u * Math.PI), lerp(-2.9, 2.9, u))), 32), new THREE.MeshBasicMaterial({ color: ink, transparent: true, opacity: 0.06, side: THREE.DoubleSide, depthWrite: false })); m.rotation.z = Math.PI / 2; S.add(m, g) })
    ends.forEach((x, i) => { S.glow(1.2, { opacity: 0.8, parent: g }).position.set(x, 0, 0); T(S, '+', x, 0, 0.1, { size: 0.4, weight: 700, color: i ? blue : red, parent: g }) })
    zero(S, [0, 0, 0], { size: 0.4, parent: g }); zero(S, [0, 1.75, 0], { size: 0.18, parent: g })
    person(S, { h: 2.1, pos: [-3.9, -1.2, 0.3], color: red }); person(S, { h: 2.1, pos: [3.9, -1.2, 0.3], color: blue })
    T(S, 'CURVED PLANES OF EQUIPOTENTIAL PRESSURE', 0, -5.2, 0, { size: 0.3 })
  } else {
    S.box([5.8, 0.34, 0.34], { parent: g }); T(S, '+', -2.55, 0, 0.2, { size: 0.36, weight: 700, parent: g }); T(S, '−', 2.55, 0, 0.2, { size: 0.36, weight: 700, parent: g })
    const seg = []; hs.forEach((h) => { for (let k = 0; k < n; k++) { const f = k * Math.PI / 3; barb(seg, vec(0.5, h * Math.cos(f), h * Math.sin(f)), vec(1, 0, 0), 0.16) } })
    S.segments(seg, { width: 1.1, parent: g })
    T(S, 'MAGNETIC LINES OF FORCE\nTHERE ARE NONE IN NATURE', 0, -5.0, 0, { size: 0.3 })
  }
  T(S, 'ALL MOTION IS EITHER FOR SEX DIVISION OR SEX UNION', 0, -5.7, 0, { size: 0.32, weight: 600 })
  return (t) => { g.rotation.x = t * 0.15 }
}

// A plain figure of the plate-19 pose: body tipped towards the light, the inner arm stretched out to it,
// the other arm held down along the body, legs trailing. `s` is +1 when the light lies to the right.
function seeker (S, { h = 2.4, pos = [0, 0, 0], color, s = 1, tilt = 0.45 }) {
  const g = S.group(); g.position.set(...pos); g.scale.setScalar(h / 1.7)
  const limb = (r, a, b) => { const A = vec(...a); const B = vec(...b); const m = S.solid(new THREE.CapsuleGeometry(r, A.distanceTo(B), 6, 14), { color, parent: g }); m.position.copy(A).lerp(B, 0.5); m.quaternion.setFromUnitVectors(vec(0, 1, 0), B.sub(A).normalize()) }
  const head = S.solid(new THREE.SphereGeometry(0.115, 24, 18), { color, parent: g }); head.position.set(s * 0.03, 1.57, 0); head.scale.y = 1.18
  limb(0.155, [0, 1.22, 0], [0, 0.98, 0]); limb(0.13, [0, 0.98, 0], [0, 0.88, 0])
  limb(0.075, [s * 0.09, 0.85, 0], [s * 0.04, 0.06, 0]); limb(0.075, [-s * 0.09, 0.85, 0], [-s * 0.3, 0.12, 0])
  limb(0.048, [s * 0.2, 1.31, 0], [s * 0.95, 1.95, 0]); limb(0.048, [-s * 0.2, 1.31, 0], [-s * 0.3, 0.8, 0])
  g.rotation.z = -s * tilt
  return g
}

export default {
  'u1-124': {
    camera: [2.6, 2.2, 14.5], target: [0, 0.9, -0.6],
    note: ['Every pair joined by a heavy bar is, for Russell, a pair of tonal mates of maximum stability: the same tone on the same level, one red and one blue.', 'The octaves stand one behind another, so each bar lies in its own plane. The fan of mid-tone pairs meets at one point per octave.'],
    build (S) {
      const A = arch(S); mateBars(S, A); fan(S, A); ornaments(S, A); stability(S, A); signs(S, A); equilibrium(S, A); midTones(S, A)
      T(S, 'INDICATING TONAL MATES OF MAXIMUM STABILITY', 0, A.y3 + A.R(10) + 1.1, 0, { size: 0.36, weight: 700 })
    }
  },
  'u1-126': {
    camera: [-1.4, 0.4, 11.5], target: [0, -0.5, -1.2],
    note: ['The same arch, seen from the lower legs. Sodium meets chlorine most readily, and the other halogens follow in the order of the numbers (group A, as read here).', 'Nitrogen (B) breaks away from each of them. Fluorine reaches lithium (D1), then beryllium (D2) and boron (D3), more unwillingly each time.'],
    build (S) {
      const A = arch(S, { legsOnly: true, cut: 0.3 }); const P = A.leg; const ink = S.theme.ink
      for (const s of [1, -1]) for (const y of [A.yL(1), A.yL(2), A.yL(3)]) S.line([[s * 0.15, y - 0.1, A.zOf(5)], [s * A.R(5), y - 0.1, A.zOf(5)]], { width: 1, color: S.theme.dim })
      ornaments(S, A, A.R(10) + 0.5); stability(S, A, 0.15); signs(S, A)
      // A: sodium to each halogen, numbered by willingness
      const na = P(6, 1, 1); const hal = [[6, '1'], [5, '2'], [7, '3'], [8, '4'], [9, '5']]
      const xl = P(9, -1, 1).x - 1.0; const ys = []
      for (const [o, n] of hal) {
        const e = P(o, -1, 1); const d = e.clone().sub(na); const end = na.clone().addScaledVector(d, (xl - na.x) / d.x)
        S.line([na, end], { width: 1.8 }); T(S, n, end.x - 0.2, end.y, end.z, { size: 0.3, weight: 600 }); ys.push(end.y)
      }
      T(S, 'A', xl + 0.5, ys.reduce((a, b) => a + b) / ys.length, P(7, -1, 1).z, { size: 0.7, weight: 700, plate: S.theme.bg })
      // B: nitrogen to each halogen
      const n0 = P(5, -1, 3)
      for (let o = 5; o <= 9; o++) { const e = P(o, -1, 1); S.line([n0.clone().lerp(e, 0.07), pull(e, n0, 0.2)], { width: 2.6 }); if (o < 9) T(S, String(o - 4), e.x + 0.28, e.y + 0.35, e.z, { size: 0.24, weight: 600 }) }
      T(S, 'B', -A.R(5) + 0.5, A.yL(2) + 0.15, A.zOf(5), { size: 0.7, weight: 700, plate: S.theme.bg })
      // D1 to D3: fluorine to lithium, beryllium and boron
      const f = P(5, -1, 1)
      ;[[1, 'D1'], [2, 'D2'], [3, 'D3']].forEach(([L, n]) => {
        const e = P(5, 1, L); arrowOn(S, [f, pull(e, f, A.r + 0.05)], { width: 4, head: 0.26, color: ink })
        T(S, n, lerp(f.x, e.x, L === 1 ? 0.5 : 0.62), lerp(f.y, e.y, L === 1 ? 0.5 : 0.62) + (L === 1 ? 0.28 : 0), A.zOf(5), { size: 0.5, weight: 700, plate: S.theme.bg })
      })
    }
  },
  'u1-128': {
    camera: [2.6, 2.2, 14.5], target: [0, 0.9, -0.6],
    note: ['Hydrogen has no true mate in the octave scheme, so its union with each element asks for more parts of hydrogen the further away the other sits.', 'The arrows run from hydrogen to fluorine (C), oxygen (D), nitrogen (E) and carbon (F). Russell counts one, two, three and four pressure zones, hence valences of one to four.'],
    build (S) {
      const A = arch(S, { dots: true }); stability(S, A); midTones(S, A)
      const H = A.where.H; const w = 4.2; const ink = S.theme.ink
      ;[['F', 'C'], ['O', 'D'], ['N', 'E'], ['C', 'F']].forEach(([to, n]) => {
        const e = A.where[to]; arrowOn(S, [H, pull(e, H, A.r + 0.04)], { width: w, head: 0.3, color: ink })
        const m = pull(e, H, n === 'F' ? H.distanceTo(e) * 0.4 : 1.5); T(S, n, m.x, m.y + (n === 'F' ? 0 : 0.36), m.z, { size: n === 'F' ? 0.7 : 0.55, weight: 700, ...(n === 'F' ? { plate: S.theme.bg } : {}) })
      })
      ;[['Be', 'D'], ['B', 'E']].forEach(([to, n]) => {
        const e = A.where[to]; arrowOn(S, [H, pull(e, H, A.r + 0.04)], { width: w, head: 0.3, color: ink })
        const m = H.clone().lerp(e, n === 'E' ? 0.62 : 0.5); T(S, n, m.x + 0.4, m.y, m.z, { size: 0.5, weight: 700 })
      })
      arcText(S, 'HIGHEST TEMPERATURES', { r: A.R(5) - 0.32, a: Math.PI / 2, c: [0, A.y3, A.zOf(5)], span: 1.7, size: 0.17, color: S.theme.dim })
      const x = A.R(10) + 0.4
      ;[['TETRA-VALENT', 'VALENCE OF 4', A.y3 + 1.5], ['TRI-VALENT', 'VALENCE OF 3', A.yL(3)], ['BI-VALENT', 'VALENCE OF 2', A.yL(2)], ['MONO-VALENT', 'VALENCE OF 1', A.yL(1)]].forEach(([l, r, y]) => {
        T(S, l, -x - 0.95, y, 0, { size: 0.26, weight: 600 }); T(S, r, x + 0.95, y, 0, { size: 0.26, weight: 600 })
      })
      ;[[4, A.y3 + 1.1], [3, A.yL(3) - 0.5], [2, A.yL(2) - 0.5]].forEach(([n, y]) => { T(S, '+ '.repeat(n).trim(), 0.9, y, 0, { size: 0.2, color: S.tone(2), weight: 600 }); T(S, '– '.repeat(n).trim(), -0.9, y, 0, { size: 0.2, color: S.tone(6), weight: 600 }) })
      T(S, 'INDICATING TONAL MISMATING IN VARIABLE INSTABILITY', 0, A.y3 + A.R(10) + 1.0, 0, { size: 0.34, weight: 700 })
    }
  },
  'u1-130': {
    camera: [2.4, 2, 13.5], target: [0, 0.8, -0.6],
    note: ['Russell ties hardness to distance from the inert gas of an octave, so carbon at the top of the arch is hardest and the first pressure zone softest.', 'Outer arrows point to increasing softness and inner arrows to increasing hardness. Each row of elements crosses the octaves, which stand one behind another.'],
    build (S) {
      const A = arch(S); hardness(S, A)
      const lab = (str, y) => T(S, str, 0, y, 0, { size: 0.25, weight: 700 })
      lab('INNER ARROWS\nINDICATE THE\nDIRECTION\nOF INCREASING\nHARDNESS', A.yL(2) + 0.55); lab('OUTER ARROWS\nINDICATE THE\nDIRECTION\nOF INCREASING\nSOFTNESS', A.yL(1) - 0.1)
      T(S, 'ORDER OF HARDNESS AND COMPACTNESS', 0, A.y3 + A.R(10) + 1.6, 0, { size: 0.36, weight: 700 })
    }
  },
  'sl-77-78': {
    camera: [2.4, 2, 13.5], target: [0, 0.8, -0.6],
    note: 'The same arch drawn twice. Fig. 77 puts arrows on every element, one pair for integration and one for disintegration, which Russell says balance at once. Fig. 78 shows each tonal pair as bars that run to a zero of rest, so that no pair exceeds zero.',
    figs: [
      { v: '77', t: 'Fig. 77', note: 'Inner arrows point towards integration and outer arrows towards disintegration. Every element carries arrows both ways, which for Russell means that no gain comes without an equal loss.',
        build (S) {
          const A = arch(S); hardness(S, A, { both: true })
          const lab = (str, y) => T(S, str, 0, y, 0, { size: 0.24, weight: 700 })
          lab('INNER ARROWS\nINDICATE THE\nDIRECTION OF\nINCREASING\nINTEGRATION', A.yL(2) + 0.55); lab('OUTER ARROWS\nINDICATE THE\nDIRECTION OF\nINCREASING\nDISINTEGRATION', A.yL(1) - 0.1)
        } },
      { v: '78', t: 'Fig. 78', note: 'Each bar joins a red element to its blue mate through a zero at the centre, one level at a time. The octaves stand one behind another, so the stack of bars at each level is a stack of octaves.',
        build (S) {
          splitArch(S, arch(S))
        } }
    ]
  },
  'u1-257': {
    camera: [1.2, 2.8, 14], target: [0, 2.6, 0],
    note: ['A half circle of nine positions, 0 1 2 3 4 3 2 1 0, with the circles growing towards the base. On the red side charge increases and ionization decreases; on the blue side discharge increases and ionization increases.', 'Under the arch is the cone of the wave, with its base on the line of non-motion. Russell calls ionization the taking apart of solids.'],
    build (S) {
      const R = 3.45; const ink = S.theme.ink; const red = S.tone(2); const blue = S.tone(6); const z = 0
      const at = (r, a, y = 0) => vec(Math.cos(a) * r, y + Math.sin(a) * r, z)
      // the cone of the wave under the arch: apex at 4, base ring on the line of non-motion
      const cone = S.group(); cone.position.set(0, R, 0)
      const seg = []; for (let i = 0; i < 28; i++) { const w = (i / 28) * TAU; seg.push(vec(0, 0, 0), vec(Math.cos(w) * R, -R, Math.sin(w) * R)) }
      S.segments(seg, { width: 1, opacity: 0.22, color: S.theme.line, parent: cone }); S.ring(R, { width: 1.4, color: S.theme.line, parent: cone }).position.y = -R
      S.line([[0, R, 0], [0, -0.4, 0]], { width: 1.4, dashed: true, color: S.theme.dim })
      // the arch: heavy at the base, light at the top
      S.line(path(30, (u) => at(R, lerp(Math.PI, 2.53, u))), { width: 8, color: blue }); S.line(path(30, (u) => at(R, lerp(2.53, 2.2, u))), { width: 5.5, color: blue }); S.line(path(40, (u) => at(R, lerp(2.2, Math.PI / 2, u))), { width: 2.2, color: blue })
      S.line(path(30, (u) => at(R, lerp(0, 0.61, u))), { width: 8, color: red }); S.line(path(30, (u) => at(R, lerp(0.61, 0.94, u))), { width: 5.5, color: red }); S.line(path(40, (u) => at(R, lerp(0.94, Math.PI / 2, u))), { width: 2.2, color: red })
      const tones = [[Math.PI, 0.9, '0̄', 0], [2.53, 0.42, '1∓', 1], [2.2, 0.22, '2∓', 2], [1.83, 0.1, '3∓', 3], [Math.PI / 2, 0.045, '4‡', 4], [1.31, 0.1, '3±', 3], [0.94, 0.22, '2±', 2], [0.61, 0.42, '1±', 1], [0, 0.9, '0̄', 0]]
      tones.forEach(([a, r, l, k], i) => {
        const p = at(R, a); const c = i < 4 ? blue : i > 4 ? red : ink
        S.globe(r, { color: c }).position.copy(p)
        if (k === 0) zero(S, p.clone().add(vec(0, 0, r + 0.05)), { size: 0.55 })
        else if (k < 3) T(S, l, p.x, p.y, r + 0.05, { size: 0.15 + k * 0.0 + (3 - k) * 0.1, weight: 600, plate: S.theme.bg })
        else T(S, l, p.x + (i < 4 ? -0.34 : 0.36), p.y + (k === 4 ? 0.22 : 0.08), 0, { size: 0.22, weight: 600 })
      })
      T(S, 'NORTH', 0, R + 0.62, 0, { size: 0.24 })
      // words
      const A = (str, r, a, o = {}) => arcText(S, str, { r, a, c: [0, 0, 0], span: 1.5, size: 0.22, ...o })
      A('NEGATIVE DISCHARGE DECREASES IN DIRECT RATIO', 5.6, 2.3, { span: 1.9, size: 0.2 }); A('POSITIVE CHARGE INCREASES IN INVERSE RATIO', 5.6, 0.85, { span: 1.9, size: 0.2 })
      A('IONIZATION INCREASES', 4.95, 2.35, { span: 1.9, size: 0.5, weight: 700 }); A('IONIZATION DECREASES', 4.95, 0.8, { span: 1.9, size: 0.5, weight: 700 })
      A('VOLUME INCREASES, MELTING POINTS LOWER', 4.42, 2.4, { span: 1.7, size: 0.19 }); A('VOLUME DECREASES, MELTING POINTS RISE', 4.42, 0.75, { span: 1.7, size: 0.19 })
      A('PRESSURE OPPOSITION RELAXES', 4.07, 2.5, { span: 1.1, size: 0.17 }); A('PRESSURE OPPOSITION INCREASES', 4.07, 0.65, { span: 1.2, size: 0.17 })
      ;[['COHESION', 2.85], ['SURFACE TENSION', 2.4], ['CRYSTALLIZATION', 1.95]].forEach(([w, r], i) => {
        A(`${w} DECREASES`.replace('CRYSTALLIZATION DECREASES', 'CRYSTALLIZATION COMPLEXES'), r, 2.3 + i * 0.05, { span: 1.3, size: 0.2 })
        A(`${w} INCREASES`.replace('CRYSTALLIZATION INCREASES', 'CRYSTALLIZATION SIMPLIFIES'), r, 0.85 - i * 0.05, { span: 1.3, size: 0.2 })
      })
      A('SOUTH', 1.45, 2.3, { span: 1.0, size: 0.55, weight: 700 }); A('NORTH', 1.45, 0.85, { span: 1.0, size: 0.55, weight: 700 })
      A('BY THE WAY OF WEST LEADS TO', 1.05, 2.25, { span: 1.1, size: 0.14 }); A('BY THE WAY OF EAST LEADS TO', 1.05, 0.9, { span: 1.1, size: 0.14 })
      A('TENUITY', 0.82, 2.2, { span: 0.8, size: 0.2 }); A('SOLIDITY', 0.82, 0.95, { span: 0.8, size: 0.2 })
      S.line(arc(0.55, 0, Math.PI, { n: 30 }), { width: 1.2, dashed: true, color: S.theme.dim }); A('FEMALE NEGATIVE', 0.38, 2.4, { span: 0.9, size: 0.1 }); A('MALE POSITIVE', 0.38, 0.75, { span: 0.9, size: 0.1 })
      // arrows of ionization at the foot of the big words, and the lines under the arch
      arrowOn(S, path(10, (u) => at(4.95, lerp(3.2, 3.5, u))), { width: 2.2, head: 0.24 }); arrowOn(S, path(10, (u) => at(4.95, lerp(-0.05, -0.35, u))), { width: 2.2, head: 0.24 })
      S.line([[-R + 0.9, 0, 0], [R - 0.9, 0, 0]], { width: 1.6 })
      T(S, 'BASE OF CONE OF WAVE IS ALSO THE AXES OF THE WAVE', 0, 0.2, 0, { size: 0.16 }); T(S, 'THE INERTIAL LINE OF NON-MOTION', 0, -0.35, 0, { size: 0.26 })
      T(S, 'CENTRIFUGAL FORCE', -2.35, -1.55, 0, { size: 0.3 }); T(S, 'CENTRIPETAL FORCE', 2.45, -1.55, 0, { size: 0.3 })
      arrowOn(S, [[-4.1, -1.55, 0], [-4.7, -1.55, 0]], { width: 1.4, head: 0.16 }); S.line([[-0.6, -1.55, 0], [-0.2, -1.55, 0]], { width: 1.4 })
      arrowOn(S, [[0.5, -1.55, 0], [0.1, -1.55, 0]], { width: 1.4, head: 0.16 }); S.line([[4.2, -1.55, 0], [4.7, -1.55, 0]], { width: 1.4 }); S.line([[0, -0.9, 0], [0, -1.9, 0]], { width: 1.2 })
      T(S, 'DISCHARGE', -4.5, 5.75, 0, { size: 0.42, weight: 700, color: blue }); T(S, 'CHARGE', 4.6, 5.75, 0, { size: 0.42, weight: 700, color: red })
      T(S, 'EXPLAINING IONIZATION', 0, 6.7, 0, { size: 0.62, weight: 700 }); T(S, 'THE BI-SEXUAL LINE OF MAXIMUM MOTION', 0, 5.85, 0, { size: 0.3, plate: S.theme.bg }); arrowOn(S, [[0, 5.55, 0], [0, R + 0.7, 0]], { width: 1.4, head: 0.18 })
    }
  },
  'u1-259': {
    camera: [3.4, 2.4, 11.5], target: [0, 0, -1],
    note: ['Four acids sit one inside another, from the most ionized at the outside to the least at the centre: 92, 61, 27 and 0.0002 per cent, as Russell gives them. They are marked mono-, bi-, tri- and tetra-valent.', 'The spheres are cut open at the front so that you can look into them. Russell reads high ionization as the centrifugal, gaseous end and low ionization as the dense, gelatinous end.'],
    build (S) {
      const rs = [3.6, 1.87, 1.2, 0.63]; const geo = () => new THREE.SphereGeometry(1, 64, 48, Math.PI, Math.PI)
      // plain tinted bowls, darker towards the centre, so the lettering stays clear
      rs.forEach((r, i) => { const m = new THREE.Mesh(geo(), new THREE.MeshBasicMaterial({ color: new THREE.Color(S.theme.bg).lerp(new THREE.Color(S.theme.ink), 0.035 + i * 0.03), side: THREE.DoubleSide })); m.scale.setScalar(r); S.add(m); S.line(arc(r, 0, TAU, { n: 90 }), { width: 2.2 }) })
      const A = (str, r, a, o = {}) => arcText(S, str, { r, a, span: 2, size: 0.3, ...o })
      A('HYDROCHLORIC ACID', 3.05, Math.PI / 2, { size: 0.42, span: 2.1, weight: 600 }); T(S, '92 %', 0, 2.35, 0.02, { size: 0.3, weight: 600 })
      A('SULPHURIC ACID', 1.52, Math.PI / 2, { size: 0.24, span: 2.1, weight: 600 }); T(S, '61 %', 0, 1.3, 0.02, { size: 0.15, weight: 600 })
      A('PHOSPHORIC ACID', 0.97, Math.PI / 2, { size: 0.15, span: 2.1, weight: 600 }); T(S, '27 %', 0, 0.78, 0.02, { size: 0.12, weight: 600 })
      A('SILICIC ACID', 0.5, Math.PI / 2, { size: 0.11, span: 2.0 }); T(S, '.0002 %', 0, 0.25, 0.02, { size: 0.1 }); T(S, '4', 0, 0, 0.02, { size: 0.3, weight: 700 })
      A('MONO-VALENT', 3.05, 3.95, { size: 0.32, under: true, span: 1.2 }); A('GASEOUS', 3.05, 5.35, { size: 0.32, under: true, span: 1.0 }); T(S, 'H Cl', 0, -3.3, 0.02, { size: 0.3 })
      A('BI-VALENT', 1.52, 3.95, { size: 0.2, under: true, span: 1.0 }); A('LIQUID', 1.52, 5.35, { size: 0.2, under: true, span: 0.8 }); T(S, 'H2 S O4', 0, -1.55, 0.02, { size: 0.18 })
      A('TRI-VALENT', 0.97, 4.0, { size: 0.12, under: true, span: 1.0 }); A('SYRUPY', 0.97, 5.3, { size: 0.12, under: true, span: 0.8 }); T(S, 'H3 P O4', 0, -0.98, 0.02, { size: 0.12 })
      ;[['1', 3.05], ['2', 1.5], ['3', 0.92]].forEach(([n, x]) => { T(S, n, -x, 0, 0.02, { size: 0.36, weight: 600 }); T(S, n, x, 0, 0.02, { size: 0.36, weight: 600 }) })
      T(S, 'IONIZATION PERCENTAGES', 0, 4.5, 0, { size: 0.5, weight: 700 })
    }
  },
  'sl-67-68': {
    camera: [1.8, 1.4, 14], target: [0, 2.3, -0.6],
    note: 'The octave as a swing between two rests. The pendulum starts at the zero below, climbs through 1, 2, 3 to the apex 4, and comes back down the other side to zero.',
    figs: [
      { v: '67', t: 'Fig. 67', note: ['The cosmic pendulum hangs from a small clock wheel. Its swing is marked 4+ 3+ 2+ 1+ 0 and 1- 2- 3- 4-: inhalation (contraction, positive) on one side and exhalation (expansion, negative) on the other.', 'Behind it the big disc carries the spiral of ten turns and its numbers. Watch the disc turn a little as the rod swings.'],
        build (S) {
          const L = 5.2; const piv = vec(0, 5.2, 0); const at = (a, r = L) => vec(Math.sin(a) * r, piv.y - Math.cos(a) * r, 0); const ink = S.theme.ink
          border(S, 9.8, 10.8, { pos: [0, 2.0], z: -2 }); T(S, 'THE COSMIC PENDULUM', 0, 6.95, 0, { size: 0.4, weight: 700 })
          const clock = S.group(); clock.position.set(0, 5.2, -1.4); S.line(arc(0.5, 0, TAU, { n: 48 }), { width: 2.4, parent: clock })
          S.segments(Array.from({ length: 40 }, (_, i) => { const a = (i >> 1) / 20 * TAU; const q = i % 2 ? 0.45 : 0.14; return vec(Math.cos(a) * q, Math.sin(a) * q, 0) }), { width: 1.2, parent: clock })
          const disc = S.group(); disc.position.set(0, 2.4, -0.7)
          S.annulus(1.74, 1.88, { parent: disc }).rotation.x = Math.PI / 2; S.line(arc(2.0, 0, TAU, { n: 90 }), { width: 1.2, parent: disc }); S.line(arc(1.65, 0, TAU, { n: 90 }), { width: 1, color: S.theme.dim, parent: disc })
          S.line(path(320, (u) => { const th = u * 9 * Math.PI; const r = 0.1 + 0.17 * th / Math.PI; return [-Math.cos(th) * r, Math.sin(th) * r, 0] }), { width: 4.2, parent: disc })
          S.line([[0, -1.95, 0], [0, 1.95, 0]], { width: 1.2, parent: disc })
          for (let n = 1; n <= 9; n++) T(S, String(n), (n % 2 ? 1 : -1) * (0.1 + 0.17 * n) + (n % 2 ? 0.0 : 0), 0.16, 0.02, { size: 0.15, parent: disc, weight: 600 })
          for (let n = 0; n < 8; n++) tag(S, '', { r: 0.055, pos: [0, (n % 2 ? -1 : 1) * (0.1 + 0.17 * (n + 0.5)), 0.01], parent: disc, width: 1.4 })
          // the swing: nine stations on one arc, each joined to the pivot
          const names = ['4+', '3+', '2+', '1+', '0', '1−', '2−', '3−', '4−']; const tn = [4, 3, 2, 1, 0, 7, 6, 5, 4]
          names.forEach((n, i) => { const a = (i - 4) * 0.13; S.line([piv, at(a, L - 0.3)], { width: 1, dashed: true, color: S.theme.line }); tag(S, n, { r: 0.28, pos: at(a), color: S.tone(tn[i]), size: n === '0' ? 0.4 : 0.26 }) })
          ;[L + 0.55, L + 0.72].forEach((r) => S.line(path(60, (u) => at(lerp(-0.56, 0.56, u), r)), { width: 1.1, color: S.theme.line }))
          const w = (str, a, size = 0.15) => arcText(S, str, { r: L + 0.64, a: -Math.PI / 2 + a, c: [0, 5.2, 0], under: true, span: 0.5, size, color: S.theme.dim })
          w('PRESSURE', -0.38); w('CONTRACTS', 0); w('PRESSURE', 0.38)
          const lo = L + 1.35; const low = (a0, a1) => path(24, (u) => at(lerp(a0, a1, u), lo))
          arrowOn(S, low(-0.1, -0.62), { width: 2.4, head: 0.28 }); arrowOn(S, low(0.62, 0.12), { width: 2.4, head: 0.28 }); arrowOn(S, path(40, (u) => at(lerp(0.52, -0.6, u), L + 0.95)), { width: 2.2, head: 0.28 })
          tag(S, '', { r: 0.3, pos: at(0, lo), width: 2.4 }); zero(S, at(0, lo), { size: 0.4 })
          arcText(S, 'INHALATION', { r: lo + 0.62, a: -Math.PI / 2 - 0.4, c: [0, 5.2, 0], under: true, size: 0.46, weight: 700, span: 0.9 }); arcText(S, 'EXHALATION', { r: lo + 0.62, a: -Math.PI / 2 + 0.4, c: [0, 5.2, 0], under: true, size: 0.46, weight: 700, span: 0.9 })
          arcText(S, 'CONTRACTION POSITIVE', { r: lo - 0.28, a: -Math.PI / 2 - 0.3, c: [0, 5.2, 0], under: false, size: 0.13, color: S.theme.dim, span: 0.6 }); arcText(S, 'EXPANSION NEGATIVE', { r: lo - 0.28, a: -Math.PI / 2 + 0.3, c: [0, 5.2, 0], under: false, size: 0.13, color: S.theme.dim, span: 0.6 })
          const rod = S.line([piv, at(0, L - 0.45)], { width: 2.6 }); const ball = S.solid(new THREE.SphereGeometry(0.14, 20, 14)); const halo = S.glow(1.1, { color: S.tone(2) })
          return (t) => { const a = 0.52 * Math.sin(t * 0.7); const p = at(a, L - 0.45); ball.position.copy(p); halo.position.copy(p); S.setLine(rod, [piv, p]); disc.rotation.z = -a * 1.4; clock.rotation.z = a * 2 }
        } },
      { v: '68', t: 'Fig. 68', camera: [1.2, 1.2, 14.2], target: [0, 0, 0], note: 'The octave formula as nine circles. From rest it generates through 1, 2 and 3 to the long middle pair 4-0-4, then degenerates through 3, 2 and 1 to rest. The bead runs the two-way journey from zero, through zero, to zero.',
        build (S) {
          border(S, 12.8, 4.8, { z: -0.6 }); octaveRow(S)
          T(S, 'GENERATION', -2.9, 1.7, 0, { size: 0.3, weight: 700 }); T(S, 'DEGENERATION', 2.9, 1.7, 0, { size: 0.3, weight: 700 })
          T(S, 'POSITIVE', -2.9, -1.55, 0, { size: 0.3, weight: 700, color: S.tone(2) }); T(S, 'NEGATIVE', 2.9, -1.55, 0, { size: 0.3, weight: 700, color: S.tone(6) })
          S.line([[-5.3, 1.1, 0], [5.3, 1.1, 0]], { width: 1, dashed: true, color: S.theme.line })
          const bead = S.flow(1, (u, i, o) => o.set(lerp(-5.3, 5.3, u), 1.1, 0), { size: 0.32, speed: 0.07, colorAt: (u) => S.toneAt(u * 8) })
          return (t, dt) => bead.userData.step(dt)
        } }
    ]
  },
  'ncu-87': {
    camera: [1.3, 1.3, 14.6], target: [0, 0.3, 0],
    note: 'Russell draws the octave wave as a row of nine. Rest begins it and rest ends it, with motion between: generation on the rising tones, degeneration on the falling ones, and a pair 4-0-4 at the centre that is a rest of its own. Here the row also rises and falls in height, as the wave does.',
    build (S) {
      border(S, 13.2, 6.2, { z: -0.6, pos: [0, 0.35] }); octaveRow(S, { rise: 0.6, y0: -0.2 })
      T(S, 'GENERATION', -2.9, 3.0, 0, { size: 0.34, weight: 700 }); T(S, 'DEGENERATION', 2.9, 3.0, 0, { size: 0.34, weight: 700 })
      ;[['R E S T .', -5.2], ['M O T I O N', -2.55], ['. R E S T', 0], ['M O T I O N', 2.55], ['R E S T', 5.2]].forEach(([w, x]) => T(S, w, x, 2.15 - Math.abs(x) * 0.02, 0, { size: 0.22, weight: 600 }))
      T(S, '· POSITIVE ·', -2.6, -1.9, 0, { size: 0.32, weight: 700, color: S.tone(2) }); T(S, '· NEGATIVE ·', 2.6, -1.9, 0, { size: 0.32, weight: 700, color: S.tone(6) })
    }
  },
  'as-8-10': {
    camera: [1.4, 0.7, 18.5], target: [0, -0.3, 0],
    figs: [
      { v: '8', t: 'Fig. 8', camera: [2.4, 0.6, 18], target: [0, -1.6, -1], note: 'The arch as bars again, with Russell\'s reading of it as sex division and sex union. Fluorine, chlorine and bromine on the blue side each drop to meet lithium, sodium and potassium on the red side, and the pair becomes one salt in the middle.',
        build (S) {
          const A = arch(S); splitArch(S, A); const base = A.yL(1) - 1.7; const ink = S.theme.ink
          ;[['F', 'Li', 'Fluorine', 'Lithium fluoride', 'Lithium'], ['Cl', 'Na', 'Chlorine', 'Sodium chloride', 'Sodium'], ['Br', 'K', 'Bromine', 'Potassium bromide', 'Potassium']].forEach(([l, r, ln, mn, rn], k) => {
            const a = A.where[l]; const b = A.where[r]; const y = base - k * 1.0; const z = a.z
            arrowOn(S, [a.clone().add(vec(0, -0.22, 0)), vec(a.x, y + 0.25, z)], { width: 1.8, head: 0.22, color: S.tone(6) }); arrowOn(S, [b.clone().add(vec(0, -0.22, 0)), vec(b.x, y + 0.25, z)], { width: 1.8, head: 0.22, color: S.tone(2) })
            S.line([[a.x, y, z], [b.x, y, z]], { width: 1.8 }); for (const x of [a.x, 0, b.x]) zero(S, [x, y, z], { size: 0.5 })
            T(S, ln, a.x - 1.0, y - 0.05, z, { size: 0.2, color: S.tone(6) }); T(S, mn, 0, y - 0.42, z, { size: 0.2 }); T(S, rn, b.x + 1.0, y - 0.05, z, { size: 0.2, color: S.tone(2) })
          })
          T(S, 'BLUE', -5.4, base + 0.7, 0, { size: 0.4, weight: 700, color: S.tone(6) }); T(S, 'RED', 5.4, base + 0.7, 0, { size: 0.4, weight: 700, color: S.tone(2) })
          T(S, 'NATURE KNOWS NO OTHER PROCESS THAN SEX DIVISION AND SEX UNITY', 0, base - 2.75, 0, { size: 0.28 })
        } },
      { v: '9', t: 'Fig. 9', note: 'What Russell calls man\'s cosmogony: a positive and a negative charge, a bar magnet with its poles pulling arrows in, and magnetic lines of force looping from pole to pole. He held that none of these exist in nature.',
        build: (S) => cosmogony(S, false) },
      { v: '10', t: 'Fig. 10', note: 'God\'s cosmogony, as Russell draws it: both the red box and the blue box are positive, one for each half of the spectrum, with zero between. Instead of a bar there are two points joined by paired spirals, and the lines of force become curved planes of equal pressure.',
        build: (S) => cosmogony(S, true) }
    ]
  },
  'as-19': {
    camera: [1.3, 0.8, 13.5], target: [0, -1.5, 0],
    note: ['Two figures, blue and red, reach from either side towards one light. Below, the divided two are joined into the united one.', 'Russell calls this the whole process of creating and recreating matter. The figures drift a little towards and away from the light.'],
    build (S) {
      const blue = S.tone(6); const red = S.tone(2); const ly = -0.1
      S.glow(5, { opacity: 0.8 }).position.set(0, ly, 0); S.glow(2, { opacity: 1 }).position.set(0, ly, 0)
      cone(S, { apex: [0, -2.4, 0], base: [0, ly, 0], r: 1.1, rays: 14, rings: 0, shade: 0.07, opacity: 0.6 })
      const star = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2; star.push(vec(Math.cos(a) * 0.3, ly + Math.sin(a) * 0.3, 0), vec(Math.cos(a) * 1.5, ly + Math.sin(a) * 1.5, 0)) }
      S.segments(star, { width: 1, opacity: 0.6 })
      const f1 = seeker(S, { pos: [-2.75, -1.85, 0], color: blue, s: 1 })
      const f2 = seeker(S, { pos: [2.75, -1.85, 0], color: red, s: -1 })
      T(S, 'BLUE', -3.4, 1.9, 0, { size: 0.5, weight: 700, color: blue }); T(S, 'RED', 3.4, 1.9, 0, { size: 0.5, weight: 700, color: red })
      const y = -3.0
      tag(S, '+', { r: 0.5, pos: [-3.2, y, 0], size: 0.7, width: 2.4 }); tag(S, '+', { r: 0.5, pos: [3.2, y, 0], size: 0.7, width: 2.4 })
      S.globe(0.6, { color: S.theme.ink }).position.set(0, y, 0); S.line(path(48, (u) => [0, Math.cos(u * TAU) * 0.62 + y, Math.sin(u * TAU) * 0.62]), { width: 1.6 })
      arrowOn(S, [[-2.65, y, 0], [-0.8, y, 0]], { width: 1.4, head: 0.2 }); arrowOn(S, [[2.65, y, 0], [0.8, y, 0]], { width: 1.4, head: 0.2 })
      T(S, 'THE\nDIVIDED TWO', -3.2, y - 1.0, 0, { size: 0.34, weight: 600 }); T(S, 'THE\nUNITED ONE', 0, y - 1.0, 0, { size: 0.34, weight: 600 }); T(S, 'THE\nDIVIDED TWO', 3.2, y - 1.0, 0, { size: 0.34, weight: 600 })
      T(S, 'THE DIVINE TRINITY', 0, y - 1.95, 0, { size: 0.62, weight: 700 })
      const lamp = S.glow(5, { opacity: 0 })
      return (t) => { const k = Math.sin(t * 0.6); f1.position.x = -2.75 + 0.18 * k; f2.position.x = 2.75 - 0.18 * k }
    }
  },
  'as-47': {
    camera: [1.2, 0.8, 21], target: [0, -0.1, 0],
    note: ['Nature pairs her sexes so that opposites meet: red beside blue, father beside mother, in bars, in turning circles and in rings along the wave. Rows A to D show the electric current as a chain of units.', 'The boxed and hatched places show what Russell says nature will not allow: one unit turned round, so that blue meets blue or mother meets mother.'],
    build (S) {
      const red = S.tone(2); const blue = S.tone(6); const xs = [-4.05, -1.35, 1.35, 4.05]; const spin = []
      T(S, 'SEX DIVISION IN THE ELECTRIC CURRENT', 0, 7.5, 0, { size: 0.5, weight: 700 })
      ;[['A', 6.25], ['B', 4.9], ['C', 3.3], ['D', 1.2], ['E', -1.2], ['F', -3.8]].forEach(([l, y]) => T(S, l, -6.7, y, 0, { size: 0.6, weight: 700 }))
      const half = (col) => new THREE.Color(col)
      const bar = (y, k, flip, hatch) => {
        const x = xs[k]; const a = flip ? blue : red; const b = flip ? red : blue
        S.box([1.9, 0.3, 0.3]).position.set(x, y, 0)
        S.solid(new THREE.BoxGeometry(0.95, 0.3, 0.3), { color: a, opacity: 0.4 }).position.set(x - 0.475, y, 0); S.solid(new THREE.BoxGeometry(0.95, 0.3, 0.3), { color: b, opacity: 0.4 }).position.set(x + 0.475, y, 0)
        zero(S, [x, y, 0.2], { size: 0.26 }); T(S, flip ? 'BLUE' : 'RED', x - 0.5, y + 0.42, 0, { size: 0.27, color: a }); T(S, flip ? 'RED' : 'BLUE', x + 0.5, y + 0.42, 0, { size: 0.27, color: b })
        if (hatch) S.segments(Array.from({ length: 16 }, (_, i) => vec(x - 0.95 + (i >> 1) * 0.25 + (i % 2) * 0.08, y + (i % 2 ? 0.15 : -0.15), 0.16)), { width: 1 })
      }
      const bracket = (x0, x1, y, txt, col) => { S.line(path(14, (u) => [lerp(x0, x1, u), y + 0.22 * Math.sin(Math.PI * u), 0]), { width: 1.4, color: col }); T(S, txt, (x0 + x1) / 2, y + 0.5, 0, { size: 0.26, weight: 600, color: col }) }
      xs.forEach((_, k) => { bar(6.25, k, false); bar(4.9, k, k === 2, k === 2) })
      bracket(xs[1] + 0.5, xs[2] - 0.5, 5.3, 'BLUE · BLUE', blue); bracket(xs[2] + 0.5, xs[3] - 0.5, 5.3, 'RED · RED', red)
      // turning circles and coils: a coil wound on each unit, swelling from one half to the other
      const turners = (y, flips) => xs.forEach((x, k) => [-0.5, 0.5].forEach((s, h) => {
        const c = (s < 0) === !flips[k] ? red : blue; const g = S.group(); g.position.set(x + s, y, 0)
        const ball = S.globe(0.34, { color: c, lines: 7, parent: g }); g.userData.dir = c === red ? 1 : -1; spin.push(ball)
        const dir = c === red ? 1 : -1; arrowOn(S, path(16, (u) => { const a = dir * lerp(0.4, 1.7 * Math.PI, u) - Math.PI / 2; return [Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.1] }), { width: 1.8, head: 0.14, color: c, parent: g })
      }))
      const coils = (y, flips) => xs.forEach((x, k) => {
        const f = flips[k]; coil(S, { a: [x - 0.95, y, 0], b: [x + 0.95, y, 0], r: (u) => 0.08 + 0.5 * Math.sin(Math.PI * u) ** 1.2, turns: 6, squash: 0.45, width: 1.4, colorAt: (u) => new THREE.Color((u < 0.5) === !f ? red : blue) })
        S.box([1.9, 0.14, 0.14]).position.set(x, y, 0); if (k < 3) zero(S, [x + 1.1, y, 0], { size: 0.16 })
      })
      const none = [false, false, false, false]; const turned = [false, false, true, false]
      turners(3.9, none); coils(2.8, none); coils(1.7, turned); turners(0.55, turned)
      dust(S, 260, (i, rnd, o) => { const u = rnd(); o.set(lerp(xs[1] - 0.2, xs[2] + 1.3, u), 2.25 + 0.2 * rnd() - 0.15, (rnd() - 0.5) * 0.8); return 0.75 }, { size: 0.05, seed: 4 })
            // E and F: units of the wave. A glowing node on an arc, a large ring on each side linked through the arc, father red and mother blue.
      const R = 1.5
      const unit = (x, y, left, right, ll, rl) => {
        const lamp = S.glow(0.9, { opacity: 0.9 }); lamp.position.set(x, y + R + 0.05, 0)
        S.line(arc(R, 0.1, Math.PI - 0.1, { c: [x, y, 0], n: 40 }), { width: 1.4 }); S.line([[x - 2.0, y, 0], [x + 2.0, y, 0]], { width: 1, dashed: true, color: S.theme.dim })
        const orbit = S.ring(1.5, { width: 1.4, color: S.theme.dim }); orbit.position.set(x, y, 0); orbit.scale.set(1, 1, 0.22)
        ;[[2.3, left], [0.84, right]].forEach(([a, c]) => {
          const r = S.ring(0.8, { width: 3.2, color: c }); r.position.set(x + Math.cos(a) * R, y + Math.sin(a) * R, 0)
          r.quaternion.setFromUnitVectors(vec(0, 1, 0), vec(-Math.sin(a), Math.cos(a), 0.55).normalize())
        })
        T(S, ll[0], x - 2.0, y + 0.35, 0, { size: 0.32, weight: 600, color: ll[1] }); T(S, rl[0], x + 2.0, y + 0.35, 0, { size: 0.32, weight: 600, color: rl[1] })
      }
      const F = ['FATHER', red]; const M = ['MOTHER', blue]
      unit(-3.0, -2.2, red, blue, F, M); unit(3.0, -2.2, red, blue, F, M); unit(-3.0, -4.7, red, blue, F, M); unit(3.0, -4.7, blue, blue, M, M)
      border(S, 2.3, 1.1, { pos: [0, -5.1], z: 0.05, color: S.theme.ink })
      T(S, 'MOTHER\nMOTHER', 0, -5.1, 0.06, { size: 0.3, weight: 600, color: blue })
      T(S, 'VIOLATION OF\nSEX DIVISION\nIN THE WAVE', -1.3, -6.6, 0, { size: 0.3, weight: 600 }); arrowOn(S, [[-0.1, -6.2, 0], [-0.1, -5.7, 0]], { width: 1.4, head: 0.2 })
      return (t) => spin.forEach((b) => { b.rotation.y = t * 0.7 * (b.material.uniforms.ink.value.getHex() === new THREE.Color(red).getHex() ? 1 : -1) })
    }
  }
}
