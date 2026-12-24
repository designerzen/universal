// Drawing kit for the plate room. Every helper adds to S.root, the group of the
// figure being built, unless it is given a `parent`.
import { TAU, lerp, clamp, smooth, vec, disc, THREE } from '../stage.js'

export { TAU, lerp, clamp, smooth, vec, THREE }
export const UI = 'Jost Variable'
const v3 = (p) => (p.isVector3 ? p : vec(...p))
const Z = vec(0, 0, 1)

// ---------------------------------------------------------------- figures
// A plate with several numbered figures. Each is built the first time it is
// chosen, in its own group. A figure is
//   { v, t, build (S, g) → { set?, update? } | update fn, camera?, target?, note? }
export function figures (S, list, first = list[0].v) {
  const made = {}; let now = null; const held = {}
  const show = (v) => {
    const f = list.find((q) => q.v === String(v)) || list[0]
    if (now) now.g.visible = false
    if (!made[f.v]) {
      const g = S.group(S.scene); S.root = g
      let view = f.build(S, g) || {}
      if (typeof view === 'function') view = { update: view }
      S.root = null
      made[f.v] = { g, view, f }
      for (const [k, x] of Object.entries(held)) view.set?.(k, x)
    }
    now = made[f.v]; now.g.visible = true
    S.frame(f.camera || S.cam, f.target || (f.camera ? [0, 0, 0] : S.tgt))
  }
  show(first)
  return {
    set (k, v) { if (k === 'fig') { if (now.f.v !== String(v)) show(v) } else { held[k] = v; now.view.set?.(k, v) } },
    update (t, dt) { now.view.update?.(t, dt) }
  }
}

// ---------------------------------------------------------------- numbers
export function random (seed = 1) {
  let a = seed * 2654435761 >>> 0
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
// n + 1 samples of fn(u), u running 0 to 1.
export const path = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n))
// Circle or arc in the XY plane, facing the viewer. Angles in radians, anticlockwise.
export const arc = (r, a0 = 0, a1 = TAU, { c = [0, 0, 0], n = 72, ry = r } = {}) => path(n, (u) => { const a = lerp(a0, a1, u); return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * ry, c[2] || 0] })

// ---------------------------------------------------------------- lettering
// Upright caption that always faces the viewer.
export const text = (S, str, o = {}) => S.label(str, { size: 0.26, font: UI, ...o })

function strip (S, str, { size, color = S.theme.ink, font = UI, weight = 400, spacing = 0 }) {
  const px = 64; const c = document.createElement('canvas'); const g = c.getContext('2d')
  const f = `${weight} ${px}px "${font}", sans-serif`
  const set = () => { g.font = f; if ('letterSpacing' in g) g.letterSpacing = `${spacing * px}px` }
  set(); c.width = Math.ceil(g.measureText(str).width) + 12; c.height = Math.ceil(px * 1.3)
  set(); g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(str, 6, c.height / 2)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return { t, w: size * 1.3 * c.width / c.height, h: size * 1.3 }
}
const inkOf = (t, opacity) => new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false })

// Lettering that lies in the drawing and turns with it. Faces +Z unless rotated.
export function flat (S, str, { pos = [0, 0, 0], rot = [0, 0, 0], opacity = 1, parent, size = 0.3, ...o } = {}) {
  const { t, w, h } = strip(S, str, { size, ...o })
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), inkOf(t, opacity))
  m.position.copy(v3(pos)); m.rotation.set(...rot); m.renderOrder = 8
  return S.add(m, parent)
}

// Lettering along any curve. `curve(u)` gives a point for u in 0-1 and `normal` faces
// the reader. The words are centred at `at` and shrink if the curve is too short.
export function textOn (S, str, curve, { size = 0.3, at = 0.5, normal = Z, opacity = 1, parent, ...o } = {}) {
  const s = strip(S, str, { size, ...o })
  const N = 240; const pts = path(N, (u) => v3(curve(u)).clone()); const len = [0]
  for (let i = 1; i <= N; i++) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1]))
  const total = len[N]; const k = Math.min(1, total / s.w); const w = s.w * k; const h = s.h * k
  const from = clamp(at * total - w / 2, 0, Math.max(0, total - w)); const M = Math.max(8, Math.min(160, str.length * 3))
  const pick = (d) => { let i = 1; while (i < N && len[i] < d) i++; const q = clamp((d - len[i - 1]) / (len[i] - len[i - 1] || 1)); return pts[i - 1].clone().lerp(pts[i], q) }
  const pos = []; const uv = []; const idx = []
  for (let j = 0; j <= M; j++) {
    const d = from + (j / M) * w; const e = total * 0.002
    const T = pick(Math.min(total, d + e)).sub(pick(Math.max(0, d - e))).normalize()
    const up = vec(0, 0, 0).crossVectors(normal, T).normalize().multiplyScalar(h / 2); const p = pick(d)
    pos.push(p.x - up.x, p.y - up.y, p.z - up.z, p.x + up.x, p.y + up.y, p.z + up.z); uv.push(j / M, 0, j / M, 1)
    if (j < M) { const b = j * 2; idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx)
  const m = new THREE.Mesh(g, inkOf(s.t, opacity)); m.renderOrder = 8
  return S.add(m, parent)
}

// Words round a circle facing the viewer, centred on angle `a` (π/2 is the top).
// `under` turns them to be read along the bottom of the circle.
export function arcText (S, str, { r = 1, a = Math.PI / 2, c = [0, 0, 0], under = false, span = Math.PI * 0.95, ry = r, ...o } = {}) {
  const s = under ? 1 : -1
  return textOn(S, str, (u) => { const b = a + s * (u - 0.5) * span; return [c[0] + Math.cos(b) * r, c[1] + Math.sin(b) * ry, c[2] || 0] }, o)
}

// ---------------------------------------------------------------- flat pieces
// A lettered circle, as in the octave formula. Solid disc of ground colour, ring, words.
export function tag (S, str, { r = 0.3, pos = [0, 0, 0], color = S.theme.ink, fill = S.theme.bg, size = r * 0.95, width = 2, parent, weight = 500 } = {}) {
  const g = S.group(parent); g.position.copy(v3(pos))
  if (fill) { const m = S.add(new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: fill, side: THREE.DoubleSide })), g); m.position.z = -0.012 }
  S.line(arc(r, 0, TAU, { n: 44 }), { color, width, parent: g })
  if (str) flat(S, str, { size, color, weight, parent: g, pos: [0, 0, 0.012] })
  return g
}

// Russell's small open 0, his sign for a point of rest. Always faces the viewer.
export function zero (S, pos, { size = 0.42, color = S.theme.ink, fill = S.theme.bg, parent } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d')
  g.beginPath(); g.ellipse(48, 48, 25, 36, 0, 0, TAU); if (fill) { g.fillStyle = fill; g.fill() } g.lineWidth = 11; g.strokeStyle = color; g.stroke()
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.setScalar(size); s.position.copy(v3(pos)); s.renderOrder = 9
  return S.add(s, parent)
}

// Filled polygon, points in XY (or any plane through `parent`).
export function fill (S, pts, { color = S.theme.ink, opacity = 0.2, z = 0, parent } = {}) {
  const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1])))
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false }))
  m.position.z = z
  return S.add(m, parent)
}

// Engraver's hatching: parallel lines clipped to a polygon in XY.
export function hatch (S, pts, { gap = 0.08, angle = 0, z = 0, ...o } = {}) {
  const c = Math.cos(angle); const s = Math.sin(angle)
  const q = pts.map((p) => [p[0] * c + p[1] * s, -p[0] * s + p[1] * c]); const ys = q.map((p) => p[1]); const seg = []
  for (let y = Math.min(...ys) + gap / 2; y < Math.max(...ys); y += gap) {
    const xs = []
    q.forEach((a, i) => { const b = q[(i + 1) % q.length]; if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])) })
    xs.sort((a, b) => a - b)
    for (let i = 0; i + 1 < xs.length; i += 2) for (const x of [xs[i], xs[i + 1]]) seg.push([x * c - y * s, x * s + y * c, z])
  }
  return seg.length ? S.segments(seg, { width: 1, ...o }) : S.group(o.parent)
}

// The ruled border of an old plate.
export const border = (S, w, h, { z = 0, pos = [0, 0], ...o } = {}) => S.line([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([x, y]) => [x + pos[0], y + pos[1], z]), { closed: true, width: 1.4, color: S.theme.line, ...o })

// ---------------------------------------------------------------- arrows
function headAt (S, tip, from, { color, head, opacity = 1, parent }) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(head * 0.38, head, 14), new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity }))
  const d = v3(tip).clone().sub(v3(from)).normalize()
  m.position.copy(v3(tip)).addScaledVector(d, -head / 2); m.quaternion.setFromUnitVectors(vec(0, 1, 0), d)
  return S.add(m, parent)
}
// Line through any points with a head at the end, or at both ends.
export function arrowOn (S, pts, { head = 0.18, both = false, color = S.theme.ink, parent, ...o } = {}) {
  const g = S.group(parent); const n = pts.length
  S.line(pts, { color, parent: g, ...o })
  headAt(S, pts[n - 1], pts[Math.max(0, n - 3)], { color, head, parent: g, opacity: o.opacity })
  if (both) headAt(S, pts[0], pts[Math.min(n - 1, 2)], { color, head, parent: g, opacity: o.opacity })
  return g
}

// ---------------------------------------------------------------- coils and cones
// A coil wound on the line a → b. `r` is a radius or a function of u (0 at a, 1 at b).
// Returns { line, at (u, out, k) }: `at` gives points on the coil, k scaling its radius.
export function coil (S, { a = [-3, 0, 0], b = [3, 0, 0], r = 1, turns = 8, n, phase = 0, squash = 1, colorAt, ...o } = {}) {
  const A = v3(a); const B = v3(b); const d = B.clone().sub(A).normalize()
  const x = vec(0, 0, 0).crossVectors(Math.abs(d.y) > 0.9 ? vec(1, 0, 0) : vec(0, 1, 0), d).normalize(); const y = vec(0, 0, 0).crossVectors(d, x)
  const R = typeof r === 'function' ? r : () => r
  const at = (u, out = vec(0, 0, 0), k = 1) => { const w = phase + u * turns * TAU; const q = R(u) * k; return out.copy(A).lerp(B, u).addScaledVector(x, Math.cos(w) * q * squash).addScaledVector(y, Math.sin(w) * q) }
  const N = n || Math.min(4000, Math.ceil(Math.abs(turns) * 56))
  const pts = path(N, (u) => at(u))
  const line = S.line(pts, { width: 1.8, ...o, ...(colorAt ? { colors: path(N, colorAt) } : {}) })
  return { line, at }
}

// Straight-sided cone in ink: rays from apex to rim, the rim, and optional inner rings.
export function cone (S, { apex = [0, 2, 0], base = [0, 0, 0], r = 1, rays = 24, rings = 1, shade = 0, color = S.theme.ink, width = 1, opacity = 1, parent } = {}) {
  const g = S.group(parent); const A = v3(apex); const B = v3(base); const d = B.clone().sub(A); const L = d.length(); d.normalize()
  g.position.copy(A); g.quaternion.setFromUnitVectors(vec(0, -1, 0), d)
  const seg = []; for (let i = 0; i < rays; i++) { const w = (i / rays) * TAU; seg.push([0, 0, 0], [Math.cos(w) * r, -L, Math.sin(w) * r]) }
  if (rays) S.segments(seg, { color, width, opacity: opacity * 0.7, parent: g })
  for (let i = 1; i <= rings; i++) { const q = i / rings; S.ring(r * q, { color, width: i === rings ? width * 1.6 : width, opacity, parent: g }).position.y = -L * q }
  if (shade) { const m = S.add(new THREE.Mesh(new THREE.ConeGeometry(r, L, 48, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: shade, side: THREE.DoubleSide, depthWrite: false })), g); m.position.y = -L / 2 }
  return g
}

// ---------------------------------------------------------------- dust, stars, nebulae
// A still cloud of n points. fn(i, rnd, out) places each and may return a brightness 0-1.
export function dust (S, n, fn, { size = 0.05, color = S.theme.ink, opacity = 0.9, colorAt, seed = 1, parent } = {}) {
  const pos = new Float32Array(n * 3); const col = new Float32Array(n * 3); const rnd = random(seed); const o = vec(0, 0, 0)
  const c0 = new THREE.Color(color); const bg = new THREE.Color(S.theme.bg); const c = new THREE.Color()
  for (let i = 0; i < n; i++) {
    const b = fn(i, rnd, o) ?? 1; c.copy(bg).lerp(colorAt ? new THREE.Color(colorAt(i, o)) : c0, clamp(b))
    pos.set([o.x, o.y, o.z], i * 3); col.set([c.r, c.g, c.b], i * 3)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  const p = new THREE.Points(g, new THREE.PointsMaterial({ map: disc(), size, vertexColors: true, transparent: true, opacity, depthWrite: false, alphaTest: 0.02 }))
  p.userData.size = size; p.frustumCulled = false; S.points.push(p)
  return S.add(p, parent)
}
export const gauss = (rnd) => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(TAU * rnd())

// Star field on a shell far behind the figure.
export const stars = (S, n = 260, { r = 16, seed = 9, size = 0.09, ...o } = {}) => dust(S, n, (i, rnd, p) => { p.set(gauss(rnd), gauss(rnd), gauss(rnd)).normalize().multiplyScalar(r * (0.8 + rnd() * 0.4)); return 0.25 + rnd() ** 3 * 0.75 }, { size, seed, ...o })

// A spiral nebula lying in the local XZ plane. Turn it with `rotation`.
export function nebula (S, { r = 2.4, arms = 2, turns = 0.9, n = 5200, width = 0.2, core = 0.3, thick = 0.05, sense = 1, size = 0.035, color = S.theme.ink, coreColor, seed = 3, parent } = {}) {
  const g = S.group(parent)
  dust(S, n, (i, rnd, o) => {
    if (i < n * core) { const q = Math.abs(gauss(rnd)) * r * 0.13; const a = rnd() * TAU; o.set(Math.cos(a) * q, gauss(rnd) * r * 0.05, Math.sin(a) * q); return 1 - q / r }
    const u = rnd() ** 0.75; const a = sense * u * turns * TAU + Math.floor(rnd() * arms) * TAU / arms; const q = r * (0.1 + 0.9 * u); const w = width * r * (0.25 + u) * 0.5
    o.set(Math.cos(a) * q + gauss(rnd) * w, gauss(rnd) * thick * r, Math.sin(a) * q + gauss(rnd) * w); return (1 - u * 0.65) * (0.45 + rnd() * 0.55)
  }, { size, color, seed, colorAt: coreColor ? (i) => (i < n * core ? coreColor : color) : undefined, parent: g })
  return g
}

// ---------------------------------------------------------------- solids
// A plain figure of a person, `h` tall, feet at the origin, for plates that show people.
export function person (S, { h = 1.6, pos = [0, 0, 0], color = S.theme.ink, reach = 0, parent } = {}) {
  const g = S.group(parent); g.position.copy(v3(pos)); g.scale.setScalar(h / 1.7)
  const limb = (r, a, b) => { const A = v3(a); const B = v3(b); const L = A.distanceTo(B); const m = S.solid(new THREE.CapsuleGeometry(r, L, 6, 14), { color, parent: g }); m.position.copy(A).lerp(B, 0.5); m.quaternion.setFromUnitVectors(vec(0, 1, 0), B.sub(A).normalize()); return m }
  const head = S.solid(new THREE.SphereGeometry(0.115, 24, 18), { color, parent: g }); head.position.y = 1.56; head.scale.y = 1.18
  limb(0.155, [0, 1.22, 0], [0, 0.98, 0]); limb(0.13, [0, 0.98, 0], [0, 0.88, 0])
  for (const s of [-1, 1]) limb(0.075, [s * 0.09, 0.85, 0], [s * 0.1, 0.06, 0])
  const arm = (s, out) => limb(0.048, [s * 0.2, 1.31, 0], out ? [s * 0.78, 1.36, 0] : [s * 0.28, 0.76, 0])
  arm(-1, reach < 0); arm(1, reach > 0)
  return g
}
