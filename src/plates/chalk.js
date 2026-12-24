// A New Concept of the Universe: the chalk drawings of the closing portfolio,
// with Figs. 43 and 44 of Atomic Suicide?, which reprint one of them.
import { TAU, lerp, clamp, smooth, vec, path, arc, text, flat, textOn, arcText, border, fill, zero, person, cone, arrowOn, dust, gauss, random, THREE } from './kit.js'

// Lines from pole to pole, revolved about the Y axis (turn the group to aim it).
// ws are the bulges, `turns` the meridians; g.userData.at(w, a)(u) walks one line.
function field (S, { h = 2, ws = [1, 2], turns = 6, a0 = 0, p = 0.8, dashed = false, n = 40, color, width = 1.2, opacity = 1, dash = 0.1, gap = 0.1, parent } = {}) {
  const g = S.group(parent)
  const at = (w, a) => (u) => { const s = Math.sin(Math.PI * u) ** p * w; return vec(Math.cos(a) * s, lerp(-h, h, u), Math.sin(a) * s) }
  const seg = []
  for (const w of ws) {
    for (let i = 0; i < turns; i++) {
      const pts = path(n, at(w, a0 + (i / turns) * TAU))
      if (dashed) S.line(pts, { color, width, opacity, dashed, dash, gap, parent: g })
      else for (let k = 0; k < n; k++) seg.push(pts[k], pts[k + 1])
    }
  }
  if (seg.length) S.segments(seg, { color, width, opacity, parent: g })
  g.userData.at = at
  return g
}
// Coiled cones on the X axis, as in the loops-of-force drawings. kind 'tie' is Fig. 126
// (two cones apex to apex), 'spindle' is Fig. 127, 'x' is Figs. 129 and 130: on each side
// two cones with opposite tapers, so the four of them cross at the zero equator.
// tint(side, which) colours a cone; which is 'Q' (apex at the centre) or 'P' (apex outside).
function loops (S, kind, { R = 1.7, L = 3.3, width = 1.6, tint = () => S.theme.ink, turns = 10 } = {}) {
  const g = S.group(); const go = []
  const helix = (x0, x1, rf, nt, ph, color, wd = width) => {
    const f = (u) => { const a = ph + u * nt * TAU; const r = rf(u); return vec(lerp(x0, x1, u), Math.cos(a) * r, Math.sin(a) * r) }
    S.line(path(Math.ceil(nt * 44), f), { color, width: wd, parent: g }); return f
  }
  const sil = (x0, x1, r1, color, dashed) => { for (const q of [1, -1]) S.line([[x0, 0, 0], [x1, q * r1, 0]], { color, width: 1.1, dashed, dash: 0.1, gap: 0.09, opacity: 0.8, parent: g }) }
  const ring = (x, r, a0, a1, color) => arrowOn(S, path(16, (u) => { const a = lerp(a0, a1, u); return [x, Math.cos(a) * r, Math.sin(a) * r] }), { color, width: 2, head: 0.24, parent: g })
  const ink = S.theme.ink
  S.line([[-L - 0.6, 0, 0], [L + 0.6, 0, 0]], { color: S.theme.dim, width: 1, parent: g })
  if (kind === 'tie') {
    for (const s of [-1, 1]) { go.push({ f: helix(0, s * L, (u) => R * u, turns, s > 0 ? 0 : 1.2, ink), rev: true }); sil(0, s * L, R, S.theme.dim, true); const q = S.ring(R, { dashed: true, dash: 0.1, gap: 0.09, opacity: 0.8, parent: g }); q.position.x = s * L; q.rotation.z = Math.PI / 2 }
    ring(-L, R, 2.4, 3.9, ink); ring(L, R, -0.6, 0.9, ink)
    S.ring(R * 0.7, { width: 1.8, parent: g }).rotation.z = Math.PI / 2
  } else if (kind === 'spindle') {
    const rf = (u) => R * Math.sin(Math.PI * u ** 0.75) ** 0.9
    go.push({ f: helix(-L, L, rf, turns + 3, 0, ink), rev: false }); sil(-L, -L * 0.1, R, S.theme.dim, true); sil(L, -L * 0.1, R, S.theme.dim, true)
    S.ring(R * 0.8, { width: 1.8, parent: g }).position.x = -L - 0.5; g.children[g.children.length - 1].rotation.z = Math.PI / 2
    ring(-L - 0.5, R * 0.8, 2.2, 3.9, ink); ring(-L - 0.5, R * 0.8, -0.9, 0.7, ink)
    helix(L, L + 0.7, (u) => 0.5 * (1 - u * 0.3), 3.2, 0, ink, 1.8); ring(L + 0.6, 0.55, 0.2, 1.6, ink)
  } else {
    for (const s of [-1, 1]) {
      const cq = tint(s, 'Q'); const cp = tint(s, 'P')
      go.push({ f: helix(0, s * L, (u) => R * u, turns, s > 0 ? 0.3 : 1.1, cq), rev: true }, { f: helix(s * L, 0, (u) => R * u, turns, s > 0 ? 1.3 : 0.2, cp), rev: false })
      sil(0, s * L, R, cq, false); sil(s * L, 0, R, cp, false)
      ring(s * L, R, s > 0 ? -0.4 : 2.5, s > 0 ? 1.0 : 3.9, cq)
    }
    S.ring(R * 0.34, { width: 1.8, parent: g }).rotation.z = Math.PI / 2
  }
  // dots wind in toward the apex of each cone
  const fl = go.map(({ f, rev }) => S.flow(22, (u, i, o) => o.copy(f(rev ? 1 - u : u)), { size: 0.09, speed: 0.05, parent: g }))
  g.userData.step = (dt) => fl.forEach((q) => q.userData.step(dt))
  return g
}
// Letter X under each end of the loop drawings, and the bright upright spindles of the chalk version.
function markX (S, X) { for (const s of [-1, 1]) text(S, 'X', { pos: [s * X, -3.3, 0], size: 0.4 }) }
function spindles (S, X, x = true) {
  for (const s of [-1, 1]) {
    dust(S, 900, (i, rnd, o) => { const y = gauss(rnd) * 1.3; o.set(s * X + gauss(rnd) * 0.13 * (1.3 - Math.min(1.2, Math.abs(y) / 2)), y, gauss(rnd) * 0.15); return 0.9 - Math.min(0.5, Math.abs(y) / 4) }, { size: 0.045, seed: 7 + s })
    S.glow(2.2, { opacity: 0.35 }).position.set(s * X, 0, 0)
    S.arrow([s * (X - 0.5), 3.4, 0], [s * (X - 0.15), 2.7, 0], { width: 2, head: 0.24 }); S.arrow([s * (X - 0.5), -3.4, 0], [s * (X - 0.15), -2.7, 0], { width: 2, head: 0.24 })
  }
  if (x) markX(S, X)
}
// The letters and arrows round the zero equator of the four-cone drawing.
function marks (S, R, L, { signs = true } = {}) {
  text(S, 'ZERO', { pos: [0, R + 1.05, 0], size: 0.3 }); text(S, 'ZERO', { pos: [0, -R - 1.1, 0], size: 0.26 })
  for (const s of [-1, 1]) {
    if (signs) { text(S, s < 0 ? 'A -' : 'A +', { pos: [s * (L + 0.1), R + 0.85, 0], size: 0.3 }); text(S, s < 0 ? 'B +' : 'B -', { pos: [s * 0.85, R + 0.62, 0], size: 0.3 }) }
    S.arrow([s * 2.9, R + 0.45, 0], [s * 2.1, R + 0.15, 0], { width: 2, head: 0.24 }); S.arrow([s * 1.0, R + 0.2, 0], [s * 1.8, R + 0.5, 0], { width: 2, head: 0.24 })
    S.arrow([s * 2.1, -R - 0.15, 0], [s * 2.9, -R - 0.45, 0], { width: 2, head: 0.24 }); S.arrow([s * 1.8, -R - 0.5, 0], [s * 1.0, -R - 0.2, 0], { width: 2, head: 0.24 })
  }
}
// A nail hanging from a magnet pole: stem and flat head, drawn solid.
function nail (S, x, y, L = 1.5) {
  const st = S.solid(new THREE.CylinderGeometry(0.07, 0.07, L, 10)); st.position.set(x, y - L / 2, 0)
  const hd = S.solid(new THREE.CylinderGeometry(0.27, 0.22, 0.1, 18)); hd.position.set(x, y - L, 0)
}
// A band of light seen side on: centre line y0 + c(x), thickness t(x), through depth d.
// Returns y(x, side) for the top (+1) or bottom (-1) face.
function slab (S, { w = 5.6, d = 1.5, y0 = 0, c = () => 0, t = () => 0.4, n = 36 } = {}) {
  const xs = path(n, (u) => lerp(-w / 2, w / 2, u)); const T = typeof t === 'function' ? t : () => t; const yy = (x, k) => y0 + c(x) + k * T(x) / 2
  const top = xs.map((x) => new THREE.Vector2(x, yy(x, 1))); const bot = xs.map((x) => new THREE.Vector2(x, yy(x, -1))).reverse()
  const geo = new THREE.ExtrudeGeometry(new THREE.Shape([...top, ...bot]), { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2)
  S.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: S.theme.ink, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide })))
  const seg = []
  for (const z of [-d / 2, d / 2]) {
    for (let i = 0; i < n; i++) for (const k of [1, -1]) seg.push([xs[i], yy(xs[i], k), z], [xs[i + 1], yy(xs[i + 1], k), z])
    for (const x of [xs[0], xs[n]]) seg.push([x, yy(x, 1), z], [x, yy(x, -1), z])
  }
  for (const x of [xs[0], xs[n]]) for (const k of [1, -1]) seg.push([x, yy(x, k), -d / 2], [x, yy(x, k), d / 2])
  S.segments(seg, { width: 1.3 })
  return yy
}
// Dashed rays leaving a face of a band along its normals, outward on both sides.
function fan (S, yy, xs, { sides = [1, -1], len = 1.1, zs = [0], opacity = 1 } = {}) {
  for (const x of xs) for (const k of sides) for (const z of zs) {
    const dy = (yy(x + 0.01, k) - yy(x - 0.01, k)) / 0.02; const n = vec(-dy, 1, 0).normalize().multiplyScalar(k); const a = vec(x, yy(x, k), z)
    arrowOn(S, [a, a.clone().addScaledVector(n, len)], { dashed: true, dash: 0.09, gap: 0.07, width: 1.5, head: 0.2, opacity })
  }
}
const ringO = (S, x, y) => S.line(arc(0.2, 0, TAU, { c: [x, y, 0], n: 20 }), { width: 1.8 })
// A stretched or flattened sphere drawn as lens strips: meridians and the latitudes `lats`.
function egg (S, a, b, lats) {
  const seg = []
  for (let k = 0; k < 10; k++) { const w = (k / 10) * TAU; const p = path(32, (u) => { const t = u * Math.PI; return vec(a * Math.sin(t) * Math.cos(w), b * Math.cos(t), a * Math.sin(t) * Math.sin(w)) }); for (let i = 0; i < 32; i++) seg.push(p[i], p[i + 1]) }
  for (const t of lats) { const p = path(48, (u) => vec(a * Math.sin(t) * Math.cos(u * TAU), b * Math.cos(t), a * Math.sin(t) * Math.sin(u * TAU))); for (let i = 0; i < 48; i++) seg.push(p[i], p[i + 1]) }
  S.segments(seg, { width: 1.2, opacity: 0.9 })
  const m = S.add(new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), new THREE.MeshBasicMaterial({ color: S.theme.ink, transparent: true, opacity: 0.12, depthWrite: false }))); m.scale.set(a, b, a)
}
// Radii that leave the centre straight and bend toward the equator, with ellipses round them.
function radii (S, { R = 4, stretch = 1.5, n = 26, azim = 6, cut = 17, parent } = {}) {
  const g = S.group(parent); const seg = []
  for (let k = 0; k < cut; k++) {
    const t0 = ((k + 0.5) / cut) * Math.PI
    for (let m = 0; m < azim; m++) {
      const w = (m / azim) * Math.PI; const p = path(n, (s) => { const th = t0 + (Math.PI / 2 - t0) * smooth(0, 1, s) * 0.9; const r = s * R; return vec(r * Math.sin(th) * Math.cos(w) * stretch, r * Math.cos(th), r * Math.sin(th) * Math.sin(w)) })
      for (let i = 0; i < n; i++) seg.push(p[i], p[i + 1])
      const q = p.map((v) => v.clone().multiply(vec(-1, 1, -1))); for (let i = 0; i < n; i++) seg.push(q[i], q[i + 1])
    }
  }
  S.segments(seg, { width: 1, opacity: 0.8, parent: g })
  const ell = []
  for (const r of [0.5, 1.0, 1.5, 2.1, 2.8, 3.5]) for (const f of [0]) { const p = path(60, (u) => { const a = u * TAU; return f ? vec(0, r * Math.sin(a), r * Math.cos(a)) : vec(r * stretch * Math.cos(a), r * Math.sin(a), 0) }); for (let i = 0; i < 60; i++) ell.push(p[i], p[i + 1]) }
  S.segments(ell, { width: 1.3, parent: g })
  return g
}
// Pole caps of the globe drawings: a small block at each end, lettered.
function egg2 (S, a, b, n, so) {
  for (const [y, str] of [[b + 0.35, n], [-b - 0.35, so]]) { const m = S.box([0.8, 0.5, 0.8], { width: 1.6 }); m.position.y = y; S.add(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.8), new THREE.MeshBasicMaterial({ color: S.theme.ink, transparent: true, opacity: 0.35 }))).position.y = y; text(S, str, { pos: [0, y, 0.45], size: 0.36 }) }
}
// The ringed globes at the two ends: orbits seen edge on, each with a body running round it.
function ends (S, X, { r = 0.5, orbits = 4, labels = false } = {}) {
  const run = []
  for (const s of [-1, 1]) {
    const g = S.group(); g.position.x = s * X
    S.globe(r, { lines: 9, parent: g })
    for (let k = 0; k < orbits; k++) { const q = S.ring(r + 0.5 + k * 0.4, { dashed: true, dash: 0.08, gap: 0.08, opacity: 0.85, parent: g }); q.rotation.z = Math.PI / 2; q.scale.set(1, 1, 1) }
    run.push(S.flow(orbits, (u, i, o) => { const a = u * TAU * (s > 0 ? 1 : -1); const q = r + 0.5 + i * 0.4; o.set(s * X, Math.cos(a) * q, Math.sin(a) * q) }, { size: 0.13, speed: 0.04 }))
    if (labels && s > 0) { text(S, 'N', { pos: [X - 0.85, 0, 0], size: 0.22 }); text(S, 'S', { pos: [X + 0.85, 0, 0], size: 0.22 }) }
  }
  return run
}

const sign = (S, str, pos, o = {}) => text(S, str, { pos, ...o })
// A bright incandescent point with a little cloud of chalk dust.
function light (S, pos, { r = 0.2, cloud = 500, spread = 0.5, seed = 1 } = {}) {
  const s = S.sun(r); s.position.set(...pos)
  dust(S, cloud, (i, rnd, o) => { const q = Math.abs(gauss(rnd)) * spread; o.set(gauss(rnd), gauss(rnd), gauss(rnd)).normalize().multiplyScalar(0.12 + q).add(vec(...pos)); return 0.85 - q * 0.6 }, { size: 0.04, seed })
  return s
}

export default {
  'ncu-71': {
    camera: [3.6, 2.4, 9.4],
    note: ['Two bodies share one field. What each gives out through the plane between them reverses there and arrives as what the other takes in.', 'Solid lines give and dashed lines give back. Russell says that every anode is therefore also a cathode.'],
    controls: [{ k: 'way', type: 'choice', label: 'Show', value: 'both', options: [{ v: 'both', t: 'Both ways' }, { v: 'out', t: 'Giving' }, { v: 'in', t: 'Giving back' }] }],
    build (S) {
      const H = 2.9; const N = 10; const give = S.group(); const back = S.group()
      const line = (a, r) => (u) => { const y = lerp(H, -H, u); const q = r * Math.sqrt(Math.max(0, 1 - (y / H) ** 2)); return vec(Math.cos(a) * q, y, Math.sin(a) * q) }
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU; const f = line(a, 2.5); const b = line(a + Math.PI / N, 1.9)
        arrowOn(S, path(40, (u) => f(lerp(0.03, 0.47, u))), { width: 2.4, parent: give, color: S.tone(2) }); arrowOn(S, path(40, (u) => f(lerp(0.97, 0.53, u))), { width: 2.4, parent: give, color: S.tone(2) })
        arrowOn(S, path(40, (u) => b(lerp(0.47, 0.04, u))), { width: 1.5, dashed: true, parent: back, color: S.tone(6) }); arrowOn(S, path(40, (u) => b(lerp(0.53, 0.96, u))), { width: 1.5, dashed: true, parent: back, color: S.tone(6) })
      }
      S.line([[-3.3, 0, -2.2], [3.3, 0, -2.2], [3.3, 0, 2.2], [-3.3, 0, 2.2]], { closed: true, width: 1.8 })
      const p = S.plane(6.6, 4.4, { opacity: 0.09 }); p.rotation.x = Math.PI / 2
      const suns = [H, -H].map((y) => { const s = S.sun(0.2); s.position.y = y; return s })
      dust(S, 900, (i, rnd, o) => { const q = Math.abs(gauss(rnd)) * 0.5; o.set(gauss(rnd), gauss(rnd), gauss(rnd)).normalize().multiplyScalar(0.25 + q).add(vec(0, i % 2 ? H : -H, 0)); return 0.8 - q * 0.5 }, { size: 0.04 })
      const go = S.flow(40, (u, i, o) => { const f = line(((i % N) / N) * TAU, 2.5); o.copy(f(i % 2 ? lerp(0.03, 0.5, u) : lerp(0.97, 0.5, u))) }, { size: 0.12, speed: 0.12, parent: give })
      return {
        set (k, v) { if (k === 'way') { give.visible = v !== 'in'; back.visible = v !== 'out' } },
        update (t, dt) { go.userData.step(dt); suns.forEach((s, i) => s.scale.setScalar(1 + 0.12 * Math.sin(t * 1.6 + i * Math.PI))) }
      }
    }
  },
  'ncu-16': {
    camera: [1.6, 1.2, 14.6],
    note: ['Russell draws one rule for every body. Everything that builds a body presses inward from outside, toward the bright north centre, and everything that unbuilds it thrusts outward toward south, into space.', 'The double ring is the third direction, east and west around the body, where he says the pressures are equal and nothing changes.'],
    build (S) {
      const R = 3.6; const rnd = random(4)
      S.add(new THREE.Mesh(new THREE.SphereGeometry(0.85, 40, 28), new THREE.MeshBasicMaterial({ color: S.theme.ink })))
      const dark = S.add(new THREE.Mesh(new THREE.CircleGeometry(1.2, 40), new THREE.MeshBasicMaterial({ color: S.theme.bg })))
      dark.position.z = -0.5
      const rays = []
      for (let i = 0; i < 210; i++) {
        const d = vec(gauss(rnd), gauss(rnd), gauss(rnd) * 0.35).normalize(); const L = 0.3 + rnd() * rnd() * 1.2
        rays.push(d.clone().multiplyScalar(1.22), d.clone().multiplyScalar(1.22 + L))
      }
      S.segments(rays, { width: 1, opacity: 0.75 })
      sign(S, 'N', [0, 0, 0.9], { size: 0.5, color: S.theme.bg })
      const spokes = []; const tips = []
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + Math.PI / 2; const c = Math.cos(a); const s = Math.sin(a)
        S.arrow([c * 1.7, s * 1.7, 0], [c * 3.35, s * 3.35, 0], { width: 1.6, head: 0.26 })
        sign(S, 'S', [c * 3.75, s * 3.75, 0], { size: 0.3 }); spokes.push([c, s])
      }
      S.ring(R, { width: 1.6 }).rotation.x = Math.PI / 2; S.ring(R + 0.14, { width: 1.6 }).rotation.x = Math.PI / 2
      const way = (mid, sw, ccw, words, under) => {
        const a0 = mid - sw / 2; const a1 = mid + sw / 2; const r = R + 0.55
        const pts = arc(r, ccw ? a0 : a1, ccw ? a1 : a0, { n: 30 })
        arrowOn(S, pts, { width: 1.6, head: 0.26 })
        arcText(S, words, { r: r + 0.4, a: mid, span: sw * 0.95, size: 0.26, under })
      }
      const P = Math.PI / 180
      way(135 * P, 80 * P, true, 'AROUND', false); way(45 * P, 80 * P, true, 'THE CHANGELESS', false)
      way(-45 * P, 80 * P, false, 'OF EQUAL PRESSURES', true); way(-135 * P, 80 * P, false, 'THE CHANGELESS DIRECTION', true)
      for (const [w, a] of [['EAST', 100], ['WEST', 70], ['EAST', -12], ['WEST', -102], ['EAST', -78], ['WEST', 192]]) sign(S, w, [Math.cos(a * P) * (R - 0.4), Math.sin(a * P) * (R - 0.4), 0], { size: 0.17, color: S.theme.dim })
      sign(S, 'NORTH IS INWARD\nTOWARD GRAVITY', [-4.6, 4.7, 0], { size: 0.28 }); sign(S, 'SOUTH IS OUTWARD\nTOWARD SPACE', [4.6, 4.7, 0], { size: 0.28 })
      sign(S, 'N MEANS\nNORTH  +', [-4.6, -4.7, 0], { size: 0.28 }); sign(S, 'S MEANS\nSOUTH  -', [4.6, -4.7, 0], { size: 0.28 })
      const go = S.flow(48, (u, i, o) => { const [c, s] = spokes[i % 8]; const q = lerp(1.6, 3.3, u); o.set(c * q, s * q, 0) }, { size: 0.1, speed: 0.12 })
      return { update (t, dt) { go.userData.step(dt); dark.scale.setScalar(1 + 0.03 * Math.sin(t * 1.3)) } }
    }
  },
  'ncu-75-77': {
    camera: [2.0, 1.5, 9.4],
    target: [0, 0.2, 0],
    note: ['Two lights share one field, with an equator between them where, Russell says, giving turns into regiving. The dotted loops run both ways.', 'The same drawing is repeated with a woman and a man, and then with solid bars between the lights, as the pair of opposites joined.'],
    figs: [75, 76, 77].map((n) => ({
      v: String(n), t: 'Fig. ' + n,
      build (S) {
        const X = 3.1
        border(S, 8.4, 4.8, { z: -1.6 })
        const pl = S.plane(3.6, 4.4, { opacity: 0.07 }); pl.rotation.y = Math.PI / 2
        S.line([[0, -2.2, 0], [0, 2.2, 0]], { width: 2.4 }); flat(S, 'EQUATOR', { pos: [-0.28, 0, 0], rot: [0, 0, -Math.PI / 2], size: 0.3 })
        const f = field(S, { h: X, ws: [0.8, 1.45, 2.05], turns: 6, dashed: true, width: 1.1, dash: 0.07, gap: 0.09, opacity: 0.85 }); f.rotation.z = -Math.PI / 2
        // arrows on the upper meridian: outer loops run one way, inner the other, reversed in fig. 77
        const dir = n === 77 ? -1 : 1
        for (const [w, d] of [[2.05, -1], [1.45, 1]]) {
          const at = f.userData.at(w, Math.PI)
          for (const [a, b] of [[0.2, 0.38], [0.62, 0.8]]) { const pts = path(14, (u) => at(lerp(a, b, u)).applyEuler(f.rotation)); arrowOn(S, d * dir > 0 ? pts : pts.reverse(), { width: 2.2, head: 0.2 }) }
        }
        const suns = []
        if (n === 76) {
          person(S, { h: 1.9, pos: [-X, -1.1, 0], reach: 1 }); person(S, { h: 2.0, pos: [X, -1.1, 0], reach: -1 })
          for (const x of [-X, X]) { S.glow(2.6, { opacity: 0.5 }).position.set(x, 0, -0.2); dust(S, 260, (i, rnd, o) => { o.set(x + gauss(rnd) * 0.45, gauss(rnd) * 0.8, gauss(rnd) * 0.4); return 0.6 }, { size: 0.04, seed: 3 }) }
        } else {
          suns.push(light(S, [-X, 0, 0], { r: 0.2, seed: 2 }), light(S, [X, 0, 0], { r: 0.2, seed: 5 }))
        }
        if (n === 77) {
          const ds = [[0.5, 0.5], [0.5, -0.5], [-0.5, 0.5], [-0.5, -0.5], [0, 0]]
          for (const [y, z] of ds) S.line([[-X, y * 0.7, z], [X, y * 0.7, z]], { width: z === 0 && y === 0 ? 1.2 : 2.6, opacity: 0.9 })
        }
        return (t) => suns.forEach((q, i) => q.scale.setScalar(1 + 0.1 * Math.sin(t * 1.5 + i * Math.PI)))
      }
    }))
  },
  'ncu-85': {
    camera: [3.2, 1.2, 12.8],
    target: [-0.4, 0.2, 0],
    note: ['The most painterly of the chalk plates: a wave of light breaking, with a sun at its crest and a vortex rolling in the curl.', 'Russell says the whole of creation is in the octave wave. The mother-father units stand polarised at the left, and in the centre the halves marry into one balanced sphere.'],
    build (S) {
      const wave = (s, z, out = vec(0, 0, 0)) => {
        const x0 = lerp(-6.4, 5.4, s); const H = 3.4 * (0.4 + 0.6 * Math.exp(-((z / 3.8) ** 2))); const xc = -0.8 + 0.22 * z; const d = x0 - xc
        const y = H * Math.exp(-((d / (d < 0 ? 3 : 1.15)) ** 2))
        const sea = 0.1 * Math.sin(x0 * 2.6 + z * 1.7) * (1 - Math.min(1, y / 2))
        return out.set(x0 + 0.17 * y * y, y - 1.3 + sea - 0.07 * z, z)
      }
      const Z = path(16, (u) => lerp(-4.4, 4.4, u)); const seg = []
      for (const z of Z) { const p = path(90, (s) => wave(s, z)); for (let k = 0; k < 90; k++) seg.push(p[k], p[k + 1]) }
      for (let j = 1; j < 14; j++) { const s = j / 14; const p = path(28, (u) => wave(s, lerp(-4.4, 4.4, u))); for (let k = 0; k < 28; k++) seg.push(p[k], p[k + 1]) }
      S.segments(seg, { width: 0.9, opacity: 0.38 })
      let top = 0; for (let k = 0; k <= 200; k++) if (wave(k / 200, 0).y > wave(top / 200, 0).y) top = k
            dust(S, 9000, (i, rnd, o) => { wave(rnd(), (rnd() * 2 - 1) * 4.4, o); o.add(vec(gauss(rnd), gauss(rnd), gauss(rnd)).multiplyScalar(0.05)); return clamp((o.y + 1.4) / 4.2) * 0.85 + 0.12 }, { size: 0.035, seed: 8 })
      const foam = S.flow(260, (u, i, o) => { const z = lerp(-4.3, 4.3, ((i * 0.618) % 1)); wave(lerp(0.25, 0.95, u), z, o); o.y += 0.06 }, { size: 0.07, speed: 0.035 })
      const cp = wave(top / 200, 0); const sun = S.sun(0.28); sun.position.copy(cp).add(vec(0.05, 0.1, 0))
      const vor = S.group(); vor.position.set(1.15, 0.75, 0.2); vor.scale.setScalar(0.72); vor.rotation.x = 0.1
      S.line(path(520, (u) => { const a = u * 7 * TAU; const r = 0.15 + 0.85 * Math.sin(Math.PI * u) ** 0.4 * (1 - u * 0.5); return [Math.cos(a) * r, Math.sin(a) * r * 1.1, lerp(-2.1, 2.1, u)] }), { width: 1.6, parent: vor })
      S.line(path(260, (u) => { const a = u * 4 * TAU + 1; const r = 0.1 + 0.55 * Math.sin(Math.PI * u) ** 0.5; return [Math.cos(a) * r, Math.sin(a) * r, lerp(-1.8, 1.8, u)] }), { width: 1.2, opacity: 0.8, parent: vor })
      const spin = (x, y, z, k) => { const g = S.group(); g.position.set(x, y, z); S.line(path(160, (u) => { const a = u * 3.2 * TAU; return [Math.cos(a) * (0.1 + u * k), 0, Math.sin(a) * (0.1 + u * k) * 0.55] }), { width: 1.3, parent: g }); return g }
      const sp = [spin(-1.7, -1.5, 1.3, 1.3), spin(-3.1, -1.9, 2.6, 0.8), spin(3.6, -1.5, 2.0, 1.5)]
      const small = [[-5.0, -2.2, 1.0, 0.22], [-3.9, -0.7, -1.2, 0.14]].map(([x, y, z, r]) => { const s = S.sun(r); s.position.set(x, y, z); return s })
      dust(S, 700, (i, rnd, o) => { o.set(3.6 + gauss(rnd) * 1.4, -1.6 + gauss(rnd) * 0.18, 1.8 + gauss(rnd) * 0.7); return 0.7 }, { size: 0.05, seed: 6 })
      return {
        update (t, dt) {
          foam.userData.step(dt); vor.rotation.z -= dt * 0.5; sp.forEach((g, i) => { g.rotation.y += dt * (0.4 + i * 0.1) })
          sun.scale.setScalar(1 + 0.1 * Math.sin(t * 1.4)); small.forEach((s, i) => s.scale.setScalar(1 + 0.12 * Math.sin(t * 1.7 + i * 2)))
        }
      }
    }
  },
  'ncu-126-130': {
    camera: [1.2, 1.4, 14.6],
    note: ['Russell winds the loops of an electric current into cones that meet point to point at a zero equator. He says the same winding builds solar and stellar systems, and that the outward force unwinds them for the next turn.', 'In Figs. 129 and 130 each side holds two cones with opposite tapers, marked A and B with their signs. Fig. 128 is not on the page.'],
    figs: [
      { v: '126', t: 'Fig. 126', camera: [1.8, 1.3, 10.5], note: 'Two cones wound from the rim inward to a point, meeting at the zero equator, with the turning of the rims marked.', build (S) { const g = loops(S, 'tie'); S.line([[0, -2.4, 0], [0, 2.4, 0]], { width: 1.2, color: S.theme.dim }); flat(S, 'EQUATOR', { pos: [-0.22, 2.9, 0], rot: [0, 0, 0], size: 0.24 }); return (t, dt) => g.userData.step(dt) } },
      { v: '127', t: 'Fig. 127', camera: [1.8, 1.3, 10.5], note: 'One spindle of rings, widest near its middle, with a ring turning at one end and a tight coil at the other.', build (S) { const g = loops(S, 'spindle'); return (t, dt) => g.userData.step(dt) } },
      {
        v: '129', t: 'Fig. 129', note: 'The line drawing of the whole system: four cones crossing at zero, with a ringed globe X at each end. Blue marks minus, red marks plus.',
        build (S) {
          const g = loops(S, 'x', { R: 2, L: 3.4, tint: (s, w) => (s * (w === 'Q' ? 1 : -1) > 0 ? S.tone(2) : S.tone(6)) })
          const run = ends(S, 5.2, { labels: true }); marks(S, 2, 3.4)
          markX(S, 5.2); S.line([[0, -3.4, 0], [0, 4.6, 0]], { width: 1.1, color: S.theme.dim }); flat(S, 'EQUATOR', { pos: [-0.22, 4.2, 0], rot: [0, 0, -Math.PI / 2], size: 0.24 })
          return (t, dt) => { g.userData.step(dt); run.forEach((q) => q.userData.step(dt)) }
        }
      },
      {
        v: '130', t: 'Fig. 130', note: 'The same system as a chalk drawing. The loops crowd toward the equator and the two ends stretch into bright spindles.',
        build (S) {
          const g = loops(S, 'x', { R: 2, L: 3.4, width: 2.6, turns: 14, tint: (s, w) => (s * (w === 'Q' ? 1 : -1) > 0 ? S.tone(2) : S.tone(6)) })
          marks(S, 2, 3.4); spindles(S, 4.9); S.line([[0, -3.4, 0], [0, 3.4, 0]], { width: 1.1, color: S.theme.dim })
          return (t, dt) => g.userData.step(dt)
        }
      }
    ]
  },
  'as-43-44': {
    camera: [1.6, 1.4, 13.5],
    note: ['Atomic Suicide? reprints the same pair of drawings and names what they show: the winding of a current and of the heavens as one cycle of life and death.', 'Charge is the winding in, discharge the unwinding, and the zero equator sits between them.'],
    figs: [
      {
        v: '43', t: 'Fig. 43', camera: [1.6, 1.2, 16.4], target: [0, 1.4, 0],
        build (S) {
          const g = loops(S, 'x', { R: 2, L: 3.4 })
          const run = ends(S, 5.4, { labels: true })
          const a = loops(S, 'tie', { R: 1.0, L: 2.2, turns: 7 }); a.position.set(-3.5, 4.8, 0); const b = loops(S, 'spindle', { R: 1.0, L: 2.2, turns: 6 }); b.position.set(3.4, 4.8, 0)
          S.line([[0, -3.4, 0], [0, 6.4, 0]], { width: 1.2, color: S.theme.dim }); flat(S, 'EQUATOR', { pos: [-0.22, 4.8, 0], rot: [0, 0, -Math.PI / 2], size: 0.26 })
          marks(S, 2, 3.4, { signs: false })
          return (t, dt) => { for (const q of [g, a, b]) q.userData.step(dt); run.forEach((q) => q.userData.step(dt)) }
        }
      },
      {
        v: '44', t: 'Fig. 44', camera: [1.0, 1.1, 14.2],
        build (S) {
          const g = loops(S, 'x', { R: 2, L: 3.4, width: 2.6, turns: 14, tint: (s) => (s < 0 ? S.tone(6) : S.tone(2)) })
          spindles(S, 4.9, false)
          for (const s of [-1, 1]) {
            const arrows = (x0, x1, y, str, k) => { S.arrow([s * x0, y, 0], [s * x1, y - k * 0.3, 0], { width: 2, head: 0.24 }) }
            arrows(3.1, 2.3, 2.5, '', 1); arrows(1.0, 1.8, 2.5, '', 1); arrows(3.0, 3.8, -2.5, '', -1); arrows(2.1, 1.3, -2.5, '', -1)
            text(S, 'DEATH', { pos: [s * 3.2, 3.15, 0], size: 0.34 }); text(S, 'LIFE', { pos: [s * 1.2, 3.1, 0], size: 0.34 })
            text(S, 'DISCHARGE', { pos: [s * 3.9, -3.2, 0], size: 0.28 }); text(S, 'CHARGE', { pos: [s * 1.7, -3.2, 0], size: 0.28 })
          }
          text(S, 'ZERO', { pos: [0, 3.9, 0], size: 0.34 }); text(S, 'ZERO', { pos: [0, -3.2, 0], size: 0.26 })
          text(S, 'BLUE', { pos: [-2.5, -4.3, 0], size: 0.4, color: S.tone(6) }); text(S, 'RED', { pos: [2.5, -4.3, 0], size: 0.4, color: S.tone(2) })
          S.line([[0, -2.8, 0], [0, 3.4, 0]], { width: 1.1, color: S.theme.dim })
          return (t, dt) => g.userData.step(dt)
        }
      }
    ]
  },
  'ncu-158-161': {
    camera: [1.4, 1.0, 11.5],
    note: ['Russell argues that every magnet in nature is a cone, because a pole is a point and the far pole is spread wide. A bar lifts equal weights at both ends and has a straight equator. A cone lifts equally only if one weight is divided, and its equator is curved.', 'Figs. 160 and 161 carry the same idea to a vapour cone and to a pair of poles, where he says the radii curve and the curve reverses beyond the equator.'],
    figs: [
      {
        v: '158', t: 'Fig. 158', camera: [1.6, 1.2, 9.6],
        build (S) {
          S.box([5.8, 0.36, 0.36], { width: 2 }); S.add(new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.36, 0.36), new THREE.MeshBasicMaterial({ color: S.theme.ink, transparent: true, opacity: 0.35 })))
          text(S, 'N', { pos: [-3.3, 0, 0], size: 0.36 }); text(S, 'S', { pos: [3.3, 0, 0], size: 0.36 })
          for (const s of [-1, 1]) { nail(S, s * 2.5, -0.2); text(S, 'NAIL', { pos: [s * 2.5, -2.3, 0], size: 0.26 }) }
          const pl = S.plane(2.6, 4.2, { opacity: 0.08 }); pl.rotation.y = Math.PI / 2
          S.line([[0, -2.1, 0], [0, 2.1, 0]], { width: 2 }); flat(S, 'EQUATOR', { pos: [-0.3, 1.0, 0], rot: [0, 0, -Math.PI / 2], size: 0.3 })
          border(S, 8, 4.8, { z: -1.4 })
        }
      },
      {
        v: '159', t: 'Fig. 159', camera: [1.4, 1.2, 13.2],
        build (S) {
          const A = vec(-3, 0, 0); const rho = 2.7
          cone(S, { apex: [-3, 0, 0], base: [2.7, 0, 0], r: 2.9, rays: 22, rings: 1, shade: 0.05, width: 1.2 })
          const cap = S.add(new THREE.Mesh(new THREE.SphereGeometry(rho, 28, 10, 0, TAU, 0, 0.47), new THREE.MeshBasicMaterial({ color: S.theme.ink, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }))); cap.position.copy(A); cap.rotation.z = -Math.PI / 2
          const seg = []; for (const al of [0.12, 0.24, 0.36, 0.47]) { const p = path(40, (u) => { const w = u * TAU; return vec(A.x + rho * Math.cos(al), rho * Math.sin(al) * Math.cos(w), rho * Math.sin(al) * Math.sin(w)) }); for (let k = 0; k < 40; k++) seg.push(p[k], p[k + 1]) }
          S.segments(seg, { width: 1.1, opacity: 0.8 })
          const arcAt = (r) => (u) => { const al = lerp(0.5, -0.5, u); return [A.x + r * Math.cos(al), r * Math.sin(al), 0.02] }
          S.line(path(30, arcAt(rho)), { width: 3 }); S.line([[A.x + rho * Math.cos(0.5), rho * Math.sin(0.5), 0], [-1.1, 2.9, 0]], { width: 1.2, opacity: 0.8 }); text(S, 'CURVED EQUATOR', { pos: [-1.1, 3.3, 0], size: 0.34 })
          S.line([[-3, 0, 0], [2.7, 0, 0]], { dashed: true, width: 1.2, opacity: 0.8 })
          dust(S, 1500, (i, rnd, o) => { const x = lerp(-2.6, 2.7, rnd() ** 0.8); const r = ((x + 3) / 5.7) * 2.8 * Math.sqrt(rnd()); const w = rnd() * TAU; o.set(x, r * Math.cos(w), r * Math.sin(w)); return 0.3 + 0.7 * ((x + 3) / 5.7) }, { size: 0.045, seed: 5 })
          nail(S, -3, -0.1); text(S, 'NAIL', { pos: [-2.7, -2.5, 0], size: 0.32 }); text(S, 'N', { pos: [-3.45, 0.05, 0], size: 0.38 }); text(S, 'S', { pos: [3.4, 0.9, 0], size: 0.38 })
          dust(S, 160, (i, rnd, o) => { o.set(2.9 + gauss(rnd) * 0.3, -2.1 + gauss(rnd) * 0.25, gauss(rnd) * 0.3); return 0.9 }, { size: 0.06, seed: 2 })
          text(S, 'DIVIDED\nNAIL', { pos: [4.5, -2.6, 0], size: 0.32 }); S.line([[3.3, -2.3, 0], [3.9, -2.5, 0]], { width: 1.2, opacity: 0.8 })
        }
      },
      {
        v: '160', t: 'Fig. 160', camera: [1.4, 1.5, 13.6], target: [0, 0.2, 0],
        build (S) {
          const top = 2.3; const rim = 1.55; const bot = -2.9
          cone(S, { apex: [0, bot, 0], base: [0, top, 0], r: rim, rays: 18, rings: 1, shade: 0.04, width: 1 })
          S.line([[0, bot, 0], [-rim, top + 0.9, 0]], { width: 3 }); S.line([[0, bot, 0], [rim, top + 0.9, 0]], { width: 3 })
          S.line([[-3.6, 1.45, 0], [3.6, 1.45, 0]], { dashed: true, dash: 0.05, gap: 0.12, width: 1.4, opacity: 0.8 })
          dust(S, 1300, (i, rnd, o) => { o.set(gauss(rnd) * 1.5, top + 0.8 + Math.abs(gauss(rnd)) * 0.25, gauss(rnd) * 0.8); return 0.6 }, { size: 0.05, seed: 9 })
          const rise = []
          const src = [[-1.2, -2.85, -1], [0, -2.7, 0], [1.1, -2.85, 1]]
          const rnd = random(11)
          for (const [x0, y0, k] of src) for (let j = 0; j < 5; j++) {
            const dx = (k === 0 ? gauss(rnd) * 0.5 : k * (0.5 + rnd() * 1.2)); const ph = rnd() * TAU; const z = gauss(rnd) * 0.5
            const f = (u) => vec(x0 + dx * u + 0.1 * Math.sin(u * 22 + ph), lerp(y0, top + 0.5, u), z)
            S.line(path(60, f), { width: 1, opacity: 0.75 }); rise.push(f)
          }
          const fl = S.flow(70, (u, i, o) => o.copy(rise[i % rise.length](u)), { size: 0.08, speed: 0.07 })
          const eq = (u) => vec(lerp(-3.2, 3.2, u), bot + 0.2 - 0.02 * lerp(-3.2, 3.2, u) ** 2, 0)
          S.line(path(40, eq), { width: 2.4 }); textOn(S, 'EQUATOR', (u) => eq(lerp(0.15, 0.85, u)).add(vec(0, -0.3, 0)), { size: 0.3 })
          for (const [x, y, r] of [[-1.2, bot + 0.1, 0.28], [1.1, bot + 0.1, 0.28]]) { const m = S.solid(new THREE.SphereGeometry(r, 16, 12), {}); m.position.set(x, y, 0); m.scale.y = 0.7 }
          const cup = S.solid(new THREE.CylinderGeometry(0.2, 0.15, 0.4, 14), {}); cup.position.set(0, bot + 0.3, 0)
          text(S, 'IRON', { pos: [-2.5, bot + 0.45, 0], size: 0.32 }); text(S, 'STONE', { pos: [2.35, bot + 0.2, 0], size: 0.32 }); text(S, 'WATER', { pos: [2.1, bot + 0.75, 0], size: 0.32 })
          S.line([[0.3, bot + 0.45, 0], [1.2, bot + 0.55, 0]], { width: 1.4, opacity: 0.8 })
          text(S, 'VAPOR CLOUD', { pos: [0, top + 0.8, 0.1], size: 0.4, plate: S.theme.bg }); text(S, 'S', { pos: [0, top + 1.6, 0], size: 0.44, plate: S.theme.bg }); text(S, 'N', { pos: [0, bot - 0.75, 0], size: 0.34 })
          text(S, 'A', { pos: [-3.0, 0.9, 0], size: 0.5 }); text(S, 'B', { pos: [3.0, 0.9, 0], size: 0.5 })
          text(S, 'DIVIDED\nWATER', { pos: [0, 0.8, 0], size: 0.34 }); text(S, 'DIVIDED\nIRON', { pos: [-3.0, -1.0, 0], size: 0.3 }); text(S, 'DIVIDED\nSTONE', { pos: [3.0, -0.8, 0], size: 0.3 })
          return (t, dt) => fl.userData.step(dt)
        }
      },
      {
        v: '161', t: 'Fig. 161', camera: [1.4, 1.0, 15.6],
        build (S) {
          const H = 3.5
          const f = field(S, { h: H, ws: [0.9, 1.7, 2.5, 3.3, 4.0], turns: 4, p: 0.7, width: 1.2, opacity: 0.85 })
          const seg = []
          for (const sgn of [1, -1]) for (const r of [0.7, 1.3, 1.9, 2.5, 3.1, 3.7]) for (let k = 0; k < 4; k++) {
            const w = (k / 4) * Math.PI; const p = path(40, (u) => { const th = lerp(-1.05, 1.05, u); const s = Math.sin(th) * r; return vec(s * Math.cos(w), sgn * (H - Math.cos(th) * r), s * Math.sin(w)) })
            for (let q = 0; q < 40; q++) if (p[q].y * sgn > -0.05 && p[q + 1].y * sgn > -0.05) seg.push(p[q], p[q + 1])
          }
          S.segments(seg, { width: 1, opacity: 0.8 })
          S.line([[0, -H, 0], [0, H, 0]], { width: 2.4 }); S.line([[-4.4, 0, 0], [4.4, 0, 0]], { width: 2.4 })
          for (const x of [-4.6, 4.6]) S.line(arc(0.2, 0, TAU, { c: [x, 0, 0], n: 20 }), { width: 1.8 })
          const north = S.sun(0.3); north.position.set(0, -H, 0); S.glow(1.6, { opacity: 0.5 }).position.set(0, -H, 0)
          S.ring(0.35, { width: 2 }).position.set(0, H, 0); S.ring(0.6, { width: 2 }).position.set(0, H, 0)
          for (const m of S.root.children.slice(-2)) m.rotation.x = Math.PI / 2
          text(S, 'N', { pos: [0, -H, 0.4], size: 0.34, color: S.theme.bg })
          arcText(S, 'CURVED EQUATORS', { r: 2.6, c: [0, H, 0], a: -Math.PI / 2, under: true, span: 1.1, size: 0.36 }); arcText(S, 'CURVED EQUATORS\nREVERSED'.split('\n')[0], { r: 2.2, c: [0, -H, 0], a: Math.PI / 2, span: 1.2, size: 0.36 })
          textOn(S, 'CURVED RADII', f.userData.at(2.5, Math.PI), { size: 0.34, at: 0.68 }); textOn(S, 'CURVED RADII REVERSED', f.userData.at(2.5, 0), { size: 0.34, at: 0.35 })
        }
      }
    ]
  },
  'ncu-162-169': {
    camera: [1.6, 1.4, 10.4],
    note: ['A flat lens passes light in straight, parallel rays. Russell says light pressure itself bends lenses, and that a curved lens bends the rays with it.', 'Lenses that flare away from the equator divide a pair, and lenses that bulge toward it unite one. Figs. 168 and 169 carry that into whole globes, one drawn out and one flattened.'],
    figs: [
      {
        v: '162', t: 'Fig. 162',
        build (S) {
          slab(S, { w: 5.8, d: 1.6, t: 0.5 })
          const xs = [-2.4, -1.2, 0, 1.2, 2.4]
          for (const z of [-0.5, 0.5]) xs.forEach((x, i) => { const up = (i + (z > 0 ? 1 : 0)) % 2 === 0; S.arrow([x, up ? -1.9 : 1.9, z], [x, up ? 1.9 : -1.9, z], { width: 1.8, head: 0.26 }) })
          border(S, 8, 4.6, { z: -1.2 })
        }
      },
      {
        v: '163', t: 'Fig. 163',
        build (S) {
          const yy = slab(S, { w: 5.6, d: 1.6, y0: 0.3, c: (x) => 0.75 - 0.1 * x * x, t: 0.5 })
          fan(S, yy, [-2.3, -1.15, 0, 1.15, 2.3], { zs: [-0.5, 0.5], len: 1.15 })
          S.line([[0, -2.2, 0], [0, 2.4, 0]], { width: 1.4, opacity: 0.8 }); border(S, 8, 4.8, { z: -1.2 })
        }
      },
      {
        v: '164', t: 'Fig. 164',
        build (S) {
          const t = slab(S, { w: 5.6, d: 1.6, y0: 1.15, c: (x) => 0.06 * x * x - 0.15, t: 0.4 }); slab(S, { w: 5.6, d: 1.6, t: 0.4 }); const b = slab(S, { w: 5.6, d: 1.6, y0: -1.15, c: (x) => -0.06 * x * x + 0.15, t: 0.4 })
          fan(S, t, [-2.4, -1.2, 0, 1.2, 2.4], { sides: [1], zs: [-0.5, 0.5], len: 1 }); fan(S, b, [-2.4, -1.2, 0, 1.2, 2.4], { sides: [-1], zs: [-0.5, 0.5], len: 1 })
          S.line([[-3.4, 0, 0], [3.4, 0, 0]], { width: 1.2, opacity: 0.7 }); ringO(S, -3.55, 0); ringO(S, 3.55, 0); S.line([[0, -2.4, 0], [0, 2.6, 0]], { width: 1.2, opacity: 0.7 }); border(S, 8, 5.2, { z: -1.2 })
        }
      },
      {
        v: '165', t: 'Fig. 165',
        build (S) {
          const t = slab(S, { w: 5.6, d: 1.6, y0: 1.15, c: (x) => -0.08 * x * x + 0.35, t: 0.4 }); slab(S, { w: 5.6, d: 1.6, t: 0.4 }); const b = slab(S, { w: 5.6, d: 1.6, y0: -1.15, c: (x) => 0.08 * x * x - 0.35, t: 0.4 })
          fan(S, t, [-2.4, -1.2, 0, 1.2, 2.4], { sides: [1], zs: [-0.5, 0.5], len: 1 }); fan(S, b, [-2.4, -1.2, 0, 1.2, 2.4], { sides: [-1], zs: [-0.5, 0.5], len: 1 })
          S.line([[-3.4, 0, 0], [3.4, 0, 0]], { width: 1.2, opacity: 0.7 }); ringO(S, -3.55, 0); ringO(S, 3.55, 0); S.line([[0, -2.4, 0], [0, 2.6, 0]], { width: 1.2, opacity: 0.7 }); border(S, 8, 5.2, { z: -1.2 })
        }
      },
      {
        v: '166', t: 'Fig. 166',
        build (S) {
          const y = slab(S, { w: 5.8, d: 1.6, t: (x) => 0.14 + 0.1 * x * x }); fan(S, y, [-2.5, -1.5, -0.6, 0.6, 1.5, 2.5], { zs: [0], len: 1.1 })
          S.line([[-3.5, 0, 0], [3.5, 0, 0]], { width: 1.2, opacity: 0.7 }); ringO(S, -3.7, 0); ringO(S, 3.7, 0); border(S, 8.2, 4.6, { z: -1.2 })
        }
      },
      {
        v: '167', t: 'Fig. 167',
        build (S) {
          const y = slab(S, { w: 5.8, d: 1.6, t: (x) => Math.max(0.03, 1.0 * (1 - (x / 2.9) ** 2)) }); fan(S, y, [-2.2, -1.3, -0.5, 0.5, 1.3, 2.2], { zs: [0], len: 1.1 })
          S.line([[-3.5, 0, 0], [3.5, 0, 0]], { width: 1.2, opacity: 0.7 }); ringO(S, -3.7, 0); ringO(S, 3.7, 0); border(S, 8.2, 4.6, { z: -1.2 })
        }
      },
      {
        v: '168', t: 'Fig. 168', camera: [1.8, 1.8, 13.2],
        build (S) {
          const a = 2.4; const b = 3.1
          egg(S, a, b, path(9, (u) => lerp(0.3, Math.PI - 0.3, u)))
          field(S, { h: b + 0.4, ws: [a + 0.6, a + 1.2], turns: 4, dashed: true, width: 1.1, dash: 0.08, gap: 0.1, opacity: 0.8 })
          egg2(S, a + 1.2, b + 0.3, 'N', 'S', false)
          S.line([[-a - 1.4, 0, 0], [a + 1.4, 0, 0]], { width: 2 }); ringO(S, -a - 1.6, 0); ringO(S, a + 1.6, 0); ringO(S, 0, 0)
        }
      },
      {
        v: '169', t: 'Fig. 169', camera: [1.8, 1.8, 13.2],
        build (S) {
          const a = 3.3; const b = 2.5
          egg(S, a, b, path(14, (u) => { const q = (u - 0.5) * 2; return Math.PI / 2 + Math.sign(q) * Math.abs(q) ** 1.7 * (Math.PI / 2 - 0.25) }))
          field(S, { h: b + 0.7, ws: [a * 0.55, a * 0.85], turns: 4, dashed: true, width: 1.1, dash: 0.08, gap: 0.1, opacity: 0.8 })
          egg2(S, 0, b + 0.2, 'N', 'S', true)
          S.line([[-a - 1.2, 0, 0], [a + 1.2, 0, 0]], { width: 2 }); ringO(S, -a - 1.4, 0); ringO(S, a + 1.4, 0); ringO(S, 0, 0)
        }
      }
    ]
  },
  'ncu-170-172': {
    camera: [3.2, 2.2, 10.8],
    note: ['Fig. 170 shows the three planes of zero curvature in a sphere of light, which cut it into eight sections. Fig. 171 shows, for him, all other radii bending away from the centre.', 'Fig. 172 is the eclipse corona, drawn out sideways. Russell reads coronas as rings in the making and rings as systems. Turn it to see the lens of light as a disc.'],
    figs: [
      {
        v: '170', t: 'Fig. 170', camera: [3.4, 2.4, 11.2],
        build (S) {
          const H = 3.4
          S.globe(1.15, { lines: 9, opacity: 0.55 }); S.ring(1.15, { width: 2 })
          for (const r of [[0, 0, 0], [Math.PI / 2, 0, 0], [0, 0, Math.PI / 2]]) { const q = S.ring(1.15, { width: 1.4, opacity: 0.8 }); q.rotation.set(...r) }
          const sq = [[-H, -H], [H, -H], [H, H], [-H, H]]
          const xy = sq.map(([x, y]) => [x, y, 0]); const xz = sq.map(([x, z]) => [x, 0, z]); const yz = sq.map(([y, z]) => [0, y, z])
          for (const pts of [xy, xz, yz]) S.line(pts, { closed: true, dashed: true, dash: 0.14, gap: 0.12, width: 1.4 })
          for (const [pts, rot] of [[0, [0, 0, 0]], [1, [Math.PI / 2, 0, 0]], [2, [0, Math.PI / 2, 0]]]) { const pl = S.plane(H * 2, H * 2, { opacity: 0.045 }); pl.rotation.set(...rot) }
          S.line([[-H - 0.6, 0, 0], [H + 0.6, 0, 0], [0, 0, 0], [0, -H - 0.6, 0], [0, H + 0.6, 0], [0, 0, 0], [0, 0, -H - 0.6], [0, 0, H + 0.6]], { dashed: true, dash: 0.1, gap: 0.1, width: 1.1, opacity: 0.8 })
          const ptsN = [[0, 1.5, 0, '1'], [0, 0, -1.5, '2'], [1.5, 0, 0, '3'], [0, -1.5, 0, '4'], [0, 0, 1.5, '5'], [-1.5, 0, 0, '6']]
          for (const [x, y, z, n] of ptsN) text(S, n, { pos: [x, y, z], size: 0.34 })
        }
      },
      {
        v: '171', t: 'Fig. 171', camera: [2.4, 1.6, 14.6],
        build (S) {
          const g = radii(S, { R: 3.4, stretch: 1.6, cut: 15, azim: 4 })
          text(S, 'UNITED\nEQUATOR', { pos: [-4.4, 0.6, 0.3], size: 0.3, plate: S.theme.bg })
          return (t) => { g.rotation.y = 0.35 * Math.sin(t * 0.25) }
        }
      },
      {
        v: '172', t: 'Fig. 172', camera: [0.8, 1.2, 10.2],
        build (S) {
          const g = S.group(); const rnd = random(12)
          const disc = S.add(new THREE.Mesh(new THREE.SphereGeometry(1.3, 40, 28), new THREE.MeshBasicMaterial({ color: S.theme.bg })), g)
          S.ring(1.3, { width: 1.5, opacity: 0.8, parent: g }).rotation.x = Math.PI / 2; void disc
          dust(S, 6000, (i, rnd2, o) => { const d = vec(gauss(rnd2), gauss(rnd2), gauss(rnd2)).normalize(); const eq = 1 - Math.abs(d.y); const q = Math.abs(gauss(rnd2)) * (0.25 + 1.9 * eq * eq); o.copy(d).multiplyScalar(1.38).addScaledVector(d, q).y -= d.y * q * 0.5; o.z *= 0.35; return clamp(0.95 - q * 0.35) }, { size: 0.045, seed: 4, parent: g })
          const sp = []; for (let i = 0; i < 150; i++) { const a = rnd() * TAU; const c = Math.cos(a); const sn = Math.sin(a); const L = 0.25 + (c * c) ** 1.2 * 2.6 * rnd() + rnd() * 0.3; const z = gauss(rnd) * 0.3; sp.push(vec(c * 1.34, sn * 1.2, z), vec(c * (1.34 + L), sn * (1.2 + L * 0.55), z)) }
          S.segments(sp, { width: 1, opacity: 0.85, parent: g })
          text(S, 'CORONAS BECOME RINGS\nAND RINGS BECOME SYSTEMS', { pos: [-1.0, -2.7, 0], size: 0.3 }); border(S, 9.2, 6.4, { z: -1.4 })
          return (t) => { g.rotation.y = 0.5 * Math.sin(t * 0.22) }
        }
      }
    ]
  },
  'ncu-173': {
    camera: [1.2, 0.8, 20],
    target: [0, -1.2, 0],
    note: ['Three tiers read from the top. Russell says nature divides the unity of father and mother into sex-divided pairs, joins them, and so multiplies them again.', 'Top: five pairs, man above and woman below, each in its own field. Middle: the pairs alternate and are joined. Bottom: one sphere with a united equator.'],
    build (S) {
      const dots = []
      const barOf = (L, r, op) => S.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 12), new THREE.MeshBasicMaterial({ color: S.theme.ink, transparent: true, opacity: op })))
      // tier 1: five divided pairs
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 2.6; const y = 3.7
        const f = field(S, { h: 1.0, ws: [0.55, 0.95, 1.15], turns: 5, p: 0.7, width: 1.1, opacity: 0.85 }); f.position.set(x, y, 0)
        barOf(2.0, 0.1, 0.45).position.set(x, y, 0)
        dots.push(light(S, [x, y + 1.0, 0], { r: 0.1, cloud: 120, spread: 0.2, seed: i + 1 }), light(S, [x, y - 1.0, 0], { r: 0.08, cloud: 80, spread: 0.15, seed: i + 9 }))
        text(S, 'MAN', { pos: [x, y + 1.8, 0], size: 0.3 }); text(S, '+', { pos: [x, y + 1.4, 0], size: 0.26 }); text(S, '-', { pos: [x, y - 1.4, 0], size: 0.26 }); text(S, 'WOMAN', { pos: [x, y - 1.8, 0], size: 0.3 })
        if (i < 4) for (const q of [1.0, -1.0]) S.line(arc(0.14, 0, TAU, { c: [x + 1.3, y + q, 0], n: 16 }), { width: 1.4 })
      }
      text(S, 'THIS CURVATURE DIVIDES UNITY INTO PAIRS OF OPPOSITES', { pos: [0, 1.0, 0], size: 0.3, color: S.theme.dim })
      // tier 2: the pairs lean and join
      const pair = (x0, y0, x1, y1, bar) => {
        const dx = x1 - x0; const dy = y1 - y0; const L = Math.hypot(dx, dy); const f = field(S, { h: L / 2, ws: [0.6, 1.0, 1.4], turns: 5, p: 0.7, width: 1.1, opacity: 0.85 })
        f.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); f.rotation.z = -Math.atan2(dx, dy)
        if (bar) { const m = barOf(L, 0.12, 0.45); m.position.copy(f.position); m.rotation.z = f.rotation.z }
        dots.push(light(S, [x0, y0, 0], { r: 0.12, cloud: 120, spread: 0.25, seed: 20 }), light(S, [x1, y1, 0], { r: 0.1, cloud: 120, spread: 0.25, seed: 21 }))
      }
      pair(-4.8, -0.4, -2.4, -2.8, false); pair(0, -0.4, 0, -2.8, true); pair(4.8, -2.8, 2.4, -0.4, false)
      text(S, 'MAN-WOMAN', { pos: [-4.8, 0.2, 0], size: 0.28 }); text(S, 'MAN + WOMAN', { pos: [0.1, 0.1, 0], size: 0.28 })
      text(S, 'MAN-WOMAN ONE', { pos: [0, -3.5, 0], size: 0.34 })
      text(S, 'THIS CURVATURE UNITES PAIRS TO REPRODUCE DIVIDED PAIRS', { pos: [0, -4.2, 0], size: 0.3, color: S.theme.dim })
      // tier 3: one sphere with a united equator
      const cy = -6.7
      const r = radii(S, { R: 4.4, stretch: 1.5, cut: 12, azim: 1, parent: S.group() }); r.parent.position.y = cy; r.parent.scale.set(1, 0.42, 1)
      const ball = S.add(new THREE.Mesh(new THREE.SphereGeometry(1.15, 36, 24), new THREE.MeshBasicMaterial({ color: S.theme.ink, transparent: true, opacity: 0.9 }))); ball.position.y = cy
      arcText(S, 'MAN', { r: 0.62, c: [0, cy, 1.2], a: Math.PI / 2, span: 1.2, size: 0.28, color: S.theme.bg })
      arcText(S, 'WOMAN', { r: 0.7, c: [0, cy, 1.2], a: -Math.PI / 2, under: true, span: 1.5, size: 0.28, color: S.theme.bg })
      text(S, 'N', { pos: [0, cy, 1.2], size: 0.34, color: S.theme.bg })
      text(S, 'UNITED', { pos: [-3.6, cy + 0.5, 0.3], size: 0.34, plate: S.theme.bg }); text(S, 'EQUATOR', { pos: [3.6, cy + 0.5, 0.3], size: 0.34, plate: S.theme.bg })
      text(S, '+', { pos: [0, cy + 1.6, 0], size: 0.4 }); text(S, '-', { pos: [0, cy - 1.6, 0], size: 0.4 }); text(S, 'POLES', { pos: [1.5, cy - 1.7, 0], size: 0.28 })
      border(S, 13.2, 14.6, { z: -0.5, pos: [0, -1.2] })
      return (t) => dots.forEach((s, i) => s.scale.setScalar(1 + 0.1 * Math.sin(t * 1.5 + i)))
    }
  },
  'ncu-174': {
    camera: [1.4, 0.8, 24],
    target: [0, 0, 0],
    note: ['Two bar magnets stand end to end with a sphere at the join. Russell says the curvature that divides pairs must reverse to unite them, so two equators become one and two centres of gravity become one.', 'Solid lines are the curved equators and dashed ones the curved radii. The arrows at the far poles run out at one end and in at the other.'],
    build (S) {
      const yc = 3.5
      // two systems that share the centre: loops from each far pole to the middle, and radii from the middle out
      const mag = (k) => {
        const f = field(S, { h: 3.0, ws: [1.1, 2.2, 3.4, 4.6], turns: 4, p: 0.75, dashed: true, width: 1.1, dash: 0.07, gap: 0.09, opacity: 0.85 }); f.position.y = k * yc
        const s = field(S, { h: 3.0, ws: [1.6, 2.8, 4.0, 5.2], turns: 3, a0: 0.5, p: 0.6, width: 1.1, opacity: 0.7 }); s.position.y = k * yc
        const bar = S.add(new THREE.Mesh(new THREE.BoxGeometry(0.46, 4.2, 0.46), new THREE.MeshBasicMaterial({ color: S.theme.ink, transparent: true, opacity: 0.45 }))); bar.position.y = k * yc
        S.box([0.46, 4.2, 0.46], { width: 1.8 }).position.y = k * yc
        text(S, k > 0 ? 'S' : 'N', { pos: [0, k * (yc + 1.75), 0.35], size: 0.36 }); text(S, k > 0 ? 'N' : 'S', { pos: [0, k * (yc - 1.75), 0.35], size: 0.36 })
        S.line([[-5.4, k * yc, 0], [5.4, k * yc, 0]], { width: 2.2 }); S.line(arc(0.2, 0, TAU, { c: [-5.7, k * yc, 0], n: 20 }), { width: 1.8 })
      }
      mag(1); mag(-1)
      radii(S, { R: 6.2, stretch: 1.0, cut: 13, azim: 2 })
      S.globe(1.15, { lines: 9 })
      S.line([[-5.4, 0, 0], [5.4, 0, 0]], { width: 2.4 }); S.line(arc(0.22, 0, TAU, { c: [-5.7, 0, 0], n: 20 }), { width: 1.8 })
      text(S, 'N', { pos: [0, 0, 1.25], size: 0.4, color: S.theme.bg })
      const lab = (str, x, y) => text(S, str, { pos: [x, y, 0.3], size: 0.36, plate: S.theme.bg })
      lab('EQUATOR\nWHICH DIVIDES', 3.4, yc + 0.7); lab('EQUATOR\nWHICH UNITES', 3.4, 0.7); lab('CURVED\nEQUATORS', 3.2, -1.5); lab('EQUATOR\nWHICH DIVIDES', 3.4, -yc + 0.7); lab('CURVED RADII', -3.4, -5.6)
      for (const [y, k] of [[6.9, 1], [-6.9, -1]]) for (let i = -2; i <= 2; i++) {
        const a = i * 0.5; const c = Math.sin(a); const d = Math.cos(a); const A = [c * 0.45, y + k * d * 0.35, 0]; const B = [c * 1.15, y + k * d * 1.0, 0]
        if (k > 0) S.arrow(A, B, { width: 1.8, head: 0.22 }); else S.arrow(B, A, { width: 1.8, head: 0.22 })
      }
      text(S, "NATURE'S TWO CURVATURE SYSTEMS", { pos: [0, 8.3, 0], size: 0.42 })
      border(S, 12.4, 18.4, { z: -0.5, pos: [0, 0] })
    }
  }
}
