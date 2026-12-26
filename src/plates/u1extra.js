// Missing plates from The Universal One (1926), The Secret of Light (1947),
// A New Concept of the Universe (1953), and Atomic Suicide? (1957).
import { TAU, lerp, smooth, vec, THREE, path, arc, text, flat, arcText, zero, tag, border, arrowOn, cone, dust, stars, random, UI } from './kit.js'
import { play } from '../sound.js'

const PI = Math.PI
const pol = (r, a, z = 0) => [Math.cos(a) * r, Math.sin(a) * r, z]

// Shared sunburst Cosmic Clock (U1 scan p. 73 and NCU p. 140).
function sunburstClock (S) {
  const root = S.group()
  const ink = S.theme.ink; const red = S.tone(2); const blue = S.tone(6)
  // 16 sunburst rays around outer rim
  const R = 3.6
  const rays = []
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16
    const a0 = a - 0.09; const a1 = a + 0.09
    rays.push(pol(R, a0, 0), pol(R + 0.58, a, 0.02), pol(R + 0.58, a, 0.02), pol(R, a1, 0), pol(R, a, 0), pol(R + 0.52, a, 0.02))
  }
  S.segments(rays, { width: 1.5, color: ink, parent: root })
  // Concentric rings
  for (const [r, w, z] of [[R, 2.2, 0], [2.42, 1.8, 0.08], [1.66, 1.6, 0.16], [1.14, 2.2, 0.24]]) {
    S.line(arc(r, 0, TAU, { n: 120, c: [0, 0, z] }), { width: w, color: ink, parent: root })
  }
  // Radial dividers in spectrum band
  const div = []
  for (let i = 0; i < 16; i++) { const a = (i * TAU) / 16; div.push(pol(2.42, a, 0.06), pol(R, a, 0.02)) }
  S.segments(div, { width: 1.0, color: S.theme.line, parent: root })
  // Outer spectrum ring labels (matching U1 p. 73 / NCU p. 140: Infra-Red outer, Ultra-Violet inner)
  const outerSpec = [
    [106, 'INFRA-RED', 1, 3.24], [130, 'RED', 2, 3.04], [154, 'ORANGE', 3, 3.04], [176, 'YELLOW', 4, 3.04],
    [198, 'GREEN', 5, 3.04], [222, 'BLUE', 6, 3.04], [244, 'VIOLET', 7, 3.04], [268, 'ULTRA-VIOLET', 7, 2.66],
    [286, 'INFRA-RED', 1, 3.24], [310, 'RED', 2, 3.04], [334, 'ORANGE', 3, 3.04], [356, 'YELLOW', 4, 3.04],
    [18, 'GREEN', 5, 3.04], [42, 'BLUE', 6, 3.04], [64, 'VIOLET', 7, 3.04], [88, 'ULTRA-VIOLET', 7, 2.66]
  ]
  for (const [deg, s, tn, r] of outerSpec) {
    const a = (deg * PI) / 180
    const under = deg > 190 && deg < 350
    arcText(S, s, { r, a, span: 0.44, under, size: 0.21, color: S.tone(tn), weight: 600, c: [0, 0, 0.06], parent: root })
  }
  // Middle title ring: THE COSMIC CLOCK
  arcText(S, 'THE · COSMIC', { r: 2.04, a: PI / 2, span: 2.1, size: 0.36, weight: 600, c: [0, 0, 0.14], parent: root })
  arcText(S, 'CLOCK', { r: 2.04, a: -PI / 2, span: 1.2, under: true, size: 0.36, weight: 600, c: [0, 0, 0.14], parent: root })
  // Inner 0-1-2-3-4-3-2-1-0 dial
  const nums = ['0', '1', '2', '3', '4', '3', '2', '1', '0', '1', '2', '3', '4', '3', '2', '1']
  nums.forEach((n, i) => {
    const a = PI / 2 - (i * TAU) / 16
    flat(S, n, { pos: pol(1.4, a, 0.22), size: 0.26, weight: 700, color: n === '4' ? S.tone(4) : n === '0' ? ink : i % 8 < 4 ? red : blue, parent: root })
  })
  // Central concentric rings & spiral
  for (const r of [0.24, 0.48, 0.72, 0.96]) S.line(arc(r, 0, TAU, { n: 64, c: [0, 0, 0.32 + (1 - r) * 0.18] }), { width: 1.4, color: ink, parent: root })
  S.line(path(120, (u) => pol(0.05 + 0.95 * u, u * 4 * TAU, 0.32 + (1 - u) * 0.25)), { width: 1.8, color: S.tone(4), parent: root })
  // Two opposing clock hands
  const h1 = S.group(root); h1.position.z = 0.62
  const h2 = S.group(root); h2.position.z = 0.62
  arrowOn(S, [[0, 0, 0], [0, 1.05, 0]], { width: 3.6, head: 0.24, color: red, parent: h1 })
  arrowOn(S, [[0, 0, 0], [0, 1.05, 0]], { width: 3.6, head: 0.24, color: blue, parent: h2 })
  return (t) => {
    const sw = 0.65 + 0.45 * Math.sin(t * 0.6)
    h1.rotation.z = sw; h2.rotation.z = -sw
  }
}

export default {
  // ---- U1 p. 20: Mendeleef 1904 Periodic Table annotated by Russell
  'u1-20': {
    look: 'paper',
    camera: [2.2, 1.8, 13.8],
    note: [
      'Russell reproduces Mendeleef’s 1904 table to argue that only atomic weight is ordered in it. He marks elements he thinks properly placed with an X, and those he thinks out of place with a filled dot.',
      'Here the two groups lift off the grid to different heights: properly placed in blue-ink crosses, disputed entries in raised red dots.'
    ],
    build (S) {
      const cols = 9; const rows = 12; const cw = 0.96; const ch = 0.56
      const W = cols * cw; const H = rows * ch; const x0 = -W / 2; const y0 = H / 2
      const grid = []
      for (let c = 0; c <= cols; c++) grid.push([x0 + c * cw, y0, 0], [x0 + c * cw, -y0, 0])
      for (let r = 0; r <= rows; r++) grid.push([x0, y0 - r * ch, 0], [x0 + W, y0 - r * ch, 0])
      S.segments(grid, { width: 1.1, color: S.theme.line })
      border(S, W + 0.3, H + 0.9, { pos: [0, 0.15] })
      flat(S, 'TABLE OF THE PERIODIC LAW (MENDELÉEF, 1904)', { pos: [0, y0 + 0.35, 0.02], size: 0.26, weight: 700 })
      const hdr = ['Group 0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'Group VIII']
      hdr.forEach((h, c) => flat(S, h, { pos: [x0 + (c + 0.5) * cw, y0 - ch * 0.5, 0.02], size: 0.16, weight: 600 }))
      // [row (1-11), col (0-8), sym, ok (X) vs wrong (dot)]
      const entries = [
        [1, 1, 'H', 1],
        [2, 0, 'He', 1], [2, 1, 'Li', 1], [2, 2, 'Be', 1], [2, 3, 'B', 1], [2, 4, 'C', 1], [2, 5, 'N', 1], [2, 6, 'O', 1], [2, 7, 'F', 1],
        [3, 0, 'Ne', 1], [3, 1, 'Na', 1], [3, 2, 'Mg', 1], [3, 3, 'Al', 1], [3, 4, 'Si', 1], [3, 5, 'P', 1], [3, 6, 'S', 1], [3, 7, 'Cl', 1],
        [4, 0, 'Ar', 1], [4, 1, 'K', 1], [4, 2, 'Ca', 1], [4, 3, 'Sc', 1], [4, 4, 'Ti', 0], [4, 5, 'V', 0], [4, 6, 'Cr', 0], [4, 7, 'Mn', 0], [4, 8, 'Fe Co Ni', 0],
        [5, 1, 'Cu', 0], [5, 2, 'Zn', 0], [5, 3, 'Ga', 0], [5, 4, 'Ge', 0], [5, 5, 'As', 0], [5, 6, 'Se', 0], [5, 7, 'Br', 1],
        [6, 0, 'Kr', 1], [6, 1, 'Rb', 1], [6, 2, 'Sr', 1], [6, 3, 'Y', 1], [6, 4, 'Zr', 0], [6, 5, 'Nb', 0], [6, 6, 'Mo', 0], [6, 8, 'Ru Rh Pd', 0],
        [7, 1, 'Ag', 0], [7, 2, 'Cd', 0], [7, 3, 'In', 0], [7, 4, 'Sn', 0], [7, 5, 'Sb', 0], [7, 6, 'Te', 0], [7, 7, 'I', 1],
        [8, 0, 'Xe', 1], [8, 1, 'Cs', 1], [8, 2, 'Ba', 1], [8, 3, 'La', 1], [8, 4, 'Ce', 0],
        [9, 3, 'Yb', 0], [9, 5, 'Ta', 0], [9, 6, 'W', 0], [9, 8, 'Os Ir Pt', 0],
        [10, 1, 'Au', 0], [10, 2, 'Hg', 0], [10, 3, 'Tl', 0], [10, 4, 'Pb', 0], [10, 5, 'Bi', 0],
        [11, 2, 'Ra', 1], [11, 4, 'Th', 0], [11, 6, 'U', 0]
      ]
      const xSegs = []; const red = S.tone(2); const blue = S.tone(6)
      for (const [r, c, sym, ok] of entries) {
        const cx = x0 + (c + 0.5) * cw; const cy = y0 - (r + 0.5) * ch; const z = ok ? 0.16 : 0.62
        flat(S, sym, { pos: [cx, cy - 0.08, z], size: sym.length > 3 ? 0.12 : 0.16, weight: 600, color: ok ? S.theme.ink : red })
        if (ok) {
          const s = 0.08; xSegs.push([cx - s, cy + 0.14 - s, z], [cx + s, cy + 0.14 + s, z], [cx - s, cy + 0.14 + s, z], [cx + s, cy + 0.14 - s, z])
        } else {
          S.solid(new THREE.SphereGeometry(0.065, 12, 10), { color: red }).position.set(cx, cy + 0.14, z)
          S.line([[cx, cy, 0], [cx, cy, z - 0.04]], { width: 0.9, color: red, opacity: 0.45 })
        }
      }
      S.segments(xSegs, { width: 2.0, color: blue })
      flat(S, 'X  Russell: properly placed     ●  Russell: out of octave place (raised)', { pos: [0, -y0 - 0.35, 0.02], size: 0.18, color: S.theme.dim })
    }
  },

  // ---- U1 p. 46: The Law — Induction and Conduction
  'u1-46': {
    look: 'paper',
    camera: [1.6, 1.4, 11.4],
    note: [
      'Russell’s law of induction and conduction in a wave: the inductive current seeks the high pressure at the apex of its cone, while the conductive current seeks the low pressure at its base.',
      'Positive induction curves upward to the left from =0=; negative conduction curves downward to the right.'
    ],
    build (S) {
      const red = S.tone(2); const blue = S.tone(6)
      border(S, 9.8, 5.2, { z: -0.2 })
      flat(S, 'THE LAW', { pos: [0, 2.05, 0.02], size: 0.4, weight: 700 })
      flat(S, 'INDUCTION SEEKS HIGH PRESSURE · CONDUCTION SEEKS LOW PRESSURE', { pos: [0, 1.55, 0.02], size: 0.18, color: S.theme.dim })
      flat(S, '= 0 =', { pos: [0, 0.1, 0.05], size: 0.56, weight: 700 })
      S.line([[0, -2.1, 0], [0, -0.35, 0]], { width: 1.4, dashed: true, color: S.theme.dim })
      // Inductive curve (left, curving upward toward ++)
      const ind = (u) => vec(lerp(-0.7, -3.9, u), 0.1 + 1.45 * u ** 1.7, 0.65 * Math.sin(u * PI))
      const con = (u) => vec(lerp(0.7, 3.9, u), 0.1 - 1.45 * u ** 1.7, -0.65 * Math.sin(u * PI))
      arrowOn(S, path(36, ind), { width: 3.4, head: 0.28, color: red })
      arrowOn(S, path(36, (u) => ind(1 - u)), { width: 1.6, head: 0.18, dashed: true, color: blue })
      arrowOn(S, path(36, con), { width: 3.4, head: 0.28, color: blue })
      arrowOn(S, path(36, (u) => con(1 - u)), { width: 1.6, head: 0.18, dashed: true, color: red })
      flat(S, 'INDUCTION', { pos: [-2.4, 0.65, 0.45], rot: [0, 0, -0.32], size: 0.28, weight: 700, color: red })
      flat(S, 'CONDUCTION', { pos: [2.4, -0.3, -0.45], rot: [0, 0, -0.32], size: 0.28, weight: 700, color: blue })
      flat(S, '++', { pos: [-4.15, 1.85, 0], size: 0.42, weight: 700, color: red })
      flat(S, '++', { pos: [4.15, -1.65, 0], size: 0.42, weight: 700, color: blue })
      text(S, 'POSITIVE +\nINDUCTION ATTRACTS INDUCTION', { pos: [-2.1, -1.35, 0], size: 0.2, color: red })
      text(S, 'NEGATIVE −\nCONDUCTION REPELS BOTH', { pos: [2.1, -1.55, 0], size: 0.2, color: blue })
      const fl1 = S.flow(14, (u, i, o) => o.copy(ind(u)), { size: 0.12, speed: 0.12, color: red })
      const fl2 = S.flow(14, (u, i, o) => o.copy(con(u)), { size: 0.12, speed: 0.12, color: blue })
      return (t, dt) => { fl1.userData.step(dt); fl2.userData.step(dt) }
    }
  },

  // ---- U1 p. 61: All Power Is From the One, All Power Returns to the One
  'u1-61': {
    look: 'paper',
    camera: [1.8, 1.2, 10.8],
    note: 'Russell’s emblem of omnipotence: all force radiates from the One and returns to it through the opposing signs of the octave.',
    build (S) {
      const red = S.tone(2); const blue = S.tone(6)
      S.globe(0.72, { lines: 9 })
      tag(S, 'ONE', { r: 0.65, pos: [0, 0, 0.75], size: 0.34, weight: 700 })
      const rays = []
      for (let i = 0; i < 24; i++) {
        const a = (i * TAU) / 24
        const len = i % 12 === 0 ? 3.2 : i % 6 === 0 ? 2.1 : 1.55 + 0.9 * Math.abs(Math.cos(a))
        const col = i % 12 === 0 ? S.theme.ink : (Math.sin(a) >= 0 ? red : blue)
        const dir = vec(Math.cos(a), Math.sin(a), Math.sin(i * 1.7) * 0.22).normalize()
        const g = arrowOn(S, [dir.clone().multiplyScalar(0.82), dir.clone().multiplyScalar(len)], { width: i % 12 === 0 ? 4.5 : 2.2, head: 0.2, color: col, both: i % 2 === 0 })
        rays.push({ g, dir, i })
      }
      text(S, 'ALL POWER\nIS FROM THE\nONE', { pos: [-4.15, 0, 0], size: 0.25, weight: 600 })
      text(S, 'ALL POWER\nRETURNS TO THE\nONE', { pos: [4.15, 0, 0], size: 0.25, weight: 600 })
      flat(S, '‡', { pos: [0, 2.35, 0.1], size: 0.36, weight: 700, color: S.tone(4) })
      flat(S, '‡', { pos: [0, -2.35, 0.1], size: 0.36, weight: 700, color: S.tone(4) })
      return (t) => rays.forEach((r) => r.g.position.copy(r.dir).multiplyScalar(0.08 * Math.sin(t * 1.5 + r.i)))
    }
  },

  // ---- U1 p. 73: The Cosmic Clock (Sunburst Spectrum Dial)
  'u1-73': {
    look: 'paper',
    camera: [1.6, 1.2, 11.8],
    note: [
      'The sunburst Cosmic Clock at the end of Book One. Sixteen rays surround a double spectrum ring running from infra-red through yellow to ultra-violet on both halves.',
      'Inside, the octave numbers 0 to 4 and back circle a central spiral swept by opposing hands.'
    ],
    build: sunburstClock
  },

  // ---- U1 p. 83: Locked-Potential Wave Pairing
  'u1-83': {
    look: 'paper',
    camera: [1.5, 1.6, 11.4],
    note: 'A single octave laid flat between positive and negative poles. Curved return paths pair each charging tone (1+, 2+, 3+, 4‡) with its discharging mate (1−, 2−, 3−, 4‡) across the central zero.',
    build (S) {
      const red = S.tone(2); const blue = S.tone(6)
      border(S, 9.6, 2.6, { z: -0.15 })
      S.line([[-3.65, -1.3, 0], [-3.65, 1.3, 0]], { width: 1.8 }); S.line([[3.65, -1.3, 0], [3.65, 1.3, 0]], { width: 1.8 })
      flat(S, '+', { pos: [-4.22, 0.05, 0.02], size: 0.72, weight: 700, color: red })
      flat(S, '−', { pos: [4.22, 0.15, 0.02], size: 0.72, weight: 700, color: blue })
      flat(S, '+', { pos: [4.22, -0.45, 0.02], size: 0.3, color: red })
      const lbls = ['4‡', '3+', '2+', '1+', '0', '1−', '2−', '3−', '4‡']
      const xs = lbls.map((_, i) => (i - 4) * 0.8)
      lbls.forEach((s, i) => {
        const col = i === 4 ? S.theme.ink : i === 0 || i === 8 ? S.tone(4) : i < 4 ? red : blue
        tag(S, s, { r: 0.3, pos: [xs[i], 0, 0.1], color: col, size: 0.25, weight: 700 })
      })
      const loops = []
      for (let k = 1; k <= 4; k++) {
        const xL = xs[4 - k]; const xR = xs[4 + k]; const h = 0.42 + k * 0.24
        const top = path(32, (u) => [lerp(xL, xR, u), Math.sin(u * PI) * h, Math.sin(u * PI) * k * 0.22])
        const bot = path(32, (u) => [lerp(xR, xL, u), -Math.sin(u * PI) * h, -Math.sin(u * PI) * k * 0.22])
        arrowOn(S, top, { width: 1.8, head: 0.15, color: red })
        arrowOn(S, bot, { width: 1.8, head: 0.15, color: blue })
        loops.push({ top, bot })
      }
      const fl = S.flow(24, (u, i, o) => {
        const lp = loops[i % 4]; const arr = i % 8 < 4 ? lp.top : lp.bot
        const p = arr[Math.floor(u * (arr.length - 1))]
        o.set(p[0], p[1], p[2])
      }, { size: 0.1, speed: 0.14, color: S.tone(4) })
      return (t, dt) => fl.userData.step(dt)
    }
  },

  // ---- U1 p. 127: Stability vs Illusion of Stability in Motion
  'u1-127': {
    look: 'paper',
    camera: [1.8, 1.8, 10.6],
    note: [
      'Russell contrasts real stability in inertia (left: a solid cone resting on its broad base) with the illusion of stability in motion (right: an inverted cone kept upright only while it spins).',
      'Slow the spin or pause motion to compare the resting form with its dynamic reflection.'
    ],
    build (S) {
      border(S, 9.6, 5.4, { z: -0.4 })
      // Left: upright resting cone
      cone(S, { apex: [-2.3, 1.35, 0], base: [-2.3, -1.15, 0], r: 1.2, rays: 28, rings: 3, shade: 0.14 })
      text(S, 'REALITY\nIN INERTIA', { pos: [-3.75, 0.25, 0], size: 0.22 })
      flat(S, 'STABILITY', { pos: [-2.3, -1.75, 0], size: 0.28, weight: 700 })
      // Right: spinning inverted cone
      const top = S.group(); top.position.set(2.2, 0.1, 0)
      const spin = S.group(top)
      cone(S, { apex: [0, -1.25, 0], base: [0, 1.15, 0], r: 1.2, rays: 24, rings: 5, shade: 0.1, color: S.tone(2), parent: spin })
      const halo = S.group(top)
      arrowOn(S, path(36, (u) => { const a = lerp(-0.4, PI * 1.45, u); return [Math.cos(a) * 1.45, 1.15, Math.sin(a) * 0.5] }), { width: 2.2, head: 0.22, color: S.tone(2), parent: halo })
      arrowOn(S, path(28, (u) => { const a = lerp(0.2, PI * 1.5, u); return [Math.cos(a) * 0.85, -0.1, Math.sin(a) * 0.3] }), { width: 1.8, head: 0.18, color: S.tone(6), parent: halo })
      text(S, 'REFLECTION\nIN MOTION', { pos: [3.8, 0.25, 0], size: 0.22 })
      flat(S, 'ILLUSION OF STABILITY, IN MOTION', { pos: [2.2, -1.75, 0], size: 0.24, weight: 700 })
      return (t, dt) => { spin.rotation.y += dt * 1.8 }
    }
  },

  // ---- U1 p. 143: Generation, Degeneration and Regeneration (Double-Cone Diamond)
  'u1-143': {
    look: 'paper',
    camera: [2.2, 1.4, 11.4],
    note: [
      'Opposing spirals wind up a double cone between two maximum-pressure apices and a central inertial plane of minimum pressure (=0=).',
      'Solid lines represent generation seeking higher pressure; dashed lines represent degeneration seeking lower pressure until impact at the inertial plane reverses sex and starts regeneration.'
    ],
    build (S) {
      const red = S.tone(2); const blue = S.tone(6); const H = 2.65; const R = 1.65
      const dia = S.group()
      cone(S, { apex: [0, H, 0], base: [0, 0, 0], r: R, rays: 12, rings: 1, shade: 0.06, parent: dia })
      cone(S, { apex: [0, -H, 0], base: [0, 0, 0], r: R, rays: 12, rings: 1, shade: 0.06, parent: dia })
      S.plane(4.2, 4.2, { opacity: 0.06, parent: dia }).rotation.x = PI / 2
      // Upper & lower spirals: solid generation winding to apex, dashed degeneration unwinding to equator
      const genPts = (s) => path(260, (u) => { const r = R * (1 - u); const a = u * 7 * TAU; return vec(Math.cos(a) * r, s * u * H, Math.sin(a) * r) })
      const degPts = (s) => path(260, (u) => { const r = R * u; const a = PI + u * 7 * TAU; return vec(Math.cos(a) * r, s * (1 - u) * H, Math.sin(a) * r) })
      for (const s of [1, -1]) {
        S.line(genPts(s), { width: 2.2, color: red, parent: dia })
        S.line(degPts(s), { width: 1.4, dashed: true, dash: 0.1, gap: 0.08, color: blue, parent: dia })
      }
      flat(S, 'MAXIMUM ‡ PRESSURE', { pos: [0, H + 0.35, 0], size: 0.24, weight: 700 })
      flat(S, 'MAXIMUM ‡ PRESSURE', { pos: [0, -H - 0.35, 0], size: 0.24, weight: 700 })
      text(S, 'GENERATION (solid)', { pos: [-3.0, 1.55, 0], size: 0.22, color: red })
      text(S, 'DEGENERATION (dashed)', { pos: [-3.1, 0.75, 0], size: 0.21, color: blue })
      text(S, 'REGENERATION\nINERTIAL PLANE', { pos: [-3.05, 0, 0], size: 0.22, weight: 600 })
      text(S, '= 0 = MINIMUM PRESSURE', { pos: [3.1, 0, 0], size: 0.22, weight: 600 })
      text(S, 'GENERATING MASS SEEKS\nHIGHER PRESSURE ZONES', { pos: [3.15, 1.35, 0], size: 0.19, color: red })
      text(S, 'DEGENERATING MASS SEEKS\nLOWER PRESSURE ZONES', { pos: [3.15, -1.2, 0], size: 0.19, color: blue })
      return (t, dt) => { dia.rotation.y += dt * 0.3 }
    }
  },

  // ---- U1 p. 157: Universal Ratios
  'u1-157': {
    look: 'paper',
    camera: [1.4, 1.4, 13.0],
    note: 'Russell pictures universal ratio as a stepped balance extending outward from a central sphere: direct ratio toward south with the radiative stream, and inverse ratio toward north against the stream.',
    build (S) {
      const red = S.tone(2); const blue = S.tone(6)
      // Central nested spheres
      S.globe(0.75, { lines: 9 })
      S.ring(0.95, { width: 1.6 }); S.ring(0.55, { width: 1.4 })
      flat(S, 'S', { pos: [0, 1.15, 0], size: 0.32, weight: 700 })
      flat(S, 'S', { pos: [0, -1.15, 0], size: 0.32, weight: 700 })
      // Stepped tapering bars left and right (3D cylinders)
      const steps = [[0.9, 1.65, 0.22], [1.65, 2.75, 0.15], [2.75, 3.7, 0.09], [3.7, 4.45, 0.045]]
      for (const s of [-1, 1]) {
        for (const [x0, x1, r] of steps) {
          const m = S.solid(new THREE.CylinderGeometry(r, r, x1 - x0, 16), { color: s < 0 ? blue : red })
          m.rotation.z = PI / 2; m.position.x = s * (x0 + x1) / 2
        }
        flat(S, 'N', { pos: [s * 4.95, 0, 0], size: 0.42, weight: 700 })
        flat(S, '‡', { pos: [s * 4.55, 0.45, 0], size: 0.28, color: S.tone(4) })
        flat(S, '‡', { pos: [s * 4.55, -0.45, 0], size: 0.28, color: S.tone(4) })
      }
      arrowOn(S, [[-0.5, 1.25, 0], [-4.3, 1.25, 0]], { width: 2.2, head: 0.22, color: blue })
      arrowOn(S, [[0.5, 1.25, 0], [4.3, 1.25, 0]], { width: 2.2, head: 0.22, color: red })
      flat(S, 'DIRECT RATIO · TO SOUTH WITH STREAM', { pos: [-2.45, 1.65, 0], size: 0.2, weight: 600, color: blue })
      flat(S, 'INVERSE RATIO · TO NORTH AGAINST STREAM', { pos: [2.45, 1.65, 0], size: 0.2, weight: 600, color: red })
      flat(S, 'UNIVERSAL RATIOS', { pos: [0, -1.85, 0], size: 0.36, weight: 700 })
    }
  },

  // ---- U1 p. 195: Nature's Method of Storing Energy in Mass
  'u1-195': {
    look: 'paper',
    camera: [2.2, 2.4, 10.6],
    note: 'A globe charged through its poles and discharged across its equator. Russell places a north charging cone inside the sphere, with integration entering at both poles and disintegration radiating outward in the equatorial ring.',
    build (S) {
      const red = S.tone(2); const blue = S.tone(6)
      const g = S.group()
      S.globe(1.45, { lines: 11, parent: g })
      // Inner N pyramid / cone
      cone(S, { apex: [0, 1.35, 0], base: [0, -0.35, 0], r: 1.0, rays: 6, rings: 1, shade: 0.16, color: red, parent: g })
      flat(S, 'N', { pos: [0, 0.25, 1.52], size: 0.5, weight: 700, color: red, parent: g })
      // Equatorial disintegration disc rings & outward S arrows
      for (const r of [1.85, 2.35, 2.9, 3.45]) S.ring(r, { width: r === 3.45 ? 2.4 : 1.3, color: blue, parent: g })
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8
        arrowOn(S, [[Math.cos(a) * 2.1, 0, Math.sin(a) * 2.1], [Math.cos(a) * 4.1, 0, Math.sin(a) * 4.1]], { width: 2.0, head: 0.22, color: blue, parent: g })
        text(S, 'S', { pos: [Math.cos(a) * 4.35, 0, Math.sin(a) * 4.35], size: 0.24, color: blue, parent: g })
      }
      // Polar integration arrows
      for (const s of [1, -1]) {
        arrowOn(S, [[0, s * 2.9, 0], [0, s * 1.55, 0]], { width: 2.8, head: 0.26, color: red, parent: g })
        arrowOn(S, [[-0.95, s * 2.45, 0], [-0.45, s * 1.48, 0]], { width: 2.0, head: 0.2, color: red, parent: g })
        arrowOn(S, [[0.95, s * 2.45, 0], [0.45, s * 1.48, 0]], { width: 2.0, head: 0.2, color: red, parent: g })
      }
      text(S, 'INTEGRATION (+)', { pos: [0, 3.2, 0], size: 0.26, weight: 700, color: red })
      text(S, 'INTEGRATION (+)', { pos: [0, -3.2, 0], size: 0.26, weight: 700, color: red })
      flat(S, 'DISINTEGRATION', { pos: [0, -0.35, 3.15], rot: [-0.35, 0, 0], size: 0.34, weight: 700, color: blue, parent: g })
      flat(S, 'NATURE’S METHOD OF STORING ENERGY IN MASS', { pos: [0, 3.85, 0], size: 0.26, weight: 700 })
      return (t, dt) => { g.rotation.y += dt * 0.22 }
    }
  },

  // ---- U1 p. 218: Temperature — The Eighth Dimension
  'u1-218': {
    look: 'paper',
    camera: [1.4, 1.2, 10.6],
    note: 'In Russell’s temperature chapter, north is the centre of heat concentration and south is the expanded cold of space. Moving inward toward north increases temperature (+); moving outward toward south decreases it (−).',
    build (S) {
      const red = S.tone(2); const blue = S.tone(6)
      const sun = S.group()
      S.globe(0.7, { lines: 9, parent: sun })
      tag(S, 'N', { r: 0.56, pos: [0, 0, 0.74], size: 0.42, weight: 700, color: red, parent: sun })
      const rays = []
      for (let i = 0; i < 24; i++) {
        const a = (i * TAU) / 24; const L = i % 2 ? 1.5 : 1.15
        rays.push(pol(0.76, a, 0), pol(L, a, 0))
      }
      S.segments(rays, { width: 1.6, color: red, parent: sun })
      // Opposing arrows left & right
      arrowOn(S, [[-1.1, 0.14, 0], [-4.4, 0.14, 0]], { width: 2.4, head: 0.24, color: blue })
      arrowOn(S, [[-4.4, -0.14, 0], [-1.1, -0.14, 0]], { width: 2.4, head: 0.24, color: red })
      arrowOn(S, [[1.1, 0.14, 0], [4.4, 0.14, 0]], { width: 2.4, head: 0.24, color: blue })
      arrowOn(S, [[4.4, -0.14, 0], [1.1, -0.14, 0]], { width: 2.4, head: 0.24, color: red })
      flat(S, 'S', { pos: [-4.8, 0, 0], size: 0.45, weight: 700, color: blue })
      flat(S, 'S', { pos: [4.8, 0, 0], size: 0.45, weight: 700, color: blue })
      flat(S, 'TEMPERATURE DECREASES  −', { pos: [-2.75, 0.65, 0], size: 0.22, weight: 600, color: blue })
      flat(S, 'TEMPERATURE INCREASES  +', { pos: [-2.75, -0.65, 0], size: 0.22, weight: 600, color: red })
      flat(S, 'DECREASES  −', { pos: [2.75, 0.65, 0], size: 0.22, weight: 600, color: blue })
      flat(S, 'INCREASES  +', { pos: [2.75, -0.65, 0], size: 0.22, weight: 600, color: red })
      return (t, dt) => { sun.rotation.z += dt * 0.15 }
    }
  },

  // ---- U1 p. 227: Mass and Plane in Opposition (Saturn)
  'u1-227': {
    look: 'board',
    camera: [2.4, 2.2, 10.6],
    note: [
      'Russell’s full-page plate of Saturn, which he takes as a planet caught between electric centripetal force trying to hold a sphere and magnetic centrifugal force flattening it back into rings.',
      'He predicts that the rings will wind up into new moons as the planet’s poles tilt further.'
    ],
    build (S) {
      stars(S, 320, { r: 15, size: 0.08 })
      const sat = S.group(); sat.rotation.set(0.32, 0, -0.24)
      const body = S.globe(1.65, { lines: 16, parent: sat }); body.scale.set(1.06, 0.9, 1.06)
      // Dashed polar-axis circle around the globe (matching the dotted halo on p. 227)
      S.line(arc(1.76, 0, TAU, { n: 96 }), { width: 1.4, dashed: true, dash: 0.12, gap: 0.09, color: S.theme.dim, parent: sat })
      // Concentric equatorial rings with Cassini division
      const rings = S.group(sat)
      for (const [r0, r1, op] of [[2.15, 2.65, 0.24], [2.72, 3.45, 0.34], [3.62, 4.15, 0.22]]) {
        S.annulus(r0, r1, { opacity: op, parent: rings })
      }
      for (let i = 0; i < 18; i++) {
        const r = 2.15 + (i / 17) * 2.0
        if (r > 3.46 && r < 3.61) continue
        S.ring(r, { width: i === 0 || i === 17 ? 1.8 : 0.9, opacity: 0.72, parent: rings })
      }
      flat(S, 'MASS AND PLANE IN OPPOSITION', { pos: [0, -3.15, 0], size: 0.32, weight: 600 })
      return (t, dt) => { body.rotation.y += dt * 0.24; rings.rotation.y += dt * 0.16 }
    }
  },

  // ---- U1 p. 250: The Universal Compass
  'u1-250': {
    look: 'paper',
    camera: [1.6, 1.6, 10.6],
    note: 'Russell’s Universal Compass redefines the four cardinal points: east-to-north is the inward charging direction toward a centre of gravity; west-to-south is the outward discharging direction radiating into space.',
    build (S) {
      const red = S.tone(2); const blue = S.tone(6)
      S.box(1.1, { width: 2.2 })
      flat(S, 'N', { pos: [0, 0, 0.62], size: 0.56, weight: 700, color: red })
      // Cardinal inward E to N arrows (4 horizontal/vertical)
      for (const [a, dist, lbl] of [[0, 3.8, 'E to N'], [PI, 3.8, 'E to N'], [PI / 2, 2.2, 'E to N'], [-PI / 2, 2.2, 'E to N']]) {
        const p0 = pol(dist, a); const p1 = pol(0.68, a)
        arrowOn(S, [p0, p1], { width: 2.8, head: 0.24, color: red })
        text(S, lbl, { pos: pol(dist + 0.55, a), size: 0.24, weight: 600, color: red })
      }
      // Eight diagonal outward W to S arrows
      for (const deg of [24, 52, 128, 156, 204, 232, 308, 336]) {
        const a = (deg * PI) / 180
        const p0 = pol(0.78, a); const p1 = pol(2.9, a, Math.sin(a * 2) * 0.35)
        arrowOn(S, [p0, p1], { width: 1.8, head: 0.2, color: blue })
        text(S, 'W to S', { pos: pol(3.35, a, Math.sin(a * 2) * 0.35), size: 0.19, color: blue })
      }
      flat(S, 'THE UNIVERSAL COMPASS', { pos: [0, -3.1, 0], size: 0.3, weight: 700 })
    }
  },

  // ---- U1 p. 265: Tone — The Seventeenth Dimension (Octave Piano Keyboard)
  'u1-265': {
    look: 'paper',
    camera: [0.8, 3.6, 10.2],
    target: [0, -0.3, 0],
    note: [
      'Russell maps the nine-station octave formula onto an octave of piano keys: inert gas 0 at each end, rising 1+ 2+ 3+ to the yellow 4‡ crest at Sol, and falling 3− 2− 1− back to 0.',
      'Press Play octave to hear the musical progression as each key depresses.'
    ],
    controls: [{ k: 'play', type: 'button', label: 'Play octave' }],
    build (S) {
      const keys = [
        { k: '1+', note: 'DO', col: 'INFRA-RED', t: 1, hz: 261.63 },
        { k: '2+', note: 'CI', col: 'RED', t: 2, hz: 293.66 },
        { k: '3+', note: 'LA', col: 'ORANGE', t: 3, hz: 329.63 },
        { k: '4‡', note: 'SOL', col: 'YELLOW', t: 4, hz: 392.0 },
        { k: '3−', note: 'FA', col: 'GREEN', t: 5, hz: 349.23 },
        { k: '2−', note: 'MI', col: 'BLUE', t: 6, hz: 329.63 },
        { k: '1−', note: 'RE', col: 'VIOLET', t: 7, hz: 293.66 },
        { k: '0', note: 'DO', col: 'INERT', t: 0, hz: 261.63 }
      ]
      const kw = 1.0; const kd = 3.4; const kh = 0.42; const x0 = -(keys.length * kw) / 2
      const meshes = []
      keys.forEach((d, i) => {
        const g = S.group(); g.position.set(x0 + (i + 0.5) * kw, 0, 0)
        const col = d.t === 0 ? S.theme.bg : S.tone(d.t)
        S.solid(new THREE.BoxGeometry(kw * 0.94, kh, kd), { color: S.theme.bg, parent: g })
        S.box([kw * 0.94, kh, kd], { width: 1.5, color: S.theme.ink, parent: g })
        // Coloured cap along front of key
        const cap = S.solid(new THREE.BoxGeometry(kw * 0.88, 0.04, 1.3), { color: col, opacity: d.t === 0 ? 0.15 : 0.35, parent: g })
        cap.position.set(0, kh / 2 + 0.02, 0.95)
        flat(S, d.k, { pos: [0, kh / 2 + 0.05, 0.45], rot: [-PI / 2, 0, 0], size: 0.28, weight: 700, color: d.t ? S.tone(d.t) : S.theme.ink, parent: g })
        flat(S, d.note, { pos: [0, kh / 2 + 0.05, 1.05], rot: [-PI / 2, 0, 0], size: 0.24, weight: 700, parent: g })
        flat(S, d.col, { pos: [0, kh / 2 + 0.05, 1.42], rot: [-PI / 2, 0, 0], size: 0.14, color: S.theme.dim, parent: g })
        meshes.push({ g, d, dip: 0 })
      })
      // Black keys between white keys (standard keyboard spacing)
      for (const idx of [0, 1, 3, 4, 5]) {
        const bx = x0 + (idx + 1) * kw
        const bk = S.solid(new THREE.BoxGeometry(kw * 0.54, kh * 0.95, kd * 0.56), { color: S.theme.ink })
        bk.position.set(bx, kh * 0.52, -kd * 0.22)
      }
      flat(S, '= 0 =  THE INERT GASES ARE NOT ELEMENTS AND ARE THEREFORE TONELESS AND COLORLESS  = 0 =', { pos: [0, -0.55, 2.25], size: 0.18, color: S.theme.dim })
      let lit = -1; let litT = 0
      return {
        set (k) {
          if (k === 'play') {
            meshes.forEach((m, i) => {
              play(m.d.hz, i * 0.36, 0.7)
              setTimeout(() => { lit = i; litT = 1; S.dirty = true }, i * 360)
            })
          }
        },
        update (t, dt) {
          litT = Math.max(0, litT - dt * 2.2)
          meshes.forEach((m, i) => {
            const tgt = i === lit ? -0.18 * litT : 0
            m.dip = S.ease(m.dip, tgt, dt, 14)
            m.g.position.y = m.dip
          })
        }
      }
    }
  },

  // ---- U1 p. 269: The Creating Universe Appears From the One and Disappears Into the One
  'u1-269': {
    look: 'paper',
    camera: [1.6, 1.2, 11.4],
    note: 'The closing emblem of The Universal One: the creating universe spirals out from the radiant One on the charging side and spirals back into the One on the discharging side.',
    build (S) {
      const red = S.tone(2); const blue = S.tone(6)
      border(S, 10.0, 6.2, { z: -0.25 })
      S.line([[-4.0, 0, 0], [4.0, 0, 0]], { width: 1.4, dashed: true, color: S.theme.dim })
      S.globe(0.85, { lines: 9 })
      tag(S, 'ONE', { r: 0.78, pos: [0, 0, 0.88], size: 0.42, weight: 700 })
      // Radiant halo ticks around ONE
      const aura = []
      for (let i = 0; i < 64; i++) {
        const a = (i * TAU) / 64; const r0 = 0.92; const r1 = 1.65 + 0.18 * Math.sin(i * 3)
        aura.push(pol(r0, a, -0.05), pol(r1, a, -0.05))
      }
      S.segments(aura, { width: 1.0, color: S.theme.line, opacity: 0.75 })
      // Double spiral entering from left and leaving to right
      const spIn = (u) => { const a = lerp(-PI * 0.95, PI * 2.15, u); const r = lerp(3.4, 0.92, u ** 0.85); return vec(Math.cos(a) * r, Math.sin(a) * r, lerp(-0.5, 0.4, u)) }
      const spOut = (u) => { const a = lerp(PI * 0.05, -PI * 2.15, u); const r = lerp(0.92, 3.4, u ** 1.15); return vec(Math.cos(a) * r, Math.sin(a) * r, lerp(0.4, -0.5, u)) }
      arrowOn(S, path(120, spIn), { width: 3.0, head: 0.26, color: red })
      arrowOn(S, path(120, spOut), { width: 3.0, head: 0.26, color: blue })
      flat(S, '‡', { pos: [-3.9, 0.1, 0], size: 0.44, weight: 700, color: S.tone(4) })
      flat(S, '‡', { pos: [3.9, 0.1, 0], size: 0.44, weight: 700, color: S.tone(4) })
      flat(S, '+', { pos: [-2.4, 0.35, 0], size: 0.34, weight: 700, color: red })
      flat(S, '−', { pos: [2.4, -0.35, 0], size: 0.34, weight: 700, color: blue })
      text(S, 'THE CREATING UNIVERSE\nAPPEARS FROM THE ONE', { pos: [-3.2, 2.0, 0], size: 0.23, weight: 600 })
      text(S, 'AND DISAPPEARS\nINTO THE ONE', { pos: [3.2, -1.95, 0], size: 0.23, weight: 600 })
      const fl1 = S.flow(18, (u, i, o) => o.copy(spIn(u)), { size: 0.12, speed: 0.08, color: red })
      const fl2 = S.flow(18, (u, i, o) => o.copy(spOut(u)), { size: 0.12, speed: 0.08, color: blue })
      return (t, dt) => { fl1.userData.step(dt); fl2.userData.step(dt) }
    }
  },

  // ---- U1 p. 270: The Mystery of Gravitation & Radiation
  'u1-270': {
    look: 'paper',
    camera: [2.0, 1.4, 12.6],
    note: 'The tailpiece of The Universal One: solid centripetal gravitation winds inward toward high pressure at the centre of a sphere while dashed centrifugal radiation pushes outward to lower pressure.',
    build (S) {
      const red = S.tone(2); const blue = S.tone(6)
      const g = S.group()
      for (let i = 0; i < 6; i++) {
        const m = S.group(g); m.rotation.y = (i * PI) / 6
        S.line(arc(1.9, 0, TAU, { n: 64 }), { width: 1.1, color: S.theme.line, parent: m })
      }
      S.line(arc(1.9, 0, TAU, { n: 80 }), { width: 2.0, parent: g })
      const spIn = (u) => { const a = lerp(PI * 0.92, -PI * 3.1, u); const r = lerp(2.7, 0.12, u); return vec(Math.cos(a) * r, Math.sin(a) * r, 0.35 * (1 - u)) }
      const spOut = (u) => { const a = lerp(-PI * 0.1, -PI * 3.85, u); const r = lerp(0.18, 2.75, u); return vec(Math.cos(a) * r, Math.sin(a) * r, -0.35 * u) }
      arrowOn(S, path(120, spIn), { width: 3.0, head: 0.24, color: red, parent: g })
      arrowOn(S, path(120, spOut), { width: 1.8, head: 0.22, dashed: true, color: blue, parent: g })
      flat(S, 'THE MYSTERY OF GRAVITATION & RADIATION', { pos: [0, 2.65, 0], size: 0.26, weight: 700 })
      text(S, 'ATTRACTION OF GRAVITATION +\nINWARD TO HIGH PRESSURE', { pos: [-3.5, 0.1, 0], size: 0.2, color: red })
      text(S, 'REPULSION OF RADIATION −\nOUTWARD TO LOW PRESSURE', { pos: [3.5, 0.1, 0], size: 0.2, color: blue })
      const fl = S.flow(16, (u, i, o) => o.copy(i % 2 ? spIn(u) : spOut(u)), { size: 0.11, speed: 0.08, color: S.tone(4) })
      return (t, dt) => { fl.userData.step(dt); g.rotation.y = Math.sin(t * 0.3) * 0.25 }
    }
  },

  // ---- SL p. 110: The Cosmic Clock (Full-page plate before Part III)
  'sl-110': {
    look: 'paper',
    camera: [1.5, 1.5, 11.4],
    note: [
      'The Cosmic Clock placed at the opening of Part Three of The Secret of Light. Corner polarity signs frame concentric rings numbered 0 to 4 and back, surrounding an inner ten-octave spiral.',
      'Two opposing hands swing away from zero by equal amounts on each half of the dial.'
    ],
    build (S) {
      const ink = S.theme.ink; const red = S.tone(2); const blue = S.tone(6)
      border(S, 6.8, 6.8, { z: -0.25 }); border(S, 6.5, 6.5, { z: -0.25 })
      // Corner polarity signs (+ over -, - over +)
      for (const [sx, sy, ch] of [[-1, 1, true], [1, 1, false], [-1, -1, false], [1, -1, true]]) {
        const cx = sx * 2.7; const cy = sy * 2.7
        if (ch) {
          S.segments([[cx - 0.35, cy + 0.12, 0], [cx + 0.35, cy + 0.12, 0], [cx, cy - 0.23, 0], [cx, cy + 0.47, 0]], { width: 3.0, color: red })
          S.segments([[cx - 0.22, cy - 0.36, 0], [cx + 0.22, cy - 0.36, 0]], { width: 1.8, color: S.theme.dim })
        } else {
          S.segments([[cx - 0.35, cy + 0.2, 0], [cx + 0.35, cy + 0.2, 0]], { width: 3.0, color: blue })
          S.segments([[cx - 0.18, cy - 0.18, 0], [cx + 0.18, cy - 0.18, 0], [cx, cy - 0.36, 0], [cx, cy, 0]], { width: 1.8, color: S.theme.dim })
        }
      }
      for (const [r, w, z] of [[3.05, 2.2, 0], [2.75, 1.2, 0.04], [2.25, 2.0, 0.1], [1.75, 1.5, 0.16], [1.32, 2.0, 0.22]]) {
        S.line(arc(r, 0, TAU, { n: 120, c: [0, 0, z] }), { width: w, color: ink })
      }
      for (let i = 0; i < 16; i++) {
        const a = PI / 2 - (i * TAU) / 16
        const n = [0, 1, 2, 3, 4, 3, 2, 1][i % 8]
        flat(S, String(n), { pos: pol(2.5, a, 0.12), size: 0.28, weight: 700, color: n === 4 ? S.tone(4) : n === 0 ? ink : i % 8 < 4 ? red : blue })
      }
      // Inner ten-octave spiral
      S.line(path(260, (u) => pol(0.08 + 1.18 * u, u * 6 * TAU, 0.24 + (1 - u) * 0.45)), { width: 2.2, color: ink })
      const h1 = S.group(); h1.position.z = 0.78; const h2 = S.group(); h2.position.z = 0.78
      arrowOn(S, [[0, 0, 0], [0, 2.65, 0]], { width: 4.5, head: 0.3, color: red, parent: h1 })
      arrowOn(S, [[0, 0, 0], [0, 2.65, 0]], { width: 4.5, head: 0.3, color: blue, parent: h2 })
      flat(S, 'THE COSMIC CLOCK', { pos: [0, -3.75, 0], size: 0.28, weight: 700 })
      return (t) => { const sw = 0.78 + 0.35 * Math.sin(t * 0.5); h1.rotation.z = sw; h2.rotation.z = -sw }
    }
  },

  // ---- NCU p. 140: The Cosmic Clock (Sunburst Spectrum Dial)
  'ncu-140': {
    look: 'paper',
    camera: [1.6, 1.2, 11.8],
    note: 'The sunburst Cosmic Clock closing the main text of A New Concept of the Universe, immediately before Lao Russell’s Epilogue. Both halves cycle through the spectrum from infra-red to ultra-violet around a 0–4–0 dial.',
    build: sunburstClock
  },

  // ---- AS p. 134 (second Fig. 35): Meson Theory — Spinning Bare Nucleon & Meson Cloud
  'as-35b': {
    look: 'paper',
    camera: [2.0, 2.8, 11.2],
    note: [
      'A second figure numbered Fig. 35 in Atomic Suicide? (p. 134), quoting a Scientific American description of meson theory: a spinning bare nucleon at the centre surrounded by a rotating meson cloud.',
      'Russell cites this ring-around-a-centre picture as evidence that physics was edging toward his own ring model.'
    ],
    build (S) {
      const g = S.group(); g.rotation.x = 0.62
      // Thick shaded torus of particles representing the rotating meson cloud
      const cloud = dust(S, 5400, (i, rnd, o) => {
        const u = rnd() * TAU; const v = rnd() * TAU
        const rMaj = 2.45; const rMin = 0.52 * (0.35 + 0.65 * Math.sqrt(rnd()))
        o.set((rMaj + rMin * Math.cos(v)) * Math.cos(u), rMin * Math.sin(v) * 0.65, (rMaj + rMin * Math.cos(v)) * Math.sin(u))
        return 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(v))
      }, { size: 0.055, color: S.theme.ink, seed: 35, parent: g })
      // Central spinning bare nucleon + vertical axis arrow + spin loop
      S.solid(new THREE.SphereGeometry(0.18, 20, 16), { color: S.tone(2), parent: g })
      arrowOn(S, [[0, 0.85, 0], [0, -0.85, 0]], { width: 2.6, head: 0.22, color: S.theme.ink, parent: g })
      const spin = S.group(g)
      arrowOn(S, path(24, (u) => { const a = lerp(0.3, PI * 1.65, u); return [Math.cos(a) * 0.65, 0, Math.sin(a) * 0.65] }), { width: 2.0, head: 0.16, color: S.tone(2), parent: spin })
      // Curved arrows showing rotation of the cloud ring
      for (const a0 of [0.35, PI + 0.35]) {
        arrowOn(S, path(24, (u) => { const a = a0 + u * 1.1; return [Math.cos(a) * 1.65, 0, Math.sin(a) * 1.65] }), { width: 2.2, head: 0.2, color: S.tone(6), parent: g })
      }
      text(S, 'SPINNING BARE NUCLEON', { pos: [0, -3.15, 0], size: 0.23, weight: 600, color: S.tone(2) })
      text(S, 'ROTATING MESON CLOUD', { pos: [0, 2.95, 0], size: 0.24, weight: 600 })
      return (t, dt) => { cloud.rotation.y -= dt * 0.35; spin.rotation.y += dt * 1.6 }
    }
  },

  // ---- AS p. 212: Red Blood Corpuscles — Circular vs Sickle Thought-Rings
  'as-212': {
    look: 'paper',
    camera: [0.6, 1.8, 10.6],
    note: [
      'Russell reproduces normal red blood corpuscles beside sickle-shaped ones, reading healthy cells as complete thought-rings centered by stillness and sickled cells as broken, unbalanced rings.',
      'Slide Degeneration to watch balanced rings open and warp into sickles.'
    ],
    controls: [{ k: 'deg', type: 'range', label: 'Degeneration', min: 0, max: 100, step: 1, value: 50, unit: '%', ends: ['Circular', 'Sickled'] }],
    build (S) {
      const rnd = random(212)
      const leftG = S.group(); leftG.position.x = -2.3
      const rightG = S.group(); rightG.position.x = 2.3
      border(S, 4.2, 4.2, { pos: [-2.3, 0], z: -0.2 })
      border(S, 4.2, 4.2, { pos: [2.3, 0], z: -0.2 })
      flat(S, 'A · NORMAL CIRCULAR RINGS', { pos: [-2.3, 2.45, 0], size: 0.22, weight: 700, color: S.tone(2) })
      flat(S, 'B · BROKEN SICKLE RINGS', { pos: [2.3, 2.45, 0], size: 0.22, weight: 700, color: S.tone(6) })
      // Healthy circular rings on left
      for (let i = 0; i < 20; i++) {
        const x = ((i % 5) - 2) * 0.78 + (rnd() - 0.5) * 0.22
        const y = (Math.floor(i / 5) - 1.5) * 0.85 + (rnd() - 0.5) * 0.22
        const m = S.solid(new THREE.TorusGeometry(0.24, 0.085, 10, 24), { color: S.tone(2), parent: leftG })
        m.position.set(x, y, (rnd() - 0.5) * 0.25); m.rotation.set((rnd() - 0.5) * 0.5, (rnd() - 0.5) * 0.5, 0)
      }
      // Right side: morphable rings that open into crescents/sickles
      const cells = []
      for (let i = 0; i < 20; i++) {
        const x = ((i % 5) - 2) * 0.78 + (rnd() - 0.5) * 0.22
        const y = (Math.floor(i / 5) - 1.5) * 0.85 + (rnd() - 0.5) * 0.22
        const ang = rnd() * TAU
        const l = S.line(arc(0.24, 0, TAU, { n: 28 }), { width: 5.5, color: S.tone(6), parent: rightG })
        l.position.set(x, y, (rnd() - 0.5) * 0.25)
        cells.push({ l, ang })
      }
      let tgt = 0.5; let cur = 0.5; let shown = -1
      const apply = (d) => {
        const span = lerp(TAU, PI * 0.88, d)
        const stretch = lerp(1, 1.55, d)
        for (const c of cells) {
          const pts = path(24, (u) => {
            const a = c.ang + u * span
            return [Math.cos(a) * 0.25 * stretch, Math.sin(a) * 0.22 / (0.65 + 0.35 * stretch), 0]
          })
          S.setLine(c.l, pts)
        }
      }
      apply(cur); shown = cur
      return {
        set (k, v) { if (k === 'deg') tgt = v / 100 },
        update (t, dt) { cur = S.ease(cur, tgt, dt, 6); if (Math.abs(cur - tgt) < 0.002) cur = tgt; if (cur !== shown) { shown = cur; apply(cur) } }
      }
    }
  }
}
