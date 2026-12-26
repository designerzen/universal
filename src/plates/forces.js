// Nine plates on force, temperature, tone and rotation: Nature's method of storing energy in mass, temperature,
// Saturn, the universal compass, the keyboard and the closing spirals of The Universal One, the meson torus of
// Atomic Suicide?, and the round and sickle blood cells.
import { TAU, lerp, clamp, smooth, vec, THREE, path, arc, text, textOn, flat, arrowOn, cone, dust, stars, random, arcText, hatch, border, gauss } from './kit.js'
import { play } from '../sound.js'

const PI = Math.PI
const v3 = (p) => (p.isVector3 ? p : vec(...p))
const polar = (r, a, y = 0) => [Math.cos(a) * r, y, Math.sin(a) * r]
const rad = (d) => d * PI / 180

// Tail feathers of an arrow drawn from a towards b: chevrons whose points face the head.
function feathers (S, a, b, { n = 3, w = 0.12, gap = 0.1, len = 0.14, color, width = 1.5, parent } = {}) {
  const A = v3(a); const d = v3(b).clone().sub(A).normalize()
  const s = vec(0, 0, 1).cross(d); if (s.lengthSq() < 0.01) s.set(1, 0, 0); s.normalize()
  const seg = []
  for (let i = 0; i < n; i++) {
    const p = A.clone().addScaledVector(d, len + i * gap); const q = p.clone().addScaledVector(d, -len)
    seg.push(p, q.clone().addScaledVector(s, w), p.clone(), q.clone().addScaledVector(s, -w))
  }
  return S.segments(seg, { color, width, parent })
}
// An arrow through the points with a head, and feathers at its start.
function fletched (S, pts, { head = 0.2, n = 3, width = 1.8, color, parent, ...o } = {}) {
  const g = S.group(parent)
  arrowOn(S, pts, { head, width, color, parent: g, ...o })
  feathers(S, pts[0], pts[1], { n, w: head * 0.5, gap: head * 0.42, len: head * 0.55, width: Math.max(1.2, width * 0.8), color, parent: g })
  return g
}
// A short bar, as the minus sign in the plates.
const bar = (S, x, y, z = 0, w = 0.34, o = {}) => S.line([[x - w / 2, y, z], [x + w / 2, y, z]], { width: 3.6, ...o })
// Rings in the XZ plane as segment pairs.
const ringSeg = (r, y, n = 96) => { const o = []; for (let i = 0; i < n; i++) o.push(polar(r, i / n * TAU, y), polar(r, (i + 1) / n * TAU, y)); return o }
const flowOn = (S, n, fn, o) => S.flow(n, fn, o)

// ---------------------------------------------------------------- u1-195
// An oblate sphere cut flat at both poles, in a broad disc. Two cones of energy cross inside it.
function storing (S) {
  const A = 2.1; const C = 1.95; const H = 1.7; const D = 3.7
  const capR = A * Math.sqrt(1 - (H / C) ** 2); const ink = S.theme.ink; const dim = S.theme.dim
  const th = Math.acos(H / C)
  const ball = S.globe(1, { lines: 14, opacity: 0.62, geometry: new THREE.SphereGeometry(1, 72, 30, 0, TAU, th, PI - 2 * th) })
  ball.scale.set(A, C, A); ball.material.side = THREE.DoubleSide; ball.material.depthWrite = false; ball.renderOrder = -1
  // the disc hides the lower sphere where it passes in front
  const dg = new THREE.RingGeometry(A + 0.12, D, 112, 1); dg.rotateX(-PI / 2)
  S.add(new THREE.Mesh(dg, new THREE.MeshBasicMaterial({ color: S.theme.bg, side: THREE.DoubleSide }))).position.y = -0.02
  const seg = []; for (let i = 0; i < 15; i++) seg.push(...ringSeg(lerp(2.0, D - 0.12, i / 14), 0, 120))
  S.segments(seg, { color: S.theme.line, width: 1, opacity: 0.9 })
  S.ring(D, { width: 2.6 }); S.ring(D, { width: 1.5 }).position.y = -0.07
  S.segments(Array.from({ length: 64 }, (_, i) => [polar(D, i / 64 * TAU, 0), polar(D, i / 64 * TAU, -0.07)]).flat(), { width: 1, color: S.theme.line })
  S.ring(A + 0.12, { width: 2 }); S.ring(A + 0.12, { width: 1.2, color: dim }).position.y = -0.08; S.ring(A * 1.002, { width: 1.4, color: dim })
  // the two cones: each has its apex in one pole and its base in the cap of the other
  const lean = { rays: 10, rings: 0, shade: 0.05, width: 1, opacity: 0.55 }
  cone(S, { apex: [0, -H, 0], base: [0, H, 0], r: capR, ...lean }); cone(S, { apex: [0, H, 0], base: [0, -H, 0], r: capR, ...lean })
  const x = []
  for (const s of [1, -1]) x.push([-capR, s * H, 0], [0, -s * H, 0], [capR, s * H, 0], [0, -s * H, 0])
  S.segments(x, { width: 2.4 })
  // where they cross: the hatched solid, N
  S.solid(new THREE.LatheGeometry([[0.0001, -H], [capR / 2, 0], [0.0001, H]].map((p) => new THREE.Vector2(...p)), 40), { opacity: 0.4 })
  const hs = []; for (let i = 1; i < 24; i++) { const y = -H + (2 * H) * i / 24; const r = capR / 2 * (1 - Math.abs(y) / H); hs.push(...ringSeg(r, y, 40).map((p) => [p[0], p[1], p[2]])) }
  S.segments(hs, { width: 1, opacity: 0.9 })
  text(S, 'N', { size: 0.62, weight: 700, pos: [0, 0, 0.75] })
  // the caps: a cut face, a dashed inner circle, short strokes, and the point of the cone
  for (const s of [1, -1]) {
    const y = s * H
    S.ring(capR, { width: 2.2 }).position.y = y; S.ring(capR * 0.62, { width: 1.3, dashed: true, dash: 0.07, gap: 0.06, color: dim }).position.y = y
    const f = new THREE.Mesh(new THREE.CircleGeometry(capR, 56), new THREE.MeshBasicMaterial({ color: ink, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false }))
    f.rotation.x = -PI / 2; f.position.y = y; S.add(f)
    const st = []; for (let i = 0; i < 13; i++) { const a = lerp(0.12, 0.88, i / 12) * PI; st.push(polar(capR * 0.67, a, y), polar(capR * 0.9, a + s * 0.05, y)) }
    S.segments(st, { width: 1.1 })
    const tip = S.solid(new THREE.ConeGeometry(0.1, 0.26, 3), {}); tip.position.y = y + s * 0.1; if (s < 0) tip.rotation.x = PI
  }
  arcText(S, 'INTEGRATION', { r: 1.6, ry: 0.85, a: PI / 2, c: [0, H - 0.15, 0.5], span: 2.3, size: 0.46, weight: 600, spacing: 0.1 })
  arcText(S, 'INTEGRATION', { r: 1.6, ry: 0.85, a: -PI / 2, c: [0, -H + 0.15, 0.5], span: 2.3, under: true, size: 0.46, weight: 600, spacing: 0.1 })
  // the disc's word, laid in its plane along the front
  const r0 = 3.0; const sg = 1.12
  textOn(S, 'DISINTEGRATION', (u) => polar(r0, PI / 2 + sg * (1 - 2 * u), 0.03), { size: 0.85, weight: 600, spacing: 0.14, normal: vec(0, 1, 0), at: 0.5 })
  // heavy and light arrows with + driving in at the poles
  const R = S.tone(2); const B = S.tone(6)
  arrowOn(S, [[-3.5, 4.2, 0.5], [-2.7, 2.95, 0.5]], { width: 4.2, head: 0.38 }); text(S, '+', { size: 0.85, weight: 700, pos: [-2.5, 2.6, 0.5] })
  arrowOn(S, [[3.2, 4.0, 0.5], [2.6, 3.1, 0.5]], { width: 1.4, head: 0.22 }); text(S, '+', { size: 0.4, weight: 700, pos: [2.45, 2.8, 0.5] })
  arrowOn(S, [[3.5, -4.2, 0.5], [2.7, -2.95, 0.5]], { width: 4.2, head: 0.38 }); text(S, '+', { size: 0.85, weight: 700, pos: [2.5, -2.6, 0.5] })
  arrowOn(S, [[-3.2, -4.0, 0.5], [-2.6, -3.1, 0.5]], { width: 1.4, head: 0.22 }); text(S, '+', { size: 0.4, weight: 700, pos: [-2.45, -2.8, 0.5] })
  // S arrows leave the rim in the plane of the disc
  const PHI = [-114, -128, -147, 124, 147, -66, -52, -30, 38, 58].map(rad)
  PHI.forEach((a) => { arrowOn(S, [polar(3.9, a), polar(4.55, a)], { width: 1.5, head: 0.19 }); text(S, 'S', { size: 0.46, pos: polar(4.95, a) }) })
  for (const s of [-1, 1]) { arrowOn(S, [[s * 3.9, 0, 0], [s * 4.8, 0, 0]], { width: 1.5, head: 0.22, dashed: true, dash: 0.1, gap: 0.08 }); text(S, 'S', { size: 0.85, weight: 500, pos: [s * 5.3, 0, 0] }) }
  text(S, "NATURE'S METHOD OF STORING ENERGY IN MASS", { size: 0.36, weight: 500, pos: [0, 4.9, 0] })
  const out = flowOn(S, 50, (u, i, o) => o.set(...polar(lerp(3.9, 4.55, u), PHI[i % 10])), { size: 0.09, speed: 0.1, color: B })
  const inn = flowOn(S, 12, (u, i, o) => { const k = i % 4; const sx = k % 2 ? 1 : -1; const sy = k < 2 ? 1 : -1; o.set(lerp(sx * 3.2, sx * 2.6, u), lerp(sy * 4.0, sy * 3.1, u), 0.5) }, { size: 0.1, speed: 0.12, color: R })
  return (t, dt) => { out.userData.step(dt); inn.userData.step(dt) }
}

// ---------------------------------------------------------------- u1-218
function temperature (S) {
  const R = S.tone(2); const B = S.tone(6)
  const sun = S.sun(0.58); sun.userData.h.scale.setScalar(3.2); sun.userData.h.material.opacity = 0.5
  S.line(arc(0.74, 0, TAU, { n: 64 }), { closed: true, width: 3.6 })
  text(S, 'N', { size: 0.8, weight: 700, pos: [0, 0, 0.6] })
  // orderly wavy flames in three rows of depth, with gaps where the arrows pass
  const flames = S.group(); const seg = []; const rnd = random(3)
  for (let i = 0; i < 108; i++) {
    const a = i / 108 * TAU; const gap = [0, 45, 90, 135, 180].some((g) => { const d = Math.abs(((a * 180 / Math.PI) % 180) - g); return d < (g % 90 ? 4 : 2.5) }); if (gap) continue
    const L = [0.22, 0.42, 0.3, 0.5][i % 4] + rnd() * 0.05; const z = ((i % 3) - 1) * 0.35; const ca = Math.cos(a); const sa = Math.sin(a); let prev
    for (let j = 0; j <= 12; j++) { const u = j / 12; const r = 0.86 + L * u; const w = Math.sin(u * 4.4 * Math.PI * L / 0.4) * 0.022; const p = [ca * r - sa * w, sa * r + ca * w, z * u]; if (prev) seg.push(prev, p); prev = p }
  }
  S.segments(seg, { width: 1.8, parent: flames })
  // eight small arrows: up and down leave (-), four diagonals enter (+)
  for (const s of [1, -1]) { arrowOn(S, [[0, s * 1.55, 0], [0, s * 2.7, 0]], { width: 2.4, head: 0.26 }); bar(S, 0, s * 3.0, 0, 0.44) }
  const dg = [[1, 1, 0.7], [-1, 1, -0.7], [1, -1, -0.7], [-1, -1, 0.7]]
  dg.forEach(([sx, sy, z]) => { arrowOn(S, [[sx * 2.0, sy * 2.0, z], [sx * 1.0, sy * 1.0, z * 0.3]], { width: 2.2, head: 0.24 }); text(S, '+', { size: 0.5, weight: 700, pos: [sx * 2.2, sy * 2.2, z] }) })
  // the long pairs: out to S, and in from S
  const up = 0.17
  fletched(S, [[-1.5, up, -0.3], [-3.7, up, -0.3]], { head: 0.36, width: 2.4, n: 3 }); fletched(S, [[-3.35, -up, 0.3], [-1.02, -up, 0.3]], { head: 0.36, width: 2.4, n: 3 })
  fletched(S, [[1.5, up, -0.3], [3.7, up, -0.3]], { head: 0.36, width: 2.4, n: 3 }); fletched(S, [[3.35, -up, 0.3], [1.02, -up, 0.3]], { head: 0.36, width: 2.4, n: 3 })
  const word = (str, x, y, z) => flat(S, str, { pos: [x, y, z], size: 0.3, weight: 500, spacing: 0.06 })
  word('TEMPERATURE', -2.55, 0.5, -0.3); word('TEMPERATURE', -2.5, -0.56, 0.3); word('DECREASES', 2.55, 0.5, -0.3); word('INCREASES', 2.5, -0.56, 0.3)
  for (const s of [-1, 1]) { bar(S, s * 2.55, 1.25, -0.3, 0.6); text(S, '+', { size: 0.75, weight: 700, pos: [s * 2.55, -1.25, 0.3] }); text(S, 'S', { size: 0.95, weight: 500, pos: [s * 4.15, 0, 0] }) }
  const out = flowOn(S, 24, (u, i, o) => { const k = i % 4; if (k === 0) o.set(lerp(-1.6, -3.6, u), up, -0.3); else if (k === 1) o.set(lerp(1.6, 3.6, u), up, -0.3); else if (k === 2) o.set(0, lerp(1.6, 2.7, u), 0); else o.set(0, lerp(-1.6, -2.7, u), 0) }, { size: 0.11, speed: 0.1, color: B })
  const inn = flowOn(S, 30, (u, i, o) => { const k = i % 6; if (k === 0) o.set(lerp(-3.3, -1.2, u), -up, 0.3); else if (k === 1) o.set(lerp(3.3, 1.2, u), -up, 0.3); else { const [sx, sy, z] = dg[k - 2]; o.set(lerp(sx * 2.0, sx * 1.0, u), lerp(sy * 2.0, sy * 1.0, u), lerp(z, z * 0.3, u)) } }, { size: 0.11, speed: 0.1, color: R })
  return (t, dt) => { out.userData.step(dt); inn.userData.step(dt); flames.scale.set(1 + 0.025 * Math.sin(t * 2), 1 + 0.025 * Math.sin(t * 2), 1); sun.userData.h.scale.setScalar(3.2 + 0.18 * Math.sin(t * 2)) }
}

// ---------------------------------------------------------------- u1-227
function saturn (S) {
  const G = 1.75; const bg = S.theme.bg
  stars(S, 420, { r: 13, seed: 4, size: 0.1 })
  const rs = random(5); const cs = Array.from({ length: 10 }, () => [(rs() - 0.5) * 11, (rs() - 0.5) * 6.6, -5 - rs() * 3])
  dust(S, 320, (i, rnd, o) => { const c = cs[i % 10]; o.set(c[0] + gauss(rnd) * 0.5, c[1] + gauss(rnd) * 0.38, c[2] + gauss(rnd) * 0.3); return 0.3 + rnd() * 0.7 }, { size: 0.07, seed: 11 })
  dust(S, 520, (i, rnd, o) => { o.set((rnd() - 0.5) * 12, (rnd() - 0.5) * 7.2, -3 - rnd() * 6); return 0.2 + rnd() ** 2 * 0.8 }, { size: 0.065, seed: 12 })
  S.line([[-5.6, -2.7, -1], [5.6, -2.7, -1], [5.6, 4.0, -1], [-5.6, 4.0, -1]], { closed: true, width: 2, color: S.theme.dim })
  const tilt = S.group(); tilt.rotation.z = 0.28; tilt.position.y = 0.55
  const pl = S.group(tilt); pl.rotation.x = 0.4
  const ball = S.globe(G, { lines: 19, parent: pl }); ball.scale.set(G, G * 0.91, G)
  const band = (r0, r1) => { const g = new THREE.RingGeometry(r0 * G, r1 * G, 140, 1); g.rotateX(-PI / 2); const m = S.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: bg, side: THREE.DoubleSide })), pl); m.position.y = -0.012 }
  band(1.27, 1.745); band(1.835, 2.2)
  S.annulus(1.0 * G, 1.25 * G, { opacity: 0.1, parent: pl })
  const lines = (r0, r1, n) => { const s = []; for (let i = 0; i < n; i++) s.push(...ringSeg(G * lerp(r0, r1, i / (n - 1)), 0, 140)); return s }
  S.segments(lines(1.27, 1.745, 24), { width: 1.1, parent: pl }); S.segments(lines(1.835, 2.2, 17), { width: 1.1, parent: pl })
  S.segments(lines(1.02, 1.24, 7), { width: 1, opacity: 0.4, parent: pl })
  for (const r of [1.27, 1.745, 1.835, 2.2]) S.ring(r * G, { width: 2.4, parent: pl })
  S.line(arc(G, 0, TAU, { n: 100 }), { dashed: true, dash: 0.1, gap: 0.08, width: 1.6, parent: tilt })
  const grains = flowOn(S, 260, (u, i, o) => { const r = G * lerp(1.3, 2.18, (i * 0.618) % 1); const a = u * TAU + i * 2.4; o.set(Math.cos(a) * r, 0.01, Math.sin(a) * r) }, { size: 0.035, speed: 0.004, opacity: 0.7, parent: pl })
  S.line([[-5.5, -2.9, 0], [5.5, -2.9, 0]], { width: 3.5 }); S.line([[-5.5, -3.85, 0], [5.5, -3.85, 0]], { width: 3.5 })
  text(S, 'MASS AND PLANE IN OPPOSITION', { size: 0.58, weight: 600, pos: [0, -3.4, 0] })
  return (t, dt) => grains.userData.step(dt)
}

// ---------------------------------------------------------------- u1-250
function compass (S) {
  S.solid(new THREE.BoxGeometry(1.3, 1.3, 1.3), { color: S.theme.bg }); S.box(1.3, { width: 2.6 })
  const face = (rot, p) => flat(S, 'N', { pos: p, rot, size: 0.95, weight: 500 })
  face([0, 0, 0], [0, 0, 0.66]); face([0, PI, 0], [0, 0, -0.66]); face([0, PI / 2, 0], [0.66, 0, 0]); face([0, -PI / 2, 0], [-0.66, 0, 0]); face([-PI / 2, 0, 0], [0, 0.66, 0])
  // E to N: along the axes, long ones from left and right, short ones from above and below
  const R = S.tone(2); const B = S.tone(6)
  fletched(S, [[-3.6, 0, 0], [-0.74, 0, 0]], { head: 0.34, width: 2.6, n: 4 }); fletched(S, [[3.6, 0, 0], [0.74, 0, 0]], { head: 0.34, width: 2.6, n: 4 })
  for (const s of [1, -1]) { arrowOn(S, [[0, s * 1.95, 0], [0, s * 0.74, 0]], { width: 2.6, head: 0.3 }); text(S, 'E to N', { size: 0.52, pos: [0, s * 2.4, 0] }) }
  text(S, 'E to N', { size: 0.52, pos: [-3.0, 0.75, 0] }); text(S, 'E to N', { size: 0.52, pos: [3.0, 0.75, 0] })
  flat(S, 'THE UNIVERSAL', { pos: [-2.25, 0.25, 0], size: 0.28, weight: 500, spacing: 0.1 }); flat(S, 'COMPASS', { pos: [2.1, 0.25, 0], size: 0.3, weight: 500, spacing: 0.2 })
  // W to S: eight leave through the corners of the cube, in a wide flat fan
  const W = [[-1, 1, 1, -2.7, 1.5, 1.2], [-1, 1, -1, -1.45, 1.95, -1.2], [1, 1, 1, 1.45, 1.95, 1.2], [1, 1, -1, 2.7, 1.7, -1.2], [-1, -1, 1, -2.7, -1.5, 1.2], [-1, -1, -1, -1.45, -1.95, -1.2], [1, -1, 1, 1.45, -1.95, 1.2], [1, -1, -1, 2.7, -1.7, -1.2]]
  W.forEach(([sx, sy, sz, hx, hy, hz]) => {
    arrowOn(S, [[sx * 0.66, sy * 0.66, sz * 0.66], [hx, hy, hz]], { width: 2.4, head: 0.3 })
    const d = vec(hx - sx * 0.66, hy - sy * 0.66, 0).normalize()
    text(S, 'W to S', { size: 0.4, pos: [hx + d.x * 0.5, hy + d.y * 0.4, hz] })
  })
  const inn = flowOn(S, 24, (u, i, o) => { const k = i % 4; o.set(k === 0 ? lerp(-3.4, -0.75, u) : k === 1 ? lerp(3.4, 0.75, u) : 0, k === 2 ? lerp(1.9, 0.75, u) : k === 3 ? lerp(-1.9, -0.75, u) : 0, 0) }, { size: 0.11, speed: 0.1, color: R })
  const out = flowOn(S, 32, (u, i, o) => { const [sx, sy, sz, hx, hy, hz] = W[i % 8]; o.set(lerp(sx * 0.66, hx, u), lerp(sy * 0.66, hy, u), lerp(sz * 0.66, hz, u)) }, { size: 0.11, speed: 0.1, color: B })
  return (t, dt) => { inn.userData.step(dt); out.userData.step(dt) }
}

// ---------------------------------------------------------------- u1-265
const KEYS = [
  { n: 'DO', c: 'INFRA RED', m: '1+', t: 1, hz: 261.63 }, { n: 'RE', c: 'VIOLET', m: '1-', t: 7, hz: 293.66 }, { n: 'MI', c: 'BLUE', m: '2-', t: 6, hz: 329.63 },
  { n: 'FA', c: 'GREEN', m: '3-', t: 5, hz: 349.23 }, { n: 'SOL', c: 'YELLOW', m: '4‡', t: 4, hz: 392 }, { n: 'LA', c: 'ORANGE', m: '3+', t: 3, hz: 440 },
  { n: 'CI', c: 'RED', m: '2+', t: 2, hz: 493.88 }, { n: 'DO', c: 'INFRA RED', m: '1+', t: 1, hz: 523.25 }, { n: 'RE', c: 'VIOLET', m: '1-', t: 7, hz: 587.33 }
]
function keyboard (S) {
  const ink = S.theme.ink; const W = 1.0; const E = 0.74; const L = 4.4; const Hk = 0.5; const back = -3.0
  const widths = KEYS.map((k, i) => (i === 0 || i === 8 ? E : W)); const total = widths.reduce((a, b) => a + b, 0)
  let x = -total / 2; const xs = []; const bd = [x]
  widths.forEach((w) => { xs.push(x + w / 2); x += w; bd.push(x) })
  S.solid(new THREE.BoxGeometry(total + 0.2, 1.3, 0.12), { color: ink }).position.set(0, 0.45, back - 0.06)
  const keys = KEYS.map((k, i) => {
    const w = widths[i] - 0.05; const g = S.group(); g.position.set(xs[i], 0, back)
    const b = S.solid(new THREE.BoxGeometry(w, Hk, L), { color: '#fffdf2' }); b.position.set(0, Hk / 2 - 0.02, L / 2); g.add(b)
    const e = S.box([w, Hk, L], { width: 2 }); e.position.set(0, Hk / 2 - 0.02, L / 2); g.add(e)
    const col = S.tone(k.t)
    flat(S, k.m, { pos: [0, Hk - 0.0, L - 1.0], rot: [-PI / 2, 0, 0], size: 0.36, weight: 600, color: col, parent: g })
    S.line([[-w * 0.3, Hk, L - 0.72], [w * 0.3, Hk, L - 0.72]], { width: 1.6, parent: g })
    const big = i === 0 || i === 8
    flat(S, k.n, { pos: [0, 0.3, L + 0.012], size: big ? 0.18 : 0.25, weight: 700, parent: g })
    flat(S, k.c, { pos: [0, 0.11, L + 0.012], size: big ? 0.085 : 0.125, weight: 700, color: col, parent: g })
    return { g, dip: 0, to: 0 }
  })
  // black keys: a tapered body running back, with a rounded front that is hatched
  const sh = new THREE.Shape(); sh.moveTo(-0.28, 0); sh.lineTo(0.28, 0); sh.lineTo(0.22, 0.4); sh.quadraticCurveTo(0.2, 0.55, 0, 0.55); sh.quadraticCurveTo(-0.2, 0.55, -0.22, 0.4); sh.closePath()
  const bg = new THREE.ExtrudeGeometry(sh, { depth: 2.7, bevelEnabled: false }); bg.translate(0, 0, -2.7)
  const outline = [[-0.28, 0], [0.28, 0], [0.22, 0.4], [0.17, 0.52], [0, 0.55], [-0.17, 0.52], [-0.22, 0.4]]
  for (let j = 1; j < 9; j++) {
    const m = new THREE.Mesh(bg, [new THREE.MeshStandardMaterial({ color: '#fffdf2', roughness: 1 }), new THREE.MeshStandardMaterial({ color: ink, roughness: 0.8 })])
    m.position.set(bd[j], Hk - 0.02, -0.2); S.add(m)
    const g = S.group(); g.position.set(bd[j], Hk - 0.02, -0.2 + 0.004)
    hatch(S, outline, { gap: 0.045, angle: 0.9, width: 1, parent: g }); S.line([...outline, outline[0]].map((q) => [q[0], q[1], 0]), { width: 1.6, parent: g })
    S.line([[-0.06, 0.55, -0.1], [-0.06, 0.55, -2.5]], { width: 1.3, color: S.theme.bg, opacity: 0.7, parent: g })
  }
  text(S, '-0-', { size: 0.8, weight: 600, pos: [-total / 2 + 0.4, -0.5, L + back + 0.05] }); text(S, '-0-', { size: 0.8, weight: 600, pos: [total / 2 - 0.4, -0.5, L + back + 0.05] })
  const row = (words, y) => words.forEach(([s, wx]) => flat(S, s, { pos: [wx, y, L + back + 0.05], size: 0.16, weight: 600, spacing: 0.25, color: S.theme.dim }))
  row([['THE', -3.0], ['INERT', -2.0], ['GASES', -0.7], ['ARE', 0.4], ['NOT', 1.2], ['ELEMENTS', 2.4]], -0.3)
  row([['AND ARE', -2.4], ['THEREFORE', -0.9], ['TONELESS', 0.7], ['AND', 1.7], ['COLORLESS', 2.6]], -0.62)
  const press = (i, ms = 320) => { keys[i].to = 1; S.dirty = true; setTimeout(() => { keys[i].to = 0; S.dirty = true }, ms) }
  const sound = (i) => { play(KEYS[i].hz, 0, 1.0); press(i) }
  return {
    set (k, v) {
      if (k === 'play') KEYS.forEach((d, i) => { play(d.hz, i * 0.42, 0.8); setTimeout(() => press(i), i * 420) })
      else if (k === 'key' && v !== 'x') sound(+v)
    },
    update (t, dt) { keys.forEach((k) => { k.dip = S.ease(k.dip, k.to, dt, 22); k.g.rotation.x = k.dip * 0.075 }) }
  }
}

// ---------------------------------------------------------------- u1-269
// Radius of the spiral, in pixels of the plate, at each quarter turn out from the ring of the ONE.
const QUARTERS = [96, 107, 152, 214, 284, 437, 640]
const P = (x, y, z = 0) => [(x - 772) / 149, (492 - y) / 149, z]
function radius (w) { // Catmull-Rom through the quarters
  const i = Math.min(4, Math.max(0, Math.floor(w / 90))); const u = w / 90 - i; const [a, b, c, d] = [0, 1, 2, 3].map((j) => QUARTERS[Math.min(6, i + j)])
  return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3) / 149
}
function oneSpiral (S) {
  const rnd = random(21); const deg = Math.PI / 180
  border(S, 9.95, 5.6, { z: 0, pos: [0, 0] })
  // the ONE: a sphere in a heavy ring
  S.solid(new THREE.SphereGeometry(0.68, 40, 28), { color: S.theme.bg }); S.line(arc(0.72, 0, TAU, { n: 96 }), { closed: true, width: 7 })
  text(S, 'ONE', { size: 0.5, weight: 800, pos: [0, 0, 0.75] })
  // the halo: rows of short radial strokes, thinning outward, each row a little further back
  const seg = []; const halo = S.group()
  for (let row = 0; row < 9; row++) {
    const r0 = 0.8 + row * 0.105; const n = Math.round(r0 * 66)
    for (let i = 0; i < n; i++) {
      if (rnd() < 0.04 + row * row * 0.0075) continue
      const a = (i + (rnd() - 0.5) * 0.35) / n * TAU; const b = r0 + (rnd() - 0.5) * 0.03; const e = b + 0.055 + rnd() * 0.045; const z = -0.08 * row
      if (Math.abs(Math.sin(a)) * b < 0.12) continue
      seg.push([Math.cos(a) * b, Math.sin(a) * b, z], [Math.cos(a) * e, Math.sin(a) * e, z])
    }
  }
  S.segments(seg, { width: 1.2, opacity: 0.85, parent: halo })
  // one line leaves the ONE and rises toward the viewer; the other winds in from behind
  const out = (u) => { const w = 377 * u; const a = (180 - w) * deg; const r = radius(w); return vec(Math.cos(a) * r, Math.sin(a) * r, 0.5 * u ** 1.6) }
  const inn = (u) => { const w = 377 - 343 * u; const a = (360 - w) * deg; const r = radius(w); return vec(Math.cos(a) * r, Math.sin(a) * r, -1.1 * (1 - u) ** 1.6) }
  const draw = (f, w, head) => { const n = 14; for (let i = 0; i < n; i++) { const p = path(26, (u) => f((i + u) / n)); const width = w((i + 0.5) / n); if (i === n - 1) arrowOn(S, p, { width, head }); else S.line(p, { width }) } }
  draw(out, (u) => 2 + 4.5 * u, 0.36); draw(inn, (u) => 6.5 - 4.5 * u, 0.28)
  feathers(S, vec(...out(0.36)), vec(...out(0.42)), { n: 5, w: 0.1, gap: 0.075, len: 0.09, width: 1.8 })
  feathers(S, vec(...inn(0)), vec(...inn(0.03)), { n: 6, w: 0.13, gap: 0.08, len: 0.12, width: 2.2 })
  // axis and signs
  for (const [a, b] of [[280, 425], [470, 590], [955, 1065], [1130, 1262]]) S.line([P(a, 492), P(b, 492)], { width: 1.3, dashed: true, dash: 0.05, gap: 0.05 })
  const sg = []
  for (const x of [236, 1300]) sg.push(P(x, 438), P(x, 546), P(x - 23, 470), P(x + 23, 470), P(x - 23, 514), P(x + 23, 514))
  for (const x of [611, 925]) sg.push(P(x - 19, 485), P(x + 19, 485), P(x - 19, 499), P(x + 19, 499))
  sg.push(P(427, 470), P(465, 470), P(446, 452), P(446, 488), P(437, 497), P(455, 497), P(1068, 494), P(1118, 494), P(1084, 511), P(1102, 511), P(1093, 502), P(1093, 520))
  S.segments(sg, { width: 3.6 })
  const T = (w, x, y, size, weight = 500) => flat(S, w, { size, weight, pos: P(x, y) })
  T('THE CREATING UNIVERSE', 300, 213, 0.24); T('APPEARS FROM THE', 335, 252, 0.24); T('ONE', 318, 302, 0.4, 600)
  T('AND DISAPPEARS', 1240, 688, 0.24); T('INTO THE', 1240, 727, 0.24); T('ONE', 1240, 776, 0.4, 600)
  const fo = flowOn(S, 26, (u, i, o) => o.copy(out(u)), { size: 0.12, speed: 0.05, color: S.tone(2) })
  const fi = flowOn(S, 26, (u, i, o) => o.copy(inn(u)), { size: 0.12, speed: 0.05, color: S.tone(6) })
  return (t, dt) => { fo.userData.step(dt); fi.userData.step(dt); halo.rotation.z = 0.02 * Math.sin(t * 0.4) }
}

// ---------------------------------------------------------------- u1-270
function mystery (S) {
  const R = 2.25; const g = S.group(); g.position.y = 0.25
  const veil = S.add(new THREE.Mesh(new THREE.SphereGeometry(R, 48, 32), new THREE.MeshBasicMaterial({ color: S.theme.bg, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false })), g); veil.renderOrder = -1
  const front = []; const back = []
  const put = (a, b) => ((a[2] + b[2]) > 0 ? front : back).push(a, b)
  const sph = (la, lo) => [R * Math.cos(la) * Math.cos(lo), R * Math.sin(la), R * Math.cos(la) * Math.sin(lo)]
  for (const d of [0, 30, -30, 55, -55, 75, -75]) for (let i = 0; i < 96; i++) put(sph(rad(d), i / 96 * TAU), sph(rad(d), (i + 1) / 96 * TAU))
  for (let j = 0; j < 12; j++) for (let i = 0; i < 48; i++) put(sph(lerp(-PI / 2, PI / 2, i / 48), j / 12 * TAU), sph(lerp(-PI / 2, PI / 2, (i + 1) / 48), j / 12 * TAU))
  S.segments(front, { width: 1.3, parent: g }); S.segments(back, { width: 1, opacity: 0.3, parent: g })
  S.line(arc(R, 0, TAU, { n: 100 }), { closed: true, width: 2, parent: g })
  // the heavy spiral winds inward over the surface; the dashed one winds out from within
  const rhoH = (u) => R * (0.1 + 1.4 * (1 - u) ** 1.5); const phiH = (u) => PI - u * 13.2
  const zs = (r) => Math.sqrt(Math.max(0, R * R - r * r)) * 1.012 + 0.03
  const H = (u) => { const r = rhoH(u); const a = phiH(u); return vec(Math.cos(a) * r, Math.sin(a) * r, zs(r)) }
  const rhoD = (u) => R * (0.28 + 1.15 * u ** 0.9); const phiD = (u) => PI / 2 + u * 4.9
  const D = (u) => { const r = rhoD(u); const a = phiD(u); return vec(Math.cos(a) * r, Math.sin(a) * r, Math.sqrt(Math.max(0, (R * 0.86) ** 2 - r * r))) }
  const hp = path(220, H); const dp = path(160, D)
  feathers(S, hp[0], hp[6], { n: 4, w: 0.12, gap: 0.09, len: 0.12, width: 2, parent: g })
  S.line(hp.slice(0, 196), { width: 4.2, parent: g }); arrowOn(S, hp.slice(190), { width: 3.4, head: 0.24, parent: g })
  arrowOn(S, dp, { width: 2.2, head: 0.26, dashed: true, dash: 0.1, gap: 0.08, parent: g })
  feathers(S, dp[0], dp[6], { n: 4, w: 0.09, gap: 0.06, len: 0.08, width: 1.5, parent: g })
  const tl = hp[0]
  text(S, '+', { size: 0.9, weight: 700, pos: [tl.x - 0.45, tl.y - 0.75, 0.1] }); bar(S, tl.x - 0.7, tl.y - 1.25, 0.1, 0.22, { width: 2 })
  const e = dp[160]
  S.line([[e.x + 0.3, e.y + 1.0, 0], [e.x + 0.85, e.y + 0.85, 0]], { width: 5 }); text(S, '+', { size: 0.3, weight: 700, pos: [e.x + 0.65, e.y + 0.65, 0] })
  text(S, 'THE MYSTERY OF GRAVITATION & RADIATION', { size: 0.42, weight: 500, pos: [0, 3.85, 0] })
  text(S, 'THE ATTRACTION OF\nGRAVITATION PULLS\nINWARD', { size: 0.32, weight: 500, pos: [-3.3, -3.0, 0] }); text(S, 'THE REPULSION OF\nRADIATION PUSHES\nOUTWARD', { size: 0.32, weight: 500, pos: [3.3, -3.0, 0] })
  const R2 = S.tone(2); const B2 = S.tone(6)
  const fh = flowOn(S, 36, (u, i, o) => o.copy(H(u)), { size: 0.1, speed: 0.04, color: R2, parent: g })
  const fd = flowOn(S, 30, (u, i, o) => o.copy(D(u)), { size: 0.1, speed: 0.04, color: B2, parent: g })
  return (t, dt) => { fh.userData.step(dt); fd.userData.step(dt) }
}

// ---------------------------------------------------------------- as-35b
function meson (S) {
  const Rm = 3.2; const rm = 0.62
  const mat = new THREE.ShaderMaterial({
    uniforms: { ink: { value: new THREE.Color(S.theme.ink) }, base: { value: new THREE.Color(S.theme.bg) }, spin: { value: 0 }, sun: { value: vec(0.7, 0.8, 0.2).normalize() } },
    vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform vec3 ink; uniform vec3 base; uniform float spin; uniform vec3 sun; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main(){
  vec3 n = normalize(vN);
  float l = dot(n, sun) * 0.5 + 0.5;
  float rim = pow(1.0 - abs(dot(n, normalize(vV))), 2.2);
  float dark = clamp(1.62 - l * 1.6 + rim * 0.5, 0.0, 1.0);
  vec2 g = vec2(vUv.x * 250.0 - spin, vUv.y * 48.0);
  vec2 c = vec2(g.x + g.y, g.x - g.y) * 0.70710678;
  float d = length(fract(c) - 0.5);
  float r = sqrt(dark) * 0.68; float aa = max(fwidth(d), 0.02);
  float s = 1.0 - smoothstep(r - aa, r + aa, d);
  gl_FragColor = vec4(mix(base, ink, s), 1.0);
  #include <colorspace_fragment>
}`
  })
  const tg = new THREE.TorusGeometry(Rm, rm, 36, 180); tg.rotateX(-PI / 2)
  S.add(new THREE.Mesh(tg, mat))
  // the bare nucleon: a point on its axis, turning
  S.solid(new THREE.SphereGeometry(0.14, 20, 14), {}).position.y = 0.05
  arrowOn(S, [[0, 0.95, 0], [0, -0.95, 0]], { width: 1.6, head: 0.16 }); S.line([[0, 0.95, 0], [0, 1.1, 0]], { width: 1.6 })
  for (const s of [0, 1]) arrowOn(S, path(20, (u) => polar(0.46, s * PI + lerp(-1.0, 1.0, u), 0.12)), { width: 1.6, head: 0.14 })
  // the cloud turns anticlockwise seen from above: the back moves left, the front moves right
  arrowOn(S, path(30, (u) => polar(1.9, -PI / 2 - lerp(0, 1.2, u), 0.08)), { width: 2, head: 0.22 })
  arrowOn(S, path(30, (u) => polar(1.9, PI / 2 - lerp(0, 1.2, u), 0.08)), { width: 2, head: 0.22 })
  return (t) => { mat.uniforms.spin.value = t * 1.4 }
}

// ---------------------------------------------------------------- as-212
// A crescent: a stroke bent through `span` radians, fat in the middle (or at one end for a comma).
function crescent (rho, span, wmax, comma) {
  const L = []; const Rr = []; const N = 18
  for (let i = 0; i <= N; i++) {
    const s = i / N; const a = (s - 0.5) * span; const w = comma ? wmax * (1 - s) ** 0.6 + 0.012 : wmax * Math.sin(PI * s) ** 0.7 + 0.012
    L.push(new THREE.Vector2(Math.cos(a) * (rho + w), Math.sin(a) * (rho + w))); Rr.push(new THREE.Vector2(Math.cos(a) * (rho - w), Math.sin(a) * (rho - w)))
  }
  const sh = new THREE.Shape([...L, ...Rr.reverse()])
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.014, bevelSegments: 1 })
  g.translate(-rho * 0.7, 0, -0.035); return g
}
function blood (S) {
  const Wd = 4.5; const Hd = 3.6; const rnd = random(12)
  const geos = [crescent(0.17, 3.2, 0.1), crescent(0.22, 2.2, 0.1), crescent(0.13, 3.8, 0.1, true)]
  const ringG = new THREE.TorusGeometry(0.2, 0.075, 10, 28); ringG.scale(1, 1, 0.65)
  const mat = new THREE.MeshStandardMaterial({ color: S.theme.ink, roughness: 0.7 })
  const dummy = new THREE.Object3D()
  const place = (n, x0, minD, size) => { const out = []; let guard = 0; while (out.length < n && guard++ < 6000) { const p = [x0 + (rnd() - 0.5) * (Wd - 0.8), (rnd() - 0.5) * (Hd - 0.8)]; if (out.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > minD * (0.92 + 0.0))) out.push(p) } return out }
  const slides = [[-1, 'A'], [1, 'B']]
  slides.forEach(([s, lab]) => {
    const cx = s * (Wd / 2 + 0.07)
    S.solid(new THREE.BoxGeometry(Wd, Hd, 0.1), { color: S.theme.bg }).position.set(cx, 0, 0); S.box([Wd, Hd, 0.1], { width: 1.8 }).position.set(cx, 0, 0)
    S.plane(Wd, Hd, { opacity: 0.14 }).position.set(cx, 0, 0.056)
    text(S, lab, { size: 0.8, weight: 600, pos: [cx, Hd / 2 + 0.55, 0] })
  })
  const cellsA = place(45, -(Wd / 2 + 0.07), 0.55); const cellsB = place(90, Wd / 2 + 0.07, 0.4)
  const mk = (geo, n) => { const m = new THREE.InstancedMesh(geo, mat, n); S.add(m); return m }
  const ring = mk(ringG, cellsA.length); const sA = geos.map((g, v) => mk(g, cellsA.filter((_, i) => i % 3 === v).length)); const sB = geos.map((g, v) => mk(g, cellsB.filter((_, i) => i % 3 === v).length))
  const setM = (mesh, k, p, a, sc) => { dummy.position.set(p[0], p[1], 0.09); dummy.rotation.set(0, 0, a); dummy.scale.setScalar(Math.max(sc, 0.0001)); dummy.updateMatrix(); mesh.setMatrixAt(k, dummy.matrix) }
  const angA = cellsA.map(() => rnd() * TAU); const thA = cellsA.map(() => rnd()); const szA = cellsA.map(() => 0.9 + rnd() * 0.2)
  cellsB.forEach((p, i) => { setM(sB[i % 3], Math.floor(i / 3), p, rnd() * TAU, 0.8 + rnd() * 0.35) }); sB.forEach((m) => { m.instanceMatrix.needsUpdate = true })
  let now = -1; let to = 0
  const apply = (b) => {
    const cnt = [0, 0, 0]
    cellsA.forEach((p, i) => {
      const q = clamp(b * 1.5 - thA[i] * 0.5); const rs = 1 - smooth(0, 0.5, q); const ss = smooth(0.5, 1, q); const v = i % 3
      setM(ring, i, p, angA[i], rs * szA[i]); setM(sA[v], cnt[v]++, p, angA[i], ss * szA[i] * 1.1)
    })
    ring.instanceMatrix.needsUpdate = true; sA.forEach((m) => { m.instanceMatrix.needsUpdate = true })
  }
  apply(0)
  return {
    set (k, v) { if (k === 'bal') { to = v / 100; S.dirty = true } },
    update (t, dt) { const b = S.ease(Math.max(now, 0), to, dt, 4); if (Math.abs(b - now) > 0.001) { now = b; apply(b) } }
  }
}

export default {
  'u1-195': {
    look: 'paper', camera: [0.6, 3.9, 12.2], target: [0, 0.3, 0],
    note: ['Russell draws a mass, the oblate sphere, held in the broad disc of its own radiation. Two cones of energy cross inside it, each with its point in one pole and its base in the other, and he marks the shared solid N.', 'Look at the arrows: heavy and light ones with a plus drive in at the poles, while S arrows leave the rim of the disc in its plane. The word DISINTEGRATION lies in the disc, INTEGRATION arches over the poles.'],
    build: storing
  },
  'u1-218': {
    look: 'paper', camera: [0.6, 0.6, 10.3], target: [0, 0, 0],
    note: 'Russell draws temperature as a flow around N. Four small arrows with a plus enter, up and down leave with a minus, and the long pairs run out to S as temperature falls and in again as it rises. The flames pulse round the glowing sphere.',
    build: temperature
  },
  'u1-227': {
    look: 'board', camera: [0, 0.3, 11.2], target: [0, 0.1, 0],
    note: 'Russell calls Saturn the clearest case of mass and plane fighting for the upper hand. He says the rings are thrown off the equator, the plane of its greatest radiation. The dashed circle marks the true sphere above the flattened pole. Turn the view to see the rings pass in front of the globe and behind it.',
    build: saturn
  },
  'u1-250': {
    look: 'paper', camera: [1.1, 0.9, 10.4], target: [0, 0, 0],
    note: 'Russell shows the compass of the universe as one centre, N, with E to N arrows coming in along the axes and W to S arrows going out in a wide fan. Here the eight outgoing arrows leave through the corners of the cube, so the fan opens in depth as well as across the page.',
    build: compass
  },
  'u1-265': {
    look: 'paper', camera: [0.3, 4.2, 9.0], target: [0, 0.2, -0.5],
    note: 'Russell sets the octave on a keyboard: DO to RE to MI to FA to SOL, then LA, CI and DO again, with a colour and a mark from 1+ to 4 and back to 1- under each key. He says the inert gases, drawn as the zero at each end, have no tone and no colour. Press a key to hear it.',
    controls: [
      { k: 'key', type: 'choice', label: 'Press a key', value: 'x', options: [{ v: 'x', t: 'None' }, ...KEYS.map((d, i) => ({ v: String(i), t: `${d.n} ${d.m}` }))] },
      { k: 'play', type: 'button', label: 'Play the scale' }
    ],
    build: keyboard
  },
  'u1-269': {
    look: 'paper', camera: [0.6, 0.5, 11.0], target: [0, 0, 0],
    note: 'The closing plate: the creating universe appears from the ONE and disappears into it. Russell draws one spiral leaving the ONE, here rising toward you, and another winding in from a feathered tail, here coming from behind. Fine strokes ray out between them, and the dashed axis carries the signs of the two sides.',
    build: oneSpiral
  },
  'u1-270': {
    look: 'paper', camera: [0.5, 0.5, 10.6], target: [0, 0.1, 0],
    note: 'Russell sets gravitation and radiation as two spirals on one globe. The heavy line winds inward over the surface, the pull toward high pressure. The dashed line winds outward from inside and leaves to the right, the push toward low pressure. Dots run along each in the direction of its arrow.',
    build: mystery
  },
  'as-35b': {
    look: 'paper', camera: [0.6, 7.0, 7.9], target: [0, 0, 0],
    note: 'Meson theory pictures the proton as a point, the bare nucleon, wrapped for part of the time in a rotating cloud of mesons. The ring is drawn as a halftone solid. The two long arrows in the hole show the cloud turning anticlockwise as seen from above, and the small ones show the nucleon spinning on its axis.',
    build: meson
  },
  'as-212': {
    look: 'paper', camera: [1.4, 1.0, 10.2], target: [0, 0, 0],
    note: ['Russell says that unbalanced thinking turns the round rings of the blood cells into sickle shapes, and that the mind causes this. In fact sickle cell disease is inherited, caused by a gene for haemoglobin.', 'Slide A holds the round cells, slide B the sickles. Move Balance to let the rings in A open into sickles.'],
    controls: [{ k: 'bal', type: 'range', label: 'Balance', min: 0, max: 100, step: 1, value: 0, unit: '', ends: ['Balanced', 'Unbalanced'] }],
    build: blood
  }
}
