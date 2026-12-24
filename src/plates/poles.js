// The Secret of Light, Figs. 21 to 45: the small marginal drawings of Part Three,
// on the two poles, the cone magnet, North and South, and the wave-field lenses.
import { TAU, lerp, clamp, vec, path, arc, text, flat, zero, arrowOn, arcText, textOn, dust, gauss, random, nebula, person, THREE } from './kit.js'

const PI = Math.PI
const rx = (p, a) => [p[0], p[1] * Math.cos(a) - p[2] * Math.sin(a), p[1] * Math.sin(a) + p[2] * Math.cos(a)]
const ry = (p, a) => [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)]
const mark = (S, str, pos, o = {}) => text(S, str, { pos, size: 0.36, weight: 600, ...o })
const pairs = (lines) => lines.flatMap((l) => l.slice(1).flatMap((p, i) => [l[i], p]))
const bez = (a, b, c, d) => (u) => { const w = 1 - u; return [0, 1, 2].map((k) => w * w * w * a[k] + 3 * w * w * u * b[k] + 3 * w * u * u * c[k] + u * u * u * d[k]) }
// Dashes cut along polylines, all returned as one list of segment ends.
function dashed (lines, dash = 0.14, gap = 0.1) {
  const out = []
  for (const pts of lines) {
    let on = true; let left = dash; let a = pts[0]
    for (let i = 1; i < pts.length; i++) {
      const b = pts[i]; let d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
      while (d > left) {
        const q = left / d; const m = [lerp(a[0], b[0], q), lerp(a[1], b[1], q), lerp(a[2], b[2], q)]
        if (on) out.push(a, m)
        a = m; d -= left; on = !on; left = on ? dash : gap
      }
      if (on) out.push(a, b)
      left -= d; a = b
    }
  }
  return out
}
// Walk a polyline for u in 0-1.
const along = (pts, u, o) => { const f = clamp(u) * (pts.length - 1); const i = Math.min(pts.length - 2, Math.floor(f)); const q = f - i; return o.set(lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q), lerp(pts[i][2], pts[i + 1][2], q)) }
const fib = (n) => Array.from({ length: n }, (_, i) => { const y = 1 - (2 * i + 1) / n; const a = i * 2.39996; const q = Math.sqrt(1 - y * y); return vec(Math.cos(a) * q, y, Math.sin(a) * q) })
const shell = (S, w, h, pos, rot, o = {}) => { const m = S.plane(w, h, o); m.position.set(...pos); m.rotation.set(...rot); return m }
const disc = (S, r, pos, rot, opacity = 0.08) => { const m = S.add(new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: S.theme.ink, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false }))); m.position.set(...pos); m.rotation.set(...rot); return m }
const slab = (S, c, s, width = 1.4) => {
  const b = S.box(s, { width }); b.position.set(...c)
  const f = S.add(new THREE.Mesh(new THREE.BoxGeometry(...s), new THREE.MeshBasicMaterial({ color: S.theme.ink, transparent: true, opacity: 0.05, side: THREE.DoubleSide, depthWrite: false }))); f.position.set(...c)
}
const knob = (S, p) => { const m = S.add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.2, 18), new THREE.MeshBasicMaterial({ color: S.theme.ink }))); m.position.set(...p); const t = S.add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 12), new THREE.MeshBasicMaterial({ color: S.theme.ink }))); t.position.set(p[0], p[1] + 0.16, p[2]) }

// Spherical sheet of radius R about c, poles towards -x when s is 1; t runs from the pole, f turns about the axis.
const capAt = (c, R, t, f, s = 1) => [c[0] - s * R * Math.cos(t), R * Math.sin(t) * Math.cos(f), R * Math.sin(t) * Math.sin(f)]
function sheet (S, c, R, th, { s = 1, dash = false, m = 8, ...o } = {}) {
  const lines = Array.from({ length: m }, (_, k) => path(14, (u) => capAt(c, R, u * th, (k / m) * TAU, s)))
  lines.push(path(64, (u) => capAt(c, R, th, u * TAU, s)))
  return S.segments(dash ? dashed(lines, 0.12, 0.1) : pairs(lines), o)
}
// A cone from apex c whose base is the spherical sheet of radius R about the apex.
function wedge (S, c, s, R, th, { rays = 14 } = {}) {
  S.segments(Array.from({ length: rays }, (_, k) => [c, capAt(c, R, th, (k / rays) * TAU, s)]).flat(), { opacity: 0.65 })
  sheet(S, c, R, th, { s, m: 6, width: 1.1 })
  S.line(path(72, (u) => capAt(c, R, th, u * TAU, s)), { width: 2.4 })
}
// Sphere drawn in wire so that arrows inside it stay in view.
function wire (S, R, { lat = [-0.66, -0.33, 0.33, 0.66], lon = 8 } = {}) {
  const lines = lat.map((s) => path(64, (u) => [R * Math.sqrt(1 - s * s) * Math.cos(u * TAU), R * s, R * Math.sqrt(1 - s * s) * Math.sin(u * TAU)]))
  for (let k = 1; k < lon; k++) lines.push(path(64, (u) => ry([R * Math.cos(u * TAU), R * Math.sin(u * TAU), 0], (k / lon) * PI)))
  S.segments(pairs(lines), { width: 1.1, opacity: 0.7 })
  S.line(arc(R, 0, TAU, { n: 80 }), { width: 2.2 })
  S.line(path(80, (u) => [R * Math.cos(u * TAU), 0, R * Math.sin(u * TAU)]), { width: 1.6 })
}

// The bent static equator and the dashed lines of force of Figs. 22 and 23.
function battery (S) {
  slab(S, [-1.7, 0.1, 0], [3.8, 2.4, 2.4]); slab(S, [0.9, -0.1, 0], [1.4, 1.3, 1.3])
  knob(S, [-1.8, 1.4, 0]); knob(S, [0.9, 0.75, 0])
  S.line([[-4, 0, 0], [2.7, 0, 0]], { width: 2.2 })
  mark(S, 'C', [-4.5, 0, 0]); mark(S, 'D', [3.2, 0, 0])
  mark(S, '−', [-3.0, 0, 1.3], { size: 0.6, color: S.tone(6) }); mark(S, '+', [0.9, 0, 0.8], { size: 0.6, color: S.tone(2) })
  const c = [3.5, 0, 0]
  sheet(S, c, 3.3, 0.5, { m: 6, opacity: 0.55 })
  arrowOn(S, path(24, (u) => capAt(c, 3.3, lerp(-0.5, 0.5, u), 0)), { width: 2.6, head: 0.26 })
  mark(S, 'A', [0.85, 1.95, 0]); mark(S, 'B', [0.85, -1.95, 0])
  zero(S, [0.2, 0, 0], { size: 0.4 })
}

// Rays through a plate that is flat, or bent into a spherical shell about a point below it.
function lens (S, k0) {
  const H = 0.28; const W = 2.4; const D = 1.3; let cur = k0
  const at = (x, z, d, k) => {
    const kap = k * 0.3; if (kap < 1e-5) return [x, d, z]
    const p = Math.hypot(x, z); const a = p * kap; const Rc = 1 / kap; const sx = p ? x / p : 0; const sz = p ? z / p : 0
    return [sx * Math.sin(a) * (Rc + d), -Rc + Math.cos(a) * (Rc + d), sz * Math.sin(a) * (Rc + d)]
  }
  const face = (d) => { const o = []; for (const z of [-D, 0, D]) o.push((k) => path(20, (u) => at(lerp(-W, W, u), z, d, k))); for (const x of [-W, -W / 3, W / 3, W]) o.push((k) => path(12, (u) => at(x, lerp(-D, D, u), d, k))); return o }
  const frame = [...face(H), ...face(-H), ...[[-W, -D], [W, -D], [W, D], [-W, D]].map(([x, z]) => (k) => [at(x, z, H, k), at(x, z, -H, k)])]
  const edges = frame.map((f) => S.line(f(k0), { width: 1.5 }))
  const rays = []
  for (const z of [-0.55, 0.55]) for (let i = 0; i < 6; i++) {
    const x = lerp(-W * 0.85, W * 0.85, i / 5)
    const top = S.line([at(x, z, 2, k0), at(x, z, H, k0)], { width: 1.8, color: S.tone(2) })
    const mid = S.line([at(x, z, H, k0), at(x, z, -H, k0)], { width: 1.2, dashed: true, dash: 0.08, gap: 0.07, color: S.theme.dim })
    const low = S.line([at(x, z, -H, k0), at(x, z, -2.1, k0)], { width: 1.8, color: S.tone(2) })
    const head = S.add(new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 12), new THREE.MeshBasicMaterial({ color: S.tone(2) })))
    rays.push({ x, z, top, mid, low, head })
  }
  const draw = (k) => {
    frame.forEach((f, i) => S.setLine(edges[i], f(k)))
    for (const r of rays) {
      S.setLine(r.top, [at(r.x, r.z, 2, k), at(r.x, r.z, H, k)]); S.setLine(r.mid, [at(r.x, r.z, H, k), at(r.x, r.z, -H, k)])
      const a = vec(...at(r.x, r.z, -H, k)); const b = vec(...at(r.x, r.z, -2.1, k)); S.setLine(r.low, [a, b])
      r.head.position.copy(b); const d = b.clone().sub(a).normalize(); r.head.position.addScaledVector(d, -0.1); r.head.quaternion.setFromUnitVectors(vec(0, 1, 0), d)
    }
  }
  draw(k0)
  let goal = k0
  return {
    set (k, v) { if (k === 'curv') goal = v / 100 },
    update (t, dt) { const n = S.ease(cur, goal, dt, 5); if (Math.abs(n - cur) > 1e-4 || cur !== goal) { cur = Math.abs(n - goal) < 1e-3 ? goal : n; draw(cur) } }
  }
}

// North and South: arrows through a sphere, all in or all out.
function radial (S, inward) {
  const R = 2.1; const dir = fib(22); const c = S.tone(inward ? 2 : 6)
  for (const r of [[0, 0, 0], [PI / 2, 0, 0], [0, 0, PI / 2]]) S.ring(R, { width: inward ? 2 : 1.8 }).rotation.set(...r)
  for (const d of dir) arrowOn(S, inward ? [d.clone().multiplyScalar(R * 1.3), d.clone().multiplyScalar(R * 0.6)] : [d.clone().multiplyScalar(R * 0.5), d.clone().multiplyScalar(R * 1.3)], { width: 1.5, head: 0.22, color: c })
  mark(S, '+', [0, 0, 0], { size: 0.7, color: S.tone(2) })
  mark(S, inward ? 'NORTH' : 'SOUTH', [0, -3.1, 0], { size: 0.4 })
  const drops = S.flow(44, (u, i, o) => o.copy(dir[i % 22]).multiplyScalar(inward ? lerp(R * 1.3, R * 0.62, u) : lerp(R * 0.52, R * 1.3, u)), { size: 0.1, speed: 0.1, color: c })
  return (t, dt) => drops.userData.step(dt)
}

// The earth between two poles, Figs. 26 and 27.
function earth (S, R, n, bars) {
  wire(S, R)
  const dir = fib(n)
  for (const d of dir) arrowOn(S, [d.clone().multiplyScalar(R * 0.93), d.clone().multiplyScalar(R * 0.46)], { width: 1.5, head: 0.2, color: S.tone(2) })
  const sides = bars ? [-1, 1] : []
  for (const sx of sides) {
    slab(S, [sx * (R + 1.2), 0, 0], [2.4, 0.6, 0.6], 1.8)
    mark(S, sx < 0 ? 'S−' : '+N', [sx * (R + 1.2), 0, 0.5], { size: 0.38 })
  }
  for (const sx of [-1, 1]) arrowOn(S, [[sx * (R + 0.15), 0, 0], [sx * R * 0.5, 0, 0]], { width: 2.2, head: 0.24, color: S.tone(2) })
  zero(S, [-R, 0, 0], { size: 0.4 }); zero(S, [R, 0, 0], { size: 0.4 })
  mark(S, 'A', [0, R + 0.5, 0])
  text(S, 'N', { pos: [0, 0, 0], size: 0.6, weight: 600, plate: S.theme.bg })
  return dir
}

// A dark drum open to the viewer, for the pictures of the night sky.
function drum (S, r, depth) {
  const m = S.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, depth, 72), new THREE.MeshBasicMaterial({ color: S.theme.ink, side: THREE.BackSide })))
  m.rotation.x = PI / 2; m.renderOrder = -2
  return m
}

export default {
  'sl-21-24': {
    camera: [2.4, 1.8, 10.6], target: [0, 0, 0],
    note: 'Russell draws a battery as two opposed pressures. The line AB between them is a static equator, a plane of rest, and CD is the dynamic equator at right angles to it. Equal cells give symmetrical lines of force; unequal cells bend AB and curve the lines.',
    figs: [
      { v: '21', t: 'Fig. 21', camera: [2.8, 1.8, 11.8], note: 'Static and dynamic equators at ninety degrees. With equal ends the dashed lines of force are mirror images about both, which Russell says belongs to the cube and sphere alone. Turn it to see the lines swept about CD.',
        build (S) {
          const L = 3.2; const lines = []
          for (const h of [0.5, 1, 1.5, 2]) for (let k = 0; k < 6; k++) lines.push(path(48, (u) => rx([-L * Math.cos(u * PI), h * Math.sin(u * PI), 0], (k / 6) * TAU)))
          S.segments(dashed(lines, 0.13, 0.1), { width: 1.2 })
          disc(S, 2.4, [0, 0, 0], [0, PI / 2, 0]); S.line(path(64, (u) => [0, Math.cos(u * TAU) * 2.4, Math.sin(u * TAU) * 2.4]), { width: 1.2, color: S.theme.dim })
          arrowOn(S, [[0, -2.6, 0], [0, 2.7, 0]], { width: 2.4, head: 0.26 })
          S.line([[-3.5, 0, 0], [3.5, 0, 0]], { width: 3 })
          mark(S, 'A', [0, 3.15, 0]); mark(S, 'B', [0, -3.15, 0]); mark(S, 'C', [-4.55, 0, 0]); mark(S, 'D', [4.5, 0, 0])
          mark(S, '−', [-3.95, 0, 0], { size: 0.6, color: S.tone(6) }); mark(S, '+', [3.95, 0, 0], { size: 0.6, color: S.tone(2) })
          zero(S, [0, 0, 0], { size: 0.45 })
          const f = S.flow(32, (u, i, o) => along(lines[(i * 5) % lines.length], 1 - u, o), { size: 0.13, speed: 0.1, color: S.tone(2) })
          return (t, dt) => f.userData.step(dt)
        } },
      { v: '22', t: 'Fig. 22', camera: [1.8, 1.7, 10.8], target: [-0.4, 0, 0], note: 'A battery whose negative cell is much larger. AB and CD stay at right angles, but the static equator moves close to the positive cell and curves. It is drawn here as a sheet of a sphere.',
        build (S) { battery(S) } },
      { v: '23', t: 'Fig. 23', camera: [1.8, 1.7, 10.8], target: [-0.4, 0, 0], note: 'The same cells with the curved lines of force. They can be symmetrical only about the dynamic equator, and crowd towards the small positive cell. Russell takes this as the form of a sphere, with curvature rising towards the small end.',
        build (S) {
          battery(S)
          const lines = []
          for (const h of [1.1, 1.9, 2.7, 3.5]) for (let k = 0; k < 6; k++) { const f = bez([-3.6, 0, 0], [-4, h, 0], [2.4, h * 0.6, 0], [1.6, 0, 0]); lines.push(path(44, (u) => rx(f(u), (k / 6) * TAU))) }
          S.segments(dashed(lines, 0.12, 0.1), { width: 1.1 })
          const f = S.flow(30, (u, i, o) => along(lines[(i * 5) % lines.length], 1 - u, o), { size: 0.13, speed: 0.1, color: S.tone(2) })
          return (t, dt) => f.userData.step(dt)
        } },
      { v: '24', t: 'Fig. 24', camera: [1.6, 1.9, 11.8], note: 'A bar magnet on two stands, with a charged wire coiled round it (drawn faint). Its two ends are equal opposites, so the equator AB lies at the middle and the interchange is equal.',
        build (S) {
          slab(S, [0, 0, 0], [6.6, 0.5, 0.7], 1.8)
          S.line([[-3.9, 0, 0], [3.9, 0, 0]], { width: 1.2, color: S.theme.dim, dashed: true })
          for (const x of [-3, 3]) { S.line([[x, -0.25, 0], [x, -1.2, 0]], { width: 3 }); S.ring(0.18, { width: 2.2 }).position.set(x, -1.2, 0) }
          arrowOn(S, [[0, -1.9, 0], [0, 2.1, 0]], { width: 2.2, head: 0.24 })
          disc(S, 1.7, [0, 0, 0], [0, PI / 2, 0], 0.07)
          zero(S, [0, 0, 0], { size: 0.45 })
          S.line([[-3.35, 0, 0], [3.35, 0, 0]], { width: 0.1, opacity: 0 })
          const w = 0.42; const pts = path(380, (u) => [lerp(-3.2, 3.2, u), Math.cos(u * 16 * TAU) * w, Math.sin(u * 16 * TAU) * w])
          S.line(pts, { width: 1, color: S.theme.dim })
          mark(S, 'A', [0, 2.55, 0]); mark(S, 'B', [0, -2.4, 0]); mark(S, 'C', [-4.5, 0, 0]); mark(S, 'D', [4.4, 0, 0])
          mark(S, '+', [-3.85, 0, 0], { size: 0.6, color: S.tone(2) }); mark(S, '−', [3.85, 0, 0], { size: 0.6, color: S.tone(6) })
        } },
      { v: 'space', t: 'Space and matter', camera: [1.6, 1.3, 9], note: 'Matter at the middle and space round it. The dotted arrows run in towards the sphere along four diagonals and out of it along four axes, as in the small globe at the foot of the page.',
        build (S) {
          const R = 2.7
          S.line(arc(R, 0, TAU, { n: 90 }), { width: 2.6 })
          for (const r of [[PI / 2, 0, 0], [0, 0, PI / 2]]) S.ring(R, { width: 1.1, color: S.theme.dim }).rotation.set(...r)
          S.globe(0.62, { lines: 9 })
          const o = { width: 1.8, head: 0.2, dashed: true, dash: 0.08, gap: 0.07 }
          for (const [x, y] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) arrowOn(S, [[x * 1.15, y * 1.15 + (y > 0 ? 0.15 : 0), 0], [x * 2.35, y * 2.35, 0]], o)
          for (const [x, y] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) arrowOn(S, [[x * 2.55, y * 2.55, 0], [x * 1.2, y * 1.2, 0]], o)
          arcText(S, 'SPACE', { r: 1.75, size: 0.3, span: 0.9, weight: 500 }); arcText(S, 'MATTER', { r: 0.98, size: 0.2, span: 1.3, weight: 500, c: [0, 0.02, 0.1] })
        } }
    ]
  },

  'sl-25-28': {
    camera: [1.6, 1.6, 11],
    note: 'Russell widens one end of a bar magnet into a cone to show unequal volumes at equal potential, then asks what a sphere between two poles would be. He holds that gravity ends and radiation begins at the centre.',
    figs: [
      { v: '25', t: 'Fig. 25', camera: [2.4, 2, 11.4], note: 'A cone magnet. The positive point lifts a nail whole; the wide negative end can lift the same weight only if it is ground to powder. A and B mark a curved static equator near the small end.',
        build (S) {
          const c = [3.4, 0, 0]
          wedge(S, c, 1, 6.4, 0.3)
          const f0 = bez([-3.3, 0, 0], [-3.9, 1, 0], [2.2, 1, 0], [3.4, 0, 0])
          const lines = []
          for (const h of [2.2, 3.2, 4.2]) for (let k = 0; k < 6; k++) { const f = bez([-3.3, 0, 0], [-3.9, h, 0], [2.2, h * 0.65, 0], [3.4, 0, 0]); lines.push(path(44, (u) => rx(f(u), (k / 6) * TAU))) }
          S.segments(dashed(lines, 0.12, 0.1), { width: 1.1, opacity: 0.8 })
          arrowOn(S, path(24, (u) => capAt(c, 2.3, lerp(-0.75, 0.75, u), 0)), { width: 2.4, head: 0.24 })
          mark(S, 'A', [1.4, 1.95, 0]); mark(S, 'B', [1.4, -1.95, 0])
          S.line([[3.4, 0, 0], [3.4, -1.2, 0]], { width: 3.2 }); S.ring(0.22, { width: 2.4 }).position.set(3.4, -1.2, 0)
          dust(S, 600, (i, rnd, o) => { const d = 6.2 - 3.2 * rnd() ** 1.4; const r = d * Math.tan(0.3) * Math.sqrt(rnd()) * 0.95; const a = rnd() * TAU; o.set(3.4 - d, Math.cos(a) * r, Math.sin(a) * r); return 0.7 }, { size: 0.045, seed: 4 })
          mark(S, '+', [4.15, 0.1, 0], { size: 0.6, color: S.tone(2) }); mark(S, '−', [-3.9, 0, 0], { size: 0.6, color: S.tone(6) })
          const fl = S.flow(30, (u, i, o) => along(lines[(i * 3) % lines.length], 1 - u, o), { size: 0.13, speed: 0.09, color: S.tone(2) })
          return (t, dt) => fl.userData.step(dt)
        } },
      { v: '26', t: 'Fig. 26', camera: [2.2, 1.7, 10], note: 'The earth for Russell is not a bar magnet. Its gravity is expressed at the centre N, with the poles on either side drawing inwards. Look at how the arrows all end in the middle.',
        build (S) {
          const R = 2.5; const dir = earth(S, R, 22, false)
          mark(S, 'D', [0, -R - 0.5, 0]); mark(S, '−S', [-R - 0.95, 0, 0]); mark(S, '+N', [R + 1, 0, 0])
          return (t) => { S.root && 0 }
        } },
      { v: '27', t: 'Fig. 27', camera: [2.2, 1.8, 11.4], note: 'Two bar magnets with unlike ends facing, and the earth formed in the gap between them. He says gravity ends and radiation begins at the point between the ends.',
        build (S) {
          const R = 2.3; earth(S, R, 14, true)
          mark(S, 'B', [0, -R - 0.5, 0])
        } },
      { v: '28', t: 'Fig. 28', camera: [1.6, 2, 11.8], note: 'Two bar magnets fanned into cones that meet at N. The dashed arcs are drawn flatter the farther they lie from N, so that curvature rises as the potentials divide and multiply towards the centre.',
        build (S) {
          const a = 0.45; const R = 3.4; const th = 0.42
          wedge(S, [-a, 0, 0], 1, R, th); wedge(S, [a, 0, 0], -1, R, th)
          for (const [sx, r, t] of [[1, 1.1, 0.6], [1, 2.2, 0.55], [1, 3.9, 0.3], [-1, 1.1, 0.6], [-1, 2.2, 0.55], [-1, 3.9, 0.3]]) sheet(S, [-sx * a, 0, 0], r, t, { s: sx, dash: true, m: 4, width: 1.1, opacity: 0.8 })
          S.line([[0, -2.7, 0], [0, 2.7, 0]], { dashed: true, width: 1.6 })
          S.line(path(80, (u) => [0, Math.cos(u * TAU) * 2.2, Math.sin(u * TAU) * 2.2]), { dashed: true, width: 1.1, color: S.theme.dim })
          text(S, 'N', { pos: [0, 0, 0], size: 0.6, weight: 600, plate: S.theme.bg })
          mark(S, '−', [-2.2, 0, 0], { size: 0.7, color: S.tone(6) }); mark(S, '−', [2.2, 0, 0], { size: 0.7, color: S.tone(6) })
        } }
    ]
  },

  'sl-29-31': {
    camera: [2.8, 1.8, 9.6],
    note: 'Russell calls the inward radial direction North and the outward South. They change into one another as they pass, and the cone shows the waves dividing as they widen and multiplying as they narrow.',
    figs: [
      { v: '29', t: 'Fig. 29', note: 'North. Russell takes the inward direction as gravity: waves compressed towards the still point at the middle into smaller volumes of higher frequency.', build: (S) => radial(S, true) },
      { v: '30', t: 'Fig. 30', note: 'South. The outward direction is radiation, which divides potential by spreading waves over larger volumes of lower frequency.', build: (S) => radial(S, false) },
      { v: '31', t: 'Fig. 31', camera: [3.4, 0.8, 12], target: [0, 0, 0], note: 'The division and multiplication principle. Going from the positive apex to the wide negative base the dashed waves double in number at each tier and widen; going the other way they narrow and crowd. The cone turns slowly.',
        build (S, g) {
          const top = 3.2; const H = 6.2; const r = 2.4
          const P = (s, f) => [Math.cos(f) * s * r, top - s * H, Math.sin(f) * s * r]
          S.segments(Array.from({ length: 12 }, (_, k) => [[0, top, 0], P(1, (k / 12) * TAU)]).flat(), { opacity: 0.35 })
          S.line([[0, top, 0], P(1, 0)], { width: 2.4 }); S.line([[0, top, 0], P(1, PI)], { width: 2.4 })
          S.line(path(90, (u) => P(1, u * TAU)), { width: 1.8, dashed: true, dash: 0.2, gap: 0.12, closed: true })
          const cuts = [1, 0.66, 0.43, 0.28, 0.18, 0.12]; const rings = []; const waves = []
          cuts.forEach((s, k) => { if (k) rings.push(path(72, (u) => P(s, u * TAU))) })
          for (let k = 0; k < 5; k++) {
            const n = 3 * 2 ** k; const hi = cuts[k]; const lo = cuts[k + 1]; const mid = (hi + lo) / 2; const amp = (hi - lo) / 2
            waves.push(path(n * 16, (u) => { const v = Math.cos(u * n * TAU); return P(mid + amp * Math.sign(v) * Math.abs(v) ** 0.45, u * TAU) }))
          }
          S.segments(dashed(rings, 0.1, 0.09), { width: 1.1, color: S.theme.dim })
          S.segments(dashed(waves, 0.12, 0.08), { width: 1.7 })
          dust(S, 800, (i, rnd, o) => { const s = 0.3 * rnd() ** 1.7; const q = s * r * Math.sqrt(rnd()); const a = rnd() * TAU; o.set(Math.cos(a) * q, top - s * H, Math.sin(a) * q); return 0.9 - s }, { size: 0.04, seed: 6 })
          mark(S, '+', [0, top + 0.5, 0], { size: 0.7, color: S.tone(2) }); mark(S, '−', [0, top - H - 0.5, 0], { size: 0.7, color: S.tone(6) })
          return (t) => { g.rotation.y = t * 0.06 }
        } }
    ]
  },

  'sl-32-35': {
    camera: [2.6, 1.6, 10],
    note: 'East and West circle a sphere without change of potential; North and South oppose and change into each other. Russell says suns are made incandescent by two dark rivers flowing in, and that space is made dark by two bright rivers flowing out.',
    figs: [
      { v: '32', t: 'Fig. 32', camera: [3.6, 2.6, 10.5], note: 'East and West follow curved planes of equal pressure about a sphere. Each comes back to its own starting point, so they do not oppose. The two dashed arcs are drawn on slightly tilted shells and meet at the top.',
        build (S) {
          const R = 2.3; const rr = 2.8; const P = (a, t) => ry([Math.cos(a) * rr, Math.sin(a) * rr, 0], t); const d = PI / 180
          S.line(arc(R, 0, TAU, { n: 90 }), { width: 2.6 })
          for (const r of [[PI / 2, 0, 0], [0, 0, PI / 2]]) S.ring(R, { width: 1.1, color: S.theme.dim }).rotation.set(...r)
          const e = path(60, (u) => P(lerp(200, 100, u) * d, 0.45)); const w = path(60, (u) => P(lerp(-20, 80, u) * d, -0.45))
          arrowOn(S, e, { width: 2.2, head: 0.24, dashed: true, dash: 0.16, gap: 0.1 }); arrowOn(S, w, { width: 2.2, head: 0.24, dashed: true, dash: 0.16, gap: 0.1 })
          const lab = (str, a, t) => mark(S, str, ry([Math.cos(a) * (rr + 0.55), Math.sin(a) * (rr + 0.55), 0], t))
          lab('E', 112 * d, 0.45); lab('W', 68 * d, -0.45)
          const f = S.flow(14, (u, i, o) => along(i % 2 ? w : e, u, o), { size: 0.14, speed: 0.08 })
          return (t, dt) => f.userData.step(dt)
        } },
      { v: '33', t: 'Fig. 33', camera: [1.8, 1.1, 10], note: 'A dark patch of sky with one small bright cluster and a few lone points about it. On the paper it is drawn as a dark drawer you look into, with the points at different depths.',
        build (S) {
          const W = 4.2; const D = 2
          const m = S.add(new THREE.Mesh(new THREE.BoxGeometry(W, W, D), new THREE.MeshBasicMaterial({ color: S.theme.ink, side: THREE.BackSide }))); m.renderOrder = -2
          S.line([[-W / 2 + 0.12, -W / 2 + 0.12, D / 2], [W / 2 - 0.12, -W / 2 + 0.12, D / 2], [W / 2 - 0.12, W / 2 - 0.12, D / 2], [-W / 2 + 0.12, W / 2 - 0.12, D / 2]], { closed: true, width: 1.2, color: S.theme.bg })
          const pts = [[-1.5, 1.5], [-0.2, 1.7], [1.1, 1.2], [1.6, 0.6], [-1.75, 0.5], [-1.3, -0.4], [0.2, 0.7], [1.5, -0.3], [-0.7, -1.3], [0.9, -1.2], [1.65, -1.6], [-1.6, -1.7], [0.1, -0.5], [-0.5, 0.35]]
          dust(S, pts.length, (i, rnd, o) => { o.set(pts[i][0], pts[i][1], (rnd() - 0.5) * 1.5); return 1 }, { size: 0.15, color: S.theme.bg, seed: 3 })
          dust(S, 220, (i, rnd, o) => { const q = Math.abs(gauss(rnd)) * 0.13; const a = rnd() * TAU; o.set(Math.cos(a) * q, Math.sin(a) * q * 0.9, gauss(rnd) * 0.08); return 0.95 - q }, { size: 0.045, color: S.theme.bg, seed: 5 })
        } },
      { v: '34', t: 'Fig. 34', camera: [1.5, 1.4, 10], note: 'A wave drawn as two half-circles about a line of rest, with zeros at the three crossings. Swing each half about the line and it makes a sphere, drawn here by the faint turned copies. A marks the crest and B the centre line.',
        build (S) {
          const R = 1.7; const lines = []
          for (let k = 1; k < 8; k++) { lines.push(path(40, (u) => rx([-R + R * Math.cos(u * PI), R * Math.sin(u * PI), 0], (k / 8) * PI * 2)).map((p) => p)); lines.push(path(40, (u) => rx([R + R * Math.cos(PI + u * PI), -R * Math.sin(u * PI), 0], (k / 8) * PI * 2))) }
          S.segments(pairs(lines), { width: 1, opacity: 0.4 })
          S.line(arc(R, 0, PI, { c: [-R, 0, 0], n: 50 }), { width: 3.4 }); S.line(arc(R, PI, TAU, { c: [R, 0, 0], n: 50 }), { width: 3.4 })
          S.line([[-4.1, 0, 0], [4.1, 0, 0]], { width: 1.2, dashed: true, color: S.theme.dim })
          for (const x of [-2 * R, 0, 2 * R]) zero(S, [x, 0, 0], { size: 0.42 })
          S.line([[-R, 0, 0], [-R, R, 0]], { width: 1.8 }); S.line([[R, 0, 0], [R, -R, 0]], { width: 1.8 })
          mark(S, 'A', [-R, R + 0.4, 0]); mark(S, 'B', [-R + 0.35, -0.35, 0]); mark(S, 'A', [R, -R - 0.4, 0]); mark(S, 'B', [R + 0.35, 0.35, 0])
          const wave = (u) => { const h = u < 0.5 ? PI - PI * 2 * u : PI + PI * (2 * u - 1); return u < 0.5 ? [-R + R * Math.cos(h), R * Math.sin(h), 0] : [R + R * Math.cos(h), R * Math.sin(h), 0] }
          const f = S.flow(6, (u, i, o) => o.set(...wave(u)), { size: 0.2, speed: 0.1, color: S.tone(2) })
          return (t, dt) => f.userData.step(dt)
        } },
      { v: '35', t: 'Fig. 35', camera: [1.6, 1.2, 9.6], note: 'Light from darkness and darkness from light. A bright whorl turns in a dark disc, its dust speckled round a white middle. Russell says the outer rivers run one way and the inner ones the other. Drawn as a dark drum with the whorl turning inside.',
        build (S) {
          const R = 2.9; drum(S, R, 1.2)
          for (const r of [3.05, 3.22]) S.line(arc(r, 0, TAU, { n: 96 }), { width: 2 })
          arrowOn(S, arc(3.14, 178 * PI / 180, 125 * PI / 180, { n: 20 }), { width: 3.6, head: 0.42 }); arrowOn(S, arc(3.14, 18 * PI / 180, -38 * PI / 180, { n: 20 }), { width: 3.6, head: 0.42 })
          arrowOn(S, [[1.9, 1.9, 0.6], [0.9, 1.95, 0.6]], { width: 1.6, head: 0.2, color: S.theme.bg }); arrowOn(S, [[-1.9, -1.9, 0.6], [-0.9, -1.95, 0.6]], { width: 1.6, head: 0.2, color: S.theme.bg })
          S.glow(3.6, { color: S.theme.bg, opacity: 1, parent: S.root }).position.z = 0.05
          const core = S.add(new THREE.Mesh(new THREE.CircleGeometry(0.8, 48), new THREE.MeshBasicMaterial({ color: S.theme.bg }))); core.position.z = 0.04
          const g = S.group()
          dust(S, 900, (i, rnd, o) => { const q = Math.abs(gauss(rnd)) * 0.3; const t = rnd() * TAU; o.set(Math.cos(t) * q, Math.sin(t) * q, gauss(rnd) * 0.1); return 1 }, { size: 0.06, color: S.theme.bg, seed: 8, parent: g })
          dust(S, 1500, (i, rnd, o) => { const arm = i % 2; const u = rnd() ** 0.8; const t = arm * PI + u * 5.4 + gauss(rnd) * 0.18; const q = 1.0 + u * 1.1 + gauss(rnd) * 0.12; o.set(Math.cos(t) * q, Math.sin(t) * q, gauss(rnd) * 0.2); return 0.4 + rnd() * 0.6 }, { size: 0.055, color: S.theme.bg, seed: 9, parent: g })
          dust(S, 70, (i, rnd, o) => { const t = rnd() * TAU; const q = 0.6 + rnd() * 2.1; o.set(Math.cos(t) * q, Math.sin(t) * q, (rnd() - 0.5) * 0.9); return 1 }, { size: 0.1, color: S.theme.bg, seed: 11 })
          return (t, dt) => { g.rotation.z += dt * 0.07 }
        } },
    ]
  },

  'sl-39-45': {
    camera: [4.4, 3.2, 9],
    note: 'Russell says each wave field is a projection machine: still mirror planes inside, a screen of space outside, and curved pressures that act as lenses. Verticals on a round earth are never parallel, because they follow radii.',
    figs: [
      { v: '39', t: 'Fig. 39', camera: [4.6, 3.4, 9.2], note: 'The cube of a wave field. O marks the still mirror planes of light, A the screen of space on which the lights of motion are projected. The three crossing planes meet at the centre.',
        build (S) {
          const a = 1.4; const b = 2
          const corners = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) corners.push([x * b, y * b, z * b])
          const ed = []; corners.forEach((p, i) => corners.forEach((q, j) => { if (j > i && Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) === 2 * b) ed.push([p, q]) }))
          S.segments(dashed(ed, 0.12, 0.1), { width: 1.2 })
          for (const [pos, rot] of [[[0, 0, b], [0, 0, 0]], [[0, 0, -b], [0, 0, 0]], [[b, 0, 0], [0, PI / 2, 0]], [[-b, 0, 0], [0, PI / 2, 0]], [[0, b, 0], [PI / 2, 0, 0]], [[0, -b, 0], [PI / 2, 0, 0]]]) shell(S, 2 * b, 2 * b, pos, rot, { opacity: 0.045 })
          for (const [rot, pts] of [[[0, 0, 0], [[-a, -a, 0], [a, -a, 0], [a, a, 0], [-a, a, 0]]], [[0, PI / 2, 0], [[-a, -a, 0], [a, -a, 0], [a, a, 0], [-a, a, 0]]], [[PI / 2, 0, 0], [[-a, -a, 0], [a, -a, 0], [a, a, 0], [-a, a, 0]]]]) {
            shell(S, 2 * a, 2 * a, [0, 0, 0], rot, { opacity: 0.12 })
            const g = S.group(); g.rotation.set(...rot); S.line(pts, { closed: true, width: 2.6, parent: g })
          }
          for (const p of [[a, 0, 0], [-a, 0, 0], [0, a, 0], [0, -a, 0], [0, 0, a], [0, 0, -a]]) zero(S, p, { size: 0.4 })
          for (const p of corners) mark(S, 'A', p.map((v) => v * 1.12), { size: 0.3 })
        } },
      { v: '40', t: 'Fig. 40', camera: [3.4, 2.6, 9], note: 'The six boundary planes of a wave field as a cube with the sphere of light at its middle. The faces are lettered in pairs: C left and right, A top and bottom, B front and back.',
        build (S) {
          const a = 1.8
          slab(S, [0, 0, 0], [2 * a, 2 * a, 2 * a], 2.2)
          S.segments(dashed([[[-a, 0, 0], [a, 0, 0]], [[0, -a, 0], [0, a, 0]], [[0, 0, -a], [0, 0, a]]], 0.1, 0.1), { width: 1.1, color: S.theme.dim })
          S.sun(0.22)
          mark(S, 'C', [-a - 0.4, 0, 0], { size: 0.5 }); mark(S, 'C', [a + 0.4, 0, 0], { size: 0.5 })
          mark(S, 'A', [0, a + 0.4, 0], { size: 0.5 }); mark(S, 'A', [0, -a - 0.4, 0], { size: 0.5 })
          mark(S, 'B', [0, 0, a + 0.4], { size: 0.5 }); mark(S, 'B', [0, 0, -a - 0.4], { size: 0.5 })
        } },
      { v: '41', t: 'Fig. 41', camera: [1.6, 1.2, 9.6], note: 'The universe of projected motion: stars, a ring nebula, a bright sun and a spiral, seen in a dark disc. Drawn as a dark drum with the nebulae turning slowly inside.',
        build (S) {
          const R = 2.9; drum(S, R, 1.2)
          const g = S.group()
          dust(S, 220, (i, rnd, o) => { const t = rnd() * TAU; const q = Math.sqrt(rnd()) * 2.7; o.set(Math.cos(t) * q, Math.sin(t) * q, (rnd() - 0.5) * 0.9); return 0.3 + rnd() ** 2 * 0.7 }, { size: 0.06, color: S.theme.bg, seed: 13 })
          S.glow(1.3, { color: S.theme.bg, opacity: 0.95 }).position.set(-0.9, -0.5, 0.1)
          dust(S, 300, (i, rnd, o) => { const q = Math.abs(gauss(rnd)) * 0.22; const t = rnd() * TAU; o.set(-0.9 + Math.cos(t) * q, -0.5 + Math.sin(t) * q, gauss(rnd) * 0.1); return 1 }, { size: 0.06, color: S.theme.bg, seed: 14 })
          const ring = S.group(g); ring.position.set(0.3, 2.0, 0.1); ring.rotation.set(PI / 2 - 0.35, 0, -0.5)
          dust(S, 300, (i, rnd, o) => { const t = rnd() * TAU; o.set(Math.cos(t) * 0.5, gauss(rnd) * 0.03, Math.sin(t) * 0.5); return 0.9 }, { size: 0.045, color: S.theme.bg, seed: 15, parent: ring })
          const sp = nebula(S, { r: 0.55, n: 900, size: 0.03, color: S.theme.bg, seed: 16, parent: g }); sp.position.set(1.4, -1.3, 0.1); sp.rotation.set(PI / 2 - 0.55, 0, 0.7)
          const sp2 = nebula(S, { r: 0.3, n: 400, size: 0.03, color: S.theme.bg, seed: 17, parent: g }); sp2.position.set(-1.8, 0.3, 0.1); sp2.rotation.set(PI / 2 - 0.4, 0, 0.2)
          S.glow(0.6, { color: S.theme.bg, opacity: 0.9 }).position.set(1.7, 0.8, 0.1)
          return (t, dt) => { sp.rotation.y += dt * 0.15; sp2.rotation.y -= dt * 0.15; ring.rotation.y += dt * 0.08 }
        } },
      { v: '42', t: 'Fig. 42', camera: [3.8, 3.2, 9.4], target: [0, -0.2, 0], note: 'Light rays stay parallel through a plate of zero curvature. Use the control to bend the plate into a spherical shell: the rays then run along radii and close in below it, as in Fig. 43.',
        controls: [], build: (S) => lens(S, 0) },
      { v: '43', t: 'Fig. 43', camera: [3.8, 3.2, 9.4], target: [0, -0.8, 0], note: 'Through a curved plane the rays become radial and gather towards a point when they pass in the convex direction. Russell uses this to explain why things fall to the earth along radii.',
        build: (S) => lens(S, 1) },
      { v: '44', t: 'Fig. 44', camera: [2, 1.6, 13.5], target: [0, 0.3, 0], note: 'People standing on the curve of the earth. No two upright lines are parallel, since each follows a radius. The dotted arcs are curved planes of equal pressure, AA, which Russell calls the static equator.',
        build (S) {
          const R = 3.4; const C = [0, -R, 0]
          S.globe(R, { lines: 70, color: S.theme.dim }).position.set(...C)
          const nrm = (b, e) => vec(Math.sin(b), Math.cos(b) * Math.cos(e), Math.cos(b) * Math.sin(e))
          const up = []
          const row = (e, n, span) => { for (let i = 0; i < n; i++) { const b = lerp(-span, span, n === 1 ? 0.5 : i / (n - 1)); const d = nrm(b, e); const p = vec(...C).addScaledVector(d, R); const pr = person(S, { h: 0.66, pos: p.toArray() }); pr.quaternion.setFromUnitVectors(vec(0, 1, 0), d); up.push([p.clone().addScaledVector(d, 0.72), p.clone().addScaledVector(d, 3.6)]) } }
          row(0.12, 9, 0.68); row(-0.3, 5, 0.5)
          S.segments(dashed(up.map(([a, b]) => [a.toArray(), b.toArray()]), 0.14, 0.1), { width: 1.2 })
          const shells = []
          for (const rs of [R + 1.6, R + 2.7]) for (const e of [-0.45, -0.22, 0.22, 0.45]) shells.push(path(40, (u) => { const d = nrm(lerp(-0.92, 0.92, u), e); return [C[0] + d.x * rs, C[1] + d.y * rs, C[2] + d.z * rs] }))
          S.segments(dashed(shells, 0.05, 0.08), { width: 1.2 })
          for (const sx of [-1, 1]) { const d = nrm(sx * 0.98, 0.22); mark(S, 'A', [d.x * (R + 2.7 + 0.35), C[1] + d.y * (R + 2.7 + 0.35), d.z * (R + 2.7 + 0.35)], { size: 0.32 }) }
          textOn(S, 'EARTH', (u) => { const d = nrm(lerp(-0.38, 0.38, u), 0.72); return [d.x * R * 1.01, C[1] + d.y * R * 1.01, d.z * R * 1.01] }, { size: 0.3, normal: vec(0, 0.6, 0.8), weight: 600 })
        } },
      { v: '45', t: 'Fig. 45', camera: [3, 1.5, 13], target: [0, 0.6, 0], note: 'Rain falling vertically makes a cone, because every vertical is a radius of the earth. The apex lies at the earth\'s centre; the drops are shown drawing together as they fall.',
        build (S) {
          const R = 6; const C = [0, -R, 0]; const th = 0.3; const rnd = random(21)
          S.globe(R, { lines: 70, color: S.theme.dim }).position.set(...C)
          const P = (r, t, f) => [C[0] + r * Math.sin(t) * Math.cos(f), C[1] + r * Math.cos(t), C[2] + r * Math.sin(t) * Math.sin(f)]
          const lines = []
          for (let i = 0; i < 90; i++) { const t = th * Math.sqrt(rnd()); const f = rnd() * TAU; const r0 = R + 0.15 + rnd() * 0.5; const r1 = R + 2.6 + rnd() * 0.8; lines.push([P(r0, t, f), P(r1, t, f)]) }
          S.segments(dashed(lines, 0.12, 0.1), { width: 1, opacity: 0.85 })
          S.line(path(80, (u) => P(R + 3.4, th, u * TAU)), { closed: true, width: 1.6 }); S.line(path(80, (u) => P(R + 0.04, th, u * TAU)), { closed: true, width: 1.8, dashed: true })
          for (let k = 0; k < 8; k++) S.line([P(R + 0.04, th, (k / 8) * TAU), P(R + 3.4, th, (k / 8) * TAU)], { width: 1.4 })
          dust(S, 450, (i, rnd2, o) => { o.set(gauss(rnd2) * 1.3, 3.15 + Math.abs(gauss(rnd2)) * 0.3, gauss(rnd2) * 1.1); return 0.9 }, { size: 0.11, seed: 22 })
          const dirs = Array.from({ length: 90 }, () => [th * Math.sqrt(rnd()), rnd() * TAU])
          const f = S.flow(90, (u, i, o) => { const [t, ph] = dirs[i]; const p = P(lerp(R + 3.2, R + 0.2, u), t, ph); o.set(p[0], p[1], p[2]) }, { size: 0.1, speed: 0.2, color: S.tone(6) })
          return (t, dt) => f.userData.step(dt)
        } }
    ]
  }
}
