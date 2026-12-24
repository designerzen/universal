// Atomic Suicide?, the late plates: the radial universe, the corner projectors, coils,
// spirals, the cosmic clock, and the cube and its mirrors (Figs. 59 to 81).
import { TAU, lerp, smooth, vec, THREE, path, arc, text, flat, arcText, textOn, zero, tag, border, arrowOn, coil, dust, stars, nebula } from './kit.js'

const P = Math.PI
const pol = (r, a, z = 0) => vec(Math.cos(a) * r, Math.sin(a) * r, z)
const sq = (w, h = w) => [[-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0]]
const cross = (S, c, s, o = {}) => S.segments([[c[0] - s, c[1], 0], [c[0] + s, c[1], 0], [c[0], c[1] - s, 0], [c[0], c[1] + s, 0]], { width: 2.4, ...o })

// A sphere on a vertical shaft that visibly turns. sign +1 turns the near side to the
// right (arrows point right), -1 to the left. Meridians and an arrow ride on the sphere.
function spinner (S, { r = 0.6, sign = 1, pos = [0, 0, 0] }) {
  const g = S.group(); g.position.set(...pos)
  const spin = S.group(g)
  S.globe(r, { lines: 9, parent: spin })
  for (let k = 0; k < 3; k++) S.line(arc(r * 1.004, 0, TAU, { n: 48 }), { width: 1.1, color: S.theme.dim, parent: spin }).rotation.y = (k * P) / 3
  const col = sign > 0 ? S.tone(2) : S.tone(6)
  for (const f of [0, P]) arrowOn(S, path(14, (u) => { const a = f + sign * (u - 0.5) * 2; return vec(Math.sin(a) * r * 1.1, 0, Math.cos(a) * r * 1.1) }), { width: 4, head: r * 0.55, color: col, parent: spin })
  S.ring(r * 1.5, { width: 1.8, parent: g })
  return (dt) => { spin.rotation.y += sign * dt * 0.9 }
}

// Eight cells of a cube, each holding a burst, a sphere that can swell into a cube, and
// its cube edges. `e` runs 0 (bursts) to 0.5 (spheres) to 1 (cubes).
function eight (S, c) {
  S.box(2 * c, { width: 1.8 })
  for (const a of [0, 1, 2]) { const m = S.line(sq(2 * c), { closed: true, width: 1, dashed: true, dash: 0.1, gap: 0.1, color: S.theme.dim }); m.rotation[['x', 'y', 'z'][a]] = a === 2 ? 0 : P / 2 }
  const cells = []; let k = 0
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    const g = S.group(); g.position.set((sx * c) / 2, (sy * c) / 2, (sz * c) / 2)
    const rnd = (n) => Math.sin(++k * 12.9898 + n * 78.233) * 43758.5453 % 1
    const seg = []
    for (let i = 0; i < 150; i++) {
      const d = vec(rnd(1), rnd(2), rnd(3)).normalize(); const L = c * (0.2 + 0.52 * Math.abs(rnd(4)) ** 1.6)
      seg.push(d.clone().multiplyScalar(c * 0.05), d.multiplyScalar(L))
    }
    const burst = S.group(g); S.segments(seg, { width: 1, opacity: 0.85, parent: burst }); S.glow(c * 0.8, { opacity: 0.6, parent: burst })
    const geo = new THREE.SphereGeometry(1, 28, 20); const base = geo.attributes.position.array.slice()
    const ball = S.globe(c / 2, { lines: 11, opacity: 0.99, geometry: geo, parent: g })
    const edges = S.box(c * 0.92, { width: 1.5, parent: g })
    cells.push({ g, burst, geo, base, ball, edges, ph: k })
  }
  let last = -1
  const set = (e) => {
    if (e === last) return; last = e
    const kb = 1 - smooth(0.3, 0.5, e); const ks = smooth(0.1, 0.5, e) * (1 - smooth(0.8, 1, e)); const kc = smooth(0.7, 1, e); const m = smooth(0.5, 0.85, e)
    for (const q of cells) {
      S.fade(q.burst, kb); S.fade(q.ball, ks); S.fade(q.edges, kc)
      q.ball.scale.setScalar((c / 2) * (0.2 + 0.8 * smooth(0, 0.5, e)))
      const p = q.geo.attributes.position
      for (let i = 0; i < p.count; i++) {
        const x = q.base[i * 3]; const y = q.base[i * 3 + 1]; const z = q.base[i * 3 + 2]; const f = Math.max(Math.abs(x), Math.abs(y), Math.abs(z))
        p.setXYZ(i, lerp(x, x / f, m), lerp(y, y / f, m), lerp(z, z / f, m))
      }
      p.needsUpdate = true; q.geo.computeVertexNormals()
    }
  }
  return { set, cells }
}

export default {
  'as-59': {
    look: 'paper',
    camera: [3.6, 2.4, 10.6],
    note: ['Russell says the universe is not a set of rays leaving a star. Every point is held by pressure that closes in on its own centre, and no push reaches another centre.', 'The arrows come from outside the rim and cross it. The axes end in zeros, his sign for rest.'],
    build (S) {
      const R = 3
      S.line(arc(R, 0, TAU, { n: 120 }), { width: 3.2 })
      S.ring(R, { width: 1.1, color: S.theme.line }); S.ring(R, { width: 1.1, color: S.theme.line }).rotation.z = P / 2
      S.line([[0, -R * 1.22, 0], [0, R * 1.22, 0]], { width: 2.6 }); S.line([[-R * 1.25, 0, 0], [R * 1.25, 0, 0]], { width: 2.6 })
      for (const x of [-1, 1]) zero(S, [x * R * 1.25, 0, 0], { size: 0.5 })
      zero(S, [0, 0, 0], { size: 0.6 })
      const ar = Array.from({ length: 14 }, (_, i) => {
        const a = 0.35 + (i * TAU) / 14; const d = vec(Math.cos(a), Math.sin(a), Math.sin(i * 2.3) * 0.5).normalize()
        const tip = d.clone().multiplyScalar(0.55).add(vec(-d.y, d.x, 0).multiplyScalar(0.14))
        return { d, g: arrowOn(S, [d.clone().multiplyScalar(R * (1.3 + 0.1 * (i % 3))), tip], { width: 1.9, head: 0.22 }) }
      })
      return (t) => ar.forEach((q, i) => q.g.position.copy(q.d).multiplyScalar(0.14 * Math.sin(t * 1.3 + i)))
    }
  },

  'as-62': {
    camera: [2.6, 1.9, 12.8],
    target: [1.0, -0.5, 0],
    note: ['Russell pictures matter as sent out from the eight corners of a cube, the way a radar sends an echo. The rings on all three planes round the central zero are the gyroscope of a body.', 'The small pyramid is the corner reflector: three faces that send back whatever enters.'],
    build (S) {
      const C = 2.6; const W = C * 2.14
      S.box(2 * C, { width: 2.2 }); S.box(2 * C * 1.18, { color: S.theme.line, opacity: 0.45 })
      for (const rot of [[0, 0, 0], [0, P / 2, 0], [P / 2, 0, 0]]) {
        const g = S.group(); g.rotation.set(...rot)
        S.plane(W, W, { opacity: 0.07, parent: g }); S.line(sq(W), { closed: true, width: 1.4, color: S.theme.line, parent: g })
      }
      for (const rot of [[P / 2, 0, 0], [0, 0, P / 2], [0, 0, 0]]) for (let i = 0; i < 6; i++) S.ring(0.75 + i * 0.32, { width: i % 2 ? 2 : 5, opacity: 0.9, parent: S.group() }).parent.rotation.set(...rot)
      zero(S, [0, 0, 0], { size: 0.45 })
      const corners = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) corners.push(vec(x * C, y * C, z * C))
      S.segments(corners.flatMap((q) => [q, vec(0, 0, 0)]), { width: 1, color: S.theme.dim, opacity: 0.5 })
      for (const q of corners) S.sun(0.07).position.copy(q)
      S.flow(32, (u, i, o) => o.copy(corners[i % 8]).multiplyScalar(1 - u), { size: 0.11, speed: 0.1, color: S.tone(2) })
      const tri = S.group(); tri.position.set(4.3, -2.2, 0.4)
      const spin = S.group(tri); const inner = S.group(spin); inner.quaternion.setFromUnitVectors(vec(1, 1, 1).normalize(), vec(0, 0, 1))
      const L = 1.1; const o = [0, 0, 0]; const A = [L, 0, 0]; const B = [0, L, 0]; const D = [0, 0, L]
      S.segments([o, A, o, B, o, D, A, B, B, D, D, A], { width: 2.4, parent: inner })
      text(S, 'THE EIGHT CORNER PROJECTORS', { pos: [0.3, 3.95, 0], size: 0.27 }); text(S, 'Radar corner reflector', { pos: [4.3, -3.4, 0], size: 0.2 })
      return (t) => { spin.rotation.z = Math.sin(t * 0.5) * 0.5 }
    }
  },

  'as-67': {
    camera: [4.4, 1.4, 14.6],
    note: ['Two mirrors stand at the ends of one axis and send rings toward each other. Russell reads each pair of rings as a pair of tones, growing smaller and closer toward the middle.', 'At the centre the spiral nebula is seen edgewise, as a thin blade: for him the loop of force in the middle of an electric current.'],
    build (S) {
      const A = 4.6; const xs = [2.6, 1.5, 0.85]; const rs = [1.25, 0.85, 0.5]
      stars(S, 220, { r: 14, size: 0.1 })
      S.line([[-A, 0, 0], [A, 0, 0]], { width: 2, color: S.theme.dim })
      for (const s of [-1, 1]) {
        const m = S.group(); m.position.x = s * A; m.rotation.y = s * 0.7
        S.plane(2.8, 4, { opacity: 0.1, parent: m }).rotation.y = P / 2
        S.line([[0, -2, -1.4], [0, 2, -1.4], [0, 2, 1.4], [0, -2, 1.4]], { closed: true, width: 1.8, parent: m })
        for (let i = 0; i < 5; i++) { const q = S.group(m); q.rotation.z = P / 2; S.ring(0.3 + i * 0.27, { width: i % 2 ? 1.6 : 3.2, parent: q }) }
        zero(S, [0, 0, 0], { size: 0.38, parent: m })
      }
      const rings = []
      for (const s of [-1, 1]) xs.forEach((x, k) => {
        const g = S.group(); g.position.x = s * x; g.rotation.z = P / 2
        const col = S.tone(s < 0 ? 1 + k : 7 - k)
        S.ring(rs[k], { width: 5, color: col, parent: g }); S.ring(rs[k] * 0.78, { width: 3, color: col, parent: g })
        rings.push({ g, k })
      })
      const tilt = S.group(); tilt.rotation.set(0, 0.44, P / 2)
      const neb = nebula(S, { r: 1.7, arms: 2, turns: 0.8, n: 2800, width: 0.18, core: 0.25, thick: 0.015, size: 0.04, parent: tilt })
      S.sun(0.1)
      const fl = S.flow(24, (u, i, o) => o.set((i % 2 ? -1 : 1) * A * (1 - u), 0, 0), { size: 0.1, speed: 0.08, color: S.tone(2) })
      return (t, dt) => {
        neb.rotation.y += dt * 0.25; fl.userData.step(dt)
        rings.forEach((q) => q.g.scale.setScalar(1 + 0.05 * Math.sin(t * 1.1 + q.k)))
      }
    }
  },

  'as-69-70': {
    look: 'paper',
    figs: [
      { v: '69', t: 'Fig. 69', camera: [4.8, 2.2, 11.2], target: [0.2, 0.1, 0], note: 'Man winds a wire in even turns about a cobalt crystal and sends a current round it. Russell says this makes an electric field, not a magnetic one.',
        build (S) {
          const a = vec(-2.3, 1.5, -1.2); const b = vec(2.6, -1.6, 1.3); const ax = b.clone().sub(a).normalize()
          const c = coil(S, { a, b, r: 1.7, turns: 6, width: 2 })
          const s0 = c.at(0); const s1 = c.at(1)
          coil(S, { a: s0, b: s0.clone().add(vec(-0.3, 0.9, -0.2)), r: 0.18, turns: 3, width: 1.6 })
          coil(S, { a: s1, b: s1.clone().add(vec(0.8, -0.5, 0.2)), r: 0.18, turns: 3, width: 1.6 })
          S.line([a.clone().addScaledVector(ax, -1.0), b.clone().addScaledVector(ax, 0.9)], { width: 1.3, dashed: true, color: S.theme.dim })
          const x = S.globe(1, { lines: 7 }); x.scale.set(0.55, 0.22, 0.22); x.quaternion.setFromUnitVectors(vec(1, 0, 0), ax)
          S.solid(new THREE.SphereGeometry(0.14, 16, 12)).position.copy(b.clone().addScaledVector(ax, 0.9))
          const go = S.flow(14, (u, i, o) => c.at(u, o), { size: 0.15, speed: 0.1, color: S.tone(2) })
          return (t, dt) => go.userData.step(dt)
        } },
      { v: '70', t: 'Fig. 70', camera: [2.4, 1.5, 11.8], target: [0.2, 0, 0], note: 'Nature winds her coil thin at both ends and wide in the middle. Russell holds that a current is a wave: gathered to a point at each end, widest at the centre.',
        build (S) {
          const c = coil(S, { a: [-4.2, 0, 0], b: [4.2, 0, 0], r: (u) => 0.1 + 1.75 * Math.sin(u * P) ** 0.9, turns: 14, squash: 0.5, width: 1.8 })
          coil(S, { a: [-5.4, -0.5, 0], b: [-4.2, 0, 0], r: 0.2, turns: 3, width: 1.6 }); coil(S, { a: [4.2, 0, 0], b: [5.4, -0.5, 0], r: 0.2, turns: 3, width: 1.6 })
          S.line([[-5.8, 0, 0], [5.8, 0, 0]], { width: 1.3, dashed: true, color: S.theme.dim })
          const go = S.flow(24, (u, i, o) => c.at(u, o), { size: 0.14, speed: 0.07, color: S.tone(2) })
          return (t, dt) => go.userData.step(dt)
        } }
    ]
  },

  'as-71-76': {
    look: 'paper',
    figs: [
      { v: '71', t: 'Fig. 71', camera: [2.6, 2.6, 10.8], target: [0.4, 0.5, 0], note: 'One spiral, drawn once. From outside in the pencil goes clockwise and compresses; from inside out it goes the other way and spreads. Russell takes this as one motion with two effects.',
        build (S) {
          const R = 3.5; const T = 15
          const sp = (u) => { const r = R * (0.02 + 0.98 * u) * (1 + 0.005 * Math.sin(u * T * TAU * 9)); const a = 1.2 + u * T * TAU; return vec(Math.cos(a) * r, Math.sin(a) * r, -1.5 * (1 - u) ** 2) }
          S.line(path(1800, sp), { width: 1.5 })
          for (const u of [0.985, 0.9, 0.8, 0.55, 0.3]) arrowOn(S, path(6, (k) => sp(lerp(u + 0.012, u - 0.012, k))), { width: 3, head: 0.3 })
          const pencil = () => {
            const g = S.group(); const tip = S.solid(new THREE.ConeGeometry(0.06, 0.3, 6), { parent: g }); tip.rotation.x = P; tip.position.y = 0.15
            S.solid(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 6), { color: S.theme.dim, parent: g }).position.y = 1.0
            g.quaternion.setFromUnitVectors(vec(0, 1, 0), vec(0.3, 0.85, 0.45).normalize()); return g
          }
          const pa = pencil(); const pb = pencil()
          const go = S.flow(36, (u, i, o) => o.copy(sp(1 - u)), { size: 0.11, speed: 0.05, color: S.tone(2) })
          return (t, dt) => { go.userData.step(dt); pa.position.copy(sp(1 - ((0.06 + t * 0.03) % 1))); pb.position.copy(sp((0.45 + t * 0.03) % 1)) }
        } },
      { v: '72', t: 'Fig. 72', camera: [2.2, 1.4, 14.6], target: [0, 0, 0], note: 'The spiral of 1926. The solid orbit leaves the centre and radiates; the dashed orbit goes in and generates. Russell says both are one direction of motion, seen from the two ends.',
        build (S) {
          const R = 2.7; const T = 6.5; const W = (x, y) => [(x - 460) / 130, (765 - y) / 130, 0]
          const arm = (a0) => (u) => pol(R * (0.02 + 0.98 * u ** 1.15), a0 - u * T * TAU, -1.1 * (1 - u) ** 2)
          const solid = [0, P].map(arm); const dash = [P / 2, 1.5 * P].map(arm)
          for (const f of solid) S.line(path(520, f), { width: 2.2 })
          for (const f of dash) S.line(path(520, f), { width: 1.3, dashed: true, dash: 0.12, gap: 0.09 })
          for (const a0 of [0, P]) arrowOn(S, path(40, (u) => pol(R * lerp(0.95, 1.26, u) * 1.0, a0 - lerp(0.95, 1.1, u) * T * TAU)), { width: 3, head: 0.4 })
          for (const a0 of [P / 2, 1.5 * P]) arrowOn(S, path(30, (u) => pol(R * lerp(0.96, 1.0, u) * 1.12, a0 - lerp(1.07, 1.0, u) * T * TAU + 0.15 * u)), { width: 1.4, head: 0.22, dashed: true })
          cross(S, [4.6, 0.5, 0], 0.3); cross(S, [-4.6, -0.5, 0], 0.3)
          text(S, 'ALL DIRECTION IS CURVED, ALL MOTION IS SPIRAL', { pos: [0, 4.35, 0], size: 0.3, weight: 700 })
          text(S, 'DISCHARGING', { pos: [4.6, 1.5, 0], size: 0.24, weight: 700 }); text(S, 'CHARGING', { pos: [4.6, -0.3, 0], size: 0.24, weight: 700 })
          text(S, 'CHARGING', { pos: [-4.9, 0.3, 0], size: 0.24, weight: 700 }); text(S, 'DISCHARGING', { pos: [-4.9, -1.5, 0], size: 0.24, weight: 700 })
          for (const [s, a, r, sz, u] of [['CENTRIFUGAL ORBIT OF RADIATION', 1.75, 3.85, 0.2, 0], ['EXOTHERMAL', 1.6, 3.62, 0.17, 0], ['CENTRIPETAL ORBIT OF GENERATION', 0.45, 3.85, 0.2, 0], ['ENDOTHERMAL', 0.4, 3.62, 0.17, 0]]) for (const f of [0, P]) arcText(S, s, { r, a: f + a, under: !!f, size: sz, span: 0.2 + s.length * 0.028 })
          for (const [s, x, y] of [['GENERATING MATTER\nSEEKS HIGHER\nPRESSURE ZONES', 12, 405], ['RADIATING MATTER\nSEEKS LOWER\nPRESSURE ZONES', 906, 1135]]) { const [wx, by] = W(x, y); const bx = wx + (x < 400 ? -0.55 : 0.55); text(S, s, { pos: [bx, by, 0], size: 0.16, weight: 700 }); S.line(sq(1.4, 0.8).map((q) => [q[0] + bx, q[1] + by, 0]), { closed: true, width: 1.4 }) }
          border(S, 11.4, 9.6, { pos: [0, 0.1] })
          const out = S.flow(60, (u, i, o) => o.copy(solid[i % 2](u)), { size: 0.1, speed: 0.06, color: S.tone(2) })
          const inn = S.flow(60, (u, i, o) => o.copy(dash[i % 2](1 - u)), { size: 0.1, speed: 0.06, color: S.tone(6) })
          return (t, dt) => { out.userData.step(dt); inn.userData.step(dt) }
        } },
      { v: '73', t: 'Fig. 73', camera: [2.6, 1.8, 12.6], target: [0, 0, 0], note: 'Two bodies collide and wind into a disc of spiral arms. Heavy arms pull toward the centre and dashed arms are thrust outward, from the one turning.',
        build (S) {
          const spin = S.group()
          const disc = S.add(new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.4, 64), new THREE.MeshBasicMaterial({ color: S.theme.ink })), spin); disc.rotation.x = P / 2
          const gr = (u) => pol(lerp(0.1, 1.3, u), -u * 6 * TAU, 0.22)
          S.line(path(360, gr), { width: 4.4, color: S.theme.bg, parent: spin }); S.line(path(360, gr), { width: 1.2, dashed: true, dash: 0.07, gap: 0.05, parent: spin, color: S.theme.dim })
          const arm = (a0) => (u) => pol(lerp(1.4, 3.8, u), a0 - u * 2.4, 0.1 + 0.2 * u)
          for (const a0 of [0, P]) {
            const f = arm(a0)
            S.line(path(60, (u) => f(u * 0.5)), { width: 9, parent: spin }); S.line(path(60, (u) => f(0.5 + u * 0.5)), { width: 5, parent: spin })
            arrowOn(S, path(6, (u) => f(lerp(0.42, 0.3, u))), { width: 5, head: 0.4, parent: spin })
          }
          for (const a0 of [P / 2, 1.5 * P]) {
            const f = arm(a0)
            S.line(path(60, f), { width: 1.5, dashed: true, dash: 0.12, gap: 0.08, parent: spin })
            arrowOn(S, path(6, (u) => f(lerp(0.93, 1, u))), { width: 1.5, head: 0.32, parent: spin })
          }
          return (t) => { spin.rotation.z = -t * 0.12 }
        } },
      { v: '74', t: 'Fig. 74', camera: [1.8, 2, 9], note: 'A spiral nebula seen along its poles. Russell notes that astronomers read its two arms as two opposite motions; he reads them as one.',
        build (S) {
          dust(S, 150, (i, rnd, o) => { o.set((rnd() - 0.5) * 9.6, (rnd() - 0.5) * 7.4, -0.8 - rnd()); return 0.15 + 0.6 * rnd() ** 3 }, { size: 0.08, seed: 5 })
          const tilt = S.group(); tilt.rotation.x = P / 2
          const neb = nebula(S, { r: 3.3, arms: 3, turns: 0.8, n: 8000, width: 0.09, core: 0.3, thick: 0.03, size: 0.04, sense: -1, parent: tilt })
          const W = (x, y) => [(x - 465) / 130, (480 - y) / 130, 0.5]
          const ln = (a, m, b, both) => { const A = vec(...W(...a)); const M = vec(...W(...m)); const B = vec(...W(...b)); arrowOn(S, path(14, (u) => A.clone().multiplyScalar((1 - u) ** 2).addScaledVector(M, 2 * u * (1 - u)).addScaledVector(B, u * u)), { color: S.theme.dim, width: 2.6, head: 0.2, both }) }
          ln([530, 235], [450, 250], [405, 310]); ln([710, 430], [745, 450], [745, 520]); ln([180, 580], [220, 600], [260, 620]); ln([215, 668], [270, 658], [320, 665], true)
          return (t, dt) => { neb.rotation.y -= dt * 0.05 }
        } },
      { v: '75', t: 'Fig. 75', camera: [2.6, 1.6, 12], target: [0.3, 0, 0], note: 'Russell says particles thrown off a cobalt nucleus turn right-handed from one end and left-handed from the other. That would need two extra gravity shafts at right angles to the first, which he holds to be impossible.',
        build (S) {
          const co = S.globe(1, { lines: 9 }); co.scale.set(1.35, 0.85, 0.85)
          text(S, 'COBALT', { pos: [0, 0, 1.1], size: 0.38, weight: 600 })
          S.line([[-4.9, 0, 0], [4.9, 0, 0]], { width: 1.6, dashed: true, color: S.theme.dim })
          const c = coil(S, { a: [-3.4, 0, 0], b: [3.4, 0, 0], r: 1.6, turns: 7.5, squash: 0.5, width: 1.9 })
          const discs = [-1, 1].map((s) => {
            const g = S.group(); g.position.x = s * 4.0
            S.solid(new THREE.TorusGeometry(0.22, 0.12, 12, 28), { parent: g })
            const w = S.group(g); arrowOn(S, s < 0 ? arc(0.46, 0.6, 5.3, { n: 24 }) : arc(0.46, 5.3, 0.6, { n: 24 }), { width: 2.4, head: 0.22, parent: w })
            text(S, s < 0 ? 'LEFT' : 'RIGHT', { pos: [0, 0.85, 0], size: 0.24, weight: 700, parent: g })
            S.line([pol(-1.3, 0.42), pol(1.5, 0.42)].map((q) => q.add(vec(0, 0, 0))), { width: 1.2, dashed: true, color: S.theme.dim, parent: g })
            flat(S, 'Extra gravity shaft', { pos: [-s * 0.6, -0.85, 0], rot: [0, 0, 0.42], size: 0.21, parent: g })
            return { w, s }
          })
          text(S, 'Gravity shaft', { pos: [2.0, -1.75, 0.6], size: 0.26 }); text(S, 'Direction of motion', { pos: [-1.8, -1.75, 0.6], size: 0.26 })
          const go = S.flow(18, (u, i, o) => c.at(0.5 + (i % 2 ? -1 : 1) * 0.5 * u, o), { size: 0.14, speed: 0.08, color: S.tone(2) })
          return (t, dt) => { go.userData.step(dt); discs.forEach((d) => { d.w.rotation.z += d.s < 0 ? dt * 0.8 : -dt * 0.8 }) }
        } },
      { v: '76', t: 'Fig. 76', camera: [1.6, 1.6, 11.4], note: 'The cosmic clock. Numbers rise from 0 to 4 and fall back round the rim; the hands on the diagonals bend away from each other by equal amounts. Russell says this balance cannot be upset, even by an electron.',
        build (S) {
          const hands = []
          border(S, 6.9, 6.9, { z: -0.3 }); border(S, 6.5, 6.5, { z: -0.3 })
          for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) cross(S, [sx * 2.75, sy * 2.75], 0.4, { parent: undefined })
          for (const r of [3.12, 3.04]) S.line(arc(r, 0, TAU, { n: 160, c: [0, 0, 0] }), { width: 1.4 })
          for (const c of [P / 2, 0, P, -P / 2]) {
            for (const [r1, r0] of [[2.9, 2.82], [2.78, 2.7], [2.66, 2.58]]) S.line([...arc(r1, c - 0.5, c + 0.5, { n: 24 }), ...arc(r0, c + 0.5, c - 0.5, { n: 24 })], { closed: true, width: 1.7, z: 0.05 })
            for (const e of [-1, 1]) arrowOn(S, [pol(3.3, c + e * 0.6, 0.05), pol(2.95, c + e * 0.6, 0.05)], { width: 1.4, head: 0.16 })
          }
          S.line(arc(2.46, 0, TAU, { n: 200, c: [0, 0, 0.1] }), { width: 5, dashed: true, dash: 0.07, gap: 0.05 }); S.line(arc(2.16, 0, TAU, { n: 160, c: [0, 0, 0.1] }), { width: 1.6 })
          S.line(arc(1.62, 0, TAU, { n: 160, c: [0, 0, 0.2] }), { width: 1.6 })
          for (let i = 0; i < 16; i++) text(S, String([0, 1, 2, 3, 4, 3, 2, 1][i % 8 === 0 ? 0 : i <= 8 ? i : 16 - i]), { pos: pol(2.31, P / 2 - i * P / 8, 0.15), size: 0.27, weight: 700 })
          for (const [a, s] of [[90, '='], [-90, '='], [67.5, '+'], [112.5, '+'], [-67.5, '+'], [-112.5, '+'], [22.5, '+'], [-22.5, '+'], [157.5, '+'], [-157.5, '+'], [0, '+'], [180, '+']]) text(S, s, { pos: pol(1.9, a * P / 180, 0.2), size: 0.34, weight: 700 })
          S.annulus(1.35, 1.52, { opacity: 0.25 }).rotation.x = P / 2
          const names = ['infra-red', 'violet', 'blue', 'green', 'yellow', 'orange', 'red']
          names.forEach((s, i) => { for (const m of [1, -1]) arcText(S, s, { r: 1.43, a: P / 2 - m * (0.25 + i * 0.4), size: 0.1, span: 0.22 + s.length * 0.02, under: false, c: [0, 0, 0.3] }) })
          const ticks = []
          for (const r of [0.3, 0.5, 0.7, 0.9, 1.1, 1.28]) { S.line(arc(r, 0, TAU, { n: 80, c: [0, 0, 0.3 + (1.3 - r) * 0.3] }), { width: 2 }); for (let k = 0; k < 20; k++) { const a = (k / 20) * TAU; ticks.push(pol(r - 0.04, a, 0.3 + (1.3 - r) * 0.3), pol(r + 0.05, a, 0.3 + (1.3 - r) * 0.3)) } }
          S.segments(ticks, { width: 1.2 }); S.line([[0, -1.3, 0.5], [0, 1.3, 0.5]], { width: 1.2 })
          for (const y of [-1.05, -0.8, -0.55, 0.55, 0.8, 1.05]) tag(S, '', { r: 0.06, pos: [0, y, 0.55], width: 1.4 })
          S.line(path(90, (u) => pol(0.04 + 0.32 * u, u * 3 * TAU, 0.75)), { width: 2.4 })
          for (let k = 0; k < 4; k++) {
            const g = S.group(); g.position.z = 0.9; S.line([[0.22, 0, 0], [1.95, 0, 0]], { width: 6, parent: g }); arrowOn(S, [[1.55, 0, 0], [1.95, 0, 0]], { width: 3, head: 0.42, parent: g })
            hands.push({ g, a: P / 4 + (k * P) / 2, s: k % 2 ? -1 : 1 })
          }
          const place = (d) => hands.forEach((h) => { h.g.rotation.z = h.a + h.s * d })
          place(0)
          return (t) => place(0.1 * Math.sin(t * 0.45))
        } }
    ]
  },

  'as-77-79': {
    camera: [3.4, 2.3, 11.6],
    note: 'One cube of eight cells in three stages. Russell says curvature appears as a burst, ripens as a sphere, and vanishes into the flat faces of the cube that bounds every wave field.',
    controls: [{ k: 'expand', type: 'range', label: 'Expansion', min: 0, max: 100, step: 1, value: 0, unit: '%', ends: ['Bursts', 'Cubes'], figs: ['all'] }],
    figs: [
      { v: '77', t: 'Fig. 77', note: 'Eight bursts, one to a cell. Curvature appears at each centre and throws spikes out past the cell walls.',
        build (S) { const q = eight(S, 2.3); q.set(0); text(S, 'CURVATURE APPEARS', { pos: [0, 3.55, 0], size: 0.3 }); return (t) => q.cells.forEach((c) => { c.burst.rotation.y = t * 0.15 + c.ph }) } },
      { v: '78', t: 'Fig. 78', note: 'The bursts have closed into eight spheres, each packed into its cell. Curvature is at its fullest.',
        build (S) { const q = eight(S, 2.3); q.set(0.5); text(S, 'CURVATURE MATURES', { pos: [0, 3.55, 0], size: 0.3 }); return (t) => q.cells.forEach((c) => { c.ball.rotation.y = t * 0.2 }) } },
      { v: '79', t: 'Fig. 79', note: 'The spheres have gone into the six flat faces of each cell: eight plain cubes, with no curvature left.',
        build (S) { const q = eight(S, 2.3); q.set(1); text(S, 'CURVATURE DISAPPEARS', { pos: [0, 3.55, 0], size: 0.3 }) } },
      { v: 'all', t: 'Expansion', note: 'Move the slider to carry all eight cells from bursts, through spheres, into cubes.',
        build (S) {
          const q = eight(S, 2.3); const ttl = ['CURVATURE APPEARS', 'CURVATURE MATURES', 'CURVATURE DISAPPEARS'].map((s) => text(S, s, { pos: [0, 3.55, 0], size: 0.3 }))
          let e = 0; let to = 0; q.set(0)
          const show = () => ttl.forEach((l, i) => S.fade(l, i === 0 ? 1 - smooth(0.15, 0.3, e) : i === 1 ? smooth(0.15, 0.3, e) * (1 - smooth(0.7, 0.85, e)) : smooth(0.7, 0.85, e)))
          show()
          return { set (k, v) { if (k === 'expand') to = v / 100 }, update (t, dt) { if (S.paused || !dt) e = to; else e += (to - e) * Math.min(1, dt * 4); if (Math.abs(to - e) < 0.002) e = to; q.set(Math.round(e * 500) / 500); show(); q.cells.forEach((c) => { c.burst.rotation.y = t * 0.15 + c.ph }) } }
        } }
    ]
  },

  'as-80-81': {
    look: 'paper',
    figs: [
      { v: '80', t: 'Fig. 80', camera: [2.2, 3.4, 11], target: [-0.3, 0, 0], note: 'A mirror that stands parallel to the shaft shows the sphere turning the other way: red spins one way, blue the other. Russell says Nature does not place her mirrors like this.',
        build (S) {
          const step = []
          const col = (x, ys, sign) => { for (const y of ys) step.push(spinner(S, { r: 0.8, sign, pos: [x, y, 0] })) }
          for (const [x, sign] of [[-3.3, 1], [1.2, -1]]) {
            col(x, [1.25, -2.6], sign)
            arrowOn(S, [[x, 2.0, 0], [x, 3.5, 0]], { width: 2.4, head: 0.28 }); arrowOn(S, [[x, 0.4, 0], [x, -0.7, 0]], { width: 2.4, head: 0.28 }); arrowOn(S, [[x, -1.8, 0], [x, -0.9, 0]], { width: 2.4, head: 0.28 }) // up, down, up
          }
          const m = S.group(); m.position.set(2.1, 0, -0.9); m.rotation.y = -0.6
          S.plane(2.8, 7.6, { opacity: 0.1, parent: m }); S.line(sq(2.8, 7.6), { closed: true, width: 2.2, parent: m })
          S.segments(Array.from({ length: 16 }, (_, i) => [[-1.4, -3.8 + i * 0.4, 0], [1.4, -3.8 + i * 0.4 + 1.4, 0]]).flat().map((p) => [Math.max(-1.4, Math.min(1.4, p[0])), Math.max(-3.8, Math.min(3.8, p[1])), 0]), { width: 1, opacity: 0.5, color: S.theme.dim, parent: m })
          text(S, 'A', { pos: [4.1, 2.9, 0], size: 0.6, weight: 600 }); arrowOn(S, [[3.7, 2.9, 0], [3.0, 2.9, 0]], { width: 2, head: 0.24 })
          return (t, dt) => step.forEach((f) => f(dt))
        } },
      { v: '81', t: 'Fig. 81', camera: [2.4, 6.8, 11.6], target: [0, -0.2, 0], note: 'Mirrors that lie across the shaft keep the sense of turning: every sphere here, reflection or not, spins the same way. Russell says this is how Nature places her pressure mirrors.',
        build (S) {
          const step = []
          for (const y of [3, 1.1, -1, -3.3]) step.push(spinner(S, { r: 0.6, pos: [0, y, 0] }))
          for (const y of [3.9, -1.85]) {
            const m = S.group(); m.position.y = y; m.rotation.y = 0.12
            S.plane(5.2, 2.4, { opacity: 0.1, parent: m }).rotation.x = -P / 2
            const rim = [[-2.6, 0, -1.2], [2.6, 0, -1.2], [2.6, 0, 1.2], [-2.6, 0, 1.2]]; S.line(rim, { closed: true, width: 2.2, parent: m }); S.line(rim.map((q) => [q[0], -0.12, q[2]]), { closed: true, width: 1.2, parent: m })
            text(S, 'A', { pos: [3.3, 0.25, 1.3], size: 0.6, weight: 600, parent: m }); arrowOn(S, [[2.95, 0.1, 1.15], [2.45, 0, 1.0]], { width: 2, head: 0.22, parent: m })
          }
          for (const [a, b] of [[1.8, 2.3], [0.4, -0.35], [-2.7, -2.1]]) arrowOn(S, [[0, a, 0], [0, b, 0]], { width: 2.4, head: 0.28 })
          return (t, dt) => step.forEach((f) => f(dt))
        } }
    ]
  }
}
