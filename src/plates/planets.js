// Planets and spirals: the rotation, birth and orbits of planets in The Universal One,
// and the spiral figures of The Secret of Light, Part Three.
import { TAU, lerp, clamp, smooth, vec, THREE, path, arc, text, textOn, flat, zero, arrowOn, coil, cone, dust, gauss, nebula, fill, hatch, random, tag, arcText, stars } from './kit.js'

const rad = (d) => d * Math.PI / 180
const tau = TAU
const INK = 'Jost Variable'

// Filled strip between two curves: fn(u) gives [edge a, edge b] in 3D.
function strip (S, fn, n, { color = S.theme.ink, opacity = 1, parent } = {}) {
  const pos = []; const idx = []
  for (let i = 0; i <= n; i++) { const [a, b] = fn(i / n); pos.push(...a, ...b); if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx)
  return S.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: opacity < 1, opacity })), parent)
}

// A globe with its poles. `n` is the angle of the north pole from +X in the picture (90 is straight up);
// `view` opens the equator towards the viewer. Returns the group, with .ax (polar axis group) and .ball.
function body (S, r, { at = [0, 0, 0], n = 90, view = [0, 0], lines = 9, glass = 1, seg = 0, tags = true, ts = 0.24, spin = true, parent } = {}) {
  const g = S.group(parent); g.position.set(...at); g.rotation.set(view[0], view[1], 0)
  const ax = S.group(g); ax.rotation.z = rad(n - 90)
  const ball = S.globe(r, { lines, opacity: glass, parent: ax, geometry: seg ? new THREE.SphereGeometry(1, seg, seg * 0.75) : undefined })
  S.line([[0, -r * 1.4, 0], [0, r * 1.4, 0]], { width: 1.3, parent: ax })
  S.ring(r * 1.003, { width: 1.2, color: S.theme.dim, parent: ax })
  if (tags) { text(S, 'N', { size: ts, pos: [0, r * 1.62, 0], parent: ax }); text(S, 'S', { size: ts, pos: [0, -r * 1.62, 0], parent: ax }) }
  if (spin) arrowOn(S, path(24, (u) => [Math.cos(u * 4.6 + 0.4) * r * 0.42, r * 1.16, Math.sin(u * 4.6 + 0.4) * r * 0.42]), { width: 1.2, head: 0.1, parent: ax })
  g.ax = ax; g.ball = ball
  return g
}

// The magnetic bases (cones about the poles) and the ecliptic (the band about the equator).
function bases (S, ax, r, p, e) {
  for (const s of [1, -1]) {
    if (p > 0) cone(S, { apex: [0, 0, 0], base: [0, s * r * Math.cos(rad(p)), 0], r: r * Math.sin(rad(p)) * 1.02, rays: 10, rings: 1, shade: 0.12, color: S.tone(2), parent: ax })
    if (e > 0) cone(S, { apex: [0, 0, 0], base: [0, s * r * Math.sin(rad(e)), 0], r: r * Math.cos(rad(e)) * 1.02, rays: 12, rings: 1, shade: 0.06, color: S.tone(6), parent: ax })
  }
}

// A log spiral winding in: radius R e^(-k th), th rising anticlockwise. Arm j is the same turned by j pi.
const swirlAt = (o, j, th, f = 1) => {
  const r = o.R * Math.exp(-o.k * th) * f; const a = th + o.ph + j * Math.PI
  return [Math.cos(a) * r, Math.sin(a) * r, -o.dip * Math.exp(-r / 1.25)]
}

// Two black arms winding into a dark disc, a dashed line in the white gap of each, tapering outwards.
function swirl (S, o) {
  const a = -Math.log(o.rOut / o.R) / o.k; const b = Math.log(o.R / o.rIn) / o.k
  const wid = (th) => o.t - (o.t - o.tEnd) * smooth(o.R * 0.8, o.rOut, o.R * Math.exp(-o.k * th))
  const hole = Math.exp(-o.k * Math.PI)
  const gapf = (th) => (1 - wid(th) + hole) / 2; const gap = (j, th, m = 1) => swirlAt(o, j, th, gapf(th) * m)
  for (const j of [0, 1]) {
    strip(S, (u) => { const th = lerp(a, b, u); return [swirlAt(o, j, th, 1), swirlAt(o, j, th, 1 - wid(th))] }, 240)
    S.line(path(160, (u) => gap(j, lerp(0, b, u))), { color: S.theme.bg, width: 1.2, dashed: true, dash: 0.1, gap: 0.07 })
    S.line(path(100, (u) => gap(j, lerp(a, 0, u))), { color: S.theme.dim, width: 1.4, dashed: true, dash: 0.14, gap: 0.09 })
  }
  return { a, b, gap, gapf, rim: (j, th, f = 1.07) => swirlAt(o, j, th, f) }
}

// The sun's edge as a great globe off to the left, with flames curling off its rim.
function limb (S, c, R, { a0 = -0.9, a1 = 0.9, n = 60, seed = 5, z = -3 } = {}) {
  const rnd = random(seed); const o = vec(c[0], c[1], z)
  // plain edge: a heavy limb and fine engraved arcs inside it
  for (let i = 0; i < 7; i++) S.line(arc(R - i * 0.09, a0 - 0.12 + i * 0.015, a1 + 0.12 - i * 0.015, { c: [o.x, o.y, o.z], n: 90 }), { width: i ? 0.9 : 2.2, color: i ? S.theme.dim : S.theme.ink })
  const fl = []
  for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / (n - 1)) + (rnd() - 0.5) * 0.04; const l = 0.15 + rnd() * 0.5; fl.push([o.x + Math.cos(a) * R, o.y + Math.sin(a) * R, o.z], [o.x + Math.cos(a + 0.06) * (R + l), o.y + Math.sin(a + 0.06) * (R + l), o.z]) }
  S.segments(fl, { width: 1.2 })
}

// A wire through control points, coiled over the spans [u0, u1] (0-1 along its length), as the plate draws its lines of force.
function wire (S, pts, spans, { amp = 0.15, freq = 5, color = S.theme.ink, width = 1.5 } = {}) {
  const C = new THREE.CatmullRomCurve3(pts.map((q) => vec(...q))); const N = 360; const out = []
  const len = C.getLength()
  for (let i = 0; i <= N; i++) {
    const u = i / N; const p = C.getPointAt(u); const T = C.getTangentAt(u); const Nn = vec(-T.y, T.x, 0)
    let a = 0; for (const [u0, u1] of spans) a = Math.max(a, smooth(u0, u0 + 0.04, u) * (1 - smooth(u1 - 0.04, u1, u)))
    const w = u * len * freq * TAU / 1.0
    out.push(p.clone().addScaledVector(T, Math.cos(w) * amp * a * 1.4).addScaledVector(Nn, Math.sin(w) * amp * a))
  }
  return S.line(out, { width, color })
}

// Little plus and minus signs over a globe, plus where `plus(p)` holds for the unit position p in the polar frame.
function signs (S, ax, r, plus, { rows = 11, cols = 24, size = 0.07 } = {}) {
  const P = []; const M = []
  for (let i = 1; i < rows; i++) {
    const lat = -Math.PI / 2 + (i / rows) * Math.PI; const n = Math.max(4, Math.round(cols * Math.cos(lat)))
    for (let j = 0; j < n; j++) {
      const lon = (j / n) * TAU + (i % 2) * 0.1; const p = vec(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon))
      const e = vec(-Math.sin(lon), 0, Math.cos(lon)); const q = vec(0, 1, 0).sub(p.clone().multiplyScalar(p.y)).normalize().multiplyScalar(Math.abs(p.y) > 0.98 ? 0 : 1)
      const c = p.clone().multiplyScalar(r * 1.006)
      const add = (to, d) => to.push(c.clone().addScaledVector(d, -size).toArray(), c.clone().addScaledVector(d, size).toArray())
      if (plus(p)) { add(P, e); add(P, q) } else add(M, e)
    }
  }
  S.segments(P, { color: S.tone(2), width: 1.1, parent: ax }); S.segments(M, { color: S.tone(6), width: 1.1, parent: ax })
}

// A spiral galaxy of points lying in its local XZ plane, with a dark lane through its middle.
function galaxy (S, { r = 3.2, n = 7000, sense = 1, lane = 0.05, turns = 0.9, seed = 3, size = 0.04, parent } = {}) {
  const g = S.group(parent)
  dust(S, n, (i, rnd, o) => {
    if (i < n * 0.42) { const q = Math.abs(gauss(rnd)) * r * 0.1; const a = rnd() * TAU; const y = gauss(rnd) * r * 0.03; o.set(Math.cos(a) * q, y + (y < 0 ? -1 : 1) * lane * r * 0.4, Math.sin(a) * q); return 1 - q / (r * 0.4) }
    const u = rnd() ** 0.7; const a = sense * u * turns * TAU + (rnd() < 0.5 ? 0 : Math.PI); const q = r * (0.1 + 0.9 * u); const w = r * (0.03 + 0.07 * u); const y = gauss(rnd) * r * 0.012
    o.set(Math.cos(a) * q + gauss(rnd) * w, y + (y < 0 ? -1 : 1) * lane * r * 0.25 * (1 - u), Math.sin(a) * q + gauss(rnd) * w); return (1 - u * 0.6) * (0.4 + rnd() * 0.6)
  }, { size, seed, parent: g })
  dust(S, 36, (i, rnd, o) => { const u = 0.2 + rnd() * 0.8; const a = sense * u * turns * TAU + (rnd() < 0.5 ? 0 : Math.PI); o.set(Math.cos(a) * r * u, 0, Math.sin(a) * r * u); return 1 }, { size: 0.09, seed: seed + 5, parent: g })
  return g
}

// ---------------------------------------------------------------- the plates
export default {
  // ----------------------------------------------------------------------- u1-235
  'u1-235': {
    camera: [1.5, 1, 17], target: [0, -0.2, 0], fov: 38,
    note: ['Russell shows a planet turning its poles over in the course of its life. In the first four stages the magnetic bases (red cones) and the ecliptic (blue cone) shrink to nothing; in the last four they grow again and meet.', 'The lower half places Jupiter, Neptune and Uranus on that sequence, with the satellite rings tipping with each planet. Turn the drawing to see the cones as cones.'],
    controls: [{ k: 'show', type: 'choice', label: 'Show', value: 'all', options: [{ v: 'all', t: 'All' }, { v: 'stages', t: 'Eight stages' }, { v: 'planets', t: 'Three planets' }] }],
    build (S) {
      const top = S.group(); const low = S.group(); const balls = []
      // north pole angle, polar half angle, ecliptic half angle for each stage
      const N = [135, 122, 108, 90, 72, 58, 0, -48]; const P = [34, 26, 14, 0, 12, 24, 38, 46]; const E = [44, 34, 20, 0, 10, 22, 38, 46]
      for (let i = 0; i < 8; i++) {
        const x = -4.7 + (i % 4) * 3.1; const y = i < 4 ? 3.3 : 0.55; const r = 0.78
        const b = body(S, r, { at: [x, y, 0], n: N[i], view: [0.25, 0.35], lines: 7, glass: 0.5, ts: 0.2, parent: top })
        bases(S, b.ax, r, P[i], E[i]); balls.push(b.ball)
        text(S, String(i + 1), { size: 0.3, pos: [x - 0.95, y - 0.95, 0.2], weight: 600, parent: top })
        // red arrows for charge, blue for discharge, as X and XX in the plate
        const c = i < 4 ? S.tone(2) : S.tone(6)
        for (const s of [-1, 1]) arrowOn(S, [[x + s * 1.55, y, 0], [x + s * 1.1, y, 0]].map((q) => (i < 4 ? q : [q[0] + s * 0.0, q[1], 0])), { width: 1.5, head: 0.13, color: c, parent: top })
      }
      for (const [i, w] of [[4, 'EARTH'], [6, 'URANUS'], [7, 'NEPTUNE']]) text(S, w, { size: 0.19, pos: [-4.7 + (i % 4) * 3.1 + 0.2, (i < 4 ? 3.3 : 0.55) - 1.25, 0.2], color: S.theme.dim, plate: S.theme.bg, parent: top })
      text(S, 'CHARGE', { size: 0.42, pos: [-1.2, 4.95, 0], parent: top }); arrowOn(S, [[0.2, 4.95, 0], [1.1, 4.95, 0]], { head: 0.14, parent: top })
      text(S, 'MAXIMUM CHARGE', { size: 0.2, pos: [4.6, 4.95, 0], color: S.theme.dim, parent: top })
      text(S, 'DISCHARGE', { size: 0.42, pos: [-0.2, -1.15, 0], parent: top }); arrowOn(S, [[1.4, -1.15, 0], [2.3, -1.15, 0]], { head: 0.14, parent: top })
      arrowOn(S, [[-6.15, 3.3, 0], [-6.7, 3.3, 0]], { head: 0.13, parent: top }); text(S, 'EAST TO SUN', { size: 0.17, pos: [-6.5, 3.62, 0], parent: top })
      // the three planets
      const moons = []
      const ringed = (b, radii, dashed, n0 = 0) => radii.map((q, i) => {
        S.ring(q, { width: 1.1, dashed: true, dash: 0.12, gap: 0.09, parent: b.ax })
        const m = S.solid(new THREE.SphereGeometry(0.07 + i * 0.012, 14, 10), { parent: b.ax }); moons.push({ m, q, a: n0 + i * 1.4, s: 0.5 / q }); return m
      })
      const J = body(S, 1.0, { at: [-4.5, -3.3, 0], n: 84, view: [0.5, 0], lines: 9, parent: low }); ringed(J, [1.4, 1.7, 2.0, 2.3], true)
      text(S, 'WEST TO NEGATIVE', { size: 0.18, pos: [-1.15, -2.0, 0], plate: S.theme.bg, parent: low }); text(S, 'DISCHARGE OF RADIATION', { size: 0.15, pos: [-1.05, -2.25, 0], color: S.theme.dim, plate: S.theme.bg, parent: low })
      text(S, 'EAST TO POSITIVE', { size: 0.18, pos: [-6.0, -5.4, 0], parent: low }); text(S, 'CHARGE OF GRAVITATION', { size: 0.15, pos: [-5.7, -5.65, 0], color: S.theme.dim, parent: low })
      const Ne = body(S, 0.9, { at: [0.2, -3.2, 0], n: -45, view: [0.1, 0.7], lines: 9, parent: low }); ringed(Ne, [1.5], true)
      text(S, "NEPTUNE'S SATELLITES", { size: 0.17, pos: [1.35, -1.5, 0], plate: S.theme.bg, parent: low })
      const U = body(S, 1.0, { at: [4.7, -3.3, 0], n: -8, view: [0.15, 0.85], lines: 9, parent: low }); ringed(U, [1.4, 1.7, 2.0, 2.3], true, 1)
      text(S, 'EAST TO REGENERATION', { size: 0.15, pos: [3.3, -5.5, 0], plate: S.theme.bg, parent: low }); text(S, 'WEST TO DEGENERATION', { size: 0.15, pos: [5.9, -1.5, 0], plate: S.theme.bg, parent: low })
      const key = S.group(low); key.position.set(-0.6, -5.3, 0)
      S.line([[-1.4, 0.3], [1.4, 0.3], [1.4, -0.3], [-1.4, -0.3]].map((q) => [...q, 0]), { closed: true, width: 1.2, parent: key })
      text(S, 'X CHARGE   XX DISCHARGE', { size: 0.15, pos: [0, 0, 0], parent: key })
      let up = 0; let down = 0; let upTo = 0; let downTo = 0
      return {
        set (k, v) { if (k === 'show') { top.visible = v !== 'planets'; low.visible = v !== 'stages'; downTo = v === 'stages' ? -2.2 : 0; upTo = v === 'planets' ? 3.2 : 0 } },
        update (t, dt) {
          down = S.ease(down, downTo, dt, 4); up = S.ease(up, upTo, dt, 4); top.position.y = down; low.position.y = up
          balls.forEach((b) => { b.rotation.y += dt * 0.5 })
          moons.forEach((o) => { o.a += dt * o.s; o.m.position.set(Math.cos(o.a) * o.q, 0, Math.sin(o.a) * o.q) })
        }
      }
    }
  },
  // ----------------------------------------------------------------------- u1-237
  'u1-237': {
    camera: [1.7, -1.1, 10.9], target: [0.1, -0.05, 0],
    note: ['Two spirals of one hand, wound the same way. Russell says the black arm pulls inward from within a mass and slows its rotation, while the dashed arm thrusts outward and speeds it.', 'Here the disc is a shallow funnel: the pull winds down into the centre, and the thrust is what comes back out. Red points go in, blue points go out.'],
    build (S) {
      // the plate's own pixels, centred on the disc; the whole drawing sinks towards the middle
      const k = 165; const R = 225 / k; const deep = (r) => -1.5 * Math.exp(-r / 0.8)
      const at = (x, y, up = 0) => { const X = (x - 650) / k; const Y = (700 - y) / k; return vec(X, Y, deep(Math.hypot(X, Y)) + up) }
      const curve = (pts) => { const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => at(x, y))); return (u, d = 0) => { const q = c.getPoint(u); const r = Math.hypot(q.x, q.y); const m = (r + d) / r; q.x *= m; q.y *= m; q.z = deep(r + d); return q } }
      const pullA = curve([[405, 120], [300, 215], [205, 370], [158, 540], [170, 700], [240, 850], [380, 980], [560, 1037], [730, 990], [830, 890], [860, 780]])
      const pullB = curve([[940, 1290], [1060, 1140], [1110, 960], [1105, 790], [1040, 610], [930, 490], [750, 425], [600, 455], [510, 530], [468, 610]])
      const pushA = curve([[560, 915], [430, 830], [360, 700], [352, 590], [390, 440], [520, 310], [700, 240], [880, 250], [1080, 340], [1200, 440], [1270, 520]])
      const pushB = curve([[680, 488], [800, 510], [900, 590], [970, 710], [965, 850], [900, 1000], [780, 1130], [640, 1215], [500, 1260], [400, 1272]])
      for (let i = 0; i < 24; i++) strip(S, (u) => [0, 1].map((q) => { const r = R * (i + q) / 24; const w = u * TAU; return [Math.cos(w) * r, Math.sin(w) * r, deep(r) - 0.03] }), 72)
      for (const f of [pullA, pullB]) for (let i = 0; i < 6; i++) S.line(path(24, (u) => f((i + u) / 6)), { width: 10 - i })
      for (const f of [pushA, pushB]) S.line(path(120, (u) => f(u)), { width: 1.8, dashed: true, dash: 0.09, gap: 0.06 })
      for (const f of [pullA, pullB]) arrowOn(S, path(6, (u) => f(lerp(0.95, 1, u))), { width: 5, head: 0.34 })
      for (const f of [pushA, pushB]) arrowOn(S, path(6, (u) => f(lerp(0.97, 1, u))), { width: 1.8, head: 0.28 })
      // inside the disc the same four lines wind on to the centre, halving their distance at every turn
      const wind = (a0) => (u, up = 0.02) => { const w = u * 5 * TAU; const r = R * 0.97 * 2 ** (-w / TAU); return vec(Math.cos(a0 + w) * r, Math.sin(a0 + w) * r, deep(r) + up) }
      const inA = wind(-0.36); const inB = wind(2.68); const outA = wind(-1.97); const outB = wind(1.43)
      for (const f of [inA, inB]) S.line(path(420, (u) => f(u)), { color: S.theme.bg, width: 3.2 })
      for (const f of [outA, outB]) S.line(path(420, (u) => f(u)), { color: S.theme.bg, width: 1.8, dashed: true, dash: 0.06, gap: 0.045 })
      text(S, 'EXPLAINING ACCELERATION & DECELERATION OF ROTATION', { size: 0.26, pos: [0, 3.95, 0], weight: 500 })
      const along = (str, f, u0, u1, d, o = {}) => textOn(S, str, (u) => f(lerp(u0, u1, u), d), { size: 0.17, ...o })
      along('THE ATTRACTIVE PULL OF GRAVITATION', pullA, 0.3, 0.86, 0.26, { size: 0.29, weight: 500 })
      along('THE GRAVITATIVE PULL FROM WITHIN A MASS', pullB, 0.9, 0.2, 0.16)
      along('THE RADIATIVE PUSH FROM WITHIN A MASS', pushA, 0.4, 0.95, 0.16)
      along('THE REPELLENT THRUST OF RADIATION', pushB, 1, 0.38, -0.24, { size: 0.27, weight: 500 })
      along('THE EXPANSION THRUST', pushB, 0.85, 0.35, 0.16)
      for (const [f, u0, u1, d, c] of [[pullA, 0.08, 0.3, 0.14, 2], [pullA, 0.86, 0.95, 0.16, 2], [pullB, 0.2, 0.46, -0.16, 2], [pushA, 0.3, 0.4, 0.15, 6], [pushB, 0.16, 0.36, -0.16, 6]]) arrowOn(S, path(16, (u) => f(lerp(u0, u1, u), d)), { width: 1.4, head: 0.17, color: S.tone(c) })
      const go = (f, g, back) => S.flow(9, (u, i, p) => { const v = back ? 1 - u : u; p.copy(v < 0.5 ? f(back ? 1 - v * 2 : v * 2) : g(v * 2 - 1, 0.05)); p.z += 0.05 }, { size: 0.13, speed: 0.035, color: S.tone(back ? 6 : 2) })
      const all = [go(pullA, inA), go(pullB, inB), go(pushA, outA, true), go(pushB, outB, true)]
      return (t, dt) => { for (const f of all) f.userData.step(dt) }
    }
  },
  // ----------------------------------------------------------------------- sl-16
  'sl-16': {
    camera: [2.2, -1.6, 10.5],
    note: ['The same pair of forces in a circle. For Russell, gravitation winds inward and radiation unwinds outward, each becoming the other in turn.', 'The two broad arms are the pull and the thrust; the disc is dished so the winding sinks to the centre. Points run in along one arm and out along the other.'],
    build (S) {
      const o = { R: 2.0, k: 0.13, rIn: 0.07, rOut: 3.4, ph: 7.4, dip: 1.1, t: 0.2, tEnd: 0.2 }
      const w = swirl(S, o); const { a, b } = w
      for (const r of [3.78, 3.95]) S.line(arc(r, 0, TAU, { n: 120 }), { width: 1.6 })
      const on = (j, t0, t1, f) => (u) => swirlAt(o, j, lerp(t0, t1, u), f)
      textOn(S, 'PULL OF GRAVITATION', on(0, -3.4, -1.2, 1.12), { size: 0.24, at: 0.5, weight: 600 })
      textOn(S, 'THRUST OF RADIATION', on(1, -1.5, -3.3, 1.13), { size: 0.24, at: 0.5, weight: 600 })
      for (const j of [0, 1]) {
        arrowOn(S, path(20, (u) => swirlAt(o, j, lerp(-3.7, -3.0, u), 1.1)), { width: 1.4, head: 0.2, color: S.tone(2) })
        arrowOn(S, path(20, (u) => w.gap(j, lerp(-1.6, -2.4, u))), { width: 1.4, head: 0.2, color: S.tone(6) })
      }
      const pull = S.flow(24, (u, i, p) => { const q = swirlAt(o, i % 2, lerp(a, b * 0.8, u), 0.96); p.set(q[0], q[1], q[2] + 0.04) }, { size: 0.13, speed: 0.04, color: S.tone(2) })
      const push = S.flow(24, (u, i, p) => { const q = w.gap(i % 2, lerp(b * 0.7, a, u)); p.set(q[0], q[1], q[2] + 0.04) }, { size: 0.11, speed: 0.045, color: S.tone(6) })
      return (t, dt) => { pull.userData.step(dt); push.userData.step(dt) }
    }
  },
  // ----------------------------------------------------------------------- u1-239
  'u1-239': {
    camera: [1.4, 0.2, 14], target: [0.2, -0.2, 0],
    note: ['Russell follows Jupiter and Mercury from their births at the sun. In youth contraction dominates and the north pole faces the parent; later expansion takes over and the south pole faces it.', 'The wedge below is the solar ecliptic, the plane in which he says every planet ends. The circles at the foot compare the planets by his figures. Turn the drawing to see the paths lie behind the spheres.'],
    build (S) {
      const X = (px) => (px - 800) / 160; const Y = (py) => (1085 - py) / 160; const P = (px, py, z = 0) => [X(px), Y(py), z]
      const U = (n) => n / 160
      // the sun's limb, a great globe off to the left, with flames along its edge
      limb(S, [X(-617), Y(700)], 5.2, { seed: 5 })
      flat(S, 'THE SUN', { pos: [X(120), Y(480), 0.1], rot: [0, 0, Math.PI / 2], size: 0.4, weight: 500 })
      S.line([P(215, 610), P(1500, 610)], { width: 1.2 }); text(S, 'SOLAR EQUATOR', { size: 0.2, pos: [X(1350), Y(588), 0.1] })
      // Jupiter: contraction first, then expansion; the north pole turns away from the sun
      const jx = [310, 495, 665, 845, 1005, 1160, 1305, 1462]; const jy = [440, 468, 518, 570, 625, 668, 712, 770]; const jr = [60, 52, 46, 42, 36, 40, 48, 58]
      const nn = [138, 126, 112, 100, 84, 68, 54, 40]; const kids = []
      jx.forEach((x, i) => {
        const r = U(jr[i]); const c = P(x, jy[i]); const b = body(S, r, { at: c, n: nn[i], view: [0.3, 0.3], lines: 8, seg: 28, ts: 0.2, spin: false }); kids.push(b.ball)
        const k = i < 4 ? 1 - i * 0.2 : (i - 3) * 0.17; const ray = []
        for (let q = 0; q < 14; q++) { const a = (q / 14) * TAU; ray.push([c[0] + Math.cos(a) * r * 1.25, c[1] + Math.sin(a) * r * 1.25, 0], [c[0] + Math.cos(a) * r * (1.25 + 0.4 * k), c[1] + Math.sin(a) * r * (1.25 + 0.4 * k), 0]) }
        S.segments(ray, { width: 1, opacity: 0.8, color: i < 4 ? S.tone(2) : S.tone(6) })
      })
      for (let i = 0; i < 7; i++) arrowOn(S, [P(jx[i] + jr[i] * 1.5 + 30, jy[i] + 8), P(jx[i + 1] - jr[i + 1] * 1.5 - 30, jy[i + 1] - 8)], { width: 1, head: 0.11, dashed: true, dash: 0.08, gap: 0.06 })
      text(S, 'THE BIRTH OF JUPITER', { size: 0.2, pos: [X(470), Y(330), 0.2] }); text(S, 'YOUTH: CONTRACTION PRESSURE', { size: 0.2, pos: [X(800), Y(395), 0.2], color: S.tone(2) })
      text(S, 'SENESCENCE: EXPANSION PRESSURE', { size: 0.2, pos: [X(1030), Y(835), 0.2], color: S.tone(6) })
      text(S, 'THE EARLY LIFE HISTORY OF A PLANET FROM BIRTH', { size: 0.32, pos: [X(810), Y(275), 0], weight: 500 })
      // Mercury's and the Earth's paths nearer the sun, with the small poled spheres
      const mx = [300, 395, 480, 545, 612]; const my = [780, 745, 700, 640, 607]; const mr = [30, 25, 20, 15, 12]
      mx.forEach((x, i) => body(S, U(mr[i]), { at: P(x, my[i], -0.3), n: [120, 110, 100, 92, 90][i], lines: 5, seg: 20, tags: false, spin: false }))
      const dash = { width: 1.2, dashed: true, dash: 0.12, gap: 0.08 }
      S.line([P(215, 740, -0.3), P(330, 700, -0.3), P(470, 650, -0.3), P(560, 612, -0.3), P(640, 612, -0.3), P(900, 690, -0.3), P(1300, 800, -0.3), P(1500, 870, -0.3)], { ...dash, color: S.theme.dim })
      S.line([P(300, 790, -0.3), P(460, 720, -0.3), P(610, 610, -0.3), P(700, 640, -0.3), P(1000, 700, -0.3), P(1300, 760, -0.3), P(1500, 800, -0.3)], dash)
      body(S, U(18), { at: P(1300, 805, -0.3), n: 60, lines: 4, seg: 18, tags: false, spin: false })
      text(S, "MERCURY'S PATH", { size: 0.2, pos: [X(1010), Y(700), 0.2], plate: S.theme.bg }); text(S, "EARTH'S PATH", { size: 0.2, pos: [X(1180), Y(755), 0.2], plate: S.theme.bg })
      text(S, 'THE BIRTH OF MERCURY', { size: 0.2, pos: [X(520), Y(860), 0.2] }); text(S, "EARTH'S PRESENT POSITION", { size: 0.2, pos: [X(1330), Y(905), 0.2] })
      // the solar ecliptic, a wedge opening from the sun
      const c = P(330, 1125); const top = P(1495, 975); const bot = P(1495, 1335)
      hatch(S, [c, top, bot], { gap: 0.09, angle: Math.PI / 2, opacity: 0.7 })
      S.line([c, top, bot], { closed: true, width: 1.4 }); S.line([P(130, 1125), P(1495, 1125)], { width: 1, dashed: true, dash: 0.12, gap: 0.07 })
      const sb = body(S, U(125), { at: P(320, 1125, 0.1), n: 90, lines: 14, seg: 40, ts: 0.2, spin: false }); bases(S, sb.ax, U(125), 8, 14)
      const wx = [455, 520, 580, 640, 700, 770, 850, 930, 1040, 1130, 1215, 1290, 1375, 1450]; const wr = [5, 6, 6, 7, 8, 9, 10, 12, 14, 18, 26, 34, 40, 46]
      wx.forEach((x, i) => body(S, U(wr[i]), { at: P(x, 1125 + 0.18 * (x - 330) - wr[i] * 1.05, 0.1), n: 90 - i * 3, lines: 5, seg: 20, tags: false, spin: false }))
      text(S, 'EQUATOR OF SUN IS ITS ULTIMATE ECLIPTIC PLANE', { size: 0.2, pos: [X(900), Y(1128), 0.2], plate: S.theme.bg })
      text(S, '16° EXPANSION AREA OF THE SOLAR ECLIPTIC', { size: 0.17, pos: [X(1300), Y(1040), 0.2], plate: S.theme.bg })
      text(S, 'THE PATHS OF MERCURY AND JUPITER', { size: 0.3, pos: [X(780), Y(1315), 0], weight: 500 })
      // relative sizes at the foot
      body(S, U(170), { at: P(335, 1685, 0), n: 90, lines: 20, seg: 48, tags: false, spin: false })
      ;[['MERCURY 3 030 MILES', 1535, 6], ['VENUS 7 700 MILES', 1612, 12], ['EARTH 7 917 MILES', 1690, 15], ['JUPITER 86 500 MILES', 1790, 0]].forEach(([w, y, r]) => { if (r) body(S, U(r), { at: P(542, y), n: 80, lines: 4, seg: 18, tags: false, spin: false }); text(S, w, { size: 0.2, pos: [X(r ? 790 : 780), Y(y), 0.2] }) })
      ;[['EARTH', 1195, 1560, 78], ['MERCURY', 1065, 1700, 90], ['VENUS', 1290, 1745, 118]].forEach(([w, x, y, r]) => { S.line(arc(U(r), 0, TAU, { c: P(x, y), n: 64 }), { width: 1.5 }); text(S, w, { size: 0.22, pos: [X(x), Y(y) + 0.1, 0.1], weight: 500 }) })
      text(S, 'RELATIVE MASSES OF MERCURY, VENUS, EARTH & JUPITER', { size: 0.3, pos: [X(800), Y(1895), 0], weight: 500 })
      return (t, dt) => { kids.forEach((b) => { b.rotation.y += dt * 0.4 }) }
    }
  },
  // ----------------------------------------------------------------------- u1-241
  'u1-241': {
    camera: [1.4, 0.2, 13.4], target: [0.2, -0.1, 0],
    note: ['The sun discharges, and the planets take that discharge up as charge. Russell shows four ages of one planet: youth, maturity, decline and age, each turned differently to the sun.', 'Red plus signs mark the generating side and blue minus signs the radiating side. In youth the plus side is wide, at maturity the two halves are equal, and in age the minus side takes over.'],
    build (S) {
      const X = (px) => (px - 850) / 170; const Y = (py) => (1030 - py) / 170; const Pt = (px, py, z = 0) => [X(px), Y(py), z]; const R = 0.9
      limb(S, [X(-760), Y(1040)], 5.2 + 0.3, { a0: -0.95, a1: 0.95 })
      flat(S, 'THE SUN', { pos: [X(215), Y(520), 0.1], rot: [0, 0, Math.PI / 2], size: 0.42, weight: 600 })
      flat(S, 'THE SUN', { pos: [X(215), Y(1350), 0.1], rot: [0, 0, Math.PI / 2], size: 0.42, weight: 600 })
      const sets = [
        { x: 700, y: 610, n: 135, plus: (p) => p.y > -0.3 },
        { x: 1255, y: 610, n: 90, plus: (p) => p.x < 0 },
        { x: 705, y: 1400, n: 40, plus: (p) => p.y < 0.3 },
        { x: 1250, y: 1400, n: -40, plus: (p) => p.y < -0.1 }
      ]
      const spin = sets.map((o) => {
        const b = body(S, R, { at: Pt(o.x, o.y), n: o.n, view: [0.35, 0.15], lines: 30, seg: 48, tags: false, spin: false })
        S.ring(R * 1.02, { width: 2.6, parent: b.ax }); signs(S, b.ball, 1, o.plus)
        arrowOn(S, path(30, (u) => [Math.cos(0.3 + u * 1.7) * R * 1.12, 0, Math.sin(0.3 + u * 1.7) * R * 1.12]), { width: 1.6, head: 0.12, parent: b.ax })
        return b.ball
      })
      const L = (w, x, y, o = {}) => text(S, w, { size: 0.22, pos: [X(x), Y(y), 0.2], ...o })
      L('YOUTH', 760, 365, { size: 0.36, weight: 500 }); L('MATURITY', 1270, 378, { size: 0.36, weight: 500 }); L('EQUILIBRIUM', 1270, 418, { size: 0.19 })
      L('DECLINATION', 950, 1155, { size: 0.36, weight: 500 }); L('AGE', 1245, 1140, { size: 0.36, weight: 500 })
      L('+ N', 495, 505, { size: 0.2 }); L('PREPONDERANT MALE', 500, 545, { size: 0.14 }); L('S -', 820, 785, { size: 0.2 }); L('MINUS FEMALE', 840, 815, { size: 0.14 })
      L('N', 1260, 462, { size: 0.2 }); L('S', 1255, 835, { size: 0.2 }); L('BI-SEXUAL POSITION', 1270, 910, { size: 0.14 })
      L('N -', 870, 1260, { size: 0.2 }); L('+ S', 520, 1490, { size: 0.2 }); L('PREPONDERANT FEMALE', 520, 1530, { size: 0.14 })
      L('+ S', 1090, 1250, { size: 0.2 }); L('N -', 1380, 1495, { size: 0.2 })
      L('THE LAW: THAT WHICH IS GENERATED MUST BE RADIATED', 830, 258, { size: 0.3, weight: 500 })
      L('PLANETS CHARGE FROM SOLAR DISCHARGE', 920, 985, { size: 0.3, weight: 500, plate: S.theme.bg })
      L('THE SUN IS A GENERATOR, THE PLANETS ARE REGENERATORS', 790, 1795, { size: 0.28, weight: 500 })
      const w = (pts, spans) => wire(S, pts.map(([px, py]) => Pt(px, py)), spans)
      w([[255, 430], [330, 385], [430, 370], [560, 400], [640, 470]], [[0.3, 0.85]])
      w([[790, 475], [850, 420], [1000, 425], [1130, 450], [1255, 480]], [[0.3, 0.85]])
      w([[255, 815], [330, 835], [470, 820], [620, 810], [780, 780]], [[0.2, 0.7]])
      w([[260, 905], [350, 915], [480, 925], [650, 905], [900, 905], [1050, 875], [1150, 850], [1255, 815]], [[0.1, 0.35], [0.55, 0.9]])
      w([[260, 1150], [420, 1085], [700, 1075], [950, 1100], [1250, 1110], [1460, 1190], [1470, 1330], [1390, 1380]], [[0.15, 0.5], [0.8, 0.9]])
      w([[260, 1225], [420, 1195], [700, 1185], [880, 1200], [900, 1260]], [[0.2, 0.7]])
      w([[260, 1505], [350, 1485], [480, 1470], [540, 1450]], [[0.3, 0.8]])
      w([[260, 1570], [400, 1645], [520, 1710], [700, 1765], [850, 1710], [950, 1640], [1000, 1520], [1090, 1460], [1100, 1420]], [[0.1, 0.45], [0.5, 0.65]])
      return (t, dt) => { spin.forEach((b) => { b.rotation.y += dt * 0.45 }) }
    }
  },
  // ----------------------------------------------------------------------- u1-249
  'u1-249': {
    camera: [1.2, 4.8, 12.5], target: [0, 0.3, 0],
    note: ['The planets travel in the wave cone of the sun, which Russell draws with north at the apex and south round the base. A planet like Mercury runs in a plane inclined to the cone axis; Venus and the Earth run more nearly parallel to its base.', 'Because the sun sits off the axis, the orbits are ellipses with a near point (A, B) and a far point (AA, BB). The two bodies move on slowly, quicker near the sun.'],
    build (S) {
      const H = 3.6; const Bt = -2.2; const RB = 4.3; const yz = -0.5; const rz = RB * (H - yz) / (H - Bt)
      cone(S, { apex: [0, H, 0], base: [0, Bt, 0], r: RB, rays: 64, rings: 1, shade: 0.04, width: 1 })
      S.line([[0, H + 0.1, 0], [0, yz, 0]], { width: 1.6 }); arrowOn(S, [[0, H - 0.7, 0], [0, H, 0]], { head: 0.2 })
      text(S, 'NORTH', { size: 0.42, pos: [0, H + 0.45, 0], weight: 500 })
      flat(S, 'NORTH', { pos: [0.12, 2.3, 0.02], rot: [0, 0, Math.PI / 2], size: 0.16 })
      // east and west lead north and south: arrows across the cone at two heights
      for (const [y, w1, w2, c] of [[2.05, 'EAST LEADS', 'TO NORTH', 2], [1.35, 'WEST LEADS', 'TO SOUTH', 6]]) {
        const r = RB * (H - y) / (H - Bt) * 0.93
        arrowOn(S, [[-0.1, y, 0], [-r, y, 0]], { head: 0.14, width: 1.3, color: S.tone(c) }); arrowOn(S, [[0.1, y, 0], [r, y, 0]], { head: 0.14, width: 1.3, color: S.tone(c) })
        for (const s of [-1, 1]) { text(S, w1, { size: 0.13, pos: [s * r * 0.5, y + 0.12, 0.02] }); text(S, w2, { size: 0.13, pos: [s * r * 0.5, y - 0.12, 0.02] }) }
      }
      // the letters of SOUTH stand on the lower cone, with arrows running down the slope
      const beta = Math.atan(RB / (H - Bt)); const rAt = (y) => RB * (H - y) / (H - Bt)
      ;[['S', -62], ['O', -31], ['U', 0], ['T', 31], ['H', 62]].forEach(([ch, d]) => {
        const f = rad(d); const g = S.group(); const y = -1.35; const r = rAt(y) * 1.01; g.position.set(Math.sin(f) * r, y, Math.cos(f) * r); g.rotation.y = f
        flat(S, ch, { size: 0.9, parent: g, weight: 500, rot: [-beta, 0, 0] })
        const yy = (u) => lerp(-0.75, -2.15, u)
        arrowOn(S, path(10, (u) => [Math.sin(f) * rAt(yy(u)) * 1.015, yy(u), Math.cos(f) * rAt(yy(u)) * 1.015]), { head: 0.12, width: 1.2 })
      })
      // the zodiacal plane cut through the cone, tilted a little, with the sun at its centre
      const zod = S.group(); zod.position.y = yz; zod.rotation.set(0.03, 0.2, 0.07)
      const rim = path(96, (u) => [Math.cos(u * TAU) * rz, 0, Math.sin(u * TAU) * rz])
      S.line(rim, { width: 1.8, parent: zod })
      const sector = [[0, 0, 0], ...path(24, (u) => { const a = lerp(-1.1, 1.7, u); return [Math.cos(a) * rz, 0, Math.sin(a) * rz] })].map((q) => [q[0], q[2]])
      const hg = S.group(zod); hg.rotation.x = Math.PI / 2; hg.position.y = 0.01; hatch(S, sector, { gap: 0.09, angle: 0.5, opacity: 0.8, parent: hg })
      S.annulus(rz * 0.9, rz, { opacity: 0.18, parent: zod })
      const sunG = S.sun(0.16, { parent: zod })
      const orb = (a, e, w, tilt, width, dashed) => {
        const g = S.group(zod); g.rotation.set(tilt[0], 0, tilt[1])
        const pts = path(120, (u) => { const t = u * TAU; const r = a * (1 - e * e) / (1 + e * Math.cos(t)); return [Math.cos(t + w) * r, 0, Math.sin(t + w) * r] })
        S.line(pts, { width, dashed, dash: 0.1, gap: 0.07, parent: g })
        const m = S.solid(new THREE.SphereGeometry(0.1, 16, 12), { parent: g })
        return { g, a, e, w, t: 0, m }
      }
      const A = orb(1.3, 0.5, 0.75, [0.35, 0.2], 1.3, true); const B = orb(2.55, 0.14, 0, [-0.12, 0.05], 2.4, false)
      A.m.scale.setScalar(0.7); B.m.scale.setScalar(1.3)
      const tg = (o, w, ang, k = 1) => { const g = S.group(o.g); const p = ang; const r = o.a * (1 - o.e * o.e) / (1 + o.e * Math.cos(p - o.w)) * k; g.position.set(Math.cos(p) * r, 0, Math.sin(p) * r); text(S, w, { size: 0.26, pos: [0, 0.3, 0], parent: g, weight: 500 }); return g }
      tg(A, 'AA', 0.75 + Math.PI, 1.12); tg(B, 'BB', Math.PI, 1.12)
      S.line([[-rz * 0.88, 0, 0], [rz * 0.86, 0, 0]], { width: 1.1, dashed: true, color: S.theme.dim, parent: zod })
      S.line([[Math.cos(0.75 + Math.PI) * 2.4, 0, Math.sin(0.75 + Math.PI) * 2.4], [Math.cos(0.75) * 1.6, 0, Math.sin(0.75) * 1.6]], { width: 1.1, dashed: true, color: S.theme.dim, parent: zod })
      const lab = (o, w) => text(S, w, { size: 0.26, pos: [0, 0.3, 0], parent: o.m, weight: 500 }); lab(A, 'A'); lab(B, 'B')
      // zodiacal expansion, exaggerated
      S.line([[-0.3, yz + 1.15, 0], [rz + 1.3, yz + 1.15, 0]], { width: 1, color: S.theme.dim })
      arrowOn(S, [[rz + 1.15, yz + 0.1, 0.2], [rz + 1.15, yz + 1.15, 0.2]], { head: 0.14, width: 1.2, both: true })
      text(S, 'ZODIACAL', { size: 0.17, pos: [rz + 1.75, yz + 0.85, 0.2] }); text(S, 'EXPANSION', { size: 0.17, pos: [rz + 1.75, yz + 0.62, 0.2] }); text(S, '(EXAGGERATED)', { size: 0.13, pos: [rz + 1.75, yz + 0.4, 0.2] })
      text(S, 'EXPLAINING ECCENTRICITY OF ORBIT', { size: 0.3, pos: [0, 4.65, 0], weight: 500 })
      return (t, dt) => {
        for (const o of [A, B]) {
          const r = o.a * (1 - o.e * o.e) / (1 + o.e * Math.cos(o.t)); o.t += dt * 0.9 * Math.sqrt(o.a) * 0.9 / (r * r) * (o === A ? 1.4 : 0.9)
          const rr = o.a * (1 - o.e * o.e) / (1 + o.e * Math.cos(o.t)); o.m.position.set(Math.cos(o.t + o.w) * rr, 0, Math.sin(o.t + o.w) * rr)
        }
        sunG.userData.h.scale.setScalar(1.45 + 0.1 * Math.sin(t * 1.5))
      }
    }
  },
  // ----------------------------------------------------------------------- sl-36-38
  'sl-36-38': {
    look: 'board', camera: [0, 1.2, 9.5],
    note: 'Russell reads every spiral nebula as four arms: two pairs of opposites that change places, the black pair belonging to gravity and the white pair to the void between. Figs. 36 and 37 show spiral nebulae edge-on and tilted; Fig. 38 draws the four rivers of light.',
    figs: [
      { v: '36', t: 'Fig. 36', note: 'A spiral nebula seen almost edge-on: a bright bulge cut by a dark lane, with the arms trailing off as streams of points.', camera: [0, 0.6, 7.6],
        build (S) {
          stars(S, 120, { r: 12 }); const gx = galaxy(S, { r: 3.8, n: 8500, lane: 0.07 }); gx.rotation.set(0.12, 0, 0.36)
          return (t, dt) => { gx.rotation.y += dt * 0.05 }
        } },
      { v: '37', t: 'Fig. 37', note: 'The same kind of nebula tilted towards us. Its core is a bright oval ringed by knots, and the arms open out round it.', camera: [0, 1, 8],
        build (S) {
          stars(S, 120, { r: 12 }); const gx = galaxy(S, { r: 3.6, n: 8500, lane: 0.02, sense: -1, turns: 0.8 }); gx.rotation.set(0.95, 0, 0.3)
          return (t, dt) => { gx.rotation.y += dt * 0.06 }
        } },
      { v: '38', t: 'Fig. 38', note: 'The four rivers of light: two black arms and two white, each pair changing into the other. Arrows show the flow along each arm.', camera: [1.6, -1.4, 9],
        build (S) {
          const R = 3.5
          for (const r of [R, R + 0.2]) S.line(arc(r, 0, TAU, { n: 120 }), { width: 2 })
          const d = S.add(new THREE.Mesh(new THREE.CircleGeometry(R - 0.02, 96), new THREE.MeshBasicMaterial({ color: S.theme.ink })))
          const k = 0.2; const spiral = (j, th) => { const r = 0.25 * Math.exp(k * th); const a = th + j * Math.PI + 0.6; return [Math.cos(a) * r, Math.sin(a) * r] }
          const th1 = Math.log(R / 0.25) / k
          for (const j of [0, 1]) {
            strip(S, (u) => { const th = u * th1; const [x, y] = spiral(j, th); const r = Math.hypot(x, y); const w = r * 0.62 * Math.sin(Math.PI * clamp(0.04 + u * 0.96)) ** 0.6; const nx = x / r; const ny = y / r; return [[x - nx * w * 0.5, y - ny * w * 0.5, 0.02], [x + nx * w * 0.5, y + ny * w * 0.5, 0.02]] }, 160, { color: S.theme.bg })
            // arrows: black arms carry ink arrows going out, white ones carry dark arrows coming in
            arrowOn(S, path(16, (u) => { const [x, y] = spiral(j, lerp(th1 * 0.55, th1 * 0.78, u)); return [x, y, 0.06] }), { width: 2, head: 0.24 })
            arrowOn(S, path(16, (u) => { const [x, y] = spiral(j, lerp(th1 * 0.72, th1 * 0.46, u) - 0.9); return [x * 1.03, y * 1.03, 0.06] }), { width: 2, head: 0.24, color: S.theme.bg })
          }
          void d
          const go = S.flow(26, (u, i, o) => { const [x, y] = spiral(i % 2, u * th1 * 0.95); o.set(x, y, 0.07) }, { size: 0.1, speed: 0.04, color: S.tone(2) })
          return (t, dt) => go.userData.step(dt)
        } }
    ]
  },
  // ----------------------------------------------------------------------- sl-50-58
  'sl-50-58': {
    camera: [3, 1.2, 10],
    note: 'Nine small drawings of the spiral pairs on a still shaft. Russell says the pair winds matter in at the poles and unwinds it at the equator, and that the wave line records the energy borrowed from a static equator.',
    figs: [
      { v: '50', t: 'Fig. 50', note: 'AA, the birth of electronic systems. Two spirals wound on one shaft make an hourglass, and a system forms where they meet at the ring marked A and A.',
        build (S) {
          const g = S.group(); const Hh = 3.3; const top = 1.25
          S.line([[0, -Hh - 0.4, 0], [0, top + 1.5, 0]], { width: 1.1, dashed: true, parent: g })
          const out = coil(S, { a: [0, -Hh, 0], b: [0, top, 0], r: (u) => 0.12 + 1.0 * Math.abs(2 * u - 0.9), turns: 15, width: 1.7, parent: g })
          coil(S, { a: [0, -Hh, 0], b: [0, top, 0], r: (u) => 0.05 + 0.8 * (1 - Math.abs(2 * u - 1)), turns: 15, phase: 2, width: 1.2, color: S.tone(6), parent: g })
          S.globe(0.34, { lines: 7, parent: g }).position.y = top + 0.5
          const ring = S.ring(1.05, { width: 1.8, parent: g }); ring.position.y = top + 0.5; ring.scale.set(1, 1, 0.5)
          for (const r of [0.75, 1.45]) { const q = S.ring(r, { width: 1, dashed: true, color: S.theme.dim, parent: g }); q.position.y = top + 0.5 + (r > 1 ? 0.5 : 0.25); q.scale.z = 0.5 }
          S.globe(0.2, { lines: 5, parent: g }).position.y = -Hh - 0.3
          text(S, 'A', { size: 0.32, pos: [-1.5, top + 0.5, 0], parent: g, weight: 500 }); text(S, 'A', { size: 0.32, pos: [1.5, top + 0.5, 0], parent: g, weight: 500 })
          void out
          return (t, dt) => { g.rotation.y += dt * 0.3 }
        } },
      { v: '51', t: 'Fig. 51', note: 'Spiral mates, the units of electric current: spindles of opposed spirals stacked on one shaft, short at the ends and long between, each pair meeting its neighbour at a point.',
        build (S) {
          const g = S.group(); const spans = [[2.8, 1.9], [1.9, -1.9], [-1.9, -2.8]]
          S.line([[0, -3.3, 0], [0, 3.3, 0]], { width: 1.1, dashed: true, parent: g })
          spans.forEach(([y1, y0], i) => {
            const w = i === 1 ? 0.8 : 0.5
            coil(S, { a: [0, y0, 0], b: [0, y1, 0], r: (u) => 0.03 + w * Math.sin(Math.PI * u), turns: i === 1 ? 20 : 7, width: 1.5, parent: g })
            coil(S, { a: [0, y0, 0], b: [0, y1, 0], r: (u) => 0.03 + w * 0.9 * Math.sin(Math.PI * u), turns: i === 1 ? 20 : 7, phase: 3, width: 1.1, color: S.tone(6), parent: g })
          })
          for (const y of [3.3, -3.3]) { const m = S.solid(new THREE.SphereGeometry(0.08, 12, 10), { parent: g }); m.position.y = y }
          text(S, 'W', { size: 0.3, pos: [0.3, 3.05, 0], parent: g }); text(S, 'W', { size: 0.3, pos: [0.3, -3.05, 0], parent: g })
          return (t, dt) => { g.rotation.y += dt * 0.35 }
        } },
      { v: '52', t: 'Fig. 52', note: 'Atomic systems forming: three hourglass pairs of spirals, each with a small ring at the waist, standing side by side and turning on their shafts.',
        build (S) {
          const gs = [-2.4, 0, 2.4].map((x, i) => {
            const g = S.group(); g.position.x = x; g.rotation.z = (1 - i) * 0.18
            S.line([[0, -1.7, 0], [0, 1.7, 0]], { width: 1, dashed: true, parent: g })
            coil(S, { a: [0, -1.5, 0], b: [0, 1.5, 0], r: (u) => 0.1 + 0.8 * Math.abs(2 * u - 1), turns: 9, width: 1.6, parent: g })
            coil(S, { a: [0, -1.5, 0], b: [0, 1.5, 0], r: (u) => 0.08 + 0.55 * (1 - Math.abs(2 * u - 1)), turns: 9, phase: 2.2, width: 1.1, color: S.tone(6), parent: g })
            S.ring(0.5, { width: 1.4, parent: g }); S.ring(0.85, { width: 1, dashed: true, color: S.theme.dim, parent: g })
            arrowOn(S, path(20, (u) => [Math.cos(0.4 + u * 4) * 0.5, 1.75, Math.sin(0.4 + u * 4) * 0.5]), { width: 1.2, head: 0.1, parent: g })
            return g
          })
          return (t, dt) => gs.forEach((g, i) => { g.rotation.y += dt * (0.3 + i * 0.1) * (i === 1 ? -1 : 1) })
        } },
      { v: '53', t: 'Fig. 53', camera: [2.4, 0.4, 14], target: [0, 0, 0], note: 'AA, atomic systems forming, on the wave shaft BB. A sphere at each end of the shaft, spiral cones between them, and at the lower sphere the wide rings of a system at AA.',
        build (S) {
          const g = S.group(); const yT = 3.1; const yA = -1.2
          S.line([[0, yT, 0], [0, yT + 1.3, 0]], { width: 1.1, dashed: true, parent: g })
          S.line([[0, yT, 0], [0, -3.6, 0]], { width: 1.1, dashed: true, parent: g })
          const ball = (y, r) => { const b = S.globe(r, { lines: 8, parent: g }); b.position.y = y; return b }
          ball(yT, 0.62); ball(yA, 0.55)
          coil(S, { a: [0, yT - 0.55, 0], b: [0, yA + 0.5, 0], r: (u) => 0.1 + 0.95 * Math.abs(Math.sin(Math.PI * u * 1.0)) * (u > 0.5 ? 0.8 : 1), turns: 12, width: 1.6, parent: g })
          coil(S, { a: [0, yA - 0.5, 0], b: [0, -3.3, 0], r: (u) => 0.45 * (1 - u) + 0.04, turns: 9, width: 1.6, parent: g })
          for (const r of [0.9, 1.3, 1.75]) { const q = S.ring(r, { width: r < 1 ? 1.5 : 1.1, dashed: r > 1, parent: g }); q.position.y = yA; q.scale.z = 0.4 }
          for (const x of [-1, 1]) { text(S, 'A', { size: 0.34, pos: [x * 2.3, yA, 0], parent: g, weight: 500 }); text(S, 'B', { size: 0.3, pos: [x * 0.01 + 0.0, x > 0 ? yT + 1.0 : -3.95, 0], parent: g, weight: 500 }) }
          const sq = S.box([0.22, 0.22, 0.22], { parent: g }); sq.position.y = -3.65
          return (t, dt) => { g.rotation.y += dt * 0.3 }
        } },
      { v: '54', t: 'Fig. 54', note: 'A small wave drawn on its shaft: a large sphere and a run of smaller ones along one line, each carrying a short upright stem.', camera: [0, 0.6, 9.6], target: [0, 0, 0],
        build (S) {
          const g = S.group(); S.line([[-3.7, 0, 0], [3.7, 0, 0]], { width: 1.6, parent: g })
          const items = [[-0.4, 0.62], [1.2, 0.17], [2.1, 0.13], [3.0, 0.11], [-2.6, 0.13], [-1.6, 0.1]]
          items.forEach(([x, r], i) => {
            S.globe(r, { lines: r > 0.3 ? 8 : 3, parent: g }).position.set(x, 0, 0)
            if (r < 0.3) S.line([[x, -0.55, 0], [x, 0.55, 0]], { width: 1.3, parent: g })
          })
          S.line([[-2.6, 0, 0], [-3.0, -0.4, 0]], { width: 1.3, parent: g }); S.globe(0.12, { lines: 3, parent: g }).position.set(-3.0, -0.4, 0)
          const ring = S.ring(0.78, { width: 1.1, dashed: true, color: S.theme.dim, parent: g }); ring.position.x = -0.4
          const go = S.flow(5, (u, i, o) => o.set(lerp(-3.6, 3.6, u), 0, 0.2), { size: 0.16, speed: 0.08, color: S.tone(2), parent: g })
          return (t, dt) => { go.userData.step(dt); g.rotation.y = 0.5 * Math.sin(t * 0.4) }
        } },
      { v: '55', t: 'Fig. 55', camera: [2.4, 0.5, 13.5], target: [0, 0.1, 0], note: 'AB, the shaft of the Earth and the moon. A spiral cone winds in at each pole of a gridded globe, and a ring runs round its equator.',
        build (S) {
          const g = S.group(); const R = 1.35
          S.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.998, 40, 30), new THREE.MeshBasicMaterial({ color: S.theme.bg })), g)
          for (let k = 0; k < 6; k++) { const m = S.group(g); m.rotation.y = (k * Math.PI) / 6; S.ring(R * 1.004, { width: 1, color: S.theme.dim, parent: m }).rotation.x = Math.PI / 2 }
          for (let k = -3; k <= 3; k++) { const r = R * Math.cos(k * 0.38) * 1.004; const q = S.ring(r, { width: 1, color: S.theme.dim, parent: g }); q.position.y = R * Math.sin(k * 0.38) }
          S.line([[0, -3.5, 0], [0, 3.5, 0]], { width: 1.2, dashed: true, parent: g })
          coil(S, { a: [0, R * 0.95, 0], b: [0, 3.3, 0], r: (u) => 0.85 * (1 - u) + 0.05, turns: 9, width: 1.6, parent: g })
          coil(S, { a: [0, -R * 0.95, 0], b: [0, -3.0, 0], r: (u) => 0.85 * (1 - u) + 0.05, turns: 9, width: 1.6, parent: g })
          const eq = S.group(g); S.ring(R * 1.3, { width: 1.7, parent: eq }); arrowOn(S, path(12, (u) => [Math.cos(-0.5 + u * 0.7) * R * 1.3, 0, Math.sin(-0.5 + u * 0.7) * R * 1.3]), { width: 1.7, head: 0.16, parent: eq })
          text(S, 'A', { size: 0.34, pos: [0, 3.75, 0], parent: g, weight: 500 }); text(S, 'B', { size: 0.34, pos: [0, -3.45, 0], parent: g, weight: 500 })
          g.rotation.z = 0.12
          return (t, dt) => { g.rotation.y += dt * 0.3 }
        } },
      { v: '56', t: 'Fig. 56', note: 'The half circle: a radius from the centre A to the arc, ends marked B and quarter marks C. Russell draws it as the shape of a half wave about its static centre.',
        build (S) {
          const g = S.group(); const R = 2.9
          S.line(arc(R, 0, Math.PI, { n: 72, c: [0, -1.2, 0] }), { width: 2.6, parent: g }); S.line([[-R, -1.2, 0], [R, -1.2, 0]], { width: 2, parent: g })
          arrowOn(S, [[0, -1.2, 0], [0, R - 1.2 - 0.05, 0]], { width: 1.6, head: 0.22, parent: g })
          fill(S, [...arc(R, 0, Math.PI, { n: 48, c: [0, -1.2, 0] })], { opacity: 0.07, parent: g })
          for (const x of [-R, R]) { const m = S.solid(new THREE.SphereGeometry(0.1, 12, 10), { parent: g }); m.position.set(x, -1.2, 0); text(S, 'B', { size: 0.3, pos: [x * 1.12, -1.2 - 0.3, 0], parent: g, weight: 500 }) }
          for (const s of [-1, 1]) { const a = Math.PI / 2 - s * 0.82; text(S, 'C', { size: 0.3, pos: [Math.cos(a) * (R + 0.35), Math.sin(a) * (R + 0.35) - 1.2, 0], parent: g, weight: 500 }); S.line([[Math.cos(a) * (R - 0.15), Math.sin(a) * (R - 0.15) - 1.2, 0], [Math.cos(a) * (R + 0.1), Math.sin(a) * (R + 0.1) - 1.2, 0]], { width: 1.6, parent: g }) }
          text(S, 'A', { size: 0.34, pos: [0, -1.65, 0], parent: g, weight: 500 })
          const go = S.flow(3, (u, i, o) => { const a = lerp(0, Math.PI, u); o.set(Math.cos(a) * R, Math.sin(a) * R - 1.2, 0.1) }, { size: 0.16, speed: 0.07, color: S.tone(2), parent: g })
          return (t, dt) => { go.userData.step(dt); g.rotation.y = 0.35 * Math.sin(t * 0.35) }
        } },
      { v: '57', t: 'Fig. 57', note: 'The lens. A is the measure of energy borrowed, the solid upper face; B is its repetition, the dotted lower face. Turn it to see the lens as a body of revolution.',
        camera: [2.5, 1.5, 10],
        build (S) {
          const g = S.group(); const L = 3.2; const hU = 0.5; const hL = 0.38
          const upper = (r) => hU * (1 - (r / L) ** 2); const lower = (r) => -hL * (1 - (r / L) ** 2)
          for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; const f = (h) => (u) => [Math.cos(a) * u * L, h(u * L), Math.sin(a) * u * L]; S.line(path(24, f(upper)), { width: 1.3, parent: g }); S.line(path(24, f(lower)), { width: 1, dashed: true, color: S.theme.dim, parent: g }) }
          for (const q of [0.35, 0.7, 1]) { S.line(path(72, (u) => [Math.cos(u * TAU) * q * L, upper(q * L), Math.sin(u * TAU) * q * L]), { width: q === 1 ? 2 : 1.1, parent: g }); if (q < 1) S.line(path(72, (u) => [Math.cos(u * TAU) * q * L, lower(q * L), Math.sin(u * TAU) * q * L]), { width: 0.9, dashed: true, color: S.theme.dim, parent: g }) }
          text(S, 'A', { size: 0.4, pos: [0, 1.0, 0], parent: g, weight: 500 }); text(S, 'B', { size: 0.4, pos: [0, -1.0, 0], parent: g, weight: 500 })
          return (t, dt) => { g.rotation.y += dt * 0.2 }
        } },
      { v: '58', t: 'Fig. 58', camera: [1.6, 0.8, 9.4], target: [0, 0, 0], note: 'The wave of credit and debit. The upper lobe, A, is a credit; the lower, B, an equal debit. Each lobe is cut by a stem, with X minus on one side and X plus on the other.',
        build (S) {
          const g = S.group(); const wave = (x) => Math.sin(Math.PI * (x + 3.6) / 3.6) * 1.5
          S.line(path(120, (u) => [lerp(-3.6, 3.6, u), wave(lerp(-3.6, 3.6, u)), 0]), { width: 3, parent: g }); S.line([[-3.8, 0, 0], [3.8, 0, 0]], { width: 1.3, parent: g })
          for (const x of [-1.8, 1.8]) S.line([[x, 0, 0], [x, wave(x), 0]], { width: 1.8, parent: g })
          // the lobes as thin sheets between the curve and the shaft, red for credit and blue for debit
          for (const [x0, x1, c] of [[-3.6, 0, 2], [0, 3.6, 6]]) { const sh = S.add(new THREE.Mesh(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.moveTo(x0, 0); for (let i = 0; i <= 40; i++) { const x = lerp(x0, x1, i / 40); s.lineTo(x, wave(x)) } s.lineTo(x1, 0); return s })()), new THREE.MeshBasicMaterial({ color: S.tone(c), transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false })), g); sh.position.z = 0 }
          for (const x of [-3.6, 0, 3.6]) zero(S, [x, 0, 0], { size: 0.38, parent: g })
          for (const [x, y, w] of [[-2.4, 0.4, 'X−'], [-1.15, 0.4, 'X+'], [1.15, -0.4, 'X−'], [2.45, -0.4, 'X+']]) text(S, w, { size: 0.28, pos: [x, y, 0.05], parent: g })
          text(S, 'A', { size: 0.34, pos: [-1.8, 1.95, 0], parent: g, weight: 500 }); text(S, 'B', { size: 0.34, pos: [1.8, -1.95, 0], parent: g, weight: 500 })
          const go = S.flow(6, (u, i, o) => { const x = lerp(-3.6, 3.6, u); o.set(x, wave(x), 0.1) }, { size: 0.16, speed: 0.06, color: S.tone(2), parent: g })
          return (t, dt) => { go.userData.step(dt); g.rotation.y = 0.5 * Math.sin(t * 0.35) }
        } }
    ]
  },
  // ----------------------------------------------------------------------- sl-59-60
  'sl-59-60': {
    camera: [3, 1, 11],
    note: 'Russell says the wave line records the energy a body borrows, and that opposed pairs of spirals keep their own direction through the whole journey. Fig. 59 shows four patterns of wave trace; Fig. 60 the pair that turns anticlockwise and the pair that turns clockwise on one shaft.',
    figs: [
      { v: '59', t: 'Fig. 59', camera: [2.4, 1.2, 11], note: 'Four patterns of wave trace, from a slow irregular swell to a close even tremor. Each begins at a dot and ends at a small open ring. The pen runs along each in turn.',
        build (S) {
          const L = 4.4; const rnd = random(11)
          const ph = Array.from({ length: 6 }, () => rnd() * TAU)
          const saw = (x) => 2 * (x - Math.floor(x + 0.5))
          const fns = [
            (x) => 0.38 * Math.sin(1.5 * x + ph[0]) + 0.26 * Math.sin(3.7 * x + ph[1]) + 0.1 * Math.sin(8.3 * x + ph[2]),
            (x) => 0.4 * Math.sin(5.2 * x) * (0.65 + 0.35 * Math.sin(1.3 * x + ph[3])) + 0.22 * Math.sin(11.5 * x + ph[4]),
            (x) => 0.5 * saw(1.25 * x) * (0.35 + 0.65 * Math.abs(Math.sin(0.8 * x + 0.5))),
            (x) => 0.42 * Math.sin(17 * x) + 0.08 * Math.sin(5 * x + ph[5])
          ]
          const g = S.group(); const pens = []
          fns.forEach((f, i) => {
            const y = 2.55 - i * 1.7; const z = -i * 0.35 + 0.5
            S.line(path(900, (u) => { const x = lerp(-L, L, u); return [x, y + f(x), z] }), { width: i === 0 ? 1.8 : 1.4, parent: g })
            S.line([[-L - 0.1, y, z], [L + 0.1, y, z]], { width: 0.8, dashed: true, color: S.theme.dim, parent: g })
            const dot = S.solid(new THREE.SphereGeometry(0.07, 12, 10), { parent: g }); dot.position.set(-L - 0.05, y + f(-L), z)
            zero(S, [L + 0.12, y + f(L), z], { size: 0.3, parent: g })
            const pl = S.plane(2 * L + 0.4, 1.4, { opacity: 0.045, parent: g }); pl.position.set(0, y, z - 0.02)
            pens.push(S.flow(1, (u, k, o) => { const x = lerp(-L, L, u); o.set(x, y + f(x), z + 0.05) }, { size: 0.2, speed: 0.07, color: S.tone(2), parent: g, seed: i * 0.25 }))
          })
          return (t, dt) => { pens.forEach((p) => p.userData.step(dt)); g.rotation.y = 0.28 * Math.sin(t * 0.3) }
        } },
      { v: '60', t: 'Fig. 60', camera: [3.6, 0.4, 14.2], target: [0, -0.1, 0], note: 'Directions of spiral motion never reverse. The wide spirals and the narrow ones are opposed pairs on one shaft; they turn against each other, one anticlockwise and one clockwise, and each keeps its sense from base to apex.',
        build (S) {
          const H = 3.7
          const outer = S.group(); const inner = S.group()
          S.line([[0, -H - 0.3, 0], [0, H + 0.3, 0]], { width: 1, dashed: true })
          coil(S, { a: [0, -H, 0], b: [0, H, 0], r: (u) => 0.12 + 1.45 * Math.abs(2 * u - 1), turns: 24, width: 1.7, parent: outer })
          coil(S, { a: [0, -H, 0], b: [0, H, 0], r: (u) => 0.05 + 0.95 * (1 - Math.abs(2 * u - 1)) ** 0.9, turns: 24, phase: 1, width: 1.4, color: S.tone(6), parent: inner })
          for (const s of [-1, 1]) { const q = S.ring(1.57, { width: 2, parent: outer }); q.position.y = s * H }
          arrowOn(S, path(20, (u) => [Math.cos(2.9 + u * 1.6) * 1.57, H, Math.sin(2.9 + u * 1.6) * 1.57]), { width: 2, head: 0.2, parent: outer, color: S.tone(2) })
          arrowOn(S, path(20, (u) => [Math.cos(-0.2 - u * 1.6) * 1.57, -H, Math.sin(-0.2 - u * 1.6) * 1.57]), { width: 2, head: 0.2, parent: outer, color: S.tone(6) })
          text(S, 'ANTI-CLOCKWISE', { size: 0.3, pos: [0, H + 0.6, 0], weight: 600 }); text(S, 'CLOCKWISE', { size: 0.3, pos: [0, -H - 0.6, 0], weight: 600 })
          return (t, dt) => { outer.rotation.y += dt * 0.35; inner.rotation.y -= dt * 0.35 }
        } }
    ]
  },
  // ----------------------------------------------------------------------- sl-64-65
  'sl-64-65': {
    camera: [2.5, 2.0, 13.6],
    note: 'Two drawings of unwinding. Fig. 64 shows moons freeing themselves from the shaft of their mother body in tilted orbits. Fig. 65 shows Russell\'s claim that a sphere flattens at its poles as its equator lengthens, integrating at the poles and disintegrating round the ring. The scan prints Fig. 65 as Fig. 38.',
    figs: [
      { v: '64', t: 'Fig. 64', note: 'The unwinding of the cosmic clock. Orbits tilt in every direction round a central body with its rings, and a satellite may be seen to turn either way from where we stand, though Russell says its motion is direct. D, E and F mark satellites in the three kinds of position.',
        build (S) {
          const g = S.group()
          S.globe(0.8, { lines: 8, parent: g }); text(S, 'EQUATOR', { size: 0.17, pos: [0, 0.05, 0.9], parent: g })
          for (const r of [1.15, 1.45, 1.75, 2.05, 2.4]) { const q = S.ring(r, { width: r < 1.2 ? 1.6 : 1, parent: g }); q.scale.z = 1 }
          S.line([[-5.3, 0, 0], [5.3, 0, 0]], { width: 1, dashed: true, color: S.theme.dim, parent: g })
          const defs = [
            { a: 3.9, b: 3.9, rx: Math.PI / 2, rz: 0, w: 1.5, sp: 0.16 },
            { a: 3.8, b: 1.45, rx: 0.5, rz: 1.2, w: 3, sp: 0.3, n: 'F' },
            { a: 3.6, b: 1.3, rx: -0.4, rz: -1.15, w: 3, sp: -0.26, n: 'A' },
            { a: 3.1, b: 1.1, rx: 0.5, rz: 0.22, w: 1.8, sp: 0.4, n: 'E' },
            { a: 2.7, b: 0.9, rx: -0.5, rz: -0.3, w: 1.8, sp: -0.45, n: 'D' }
          ]
          const orbs = defs.map((d, i) => {
            const o = S.group(g); o.rotation.set(d.rx, 0, d.rz)
            S.line(path(120, (u) => [Math.cos(u * TAU) * d.a, 0, Math.sin(u * TAU) * d.b]), { width: d.w, parent: o })
            const m = S.solid(new THREE.SphereGeometry(i === 0 ? 0.001 : 0.12, 14, 10), { parent: o })
            if (d.n) text(S, d.n, { size: 0.34, pos: [0, 0.4, 0], parent: m, weight: 600 })
            return { d, m, t: i * 1.9 }
          })
          const call = (w, x, y) => text(S, w, { size: 0.24, pos: [x, y, 0.3], parent: g, plate: S.theme.bg })
          call('SEEN TURNING THE OTHER WAY', -2.6, 3.9); call('NEITHER DIRECT NOR RETROGRADE', 2.4, 3.9); call('DIRECT TURNING AND REVOLUTION', -2.4, -3.9)
          return (t, dt) => { orbs.forEach((o) => { o.t += dt * o.d.sp; o.m.position.set(Math.cos(o.t) * o.d.a, 0, Math.sin(o.t) * o.d.b) }); g.rotation.y = 0.18 * Math.sin(t * 0.25) }
        } },
      { v: '65', t: 'Fig. 65', camera: [0.6, 3.4, 11],
        note: 'Nature\'s method of storing energy in mass. As the sphere flattens, its poles integrate and its equatorial ring lengthens and disintegrates. Slide to flatten it and watch the ring spread.',
        controls: [{ k: 'flat', type: 'range', label: 'Flattening', min: 0, max: 100, step: 1, value: 40, unit: '%', ends: ['Round', 'Flat'] }],
        build (S) {
          const R = 1.6
          const sph = S.group(); const ball = S.globe(R, { lines: 10, opacity: 0.8, parent: sph })
          for (const s of [1, -1]) cone(S, { apex: [0, 0, 0], base: [0, s * R * 0.9, 0], r: R * 0.52, rays: 8, rings: 2, shade: 0.1, color: S.tone(2), parent: sph })
          const ring = S.group(); S.annulus(R * 1.05, R * 2.2, { opacity: 0.07, parent: ring })
          for (const r of [R * 1.1, R * 1.6, R * 2.2]) S.ring(r, { width: r > R * 2 ? 2.2 : 1.1, parent: ring })
          textOn(S, 'DISINTEGRATION', (u) => { const a = lerp(0.8 * Math.PI, 0.2 * Math.PI, u); return [Math.cos(a) * R * 1.65, 0.03, Math.sin(a) * R * 1.65] }, { size: 0.36, normal: vec(0, 1, 0), parent: ring, weight: 600, at: 0.5 })
          const ends = S.group(); const arrows = []
          for (const s of [1, -1]) {
            text(S, 'INTEGRATION', { size: 0.3, pos: [0, s * (R + 1.4), 0], weight: 600 })
            for (const x of [-1, 1]) { const a = S.group(ends); arrowOn(S, [[x * 1.1, s * (R + 0.9), 0], [x * 0.35, s * (R + 0.1), 0]], { width: 2, head: 0.2, color: S.tone(2), parent: a }); text(S, '+', { size: 0.3, pos: [x * 1.3, s * (R + 1.05), 0], parent: a, color: S.tone(2) }); arrows.push({ a, s }) }
          }
          const out = S.group(); const spokes = []
          for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * TAU; const q = S.group(out); arrowOn(S, [[0, 0, 0], [Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6]], { width: 1.6, head: 0.2, color: S.tone(6), parent: q }); spokes.push({ q, a }) }
          let k = 0.4; let to = 0.4
          return {
            set (key, v) { if (key === 'flat') to = v / 100 },
            update (t, dt) {
              k = S.ease(k, to, dt, 4)
              const sx = 1 + 0.3 * k; const sy = 1 - 0.5 * k
              sph.scale.set(sx, sy, sx); ring.scale.set(1 + 0.25 * k, 1, 1 + 0.25 * k); out.position.y = 0
              arrows.forEach((o) => { o.a.position.y = o.s * (R * sy - R) })
              spokes.forEach(({ q, a }) => q.position.set(Math.cos(a), 0, Math.sin(a)).multiplyScalar((R * 2.3 + 0.1) * (1 + 0.25 * k)))
              ball.rotation.y += dt * 0.3
            }
          }
        } }
    ]
  },
  // ----------------------------------------------------------------------- sl-71
  'sl-71': {
    camera: [2.4, 0.9, 8.2], target: [-0.3, 0.1, -1],
    note: 'Russell says nature writes every life and death cycle as nine lesser cycles enfolded in the one. Here the nine octaves are half turns of one spiral, each smaller than the last and crossing the still shaft at a dot.',
    build (S) {
      const q = 0.6; const d0 = 4.5; const dz = 0.5; const N = 9; const arcs = []; let P = 2.3
      for (let k = 0; k < N; k++) {
        const d = d0 * q ** k; const down = k % 2 === 0; const P1 = down ? P - d : P + d
        arcs.push({ k, d, r: d / 2, yc: (P + P1) / 2, down, P, z0: -k * dz, z1: -(k + 1) * dz }); P = P1
      }
      const at = (a, u) => { const x = (a.down ? -1 : 1) * a.r * Math.sin(Math.PI * u); const y = a.down ? a.yc + a.r * Math.cos(Math.PI * u) : a.yc - a.r * Math.cos(Math.PI * u); return [x, y, lerp(a.z0, a.z1, u)] }
      S.line([[0, 2.9, 0.1], [0, P + 0.5, -N * dz]], { width: 1.2, dashed: true, color: S.theme.dim })
      const all = []
      arcs.forEach((a, i) => {
        const pts = path(60, (u) => at(a, u)); all.push(...pts)
        S.line(pts, { width: Math.max(1.6, 4.4 - i * 0.4) })
        const ticks = []; const n = i < 3 ? 8 : 16
        for (let j = 1; j < n; j++) { const u = j / n; const p = at(a, u); const nx = Math.sin(Math.PI * u) * (a.down ? -1 : 1); const ny = (a.down ? 1 : -1) * Math.cos(Math.PI * u); const L = 0.1 + a.r * 0.06
          ticks.push([p[0] - nx * L, p[1] - ny * L, p[2]], [p[0] + nx * L, p[1] + ny * L, p[2]]) }
        S.segments(ticks, { width: 1.3 })
        const m = S.solid(new THREE.SphereGeometry(Math.max(0.05, 0.13 - i * 0.01), 12, 10)); m.position.set(0, a.P, a.z0)
      })
      const end = S.solid(new THREE.SphereGeometry(0.05, 10, 8)); end.position.set(0, P, -N * dz)
      // plus over minus on the outer lobes, and the reverse inside, as the plate has them
      const sg = (x, y, z, up) => { text(S, up ? '+' : '−', { size: 0.34, pos: [x, y + 0.2, z], color: up ? S.tone(2) : S.tone(6), weight: 600 }); text(S, up ? '−' : '+', { size: 0.34, pos: [x, y - 0.2, z], color: up ? S.tone(6) : S.tone(2), weight: 600 }) }
      sg(-1.2, 1.2, -0.1, false); sg(-1.45, -0.4, -0.3, true); sg(1.1, -0.6, -0.9, true); sg(0.7, -1.5, -1.1, false); sg(-0.55, -1.15, -1.7, true)
      for (const [w, i, dx] of [['9th OCTAVE', 0, -1.5], ['8th', 1, 0.45], ['7th', 2, -0.28]]) { const a = arcs[i]; const p = at(a, 0.5); text(S, w, { size: i ? 0.2 : 0.26, pos: [p[0] + dx * (a.down ? 1 : 1) + (a.down ? 0.5 : -0.5) * (i ? 0.2 : 1), p[1], p[2] + 0.1], weight: 500 }) }
      const go = S.flow(7, (u, i, o) => { const f = u * (all.length - 1); const j = Math.floor(f); const p = all[j]; const r = all[Math.min(all.length - 1, j + 1)]; o.set(lerp(p[0], r[0], f - j), lerp(p[1], r[1], f - j), lerp(p[2], r[2], f - j) + 0.05) }, { size: 0.16, speed: 0.035, color: S.tone(2) })
      return (t, dt) => go.userData.step(dt)
    }
  }
}
