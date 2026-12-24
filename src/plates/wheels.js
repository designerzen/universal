// The Universal One: the two fan charts, the S-shaped locked-potential plates, the
// emanation orbits, the nebulae of Chart No. 2 and the octave wheels of the ten-octave cycle.
import { TAU, lerp, clamp, vec, path, arc, text, flat, textOn, arcText, tag, zero, arrowOn, dust, gauss, nebula, border, UI } from './kit.js'
import { ELEMENTS } from '../data/elements.js'

const D = Math.PI / 180
// Plate pixels (y down) to scene units, about the plate point (ox, oy).
const mapper = (ox, oy, s) => (x, y, z = 0) => [(x - ox) * s, (oy - y) * s, z]
const seg = (S, P, list, o = {}) => S.segments(list.map(([x, y, z = 0]) => P(x, y, z)), { width: 1.5, ...o })
const rect = (S, P, x0, y0, x1, y1, o = {}) => S.line([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], { closed: true, width: 1.4, color: S.theme.line, ...o })

// Lettering with a ground-coloured plate behind it, so a rule can run under the words.
function lab (S, str, pos, { rot = 0, size = 0.2, bg = false, ...o } = {}) {
  const m = flat(S, str, { pos, rot: [0, 0, rot], size, ...o })
  if (bg) {
    const { width, height } = m.geometry.parameters
    const p = S.plane(width * 0.9, height * 0.6, { color: S.theme.bg, opacity: 1, parent: o.parent })
    p.position.set(pos[0], pos[1], pos[2] - 0.004); p.rotation.z = rot; p.renderOrder = 7
  }
  return m
}
const arw = (S, P, a, b, o = {}) => arrowOn(S, [P(...a), P(...b)], { head: 0.17, width: 1.5, ...o })

// Russell's marks: ‡ (equally male and female), and the two stacked charge signs.
const dag = (S, P, x, y, o) => seg(S, P, [[x, y - 48], [x, y + 48], [x - 30, y - 15], [x + 30, y - 15], [x - 30, y + 15], [x + 30, y + 15]], o)
const sign = (S, P, x, y, kind, o = {}) => {
  const z = o.z || 0
  const L = kind === 'A' ? [[x - 50, y, z], [x + 50, y, z], [x - 18, y + 36, z], [x + 18, y + 36, z], [x, y + 18, z], [x, y + 54, z]]
    : [[x - 45, y, z], [x + 45, y, z], [x, y - 55, z], [x, y + 55, z], [x - 16, y + 66, z], [x + 16, y + 66, z]]
  return seg(S, P, L, { width: 1.8, ...o })
}
const pm = (S, P, x, y, flip, o) => seg(S, P, [[x - 30, y], [x + 30, y], [x, y - 30], [x, y + 30], [x - 22, y + (flip ? -62 : 62)], [x + 22, y + (flip ? -62 : 62)]], { width: 2.2, ...o })
// Russell's sign for magnetism: an upturned horseshoe, here sized in scene units.
const magnet = (S, [x, y, z], w = 0.09, o = {}) => S.line([[x - w, y - w * 1.5, z], [x - w, y, z], ...path(10, (u) => [x + Math.cos(Math.PI * (1 - u)) * w, y + Math.sin(Math.PI * u) * w * 0.9, z]), [x + w, y, z], [x + w, y - w * 1.5, z]], { width: 1.8, ...o })

// A small gyroscope cross: ring, two arms with heads at both ends, a word along each.
function gyro (S, P, c, r, words, { arm = r + 0.42, size = 0.13, speed = 0.1, z = 0 } = {}) {
  const [x, y] = c
  S.line(arc(r, 0, TAU, { c: [x, y, z], n: 56 }), { width: 1.4 })
  const g = S.ring(r, { width: 1, opacity: 0.4, color: S.theme.dim }); g.position.set(x, y, z); g.rotation.z = Math.PI / 2
  arrowOn(S, [[x, y - arm, z], [x, y + arm, z]], { both: true, head: 0.16, width: 1.5 })
  arrowOn(S, [[x - arm, y, z], [x + arm, y, z]], { both: true, head: 0.16, width: 1.5 })
  lab(S, words[0], [x, y, z + 0.01], { rot: Math.PI / 2, size, bg: true, weight: 500 })
  lab(S, words[1], [x, y, z + 0.02], { size, bg: true, weight: 500 })
  return S.flow(5, (u, i, o) => o.set(x + Math.cos(u * TAU) * r, y + Math.sin(u * TAU) * r, z), { size: 0.13, speed, color: S.tone(2) })
}

// ---------------------------------------------------------------- the two fans
const STEP = 9.7
// A circled symbol of the fan: solid ring, dashed ring or a half ring on the outer side.
function dial (S, str, pos, { r = 0.19, dashed = false, half = 0, color, parent, size } = {}) {
  const g = S.group(parent); g.position.set(...pos)
  const ink = dashed ? S.theme.dim : S.theme.ink
  if (half) {
    const pts = arc(r, half - Math.PI / 2, half + Math.PI / 2)
    S.line([...pts, pts[0]], { width: 2, color, parent: g })
    if (str) flat(S, str, { size: r * 0.9, color: ink, weight: 500, parent: g, pos: [Math.cos(half) * r * 0.32, Math.sin(half) * r * 0.32, 0.01] })
  } else if (dashed) {
    S.line(arc(r, 0, TAU, { n: 40 }), { width: 1.2, dashed: true, dash: 0.05, gap: 0.04, color, parent: g })
    if (str) flat(S, str, { size: size || r * 0.95, color: ink, weight: 400, parent: g, pos: [0, 0, 0.01] })
  } else tag(S, str, { r, color, size, parent: g, width: 2.2 })
  return g
}
const fanWing = (S, P, side, x0, y0, x1, y1, o) => S.line(side < 0 ? [P(x0, y0), P(x1, y0), P(x0, y1)] : [P(x1, y0), P(x0, y0), P(x1, y1)], { closed: true, width: 1.8, ...o })

// Tiers fade in and out together; with motion paused they jump straight to their state.
function tiers (S, rows, extra) {
  let want = rows.length - 1; const cur = rows.map(() => 1)
  return {
    set (k, v) { if (k === 'tiers') want = v },
    update (t, dt) { rows.forEach((g, i) => { const w = S.ease(cur[i], i <= want ? 1 : 0, dt); if (w !== cur[i]) { cur[i] = w; S.fade(g, w) } }); extra?.(t, dt) }
  }
}

// ---------------------------------------------------------------- the S-shaped plates
// Two half circles on one vertical line: the upper bulges left, the lower right. Depth
// follows opposition: nil at the ends and the neck, greatest where the heavy lines cross.
function ess (P, { ax, cu, cl, r, zh }) {
  const up = (f, k = 1) => { const th = (90 + 180 * f) * D; return P(ax + r * k * Math.cos(th), cu - r * k * Math.sin(th), zh * Math.sin(Math.PI * f)) }
  const lo = (f, k = 1) => { const th = (90 - 180 * f) * D; return P(ax + r * k * Math.cos(th), cl - r * k * Math.sin(th), -zh * Math.sin(Math.PI * f)) }
  return { up, lo }
}
const along = (S, str, fn, f0, f1, o) => textOn(S, str, (u) => fn(lerp(f0, f1, u)), o)

// ---------------------------------------------------------------- the wheels
const NAME = { Blackton: 'Blacton', Helenon: 'Helenine', Beryllium: 'Berylium', Dysprosium: 'Disbrossium', Tomium: 'Tomion' }
const FM = { 0: 0, '1+': 1 / 8, '2+': 2 / 8, '3+': 3 / 8, 4: 0.5, '3-': 5 / 8, '2-': 6 / 8, '1-': 7 / 8, '0e': 1 }
const TI = { 0: 0, '1+': 1, '2+': 2, '3+': 3, 4: 4, '3-': 5, '2-': 6, '1-': 7, '0e': 8 }
const ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th']
const nameOf = (e) => (NAME[e.name] || e.name).toUpperCase()
const codeOf = (e) => {
  const k = e.key; const o = e.oct
  if (k === '0') return `${o}00=`
  if (k === '0e') return '100='
  if (k === '4') return `${o}04‡`
  return `${o}0${k[0]}${k.endsWith('-') ? '−' : '+'}`
}

// One element's box, laid along direction `ang` (radians, y up) and read outward or flipped to read upright.
function box (S, str, { pos, ang, L, H, w = 1.6, code, cc, dash, size, cs }) {
  const g = S.group(); g.position.set(...pos)
  const flip = Math.cos(ang) < -1e-6; g.rotation.z = ang + (flip ? Math.PI : 0)
  const dir = flip ? -1 : 1
  const p = S.plane(L, H, { color: S.theme.bg, opacity: 1, parent: g }); p.position.z = -0.006; p.renderOrder = 2
  const l = S.line([[-L / 2, -H / 2, 0], [L / 2, -H / 2, 0], [L / 2, H / 2, 0], [-L / 2, H / 2, 0]], { closed: true, width: w, dashed: !!dash, dash: 0.06, gap: 0.04, parent: g }); l.renderOrder = 3
  const fs = size || Math.min(H * 0.78, L * 0.92 / (str.length * 0.64))
  flat(S, str, { size: fs, parent: g, weight: 500, color: dash ? S.theme.dim : S.theme.ink })
  if (code) { const c = cs || 0.15; flat(S, code, { size: c, color: cc, weight: 600, parent: g, pos: [dir * (L / 2 + 0.05 + code.length * 0.3 * c), 0, 0] }) }
  return g
}

function wheel (S, W) {
  const { s, ox, oy, ax, zs, octs } = W
  const P = mapper(ox, oy, s); const n0 = octs[0].n; const last = octs[octs.length - 1]
  const zOf = (o, f) => zs * (o.n - n0 + f)
  const at = (o, f) => { const th = (o.n % 2 ? 90 - 180 * f : 270 - 180 * f) * D; return { x: ax + o.r * Math.cos(th), y: o.cy - o.r * Math.sin(th), th, z: zOf(o, f) } }
  const place = (o, f) => { const a = at(o, f); return { p: P(a.x, a.y, a.z), th: a.th, a } }
  const zmid = zs * octs.length / 2; const Lu = W.L * s; const Hu = W.H * s
  const put = (e, o, f, o2 = {}) => {
    const { p, th } = place(o, f)
    box(S, nameOf(e), { pos: p, ang: th, L: Lu, H: Hu, w: e.key === '4' ? 2.8 : 1.6, code: (e.lost && !W.nostar ? '* ' : '') + codeOf(e), cc: S.tone(TI[e.key]), cs: W.cs, dash: W.faint?.includes(e.id), ...o2 })
  }
  for (const o of octs) {
    S.line(path(64, (u) => place(o, u).p), { width: 3.8 })
    S.line([place(o, 0).p, place(o, 1).p], { width: 1.2 })
    const m = at(o, 0.5); const dir = o.n % 2 ? 1 : -1
    S.line([P(ax, m.y, m.z), P(m.x - dir * W.L / 2, m.y, m.z)], { width: 1.3 })
    lab(S, `${ORD[o.n - 1]} OCTAVE`, P(ax + dir * o.r * 0.7, m.y, m.z), { size: 0.17, bg: true, weight: 500 })
    dag(S, P, ax + dir * o.r * 0.34, m.y, { z: m.z })
    for (const e of ELEMENTS.filter((q) => q.oct === o.n && !q.mid)) put(e, o, FM[e.key])
  }
  const nx = ELEMENTS.find((q) => q.id === `${last.n + 1}-0`)
  if (nx && !ELEMENTS.some((q) => q.oct === last.n && q.key === '0e')) put(nx, last, 1)
  for (const q of W.mids || []) {
    const o = octs.find((r) => r.n === q.n)
    for (const e of ELEMENTS.filter((t) => t.oct === q.n && t.mid)) {
      const k = e.key.charCodeAt(0) - 65; const f0 = q.f0 + k * q.df; const f = e.key.endsWith('+') ? f0 : 1 - f0
      const { p, th } = place(o, f)
      box(S, nameOf(e), { pos: p, ang: th, L: q.L * s, H: q.H * s, w: 1, code: e.label, cc: S.tone(e.key.endsWith('+') ? 3 : 5), cs: 0.09 })
    }
  }
  // Doubled bars across the axis, the signs and the chart's own frame.
  for (const n of W.bars || []) {
    const o = octs.find((r) => r.n === n)
    for (const f of [0.22, 0.78]) { const a = at(o, f); seg(S, P, [[ax - 34, a.y - 7, a.z], [ax + 34, a.y - 7, a.z], [ax - 34, a.y + 7, a.z], [ax + 34, a.y + 7, a.z]], { width: 2 }) }
  }
  for (const [x, y, k] of W.glyphs || []) sign(S, P, x, y, k, { z: zmid })
  if (W.frame) rect(S, P, ...W.frame)
  // The magnified arcs of mid-tones: a lens drawn closer to the reader than the wheel.
  for (const M of W.mags || []) {
    const o = octs.find((r) => r.n === M.n); const zM = zOf(o, 0.5) + 0.9
    const mp = (y) => { const dy = y - M.cy; const dx = M.side * Math.sqrt(M.R * M.R - dy * dy); return { x: M.cx + dx, y, ang: Math.atan2(-dy, dx) } }
    const ys = M.items.map((q) => q[1])
    S.line(path(60, (u) => { const m = mp(lerp(ys[0] - 20, ys[ys.length - 1] + 20, u)); return P(m.x, m.y, zM) }), { width: 4.2 })
    const ticks = []
    M.items.forEach(([k, y, kind], i) => {
      const nb = [M.items[i - 1], M.items[i + 1]].filter(Boolean).map((q) => Math.abs(q[1] - y))
      const d = Math.min(...nb); const m = mp(y)
      const e = ELEMENTS.find((q) => q.id === `${M.n}-${k}`)
      if (kind !== 'main') {
        const al = Math.asin((y - M.cy) / M.R); const f = 0.5 + M.dirn * al / (1.5 * Math.PI)
        for (const df of [-0.008, 0, 0.008]) { const a = at(o, f + df); ticks.push(P(a.x - Math.cos(a.th) * 46, a.y + Math.sin(a.th) * 46, a.z), P(a.x + Math.cos(a.th) * 46, a.y - Math.sin(a.th) * 46, a.z)) }
      }
      if (kind === 'x') { lab(S, 'X', P(m.x, m.y, zM), { size: 0.26, weight: 600 }); return }
      const H = kind === 'main' ? 48 : clamp(d * 0.32, 15, 34); const L = kind === 'main' ? W.L : 60 + H * 2.8
      const code = kind === 'main' ? codeOf(e) : k === 'L-' ? 'M−L−' : e.label
      box(S, nameOf(e), { pos: P(m.x, m.y, zM), ang: m.ang, L: L * s, H: H * s, w: kind === 'main' ? 2.6 : 1, code, cc: S.tone(TI[k] ?? (k.endsWith('+') ? 3 : 5)), cs: kind === 'main' ? W.cs : 0.1 })
    })
    S.segments(ticks, { width: 1.3 })
  }
  for (const [f, ys, M] of W.links || []) {
    const o = octs.find((r) => r.n === W.mags[M || 0].n); const Mg = W.mags[M || 0]
    const a = place(o, f); const dy = ys - Mg.cy; const mx = Mg.cx + Mg.side * Math.sqrt(Mg.R * Mg.R - dy * dy)
    const A = vec(...a.p); const B = vec(...P(mx, ys, zOf(o, 0.5) + 0.9)); const u = B.clone().sub(A).normalize()
    arrowOn(S, [A.clone().addScaledVector(u, Lu * 0.75), B.clone().addScaledVector(u, -Lu * 0.55)], { both: true, head: 0.16, width: 1.2 })
  }
  W.after?.(S, { P, place, zmid, at })
  const spin = S.flow(7, (u, i, o) => { const k = Math.min(octs.length - 1, Math.floor(u * octs.length)); o.set(...place(octs[k], u * octs.length - k).p) }, { color: S.tone(2), size: 0.17, speed: 0.018 })
  return (t, dt) => spin.userData.step(dt)
}

// Lettering held by its left, right or centre edge.
function put (S, str, pos, { al = 'c', ...o } = {}) {
  const m = lab(S, str, pos, { size: 0.13, weight: 500, ...o })
  m.position.x += (al === 'l' ? 1 : al === 'r' ? -1 : 0) * (m.geometry.parameters.width - 0.1) / 2
  return m
}
// The plus over minus (or minus over plus) of a quadrant, set at depth z.
const pz = (S, P, x, y, flip, z, o) => seg(S, P, [[x - 30, y, z], [x + 30, y, z], [x, y - 30, z], [x, y + 30, z], [x - 22, y + (flip ? -62 : 62), z], [x + 22, y + (flip ? -62 : 62), z]], { width: 2.2, ...o })
// The S is one group; its depth scales from the flat page to the full coil.
function coiled (S, sg, spins) {
  let want = 1; let cur = 1
  return {
    set (k, v) { if (k === 'coil') want = v / 100 },
    update (t, dt) { const w = S.ease(cur, want, dt); if (w !== cur) { cur = w; sg.scale.z = Math.max(w, 0.02) } spins.forEach((q) => q.userData.step(dt)) }
  }
}
const COIL = { k: 'coil', type: 'range', label: 'Coil of the S', min: 0, max: 100, step: 1, value: 100, ends: ['Flat page', 'Side-on coil'] }
const CAM103 = [0.8, 0.6, 11.4]

const OCT_NOTE = 'Russell lays the cycle out as a spiral of half turns, one octave to each. Here each half turn climbs towards you, so the wheel becomes a helix. Look at it from the side to see the octaves stacked.'

export default {
  // ---------------------------------------------------------------- Plate 24
  'u1-24': {
    camera: [1.8, 0.8, 12.4], target: [0, -0.95, 1.2],
    note: ['Russell shows one substance dividing, tier by tier, into the seven tones of matter: one, then a pair, then two more pairs, until nine circles stand along the bottom arc.', 'Here each tier steps toward you as it multiplies. The left wing reads as evolution, the right as dissolution, and the seven circles at the foot are his seven apparent substances.'],
    controls: [{ k: 'tiers', type: 'range', label: 'Tiers of division', min: 0, max: 5, step: 1, value: 5, ends: ['The One', 'Matter'] }],
    build (S) {
      const s = 0.0047; const P = mapper(870, 840, s); const R = [275, 405, 505, 625, 745, 1000]
      const pt = (k, deg, dr = 0, z) => P(870 + (R[k] + dr) * Math.sin(deg * D), 340 + (R[k] + dr) * Math.cos(deg * D), z ?? 0.45 * k)
      const rows = R.map(() => S.group())
      const c0 = P(870, 340, 0)
      // Head of the chart: ONE, the sunburst under it, MIND over it.
      tag(S, '', { r: 0.36, pos: c0, width: 3 }); flat(S, 'ONE', { size: 0.36, weight: 500, pos: [c0[0], c0[1], 0.02] })
      arcText(S, 'MIND', { r: 0.62, a: Math.PI / 2, c: c0, size: 0.42, span: 1.7, weight: 500 })
      seg(S, P, Array.from({ length: 8 }, (_, i) => { const d = (i - 3.5) * 11; return [[870 + 82 * Math.sin(d * D), 340 + 82 * Math.cos(d * D)], [870 + 140 * Math.sin(d * D), 340 + 140 * Math.cos(d * D)]] }).flat(), { width: 1.6 })
      S.line(path(30, (u) => P(870 + 140 * Math.sin(lerp(-44, 44, u) * D), 340 + 140 * Math.cos(lerp(-44, 44, u) * D))), { width: 1.6 })
      text(S, 'THERE IS BUT', { size: 0.26, pos: P(480, 335, 0), weight: 500 }); text(S, 'COSMIC SUBSTANCE', { size: 0.26, pos: P(1272, 335, 0), weight: 500 })
      // The two wings.
      fanWing(S, P, -1, 205, 455, 718, 1075, { z: 0.45 }); fanWing(S, P, 1, 1043, 455, 1540, 1085, { z: 0.45 })
      text(S, 'EVOLUTION', { size: 0.27, pos: P(436, 530, 0.45), weight: 600 }); text(S, 'the concentrative\ndesire of mind', { size: 0.15, pos: P(400, 650, 0.45) })
      text(S, 'DISSOLUTION', { size: 0.27, pos: P(1325, 530, 0.45), weight: 600 }); text(S, 'the decentrative\ndesire of mind', { size: 0.15, pos: P(1345, 650, 0.45) })
      R.forEach((_, k) => {
        const g = rows[k]
        if (k < 5) {
          const a = k ? k * STEP + STEP / 2 : 46
          for (const dr of [-72, -50]) S.line(path(40, (u) => pt(k, lerp(-a, a, u), dr)), { width: 1.2, parent: g })
          const ds = k ? Array.from({ length: 2 * k + 2 }, (_, i) => (i - k - 0.5) * STEP) : Array.from({ length: 9 }, (_, i) => (i - 4) * 11.5)
          S.segments(ds.flatMap((d) => [pt(k, d, -72), pt(k, d, -50)]), { width: 1.1, parent: g })
        }
        for (let j = -k; j <= k && k < 5; j++) {
          const p = pt(k, j * STEP); const a = Math.abs(j); const ti = j <= 0 ? a : 8 - a; const col = S.tone(ti)
          const str = j === 0 ? '' : a === 4 ? '4‡' : `${a}${j < 0 ? '±' : '∓'}`
          if (k === 4 && a === 4) dial(S, str, p, { r: 0.2, half: (j * STEP - 90) * D, color: col, parent: g })
          else dial(S, str, p, { r: 0.19, dashed: a !== k, color: col, parent: g })
          if (j === 0) zero(S, [p[0], p[1], p[2] + 0.02], { size: 0.3, parent: g, color: a === k ? S.theme.ink : S.theme.dim, fill: null })
        }
        if (k === 5) {
          S.line(path(50, (u) => pt(5, lerp(-36, 36, u), -150)), { width: 1.4, parent: g })
          for (let j = -4; j <= 4; j++) {
            const a = Math.abs(j); const p = pt(5, j * STEP); const col = S.tone(j <= 0 ? a : 8 - a)
            if (a < 4) { S.line([pt(5, j * STEP, -62), pt(5, j * STEP, -150)], { width: 1.4, parent: g }); dial(S, j === 0 ? '' : `${a}${j < 0 ? '±' : '∓'}`, p, { r: 0.27, color: col, parent: g }); if (j === 0) zero(S, [p[0], p[1], p[2] + 0.02], { size: 0.42, parent: g }) } else dial(S, '4‡', p, { r: 0.3, half: (j * STEP - 90) * D, color: col, parent: g })
          }
          arcText(S, 'THESE SEVEN APPARENTLY DIFFERENT SUBSTANCES', { r: 1095 * s, a: -Math.PI / 2, under: true, c: [c0[0], c0[1], 2.25], size: 0.2, span: 1.5, parent: g })
          arcText(S, 'MATTER', { r: 1210 * s, a: -Math.PI / 2, under: true, c: [c0[0], c0[1], 2.25], size: 0.5, span: 1.3, spacing: 0.4, weight: 500, parent: g })
        }
      })
      return tiers(S, rows)
    }
  },

  // ---------------------------------------------------------------- Plate 74
  'u1-74': {
    camera: [1.8, 1.2, 11.6], target: [0, -0.35, 1.2],
    note: ['The sister chart to Plate 24. Russell divides one force into electricity and magnetism, which he calls the same force moving in opposite directions, and ends with energy at the edges and inertia between.', 'The bottom circles each hold an opposed pair of arrows; the middle one is equalised. A solid sphere stands by gravitation and a dispersed one by radiation.'],
    controls: [{ k: 'tiers', type: 'range', label: 'Tiers of division', min: 0, max: 5, step: 1, value: 5, ends: ['The One', 'Complexity'] }],
    build (S) {
      const s = 0.0047; const P = mapper(835, 840, s); const R = [335, 470, 585, 745, 1010]; const ST2 = 10.2
      const pt = (k, deg, dr = 0, z) => P(835 + (R[k] + dr) * Math.sin(deg * D), 330 + (R[k] + dr) * Math.cos(deg * D), z ?? 0.45 * (k + 1))
      const rows = R.map(() => S.group()); const c0 = P(835, 330, 0)
      tag(S, '', { r: 0.36, pos: c0, width: 3 }); flat(S, 'ONE', { size: 0.36, weight: 500, pos: [c0[0], c0[1], 0.02] })
      arcText(S, 'SIMPLICITY', { r: 0.64, a: Math.PI / 2, c: c0, size: 0.34, span: 1.9, weight: 500 })
      seg(S, P, Array.from({ length: 9 }, (_, i) => { const d = (i - 4) * 10; return [[835 + 85 * Math.sin(d * D), 330 + 85 * Math.cos(d * D)], [835 + 140 * Math.sin(d * D), 330 + 140 * Math.cos(d * D)]] }).flat(), { width: 1.6 })
      S.line(path(30, (u) => P(835 + 140 * Math.sin(lerp(-44, 44, u) * D), 330 + 140 * Math.cos(lerp(-44, 44, u) * D))), { width: 1.6 })
      text(S, 'THERE IS BUT', { size: 0.3, pos: P(500, 330, 0), weight: 500 }); text(S, 'DYNAMIC FORCE', { size: 0.3, pos: P(1190, 330, 0), weight: 500 })
      text(S, 'MEANS VOLTAGE', { size: 0.15, pos: P(415, 225, 0) }); text(S, 'MEANS AMPERAGE', { size: 0.15, pos: P(1270, 225, 0) })
      flat(S, 'V', { size: 0.5, pos: P(195, 235, 0), weight: 500 }); flat(S, 'A', { size: 0.5, pos: P(1485, 235, 0), weight: 500 })
      fanWing(S, P, -1, 165, 455, 690, 1090, { z: 0.45 }); fanWing(S, P, 1, 978, 455, 1500, 1090, { z: 0.45 })
      text(S, 'GRAVITATION', { size: 0.4, pos: P(385, 520, 0.45), weight: 600 }); text(S, 'desire of electricity\nto integrate\ninto the appearance\nof form', { size: 0.16, pos: P(370, 710, 0.45) })
      text(S, 'RADIATION', { size: 0.4, pos: P(1250, 520, 0.45), weight: 600 }); text(S, 'desire of magnetism\nto disintegrate\ninto the disappearance\nof form', { size: 0.16, pos: P(1260, 710, 0.45) })
      S.globe(0.3, { lines: 13, parent: undefined }).position.set(...P(228, 905, 1.6))
      dust(S, 420, (i, rnd, o) => { o.set(gauss(rnd), gauss(rnd), gauss(rnd)).multiplyScalar(0.2); return 0.9 - o.length() * 0.8 }, { size: 0.045, seed: 4 }).position.set(...P(1415, 880, 1.6))
      // Tier 0: the one force parts into electricity and magnetism.
      const g0 = rows[0]
      for (const dr of [-34, 34]) S.line(path(40, (u) => pt(0, lerp(-44, 44, u), dr)), { width: 1.2, parent: g0 })
      S.line([pt(0, 0, -34), pt(0, 0, 34)], { width: 1.6, parent: g0 })
      arcText(S, 'ELECTRICITY', { r: R[0] * s, a: -Math.PI / 2 - 0.45, under: true, c: [c0[0], c0[1], 0.45], size: 0.17, span: 0.9, color: S.tone(2), weight: 500, parent: g0 })
      arcText(S, 'MAGNETISM', { r: R[0] * s, a: -Math.PI / 2 + 0.45, under: true, c: [c0[0], c0[1], 0.45], size: 0.17, span: 0.9, color: S.tone(6), weight: 500, parent: g0 })
      // Tiers 1 and 2: the same force, moving in opposite directions.
      const g1 = rows[1]; const g2 = rows[2]
      for (const [g, k, inward] of [[g1, 1, false], [g2, 2, true]]) for (const sd of [-1, 1]) {
        const a = inward ? [40, 6] : [6, 40]; const q = path(24, (u) => pt(k, sd * lerp(a[0], a[1], u), 0))
        arrowOn(S, q, { parent: g, width: 2, head: 0.2, color: S.tone(sd < 0 ? 2 : 6) })
      }
      arcText(S, 'THEY ARE BOTH THE SAME FORCE', { r: (R[1] + 52) * s, a: -Math.PI / 2, under: true, c: [c0[0], c0[1], 0.9], size: 0.15, span: 1.3, parent: g1 })
      arcText(S, 'BUT THEY ARE MOVING IN OPPOSITE DIRECTIONS', { r: (R[2] + 52) * s, a: -Math.PI / 2, under: true, c: [c0[0], c0[1], 1.35], size: 0.14, span: 1.4, parent: g2 })
      text(S, 'ELECTRICITY', { size: 0.14, pos: pt(1, 0, -16), color: S.tone(2), parent: g1 }); text(S, 'MAGNETISM', { size: 0.14, pos: pt(1, 0, 16), color: S.tone(6), parent: g1 })
      // Tier 3: energy at the edges, inertia between.
      const g3 = rows[3]
      for (const [a0, a1, w] of [[-34, -11, 'ENERGY'], [-9.5, 9.5, 'INERTIA'], [11, 34, 'ENERGY']]) {
        S.line([...path(18, (u) => pt(3, lerp(a0, a1, u), -32)), ...path(18, (u) => pt(3, lerp(a1, a0, u), 32))], { closed: true, width: 1.6, parent: g3 })
        arcText(S, w, { r: R[3] * s, a: -Math.PI / 2 + (a0 + a1) / 2 * D, under: true, c: [c0[0], c0[1], 1.8], size: 0.25, span: 0.55, weight: 500, parent: g3 })
      }
      // Tier 4: seven circles and two half circles, each holding an arrow pair.
      const g4 = rows[4]
      S.line(path(50, (u) => pt(4, lerp(-38, 38, u), -150)), { width: 1.4, parent: g4 })
      for (let j = -4; j <= 4; j++) {
        const a = Math.abs(j); const sg = j < 0 ? -1 : 1; const p = pt(4, j * ST2); const half = a === 4
        if (!half) { S.line([pt(4, j * ST2, -66), pt(4, j * ST2, -150)], { width: 1.4, parent: g4 }); dial(S, '', p, { r: 0.34, parent: g4 }) } else dial(S, '', p, { r: 0.36, half: (j * ST2 - 90) * D, parent: g4 })
        const at = (x, y) => [p[0] + x, p[1] + y, p[2] + 0.02]
        if (j === 0) { arrowOn(S, [at(0, 0.06), at(0, 0.27)], { parent: g4, head: 0.08, color: S.tone(2), width: 1.6 }); lab(S, 'equalized', at(0, -0.03), { size: 0.1, parent: g4 }); magnet(S, at(0.0, -0.1), 0.06, { parent: g4 }) }
        else {
          arrowOn(S, [at(-sg * 0.2, 0.15), at(sg * 0.2, 0.15)], { parent: g4, head: 0.08, color: S.tone(6), width: 1.5 })
          arrowOn(S, [at(sg * 0.2, -0.17), at(-sg * 0.2, -0.17)], { parent: g4, head: 0.08, color: S.tone(6), width: 1.5 })
          arrowOn(S, [at(sg * 0.2, 0.02), at(sg * 0.2, 0.22)], { parent: g4, head: 0.07, color: S.tone(2), width: 1.5 })
          lab(S, 'opposed', at(0, -0.02), { size: 0.1, parent: g4 }); magnet(S, at(-sg * 0.14, -0.1), 0.045, { parent: g4 })
        }
      }
      arcText(S, 'COMPLEXITY', { r: 1200 * s, a: -Math.PI / 2, under: true, c: [c0[0], c0[1], 2.25], size: 0.8, span: 1.7, spacing: 0.12, weight: 500, parent: g4 })
      return tiers(S, rows)
    }
  },

  // ---------------------------------------------------------------- Plate 33
  'u1-33': {
    camera: [2.0, 0.9, 11.8], target: [0, -0.1, 0],
    note: ['Russell draws matter as two half circles on one line, the upper pulling inward (gravitative, centripetal) and the lower pushing outward. Opposition grows towards the two heavy lines that cross the half circles, and he says it is nil at the ends and the neck.', 'Here the S is a coil seen from the side: the upper half comes towards you, the lower goes away. Slide it flat to see the page as printed. The four crosses are his small gyroscopes of balance.'],
    controls: [COIL],
    build (S) {
      const P = mapper(860, 1020, 0.0044); const zh = 1.1; const E = ess(P, { ax: 860, cu: 640, cl: 1440, r: 400, zh })
      const sg = S.group(); const keep = S.root; S.root = sg
      const L = (str, x, y, z, o) => put(S, str, P(x, y, z), o)
      const zl = (x) => -zh * clamp((x - 860) / 400, -1, 1)
      const zq = zh * 0.6
      rect(S, P, 150, 160, 1700, 1905)
      // The zero-pressure line, the axis and its paired bars, the inertia line.
      arw(S, P, [700, 203], [210, 203]); arw(S, P, [1045, 203], [1545, 203])
      L('DIRECTION OF INCREASING', 450, 180, 0, { size: 0.15 }); L('PRESSURE OPPOSITION', 430, 228, 0, { size: 0.15 })
      L('DIRECTION OF INCREASING', 1300, 180, 0, { size: 0.15 }); L('PRESSURE OPPOSITION', 1280, 228, 0, { size: 0.15 })
      L('LINE OF ZERO PRESSURE', 870, 170, 0, { size: 0.13 }); tag(S, '', { r: 0.08, pos: P(860, 208, 0), width: 2 })
      S.line([P(860, 215), P(860, 1855)], { width: 1.4 })
      for (const y of [300, 950, 1105, 1745]) seg(S, P, [[835, y - 8], [885, y - 8], [835, y + 8], [885, y + 8]], { width: 2.4 })
      L('INERTIA LINE', 860, 1885, 0, { size: 0.13 })
      // The two lines of maximum orbital opposition, tilted so each touches the extreme of its half.
      const mx = (y, xs, o) => arrowOn(S, xs.map((x) => P(x, y, zl(x))), { head: 0.17, width: 1.5, ...o })
      mx(640, [170, 460, 860, 1260, 1545]); mx(1405, [1540, 1260, 860, 460, 250])
      L('LINE OF MAXIMUM', 285, 606, zl(285), { size: 0.13, bg: true }); L('ORBITAL OPPOSITION', 275, 672, zl(275), { size: 0.13, bg: true })
      L('LINE OF MAXIMUM', 1440, 1438, zl(1440), { size: 0.13, bg: true }); L('ORBITAL OPPOSITION', 1430, 1474, zl(1430), { size: 0.13, bg: true })
      // The heavy arcs, with a thin arrowed band outside and inside each.
      S.line(path(72, E.up), { width: 4.6 }); S.line(path(72, E.lo), { width: 4.6 })
      const band = (fn, f0, f1, k, str, tf0, tf1) => {
        arrowOn(S, path(40, (u) => fn(lerp(f0, f1, u), k)), { head: 0.15, width: 1.3 })
        along(S, str, (f) => fn(f, k > 1 ? 1.085 : 0.915), tf0, tf1, { size: 0.12 })
      }
      band(E.up, 0.03, 0.5, 1.17, 'evolution of electric orbits which form', 0.5, 0.03); band(E.up, 0.5, 0.97, 1.17, 'devolution of electric orbits which extend', 0.53, 0.97)
      band(E.up, 0.03, 0.5, 0.83, 'nuclear centres of contracting systems', 0.5, 0.03); band(E.up, 0.5, 0.97, 0.83, 'nuclear centres of expanding systems', 0.53, 0.97)
      band(E.lo, 0.03, 0.5, 1.17, 'expanding external magnetic orbits', 0.03, 0.5); band(E.lo, 0.5, 0.97, 1.17, 'expanding external magnetic orbits', 0.97, 0.53)
      band(E.lo, 0.03, 0.5, 0.83, 'contracting electric orbits', 0.03, 0.5); band(E.lo, 0.5, 0.97, 0.83, 'contracting electric orbits', 0.97, 0.53)
      // The four quadrants.
      const w = { weight: 600 }
      along(S, 'CENTRIPETAL FORCE', (f) => E.up(f, 0.77), 0.46, 0.04, { size: 0.19, ...w }); along(S, 'GRAVITATIVE', (f) => E.up(f, 0.58), 0.45, 0.05, { size: 0.3, ...w })
      along(S, 'CENTRIFUGAL', (f) => E.up(f, 0.77), 0.54, 0.96, { size: 0.19, ...w }); along(S, 'REPELATIVE', (f) => E.up(f, 0.58), 0.55, 0.95, { size: 0.26, ...w })
      along(S, 'ACTION', (f) => E.lo(f, 0.72), 0.03, 0.45, { size: 0.42, ...w, color: S.tone(2) }); along(S, 'REACTION', (f) => E.lo(f, 0.72), 0.97, 0.55, { size: 0.36, ...w, color: S.tone(6) })
      pz(S, P, 790, 545, false, zq); pz(S, P, 790, 735, true, zq); pz(S, P, 940, 1290, false, -zq); pz(S, P, 940, 1570, true, -zq)
      S.root = keep
      const spin = S.flow(9, (u, i, o) => o.set(...(u < 0.5 ? E.up(u * 2) : E.lo(u * 2 - 1))), { color: S.tone(2), size: 0.15, speed: 0.016, parent: sg })
      // The four small gyroscopes.
      const gs = [[310, 420, ['EQUALIZED', 'ACCELERATE-DECELERATE']], [1410, 420, ['NON-ORBITAL MOTION', 'ORBITAL MOTION']], [1410, 900, ['INERTIA', 'ENERGY']], [310, 1180, ['STABILITY', 'INSTABILITY']]]
      const spins = gs.map(([x, y, words]) => gyro(S, P, P(x, y), 0.45, words, { arm: 0.7, size: 0.105 }))
      return coiled(S, sg, [spin, ...spins])
    }
  },

  // ---------------------------------------------------------------- Plate 55
  'u1-55': {
    camera: [2.0, 0.7, 11.8], target: [0.3, -0.1, 0],
    note: ['The same S, now lettered with the seven locking points of an octave: 1+, 2+, 3+ on the charging side, 4 at the middle line where the point is both, then 3, 2, 1 negative. A zero sits at the top, the neck and the foot.', 'Russell says gravitation dominates the first half of each circle and radiation the second. The tick marks give the points; the small marks beside the lower 4 are the mid-tones of the later octaves. Slide the coil flat to compare with the page.'],
    controls: [COIL],
    build (S) {
      const P = mapper(915, 1040, 0.0044); const zh = 1.1; const E = ess(P, { ax: 915, cu: 660, cl: 1435, r: 385, zh })
      const sg = S.group(); const keep = S.root; S.root = sg
      const L = (str, x, y, z, o) => put(S, str, P(x, y, z), o)
      const SYM = ['1+', '2+', '3+', '4‡', '3−', '2−', '1−']; const NM = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh']
      const WD = ['one positive', 'two positive', 'three positive', 'four positive', 'three negative', 'two negative', 'one negative']
      rect(S, P, 215, 158, 1660, 1910)
      S.line([P(915, 280), P(915, 1820)], { width: 1.4 })
      for (const y of [385, 920, 1175, 1700]) seg(S, P, [[890, y - 8], [940, y - 8], [890, y + 8], [940, y + 8]], { width: 2.4 })
      S.line(path(72, E.up), { width: 4.6 }); S.line(path(72, E.lo), { width: 4.6 })
      for (const [f0, f1, k, str, tf0, tf1, fn] of [[0.03, 0.5, 0.89, 'charging systems', 0.5, 0.03, E.up], [0.5, 0.97, 0.89, 'discharging systems', 0.53, 0.97, E.up], [0.03, 0.5, 0.89, 'charging systems', 0.03, 0.5, E.lo], [0.5, 0.97, 0.89, 'discharging systems', 0.97, 0.53, E.lo]]) {
        arrowOn(S, path(40, (u) => fn(lerp(f0, f1, u), k)), { head: 0.15, width: 1.3 }); along(S, str, (f) => fn(f, 0.945), tf0, tf1, { size: 0.095 })
      }
      // Ticks at the seven points, the names at the left of the upper half, the readings at the right of the lower.
      for (const [fn, up] of [[E.up, true], [E.lo, false]]) {
        S.segments(SYM.flatMap((_, i) => [fn((i + 1) / 8, 0.92), fn((i + 1) / 8, 1.08)]), { width: 3.4 })
        SYM.forEach((q, i) => {
          const f = (i + 1) / 8; const p = fn(f, 1.12); const c = S.tone(i + 1)
          if (up) { put(S, q, [p[0] - 0.05, p[1], p[2]], { al: 'r', size: 0.18, color: c, weight: 600 }); put(S, `${NM[i]} locking point`, [p[0] - 0.4, p[1], p[2]], { al: 'r', size: 0.115 }) }
          else {
            const x = i >= 2 && i <= 4 ? 2.3 : p[0] + 0.15; const y = p[1] + (i === 2 ? 0.1 : 0)
            put(S, q, [x, y, p[2]], { al: 'l', size: 0.18, color: c, weight: 600 }); put(S, `is ${WD[i]}`, [x + 0.42, y, p[2]], { al: 'l', size: 0.13 })
          }
        })
      }
      { const p = E.lo(0.5, 1.12); put(S, 'is four negative', [2.72, p[1] - 0.2, p[2]], { al: 'l', size: 0.13 }) }
      // Mid-tones of the later octaves, either side of the lower 4.
      for (const sg2 of [1, -1]) for (let i = 0; i < 5; i++) {
        const f = sg2 > 0 ? 0.395 + 0.021 * i : 0.505 + 0.021 * i; const p = E.lo(f, 1.1)
        S.segments([E.lo(f, 0.97), E.lo(f, 1.03)], { width: 1.5 })
        put(S, `3${'ABCDE'[i]}${sg2 > 0 ? '+' : '−'}`, [p[0] + 0.04, p[1], p[2]], { al: 'l', size: 0.085 })
      }
      // The three zeros, the middle lines and the words on them.
      for (const p of [E.up(0), E.up(1), E.lo(1)]) { tag(S, '', { r: 0.2, pos: p, width: 2.4 }); zero(S, [p[0], p[1], p[2] + 0.02], { size: 0.3 }) }
      S.line([P(530, 657), P(1190, 657, 0)], { width: 1.5 }); S.line([P(610, 1440), P(1290, 1440)], { width: 1.5 })
      const zq = zh * 0.6
      L('APPEARANCE', 1060, 662, zq, { size: 0.28, bg: true, weight: 600 }); L('‡', 800, 662, zq, { size: 0.3, bg: true, weight: 600 })
      L('DISAPPE-', 915, 440, zq, { size: 0.24, rot: -Math.PI / 2, weight: 600 }); L('ARANCE', 915, 850, zq, { size: 0.24, rot: -Math.PI / 2, weight: 600 })
      L('POSITIVE-NEGATIVE', 910, 1440, -zq, { size: 0.26, bg: true, weight: 600 }); L('NEGA-', 905, 1285, -zq, { size: 0.24, rot: -Math.PI / 2, weight: 600 }); L('TION', 905, 1580, -zq, { size: 0.24, rot: -Math.PI / 2, weight: 600 })
      L('GRAVITATIVE', 1000, 188, 0, { size: 0.12 }); L('NEGATION', 1000, 222, 0, { size: 0.12 })
      // The two inner words of each quadrant.
      const w = { weight: 600 }
      along(S, 'GRAVITATION', (f) => E.up(f, 0.7), 0.46, 0.04, { size: 0.3, ...w }); along(S, 'DOMINATES', (f) => E.up(f, 0.52), 0.45, 0.06, { size: 0.2, ...w })
      along(S, 'RADIATION', (f) => E.up(f, 0.7), 0.54, 0.96, { size: 0.3, ...w }); along(S, 'DOMINATES', (f) => E.up(f, 0.52), 0.55, 0.94, { size: 0.2, ...w })
      along(S, 'GRAVITATION', (f) => E.lo(f, 0.7), 0.04, 0.46, { size: 0.3, ...w }); along(S, 'DOMINATES', (f) => E.lo(f, 0.52), 0.06, 0.45, { size: 0.2, ...w })
      along(S, 'RADIATION', (f) => E.lo(f, 0.7), 0.96, 0.54, { size: 0.3, ...w }); along(S, 'DOMINATES', (f) => E.lo(f, 0.52), 0.94, 0.55, { size: 0.2, ...w })
      pz(S, P, 825, 560, false, zq); pz(S, P, 815, 765, true, zq); pz(S, P, 1000, 1330, false, -zq); pz(S, P, 995, 1570, true, -zq)
      // Arrows of intensity down the right, the key, the legend.
      const ar = (y, x0, x1, str, o = {}) => { arw(S, P, [x0, y], [x1, y]); L(str, (x0 + x1) / 2, y - 24, 0, { size: 0.105, ...o }) }
      L('gravitative and radiative intensity', 1340, 205, 0, { size: 0.13, weight: 600 })
      ar(262, 1085, 1590, 'increases as integration increases'); ar(385, 1085, 1600, 'increases as positive charge'); ar(462, 1600, 1040, 'and negative discharge increases')
      ar(580, 1570, 1040, 'decreases with expansion'); ar(735, 1190, 1590, 'and increases with contraction'); ar(805, 1060, 1570, 'increases with motion in opposition'); ar(870, 1570, 1020, 'decreases with motion in inertia')
      ar(200, 840, 280, 'increases with rising potentials'); ar(1860, 205, 865, 'decreases with lowering potentials'); ar(1860, 1550, 925, 'decreases as disintegration increases')
      L('the master key to the seven', 1360, 940, 0, { size: 0.11 }); L('locked potentials in each octave', 1385, 972, 0, { size: 0.11 })
      arw(S, P, [1180, 990], [960, 1038], { head: 0.13, width: 1.2 })
      L('THE OCTAVE NUMBERS', 410, 1175, 0, { size: 0.2, weight: 600 })
      ;[['charging systems are positive (male): 1+ 2+ 3+', 1235], ['discharging systems are negative (female): 1− 2− 3−', 1295], ['four is both, so it is written 4‡', 1355], ['two opposed tones = one unit', 1515], ['four units = one octave', 1560], ['ten octaves = one cycle', 1605], ['+  positive or male        −  negative or female', 1690], ['‡  equally male-female        =  negation', 1740]].forEach(([str, y]) => L(str, 225, y, 0, { al: 'l', size: 0.105 }))
      S.root = keep
      const spin = S.flow(9, (u, i, o) => o.set(...(u < 0.5 ? E.up(u * 2) : E.lo(u * 2 - 1))), { color: S.tone(2), size: 0.15, speed: 0.016, parent: sg })
      return coiled(S, sg, [spin])
    }
  },

  // ---------------------------------------------------------------- Plate 100
  'u1-100': {
    camera: [1.6, 1.0, 10.0], target: [0, -0.1, 0],
    note: ['Russell sends a light unit inward through the orbits of the locked potentials: along the top towards the centre, then out again along the bottom, a half turn at a time, which makes one spiral of eight half turns.', 'Each half turn here sits a step nearer to you, so the spiral climbs towards the zero. The dashed pressure zones sit further back the further out they lie. Charging is on the left above and the right below, discharging the other way.'],
    build (S) {
      const s = 0.0052; const P = mapper(785, 1070, s); const zs = 0.3; const Y0 = 1040; const D = 136.25
      const X = (j) => 785 + D * j
      const tj = (j) => (j === 0 ? 8 : j < 0 ? 2 * (4 + j) : 2 * (4 - j) + 1)
      // Arc k of the spiral: upper arcs run right to left, lower arcs left to right; z grows along the path.
      const arcPt = (k, up, u, dr = 0) => {
        const R = (up ? 68 * (2 * k - 1) : D * k) + dr; const ph = Math.PI * u
        const x = up ? 853 + R * Math.cos(ph) : 785 - R * Math.cos(ph); const y = Y0 + (up ? -1 : 1) * R * Math.sin(ph)
        return P(x, y, zs * (2 * (4 - k) + (up ? 1 : 0) + u - 4))
      }
      rect(S, P, 110, 470, 1450, 1670)
      // Pressure zones: dashed boundaries narrowing to a waist at the row of circles, further back as they go out.
      const TOP = [250, 390, 525, 660]; const MID = [100, 235, 370, 500]
      for (const sd of [-1, 1]) TOP.forEach((_, m) => {
        S.line(path(28, (u) => { const y = lerp(500, 1640, u); const q = (y - Y0) / 600; return P(785 + sd * (MID[m] + (TOP[m] - MID[m]) * q * q), y, -0.22 * (m + 1)) }), { dashed: true, dash: 0.07, gap: 0.05, width: 1.1, color: S.theme.dim })
        const x = 785 + sd * [215, 330, 460, 590][m]; const z = -0.22 * (m + 1) - 0.1; const nm = `${['1ST', '2ND', '3RD', '4TH'][m]} P. Z.`
        put(S, nm, P(x, 540, z), { size: 0.115 }); put(S, nm, P(x, 1610, z), { size: 0.115 })
        put(S, (sd < 0 ? '+' : '−').repeat(m + 1).split('').join(' '), P(x, 580, z), { size: 0.11, color: S.tone(sd < 0 ? 2 : 6) })
      })
      put(S, 'SPHERE OF ELECTRIC DOMINATION  ·  MOTION-IN-INERTIA  ·  SPHERE OF MAGNETIC DOMINATION', P(785, 490, -0.9), { size: 0.12 })
      put(S, 'SPHERE OF MAGNETIC DOMINATION  ·  MOTION-IN-INERTIA  ·  SPHERE OF ELECTRIC DOMINATION', P(785, 1655, -0.9), { size: 0.12 })
      put(S, 'MOTION-IN-OPPOSITION', P(195, 1040, -0.9), { size: 0.14, rot: Math.PI / 2 }); put(S, 'MOTION-IN-OPPOSITION', P(1375, 1040, -0.9), { size: 0.14, rot: -Math.PI / 2 })
      put(S, 'CHARGING', P(255, 603, -0.6), { size: 0.19, color: S.tone(2), weight: 600 }); arw(S, P, [240, 640, -0.6], [240, 690, -0.6], { color: S.tone(2) })
      put(S, 'DISCHARGING', P(1330, 615, -0.6), { size: 0.19, color: S.tone(6), weight: 600 }); magnet(S, P(1335, 690, -0.6), 0.09, { color: S.tone(6) })
      put(S, 'DISCHARGING', P(255, 1530, -0.6), { size: 0.19, color: S.tone(6), weight: 600 }); magnet(S, P(245, 1475, -0.6), 0.09, { color: S.tone(6) })
      put(S, 'CHARGING', P(1310, 1550, -0.6), { size: 0.19, color: S.tone(2), weight: 600 }); arw(S, P, [1315, 1520, -0.6], [1315, 1465, -0.6], { color: S.tone(2) })
      // The axis with its dashed rings, and the orbits with an arrow at the end of each half.
      S.line([P(785, 540, -0.4), P(785, 1600, -0.4)], { width: 1.2, color: S.theme.dim })
      for (const y of [545, 690, 830, 1250, 1440, 1590]) { const g = S.ring(0.17, { width: 1, color: S.theme.dim, opacity: 0.8 }); g.position.set(...P(785, y, -0.4)) }
      for (let k = 1; k <= 4; k++) for (const up of [false, true]) { const a = Math.min(0.3, 66 / (Math.PI * (up ? 68 * (2 * k - 1) : D * k))); arrowOn(S, path(64, (u) => arcPt(k, up, lerp(a, 1 - a, u))), { head: 0.2, width: 3.4 }) }
      const on = (k, up, str, u0, u1) => textOn(S, str, (u) => arcPt(k, up, lerp(u0, u1, u), -26), { size: 0.11, weight: 500 })
      on(4, true, 'magnetic resistance contracts', 0.96, 0.54); on(4, true, 'magnetic assistance expands', 0.46, 0.04)
      on(3, true, 'orbital acceleration heats', 0.96, 0.54); on(3, true, 'orbital deceleration cools', 0.46, 0.04)
      on(2, true, 'regeneration', 0.95, 0.55); on(2, true, 'by impact', 0.45, 0.05)
      on(4, false, 'luminous inert gases impact', 0.04, 0.46); on(4, false, 'shatters into heat units', 0.54, 0.96)
      on(3, false, 'expanding bodies cool', 0.04, 0.46); on(3, false, 'contracting bodies heat', 0.54, 0.96)
      on(2, false, 'impact', 0.05, 0.45); on(2, false, 'regenerates', 0.55, 0.95)
      on(1, false, 'impact', 0.05, 0.45); on(1, false, 'regenerates', 0.55, 0.95)
      // The row of circles, each at the depth of the half turn it joins.
      const pt = (j) => P(X(j), Y0, zs * (tj(j) - 4))
      S.segments(Array.from({ length: 8 }, (_, i) => [pt(i - 4), pt(i - 3)]).flat(), { width: 2 })
      for (let j = -4; j <= 4; j++) {
        const a = Math.abs(j); const c = S.tone(j <= 0 ? a : 8 - a); const p = pt(j)
        tag(S, j === 0 ? '' : a === 4 ? '4‡' : `${a}${j < 0 ? '±' : '∓'}`, { r: 0.3, pos: p, color: c, width: 3, size: 0.27 })
        if (j === 0) zero(S, [p[0], p[1], p[2] + 0.02], { size: 0.46 })
      }
      // Light units travel the whole spiral, inward on top and outward below.
      const spin = S.flow(8, (u, i, o) => { const h = Math.min(7, Math.floor(8 * u)); o.set(...arcPt(4 - (h >> 1), !!(h & 1), 8 * u - h)) }, { color: S.tone(2), size: 0.13, speed: 0.013 })
      return (t, dt) => spin.userData.step(dt)
    }
  },

  // ---------------------------------------------------------------- Plate 103
  'u1-103': {
    look: 'board', camera: CAM103, target: [0, 0, 0],
    note: ['Chart No. 2 in Russell’s book: the same force shown as four nebulae, from a spherical cloud at 1+ through an egg shape and a gathering nucleus to the flat two-armed spiral of carbon, 4.', 'Each is a cloud of points, not an engraving. Below, the carbon spiral is set edge on, as on the page. Turn the view and it opens into a disc. He says that when outer planets stand out from this plane, the element changes.'],
    build (S) {
      const spin = []; const CAM = CAM103
      const face = (cy) => Math.atan2(CAM[2], CAM[1] - cy)
      const field = (cx, cy, w, h, n, seed) => dust(S, n, (i, rnd, o) => { o.set((rnd() - 0.5) * w, (rnd() - 0.5) * h, -0.45); return 0.25 + rnd() ** 2 * 0.75 }, { size: 0.05, seed }).position.set(cx, cy, 0)
      const frame = (cx, cy, w, h, id, name, cap, seed) => {
        border(S, w, h, { pos: [cx, cy], z: -0.5 }); field(cx, cy, w - 0.1, h - 0.1, w > 4 ? 160 : 70, seed)
        put(S, id, [cx - w / 2 + 0.12, cy - h / 2 + 0.2, -0.45], { al: 'l', size: 0.22, weight: 600 }); put(S, name, [cx + w / 2 - 0.12, cy - h / 2 + 0.2, -0.45], { al: 'r', size: 0.22, weight: 600 })
        put(S, cap, [cx, cy - h / 2 - 0.2, -0.45], { size: 0.17, weight: 500 })
      }
      // A cloud turned to face the viewer, its own turning about its axis.
      const cloud = (cx, cy, k = 0.7) => { const o = S.group(); o.position.set(cx, cy, 0); o.rotation.x = face(cy); o.scale.setScalar(k); const g = S.group(o); spin.push(g); return g }
      put(S, 'EVOLUTION OF FORCE INTO TONES OF THE UNIVERSAL CONSTANT', [0, 2.8, -0.45], { size: 0.26 })
      const X = [-3.82, -1.27, 1.27, 3.82]; const Y = 1.1; const W = 2.4
      frame(X[0], Y, W, W, '1+', 'HYDROGEN', 'spherical, full expansion', 1)
      frame(X[1], Y, W, W, '2+', 'MAGNESIUM', 'ovoid, nucleus forming', 2)
      frame(X[2], Y, W, W, '3+', 'ALUMINIUM', 'nucleus defined, vortices', 3)
      frame(X[3], Y, W, W, '4‡', 'CARBON', 'charge gathered, nucleus', 4)
      frame(0, -1.95, 10.2, 1.4, '4‡', 'CARBON ECLIPTIC', 'seen edge on: no planets stand out of the plane', 5)
      // 1+: a ball, most of its points on a streaked shell.
      dust(S, 6000, (i, rnd, o) => { o.set(gauss(rnd), gauss(rnd), gauss(rnd)).normalize().multiplyScalar(1.3 * (i % 3 ? 0.9 + 0.1 * rnd() : Math.cbrt(rnd()) * 0.9)); return 0.3 + 0.7 * rnd() }, { size: 0.035, seed: 11, parent: cloud(X[0], Y, 0.6) })
      // 2+: an egg with a brightening core.
      dust(S, 6000, (i, rnd, o) => { const q = Math.cbrt(rnd()) * (i % 4 ? 1 : rnd()); o.set(gauss(rnd), gauss(rnd), gauss(rnd)).normalize().multiplyScalar(q).multiply(vec(1.4, 1.05, 1.15)); return 0.25 + 0.75 * (1 - q * 0.8) * rnd() }, { size: 0.035, seed: 12, parent: cloud(X[1], Y, 0.6) })
      // 3+: a thick swirl with a bright nucleus and a second clump gathering.
      const al = cloud(X[2], Y, 0.45)
      nebula(S, { r: 1.3, arms: 2, turns: 0.55, n: 6500, width: 0.5, core: 0.16, thick: 0.3, seed: 5, parent: al })
      nebula(S, { r: 0.45, arms: 2, turns: 0.7, n: 900, core: 0.3, thick: 0.1, seed: 6, parent: al }).position.set(0.95, 0, 0.8)
      // 4: the flat spiral, with a few bright bodies on its ring.
      const cb = cloud(X[3], Y, 0.6)
      nebula(S, { r: 1.5, arms: 2, turns: 0.85, n: 6500, width: 0.18, core: 0.28, thick: 0.015, seed: 7, parent: cb })
      dust(S, 6, (i, rnd, o) => { const a = i / 6 * TAU + 0.4; o.set(Math.cos(a) * 1.05, 0, Math.sin(a) * 1.05) }, { size: 0.17, parent: cb })
      // The same spiral, tilted so that the camera looks along its plane.
      const ed = S.group(); ed.position.set(0, -1.95, 0); ed.rotation.x = face(-1.95) - Math.PI / 2
      const eg = S.group(ed); spin.push(eg)
      nebula(S, { r: 3.2, arms: 2, turns: 0.85, n: 7000, width: 0.2, core: 0.3, thick: 0.012, seed: 7, parent: eg })
      dust(S, 5, (i, rnd, o) => { const a = i * 2.3 + 0.5; o.set(Math.cos(a) * (0.9 + i * 0.45), 0, Math.sin(a) * (0.9 + i * 0.45)) }, { size: 0.13, parent: eg })
      return { update (t, dt) { spin.forEach((g, i) => { g.rotation.y += dt * 0.035 * (i === 0 ? 0.3 : 1) }) } }
    }
  }
}
