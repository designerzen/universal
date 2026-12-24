import { TAU, lerp, smooth, vec, THREE } from '../stage.js'

const zeroMark = (S, p, parent, big) => {
  const g = S.group(parent); g.position.set(...p)
  const m = S.solid(new THREE.SphereGeometry(big ? 0.2 : 0.15, 20, 16), { color: S.theme.bg, parent: g })
  m.material = new THREE.MeshBasicMaterial({ color: S.theme.bg })
  S.label('0', { size: 0.27, fixed: true, font: 'Jost Variable', weight: 500, parent: g, depth: true }).position.z = 0
  const h = S.label('○', { size: 0.6, fixed: true, font: 'Jost Variable', parent: g, depth: true })
  // Sprites sit inside the ball, so lift them to its front face when drawn.
  g.children.forEach((c) => { if (c.isSprite) c.material.depthTest = false })
  g.userData = { h }
  return g
}

// A New Concept Figs. 105-114; Atomic Suicide? Fig. 28; The Universal One p. 172.
export function mirrors (S) {
  const E = 2
  const P = []
  for (const x of [-E, 0, E]) for (const y of [-E, 0, E]) for (const z of [-E, 0, E]) P.push([x, y, z])
  const kind = (p) => p.filter((v) => v === 0).length // 3 centre, 2 face centre, 1 edge middle, 0 corner
  const zeros = P.map((p) => ({ p, k: kind(p), o: zeroMark(S, p, null, kind(p) === 3) }))
  const axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((d) => S.line([d.map((v) => -v * E), d.map((v) => v * E)], { width: 2 }))
  const rot = [[0, 0, 0], [0, Math.PI / 2, 0], [Math.PI / 2, 0, 0]]
  const hues = [2, 6, 4]
  const still = rot.map((r, i) => {
    const g = S.group(); g.rotation.set(...r)
    S.plane(2 * E, 2 * E, { color: S.tone(hues[i]), opacity: 0.24, parent: g })
    S.line([[-E, -E, 0], [E, -E, 0], [E, E, 0], [-E, E, 0]], { closed: true, width: 1.6, parent: g, color: S.tone(hues[i]) })
    return g
  })
  const faces = []
  rot.forEach((r) => { for (const s of [-1, 1]) {
    const g = S.group(); g.rotation.set(...r); g.translateZ(s * E)
    S.plane(2 * E, 2 * E, { opacity: 0.1, parent: g }); faces.push(g)
  } })
  const edge = S.box(2 * E, { width: 3 })
  const cells = []
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    const c = S.solid(new THREE.BoxGeometry(1.5, 1.5, 1.5), { color: S.tone(4), opacity: 0.34 }); c.position.set(x, y, z); cells.push(c)
  }
  const V = { axes: 0, still: 0, faces: 0, edge: 0, zero: 0, cells: 0 }
  let step = 5; let count = 'none'
  const want = () => ({
    axes: step === 1 ? 1 : 0, still: step === 2 || step >= 4 ? 1 : 0, faces: step >= 3 ? 1 : 0, edge: step >= 3 ? 1 : 0,
    zero: 1, cells: count === 'cells' ? 1 : 0
  })
  const showZero = (z) => {
    if (step === 0) return z.k === 3
    if (step === 1) return z.k >= 2
    if (step === 2) return z.k >= 2
    if (step === 3) return z.k === 0
    if (step === 4) return z.k === 3
    if (count === 'corners') return z.k === 0 || z.k === 3
    if (count === 'cells') return z.k === 3
    if (count === 'plane') return z.p[2] === 0
    return true
  }
  zeros.forEach((z) => { z.v = 0 })
  return {
    set (k, v) { if (k === 'step') { step = +v; count = 'none' } if (k === 'count') { count = v; if (v !== 'none') step = 5 } },
    update (t, dt) {
      const w = want()
      for (const k in V) V[k] = S.ease(V[k], w[k], dt, 6)
      axes.forEach((a) => S.fade(a, V.axes))
      still.forEach((a, i) => S.fade(a, V.still * (count === 'plane' && i ? 0.25 : 1)))
      faces.forEach((a) => S.fade(a, V.faces))
      S.fade(edge, V.edge)
      cells.forEach((c, i) => { S.fade(c, V.cells); c.scale.setScalar(0.92 + 0.05 * Math.sin(t * 1.4 + i)) })
      zeros.forEach((z) => { z.v = S.ease(z.v, showZero(z) ? 1 : 0, dt, 7); z.o.visible = z.v > 0.02; z.o.scale.setScalar(z.v * (z.k === 3 ? 1.25 : 1)) })
    }
  }
}

// ---------------------------------------------------------------- the wave-shaft
const E = 2
export function shaft (u, out) {
  const s = 2 * u - 1 + 0.8 * Math.sin(u * TAU) / Math.PI
  return out.set(E * s, E * Math.cos(u * Math.PI), E * s * 0.98)
}
const RAD = (u) => 0.05 + 1.72 * Math.sin(Math.PI * u) ** 1.7
// Octave position along the shaft: 4+ at one corner, 0 in the middle, 4- at the other.
const toneU = (S, u) => (u < 0.5 ? S.toneAt(4 - u * 8) : S.toneAt(8 - (u - 0.5) * 8))

function frames (n) {
  const F = []; const a = vec(0, 0, 0); const b = vec(0, 0, 0)
  let N = vec(0, 1, 0)
  for (let i = 0; i <= n; i++) {
    const u = i / n
    shaft(Math.max(0, u - 1e-3), a); shaft(Math.min(1, u + 1e-3), b)
    const T = b.clone().sub(a).normalize()
    N = N.clone().addScaledVector(T, -N.dot(T)).normalize()
    F.push({ p: shaft(u, vec(0, 0, 0)), N, B: T.clone().cross(N) })
  }
  return F
}

// A New Concept Fig. 124 "The wave-shaft is the still center of a whirlpool of motion".
export function whirlpool (S, { hero = false } = {}) {
  const F = frames(2600)
  const at = (u, a, k, out) => {
    const f = F[Math.round(Math.min(1, Math.max(0, u)) * 2600)]
    const r = RAD(u) * k
    return out.copy(f.p).addScaledVector(f.N, Math.cos(a) * r).addScaledVector(f.B, Math.sin(a) * r)
  }
  const TURNS = 17
  // More turns crowd towards the corners, where the winding is tightest.
  const ph = (u) => (u - 0.55 * Math.sin(2 * TAU * u) / (2 * TAU)) * TURNS * TAU
  const cube = (parent) => {
    const g = S.group(parent); const pts = []; const cols = []
    for (let i = 0; i <= 2600; i++) { const u = i / 2600; pts.push(at(u, ph(u), 1, vec(0, 0, 0))); cols.push(toneU(S, u)) }
    S.line(pts, { colors: cols, width: hero ? 2.2 : 2, parent: g, opacity: 0.95 })
    const inner = []; const ic = []
    for (let i = 0; i <= 1200; i++) { const u = lerp(0.2, 0.8, i / 1200); inner.push(at(u, -ph(u) * 0.8, 0.62, vec(0, 0, 0))); ic.push(toneU(S, u)) }
    S.line(inner, { colors: ic, width: 1, opacity: 0.5, parent: g })
    S.line(F.filter((_, i) => i % 20 === 0).map((f) => f.p), { width: 3.4, parent: g })
    S.box(2 * E, { width: 1.6, color: S.theme.line, parent: g })
    const mid = S.group(g)
    S.box([2 * E, 0.001, 2 * E], { width: 1, color: S.theme.line, opacity: 0.55, parent: mid })
    S.line([[0, -E, 0], [0, E, 0]], { dashed: true, width: 1, color: S.theme.line, parent: mid })
    for (const u of [0, 1]) { const s = S.sun(0.17, { parent: g }); s.position.copy(shaft(u, vec(0, 0, 0))) }
    return g
  }
  const root = S.group()
  const main = cube(root)
  const wind = S.flow(hero ? 260 : 200, (u, i, o) => {
    // Matter winds up from the middle disc to either corner.
    const v = i % 2 ? 0.5 + 0.5 * u : 0.5 - 0.5 * u
    at(v, ph(v) + (i % 7) * 0.9, 1, o)
  }, { size: 0.085, speed: 0.05, parent: main, colorAt: (u, i) => toneU(S, i % 2 ? 0.5 + 0.5 * u : 0.5 - 0.5 * u).lerp(new THREE.Color(S.theme.ink), 0.35) })
  if (hero) return { update (t, dt) { wind.userData.step(dt); root.rotation.y = Math.sin(t * 0.07) * 0.5 } }
  const marks = S.group(main)
  ;[['4+', 0.015], ['3+', 0.125], ['2+', 0.235], ['1+', 0.36], ['0', 0.5], ['1−', 0.64], ['2−', 0.765], ['3−', 0.875], ['4−', 0.985]].forEach(([s, u]) => {
    // Set beside the coils, on the right as the model first appears.
    const p = shaft(u, vec(0, 0, 0)); const r = RAD(u) + (u === 0.5 ? 0.3 : 0.42)
    S.label(s, { size: 0.32, font: 'Jost Variable', weight: 500, color: '#' + toneU(S, u).getHexString(), parent: marks, pos: [p.x + r * 0.9, p.y + (u < 0.5 ? 0.12 : 0), p.z - r * 0.44] })
  })
  const row = S.group(root)
  let built = false; let v = 0; let target = 0
  const build = () => {
    for (const i of [-2, -1, 1, 2]) { const c = cube(row); c.position.x = 4 * i; if (i % 2) c.scale.set(1, -1, -1) }
    built = true
  }
  return {
    set (k, x) { if (k === 'row') { if (x === 'row' && !built) build(); target = x === 'row' ? 1 : 0 } if (k === 'marks') marks.visible = x },
    update (t, dt) {
      v = S.ease(v, target, dt, 4)
      row.visible = v > 0.02
      if (built) S.fade(row, v)
      root.scale.setScalar(lerp(1, 0.46, v))
      wind.userData.step(dt)
    }
  }
}

// The Universal One p. 174 and A New Concept Fig. 115: eight fields meet at a corner.
export function corners (S) {
  const pair = [1, 2, 3, 4, 4, 5, 6, 7]
  const dirs = []
  for (const y of [1, -1]) for (const [x, z] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) dirs.push([x, y, z])
  const R = 1.35
  const parts = dirs.map((d, i) => {
    const g = S.group()
    const phi = Math.atan2(d[2], -d[0]); const ps = (phi - Math.PI / 4 + TAU) % TAU
    const geo = new THREE.SphereGeometry(1, 24, 20, ps, Math.PI / 2, d[1] > 0 ? 0 : Math.PI / 2, Math.PI / 2)
    // Opposite cells carry opposite tones, giving four pairs.
    const tone = d[1] > 0 ? pair[i] : pair[7 - ((i - 4 + 2) % 4)]
    const m = S.globe(R, { color: S.tone(tone), geometry: geo, parent: g })
    m.material.side = THREE.DoubleSide
    const cell = S.box(2.6, { color: S.theme.line, opacity: 0.75 }); cell.position.set(...d.map((v) => v * 1.3))
    S.line([[0, 0, 0], d.map((v) => v * 2.6)], { dashed: true, width: 1.2, color: S.theme.dim })
    const far = S.glow(0.7, { opacity: 0.8 }); far.position.set(...d.map((v) => v * 2.6))
    return { g, d }
  })
  const rot = [[0, 0, 0], [0, Math.PI / 2, 0], [Math.PI / 2, 0, 0]]
  rot.forEach((r) => { const p = S.plane(5.2, 5.2, { opacity: 0.07 }); p.rotation.set(...r) })
  const run = S.flow(120, (u, i, o) => { const d = dirs[i % 8]; const s = 2.6 * (1 - u) ** 1.4; const w = 0.22 * (1 - u); const a = i + u * 14; o.set(d[0] * s + Math.cos(a) * w, d[1] * s + Math.sin(a) * w, d[2] * s + Math.cos(a) * w) }, { size: 0.08, speed: 0.14, color: S.tone(4) })
  const core = S.glow(1, { opacity: 0 })
  let c = 0.2; let target = 0.55
  return {
    set (k, v) { if (k === 'c') target = v / 100 },
    update (t, dt) {
      c = S.ease(c, target, dt, 4)
      const off = lerp(1.15, 0, smooth(0, 1, c)); const s = lerp(0.42, 1, c)
      parts.forEach((p) => { p.g.position.set(...p.d.map((v) => v * off)); p.g.scale.setScalar(s) })
      run.userData.step(dt, 0.6 + c)
      core.material.opacity = smooth(0.75, 1, c) * 0.55; core.scale.setScalar(6)
    }
  }
}
