// The Secret of Light, Figs. 1 to 20: the small marginal drawings of Part Three.
import { TAU, lerp, clamp, smooth, vec, path, zero, arrowOn, text, random, dust, THREE } from './kit.js'

// n directions spread evenly over a sphere.
const fib = (n) => Array.from({ length: n }, (_, i) => { const y = 1 - (2 * i + 1) / n; const a = i * 2.39996; const q = Math.sqrt(1 - y * y); return vec(Math.cos(a) * q, y, Math.sin(a) * q) })
const sc = (v, k) => v.clone().multiplyScalar(k)
const AX = [vec(1, 0, 0), vec(0, 1, 0), vec(0, 0, 1)]
const CORNERS = Array.from({ length: 8 }, (_, i) => vec(i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1))
// The corner of a unit cube where a ray along d meets it, as a fraction of the sphere radius.
const cubeR = (d) => 1 / Math.max(Math.abs(d.x), Math.abs(d.y), Math.abs(d.z))

// Convex solid cut out by planes [normal, distance]: its vertices and its faces, each an ordered ring of vertices.
function polyhedron (planes) {
  const P = planes.map(([n, d]) => [vec(...n).normalize(), d]); const V = []
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) for (let k = j + 1; k < P.length; k++) {
    const [a, b, c] = [P[i], P[j], P[k]]; const det = a[0].dot(vec(0, 0, 0).crossVectors(b[0], c[0]))
    if (Math.abs(det) < 1e-6) continue
    const p = vec(0, 0, 0).crossVectors(b[0], c[0]).multiplyScalar(a[1]).addScaledVector(vec(0, 0, 0).crossVectors(c[0], a[0]), b[1]).addScaledVector(vec(0, 0, 0).crossVectors(a[0], b[0]), c[1]).divideScalar(det)
    if (P.every(([n, d]) => n.dot(p) <= d + 1e-6) && !V.some((q) => q.distanceToSquared(p) < 1e-8)) V.push(p)
  }
  const faces = P.map(([n, d]) => {
    const ids = V.map((p, i) => i).filter((i) => Math.abs(n.dot(V[i]) - d) < 1e-5); if (ids.length < 3) return null
    const c = ids.reduce((s, i) => s.add(V[i]), vec(0, 0, 0)).divideScalar(ids.length); const u = V[ids[0]].clone().sub(c).normalize(); const w = vec(0, 0, 0).crossVectors(n, u)
    const ang = (i) => { const q = V[i].clone().sub(c); return Math.atan2(q.dot(w), q.dot(u)) }
    return ids.sort((x, y) => ang(x) - ang(y))
  }).filter(Boolean)
  return { V, faces }
}

// Eight bursting spheres packed 2 x 2 x 2. Pressure 0-1 flattens each into a cube (key names its control).
function cells (S, key, start) {
  const K = 1.1; const rnd = random(10); const D = fib(52); const cut = D.map(() => 0.86 + rnd() * 0.12); const M = 48
  const g = S.root; const R = (d, p) => K * lerp(1, cubeR(d), p)
  const rays = S.segments([[0, 0, 0], [0, 0, 0]], { width: 1.5 }); const rim = S.segments([[0, 0, 0], [0, 0, 0]], { width: 2.2 })
  const pairs = []; for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) if (((i ^ j) & ((i ^ j) - 1)) === 0) pairs.push([i, j])
  const edge = S.segments(CORNERS.flatMap((c) => pairs.flatMap(([i, j]) => [sc(c, K).add(sc(CORNERS[i], K)), sc(c, K).add(sc(CORNERS[j], K))])), { width: 2.2 })
  const mid = AX.map((a, ax) => S.line([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [0, 1, 2].map((m) => (m === ax ? 0 : m === (ax + 1) % 3 ? u : v) * 2.2)), { closed: true, dashed: true, width: 1.2, color: S.theme.dim }))
  dust(S, 8, (i, r, o) => { o.copy(CORNERS[i]).multiplyScalar(K); return 1 }, { size: 0.12 })
  const draw = (p) => {
    const a = []; const b = []
    for (const c of CORNERS) {
      const o = sc(c, K)
      D.forEach((d, i) => { const r = R(d, p); a.push(sc(d, r * 0.42).add(o).toArray(), sc(d, r * cut[i]).add(o).toArray()) })
      for (let w = 0; w < 3; w++) for (let k = 0; k < M; k++) { const f = (n) => { const q = (n / M) * TAU; const d = vec(0, 0, 0); d.setComponent(w, Math.cos(q)); d.setComponent((w + 1) % 3, Math.sin(q)); return sc(d, R(d, p)).add(o).toArray() }; b.push(f(k), f(k + 1)) }
    }
    rays.geometry.setPositions(a.flat()); rim.geometry.setPositions(b.flat())
    edge.material.opacity = smooth(0.35, 1, p); edge.visible = p > 0.36; mid.forEach((l) => { l.material.opacity = smooth(0.5, 1, p); l.visible = p > 0.51 })
  }
  let cur = start; let tgt = start; let shown = cur; draw(cur)
  return {
    set (k, v) { if (k === key) tgt = v / 100 },
    update (t, dt) { cur = S.ease(cur, tgt, dt, 4); if (Math.abs(cur - tgt) < 0.001) cur = tgt; if (cur !== shown) { shown = cur; draw(cur) }; g.rotation.y = 0.12 * Math.sin(t * 0.3) }
  }
}

// The cube and the sphere as two ends of one form. Morph 0 is the cube, 1 the sphere.
function cubeSphere (S, key, start) {
  const H = 2; const geo = new THREE.SphereGeometry(1, 72, 48); const pos = geo.attributes.position; const nor = geo.attributes.normal
  const dir = Array.from({ length: pos.count }, (_, i) => vec(pos.getX(i), pos.getY(i), pos.getZ(i)).normalize()); const n = vec(0, 0, 0)
  const shape = (p) => {
    dir.forEach((d, i) => {
      pos.setXYZ(i, d.x * H * lerp(cubeR(d), 1, p), d.y * H * lerp(cubeR(d), 1, p), d.z * H * lerp(cubeR(d), 1, p))
      const m = Math.max(Math.abs(d.x), Math.abs(d.y), Math.abs(d.z)); n.set(Math.abs(d.x) === m ? Math.sign(d.x) : 0, Math.abs(d.y) === m ? Math.sign(d.y) : 0, Math.abs(d.z) === m ? Math.sign(d.z) : 0).lerp(d, p).normalize()
      nor.setXYZ(i, n.x, n.y, n.z)
    })
    pos.needsUpdate = nor.needsUpdate = true
  }
  const body = S.globe(1, { geometry: geo, lines: 22, opacity: 0.999 }); const cage = S.box(H * 2, { width: 2.4 })
  const words = [['THE CUBE', 1], ['THE SPHERE', 0]].map(([w]) => text(S, w, { pos: [0, -3.5, 0], size: 0.34 }))
  const draw = (p) => {
    shape(p); body.visible = p > 0.03; body.material.uniforms.opacity.value = smooth(0, 0.45, p); cage.material.opacity = lerp(1, 0.3, p)
    S.fade(words[0], 1 - smooth(0.35, 0.5, p)); S.fade(words[1], smooth(0.5, 0.65, p))
  }
  let cur = start; let tgt = start; let shown = cur; draw(cur)
  return {
    set (k, v) { if (k === key) tgt = v / 100 },
    update (t, dt) { cur = S.ease(cur, tgt, dt, 4); if (Math.abs(cur - tgt) < 0.001) cur = tgt; if (cur !== shown) { shown = cur; draw(cur) } }
  }
}

export default {
  'sl-1-3': {
    camera: [0, 0.6, 9],
    note: 'Three signs open the drawings. Love gives from rest and is given back. Power extends from one still point to others. Everything radiates from a centre and returns to it.',
    figs: [
      { v: '1', t: 'Fig. 1', camera: [1.6, 1.4, 8.6], note: 'The symbol of love: a wave that leaves a point of rest, swings to either side and comes home to rest.',
        build (S) {
          const wave = (u) => vec(lerp(-3, 3, u), Math.sin(u * TAU) * 1.5, 0)
          S.line(path(120, wave), { width: 3.4 })
          S.line([[-3, 0, 0], [3, 0, 0]], { width: 1.3, dashed: true, color: S.theme.dim })
          for (const x of [-3, 0, 3]) zero(S, [x, 0, 0])
          const give = S.flow(5, (u, i, o) => o.copy(wave(u)), { size: 0.24, speed: 0.12, color: S.tone(2) })
          return (t, dt) => give.userData.step(dt)
        } },
      { v: '2', t: 'Fig. 2', camera: [4.6, 3, 8], note: 'The symbol of power: rest extended to rest along three axes, six ends about one centre.',
        build (S) {
          const ends = [[2.7, 0, 0], [-2.7, 0, 0], [0, 2.7, 0], [0, -2.7, 0], [0, 0, 2.7], [0, 0, -2.7]]
          for (const e of ends) { S.line([[0, 0, 0], e], { width: 2.4, dashed: true, dash: 0.2, gap: 0.12 }); zero(S, e) }
          zero(S, [0, 0, 0], { size: 0.55 })
          const out = S.flow(18, (u, i, o) => o.set(...ends[i % 6]).multiplyScalar(0.12 + 0.76 * (0.5 - 0.5 * Math.cos(u * TAU))), { size: 0.17, speed: 0.14, color: S.tone(2) })
          return (t, dt) => out.userData.step(dt)
        } },
      { v: '3', t: 'Fig. 3', camera: [3, 1.8, 8.6], note: 'The radial universe: arrows leave the centre and return to it from the boundary.',
        build (S) {
          const R = 2.7
          for (const r of [[0, 0, 0], [Math.PI / 2, 0, 0], [0, 0, Math.PI / 2]]) S.ring(R, { width: 2 }).rotation.set(...r)
          const n = 26; const dir = Array.from({ length: n }, (_, i) => { const y = 1 - (2 * i + 1) / n; const a = i * 2.39996; const q = Math.sqrt(1 - y * y); return vec(Math.cos(a) * q, y, Math.sin(a) * q) })
          const tips = dir.map((d, i) => arrowOn(S, [d.clone().multiplyScalar(i % 2 ? 0.55 : R * 0.96), d.clone().multiplyScalar(1.5), d.clone().multiplyScalar(i % 2 ? R * 0.92 : 0.6)], { width: 1.7, head: 0.24, color: S.tone(i % 2 ? 6 : 2) }))
          zero(S, [0, 0, 0], { size: 0.65 })
          return (t) => tips.forEach((g, i) => g.position.copy(dir[i]).multiplyScalar(0.14 * Math.sin(t * 1.6) * (i % 2 ? 1 : -1)))
        } }
    ]
  },
  'sl-5-6': {
    camera: [0, 0.6, 10],
    note: 'Light reflects. From the still centre of three mirror planes, Russell says, every giving travels to six opposite planes and is given back, so each action is its own reaction.',
    figs: [
      { v: '5', t: 'Fig. 5', camera: [4.6, 3.2, 9.8], note: 'Mirror planes of reaction. The three dashed planes cross at the centre. Blue givings go out to the six outer planes and red regivings come home.',
        build (S) {
          const H = 2.2; const tick = S.tone(6); const back = S.tone(2)
          S.box(H * 2, { width: 2.6 })
          dust(S, 8, (i, r, o) => { o.copy(CORNERS[i]).multiplyScalar(H); return 1 }, { size: 0.2 })
          const sq = (ax, s) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => (ax === 0 ? [s, a * H, b * H] : ax === 1 ? [a * H, s, b * H] : [a * H, b * H, s]))
          for (let ax = 0; ax < 3; ax++) {
            S.line(sq(ax, 0), { closed: true, dashed: true, width: 1.3, color: S.theme.dim })
            for (const s of [-H, 0, H]) { const p = S.plane(H * 2, H * 2, { opacity: s ? 0.04 : 0.08 }); if (ax === 0) p.rotation.y = Math.PI / 2; if (ax === 1) p.rotation.x = Math.PI / 2; p.position.setComponent(ax, s) }
          }
          const dirs = AX.flatMap((a) => [a, sc(a, -1)])
          dirs.forEach((e, i) => {
            const off = sc(AX[((i >> 1) + 1) % 3], 0.16)
            arrowOn(S, [sc(e, 0.4), sc(e, H - 0.12)], { head: 0.2, width: 2, color: tick })
            arrowOn(S, [sc(e, H - 0.2).add(off), sc(e, 0.5).add(off)], { head: 0.17, width: 1.4, dashed: true, color: back })
          })
          zero(S, [0, 0, 0], { size: 0.5 })
          const run = S.flow(24, (u, i, o) => o.copy(dirs[i % 6]).multiplyScalar(0.3 + (u < 0.5 ? 2 * u : 2 - 2 * u) * (H - 0.4)), { size: 0.14, speed: 0.1, colorAt: (u) => new THREE.Color(u < 0.5 ? tick : back) })
          return (t, dt) => run.userData.step(dt)
        } },
      { v: '6', t: 'Fig. 6', camera: [2.6, 1.6, 9.2], note: 'The explosive action. Rays burst from a small ring in every direction, thick near the centre and broken into fragments further out.',
        build (S) {
          const rnd = random(6); const D = fib(150); const near = []; const far = []
          for (const d of D) {
            const a = 0.8 + rnd() * 0.08; const b = a + 0.5 + rnd() * 0.7; const c = b + 0.18 + rnd() * 0.25; const e = c + 0.12 + rnd() * 0.3
            near.push(sc(d, a), sc(d, b)); far.push(sc(d, c), sc(d, e))
          }
          S.segments(near, { width: 2.2 }); S.segments(far, { width: 1.3, opacity: 0.8 })
          for (const r of [[0, 0, 0], [Math.PI / 2, 0, 0], [0, 0, Math.PI / 2]]) S.ring(0.62, { width: 1.8 }).rotation.set(...r)
          const out = S.flow(70, (u, i, o) => o.copy(D[(i * 3) % D.length]).multiplyScalar(0.8 + u * 2.8), { size: 0.08, speed: 0.13, color: S.tone(6) })
          return (t, dt) => out.userData.step(dt)
        } }
    ]
  },
  'sl-7-8': {
    camera: [0, 0.4, 10.5],
    note: 'Every action is answered at once, Russell says, and the answer comes back again in turn from the boundary. Blue arrows go out from the still centre, red arrows come in from the walls.',
    figs: [
      { v: '7', t: 'Fig. 7', camera: [3.4, 1.2, 11], note: 'Simultaneous reactions. From the zero, arrows go out to the dashed planes and meet the arrows returning from the ends of the box.',
        build (S) {
          const out = S.tone(6); const inn = S.tone(2)
          S.box([2.2, 5.6, 2.2], { width: 2.4 })
          for (const y of [1.7, -1.7]) { S.line([[-1.1, y, -1.1], [1.1, y, -1.1], [1.1, y, 1.1], [-1.1, y, 1.1]], { closed: true, dashed: true, width: 1.4 }); const p = S.plane(2.2, 2.2, { opacity: 0.07 }); p.rotation.x = Math.PI / 2; p.position.y = y }
          for (const s of [1, -1]) {
            arrowOn(S, [[0, s * 0.45, 0], [0, s * 1.6, 0]], { head: 0.24, width: 2.6, color: out })
            arrowOn(S, [[0, s * 2.62, 0], [0, s * 1.8, 0]], { head: 0.24, width: 2.6, color: inn })
          }
          zero(S, [0, 0, 0], { size: 0.55 })
          const go = S.flow(10, (u, i, o) => o.set(0, (i % 2 ? -1 : 1) * (0.45 + u * 1.15), 0), { size: 0.13, speed: 0.12, color: out })
          const come = S.flow(10, (u, i, o) => o.set(0, (i % 2 ? -1 : 1) * (2.62 - u * 0.82), 0), { size: 0.13, speed: 0.12, color: inn })
          return (t, dt) => { go.userData.step(dt); come.userData.step(dt) }
        } },
      { v: '8', t: 'Fig. 8', camera: [5, 3.4, 15], note: 'Sequential reaction. Action bursts outward from the zero in a ring of blue arrows, then red arrows return from every wall, edge and corner of a real box.',
        build (S) {
          const H = 2.7; const out = S.tone(6); const inn = S.tone(2)
          S.box(H * 2, { width: 2.6 })
          const walls = []
          for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) { const d = vec(x, y, z); const w = sc(d, H / Math.max(Math.abs(x), Math.abs(y), Math.abs(z))); walls.push(w); arrowOn(S, [sc(w, 0.95), sc(w, 0.6)], { head: 0.22, width: 1.7, color: inn }) }
          const D = fib(22)
          for (const d of D) arrowOn(S, [sc(d, 0.5), sc(d, 1.25)], { head: 0.18, width: 1.7, color: out })
          zero(S, [0, 0, 0], { size: 0.55 })
          const go = S.flow(44, (u, i, o) => o.copy(D[i % 22]).multiplyScalar(0.5 + u * 0.75), { size: 0.1, speed: 0.14, color: out })
          const come = S.flow(52, (u, i, o) => o.copy(walls[i % 26]).multiplyScalar(0.95 - u * 0.35), { size: 0.1, speed: 0.14, color: inn })
          return (t, dt) => { go.userData.step(dt); come.userData.step(dt) }
        } }
    ]
  },
  'sl-9-12': {
    camera: [4, 2.6, 10],
    note: 'Russell holds that an action anywhere is repeated everywhere. Eight packed bursts meet, press into cubes, and their diagonals become the eight two-way directions of force.',
    controls: [
      { k: 'p10', figs: ['10'], type: 'range', label: 'Pressure', min: 0, max: 100, step: 1, value: 0, unit: '%', ends: ['Spheres', 'Cubes'] },
      { k: 'p11', figs: ['11'], type: 'range', label: 'Pressure', min: 0, max: 100, step: 1, value: 100, unit: '%', ends: ['Spheres', 'Cubes'] }
    ],
    figs: [
      { v: '9', t: 'Fig. 9', camera: [4.7, 3.0, 11.2], note: 'All action is omnipresent. Along each of the three axes the same small zero is repeated outward from the centre, so the same action stands at every step.',
        build (S) {
          const L = 4; const ends = AX.flatMap((a) => [a, sc(a, -1)])
          S.segments(AX.flatMap((a) => [sc(a, -L), sc(a, L)]), { width: 2.2 })
          for (const e of ends) { arrowOn(S, [sc(e, L - 0.3), sc(e, L)], { head: 0.3, width: 2 }); for (let k = 1; k <= 3; k++) zero(S, sc(e, k * 1.05), { size: 0.36 }) }
          zero(S, [0, 0, 0], { size: 0.6 })
          const run = S.flow(24, (u, i, o) => o.copy(ends[i % 6]).multiplyScalar(0.6 + u * 3.2), { size: 0.12, speed: 0.1, color: S.tone(2) })
          return (t, dt) => run.userData.step(dt)
        } },
      { v: '10', t: 'Fig. 10', camera: [4.4, 3, 11], note: 'Repeated explosions meet. Eight bursting spheres touch at six points each. Raise the pressure and Russell says they flatten into cubes, since all space must be filled.', build: (S) => cells(S, 'p10', 0) },
      { v: '11', t: 'Fig. 11', camera: [4.4, 3, 11], note: 'Repeated explosions compress. The same eight are pressed into cubes, and the rays that crossed in the spheres now meet along the diagonals.', build: (S) => cells(S, 'p11', 1) },
      { v: '12', t: 'Fig. 12', camera: [4.2, 3, 13.5], note: 'The eight two-way directions of force. In each cube the diagonals to the eight corners carry force out and back, and Russell makes these the basis of the octave wave.',
        build (S) {
          const H = 2.4; const out = S.tone(6); const inn = S.tone(2)
          S.box(H * 2, { width: 2.6 })
          const NUM = [[-1, 1, 1], [-1, 1, -1], [1, 1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1], [-1, -1, -1], [1, 1, 1]]
          CORNERS.forEach((c) => {
            const k = c.clone().multiplyScalar(H); const lab = NUM.findIndex((q) => q[0] === c.x && q[1] === c.y && q[2] === c.z) + 1
            S.line([[0, 0, 0], k], { width: 1.3, dashed: true, color: S.theme.dim })
            arrowOn(S, [sc(k, 0.12), sc(k, 0.36)], { head: 0.18, width: 1.8, color: out })
            arrowOn(S, [sc(k, 0.95), sc(k, 0.7)], { head: 0.2, width: 1.8, color: inn })
            text(S, String(lab), { pos: sc(k, 1.12), size: 0.34 }); text(S, String(lab), { pos: sc(k, 0.25).add(vec(0.12, 0.14, 0.2)), size: 0.2 })
          })
          for (const r of [[0, 0, 0], [Math.PI / 2, 0, 0], [0, 0, Math.PI / 2]]) S.ring(0.12, { width: 1.6 }).rotation.set(...r)
          const run = S.flow(16, (u, i, o) => o.copy(CORNERS[i % 8]).multiplyScalar(H * (0.15 + 0.8 * (0.5 - 0.5 * Math.cos(u * TAU)))), { size: 0.14, speed: 0.1, color: S.tone(2) })
          return (t, dt) => run.userData.step(dt)
        } }
    ]
  },
  'sl-13-14': {
    camera: [4.2, 2.6, 12.5],
    note: 'Russell calls the cube and the sphere the two opposite forms from which all others come, one the other contracted or extended. Slide between them and see the same body change its face.',
    controls: [
      { k: 'm13', figs: ['13'], type: 'range', label: 'Form', min: 0, max: 100, step: 1, value: 0, unit: '%', ends: ['Cube', 'Sphere'] },
      { k: 'm14', figs: ['14'], type: 'range', label: 'Form', min: 0, max: 100, step: 1, value: 100, unit: '%', ends: ['Cube', 'Sphere'] }
    ],
    figs: [
      { v: '13', t: 'Fig. 13', note: 'The cube, drawn as an open frame. For Russell it is the sphere extended to cold darkness.', build: (S) => cubeSphere(S, 'm13', 0) },
      { v: '14', t: 'Fig. 14', note: 'The sphere, engraved so that its middle is the lightest part. For Russell it is the cube contracted to white heat.', build: (S) => cubeSphere(S, 'm14', 1) }
    ]
  },
  'sl-15': {
    camera: [0, 0.6, 14],
    note: 'Russell says that every crystal form is a section of a cube, fixed by where it stands in its wave field. Each solid here is cut from planes, with the cube it would fill drawn faintly round it.',
    controls: [{ k: 'cage', type: 'toggle', label: 'Enclosing cube', value: true }],
    build (S) {
      const ring = (n, ny, d, off = 0) => Array.from({ length: n }, (_, k) => { const a = off + (k * TAU) / n; return [[Math.cos(a), ny, Math.sin(a)], d] })
      const f = (1 + Math.sqrt(5)) / 2
      const cube = AX.flatMap((a) => [[a.toArray(), 1], [sc(a, -1).toArray(), 1]])
      const signs = [-1, 1]
      const dodeca = [...signs.flatMap((x) => signs.flatMap((y) => signs.map((z) => [x, y, z]))), ...signs.flatMap((a) => signs.flatMap((b) => [[0, a / f, b * f], [a / f, b * f, 0], [b * f, 0, a / f]]))]
      const icosa = signs.flatMap((a) => signs.flatMap((b) => [[0, a, b * f], [a, b * f, 0], [b * f, 0, a]]))
      const octa = CORNERS.map((c) => c.toArray())
      const L = 3.4; const T = 2.7; const A = Math.PI / 6
      const list = [
        { at: [-L, T], planes: [...ring(6, 0.3, 1), ...ring(6, -0.3, 1)], fit: 1.3, tilt: [0.1, 0, 0.08] },
        { at: [0, T], planes: [...ring(4, 0.5, 1, Math.PI / 4), ...ring(4, -0.5, 1, Math.PI / 4)], fit: 1.15, tilt: [0.2, 0, 0.15] },
        { at: [L, T], planes: dodeca.map((n) => [n, 1]), fit: 1.15, tilt: [0.3, 0, 0.2] },
        { at: [-L, 0], planes: cube, fit: 0.75, tilt: [0.35, 0, 0.2], cage: false },
        { at: [0, 0], planes: [...icosa.map((n) => [n, 1]), ...dodeca.map((n) => [n, 0.974])], fit: 1.25, tilt: [0.3, 0, 0.2] },
        { at: [L, 0], planes: [...ring(6, 0, 0.8, A), ...ring(6, 0.8, 1.1, A), ...ring(6, -0.8, 1.1, A)], fit: 1.1, tilt: [0.15, 0, 0.1] },
        { at: [-L, -T], planes: [...cube, ...octa.map((n) => [n, 1.2])], fit: 1.15, tilt: [0.4, 0, 0.25] },
        { at: [0, -T], planes: [...ring(6, 0, 0.55), [[0.25, 1, 0.1], 1.5], ...ring(6, -1.2, 1)], fit: 1.25, tilt: [0.08, 0, 0.1] },
        { at: [L, -T], planes: [...ring(6, 0, 1, A), ...ring(6, 0.9, 1.47, A), ...ring(6, -0.9, 1.47, A), ...ring(6, 0.45, 1.36), ...ring(6, -0.45, 1.36)], fit: 1.25, tilt: [0.12, 0, 0.1] }
      ]
      const made = list.map((c, i) => {
        const { V, faces } = polyhedron(c.planes); const m = Math.max(...V.flatMap((v) => [Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)]))
        const g = S.group(); g.position.set(...c.at, 0); g.scale.setScalar(c.fit / m)
        const t = S.group(g); t.rotation.set(...c.tilt)
        const seg = []; const seen = new Set(); const tri = []
        for (const fc of faces) fc.forEach((a, k) => {
          const b = fc[(k + 1) % fc.length]; const key = a < b ? `${a},${b}` : `${b},${a}`
          if (!seen.has(key)) { seen.add(key); seg.push(V[a], V[b]) }
          if (k > 0 && k < fc.length - 1) tri.push(...V[fc[0]].toArray(), ...V[a].toArray(), ...V[b].toArray())
        })
        S.segments(seg, { width: 1.9, parent: t })
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3))
        S.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: S.theme.ink, transparent: true, opacity: 0.06, side: THREE.DoubleSide, depthWrite: false })), t)
        const cage = c.cage === false ? null : S.box(2 * m, { parent: t, opacity: 0.3, color: S.theme.dim })
        return { g, cage, w: (i % 2 ? -1 : 1) * 0.16 }
      })
      return {
        set (k, v) { if (k === 'cage') made.forEach((c) => { if (c.cage) c.cage.visible = !!v }) },
        update (t) { made.forEach((c, i) => { c.g.rotation.y = c.w * t + i * 0.7 }) }
      }
    }
  },
  'sl-17-20': {
    camera: [0, 0.8, 11],
    note: 'Russell builds electric action from two equal and opposite conditions, one compressed and one expanded, that must interchange. The figures go from a plus and minus pair, to two tanks, to a battery whose cells are equal.',
    controls: [{ k: 'open', figs: ['18'], type: 'range', label: 'Petcock', min: 0, max: 100, step: 1, value: 0, unit: '%', ends: ['Shut', 'Open'] }],
    figs: [
      { v: '17', t: 'Fig. 17', camera: [1.6, 1.6, 11.5], note: 'X plus zero equals zero minus X. A plus and a minus circle are joined by one wave through the sphere of rest, and Russell says they give to each other along it.',
        build (S) {
          const hot = S.tone(2); const cold = S.tone(6)
          const wave = (u) => vec(lerp(-3.5, 3.5, u), -0.9 * Math.sin(u * TAU), 0)
          const core = S.add(new THREE.Mesh(new THREE.SphereGeometry(1.2, 40, 28), new THREE.MeshBasicMaterial({ color: S.theme.ink, transparent: true, opacity: 0.93, depthWrite: false }))); core.renderOrder = -1
          const rnd = random(17); dust(S, 260, (i, r, o) => { o.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize().multiplyScalar(0.75 * rnd() ** 1.6); return 1 }, { size: 0.06, color: S.theme.bg })
          S.line(path(140, wave), { width: 4 })
          for (const [x, c, s] of [[-4.5, hot, '+'], [4.5, cold, '\u2212']]) { S.globe(0.65, { color: c, lines: 15 }).position.x = x; text(S, s, { pos: [x, 0, 0.8], size: 0.8 }) }
          const give = S.flow(6, (u, i, o) => o.copy(wave(u)), { size: 0.16, speed: 0.1, color: hot }); const back = S.flow(6, (u, i, o) => o.copy(wave(1 - u)), { size: 0.16, speed: 0.1, color: cold })
          return (t, dt) => { give.userData.step(dt); back.userData.step(dt) }
        } },
      { v: '18', t: 'Fig. 18', camera: [2.4, 1.8, 12], note: 'Basis of motion. A room holds two equal tanks joined by a pipe and petcock. One tank is full and one is emptied. Open the petcock and the full tank gives until the two match.',
        build (S) {
          const hot = S.tone(2); const cold = S.tone(6); const Y = -1.25; const X = 2.15
          S.box([8.4, 4.2, 4.4], { width: 1.8, color: S.theme.line })
          const floor = S.plane(8.4, 4.4, { opacity: 0.06 }); floor.rotation.x = Math.PI / 2; floor.position.y = -2.1
          for (const [s, c] of [[-1, cold], [1, hot]]) {
            S.box([2.8, 1.7, 2], { width: 2.6, color: c }).position.set(s * X, Y, 0)
            S.solid(new THREE.BoxGeometry(2.8, 1.7, 2), { color: c, opacity: 0.08 }).position.set(s * X, Y, 0)
            text(S, s < 0 ? '\u2212' : '+', { pos: [s * X, Y, 1.1], size: 0.9, color: c })
          }
          const pipe = S.solid(new THREE.CylinderGeometry(0.09, 0.09, 1.6, 16)); pipe.rotation.z = Math.PI / 2; pipe.position.y = Y
          S.solid(new THREE.SphereGeometry(0.24, 20, 14)).position.y = Y
          S.solid(new THREE.CylinderGeometry(0.06, 0.06, 0.45, 12)).position.y = Y + 0.3
          const handle = S.group(); handle.position.y = Y + 0.55; S.solid(new THREE.BoxGeometry(0.8, 0.08, 0.14), { parent: handle })
          const N = 90; const rnd = random(18); const home = Array.from({ length: N }, () => [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1]); const ph = Array.from({ length: N }, () => rnd() * TAU)
          let cur = 0; let tgt = 0; let tt = 0; let ang = 0; const b = vec(0, 0, 0); const P1 = vec(0.8, Y, 0); const P2 = vec(-0.8, Y, 0)
          const at = (i, s, o) => o.set(s * X + home[i][0] * 1.15 + Math.sin(tt * 0.9 + ph[i]) * 0.12, Y + home[i][1] * 0.6 + Math.sin(tt * 1.1 + ph[i] * 2) * 0.1, home[i][2] * 0.75 + Math.cos(tt * 0.8 + ph[i]) * 0.12)
          const gas = S.flow(N, (u, i, o) => {
            at(i, 1, o); const c = i % 2 ? 0 : clamp((cur - (0.8 * i) / N) * 5); if (c <= 0) return
            at(i, -1, b); const s = c * 3
            if (s < 1) o.lerp(P1, s); else if (s < 2) o.copy(P1).lerp(P2, s - 1); else o.copy(P2).lerp(b, s - 2)
          }, { size: 0.13, speed: 0, color: S.theme.ink })
          return {
            set (k, v) { if (k === 'open') tgt = v / 100 },
            update (t, dt) { tt += dt; cur = S.ease(cur, tgt, dt, 1.4); ang = S.ease(ang, tgt > 0 ? 1 : 0, dt, 6); handle.rotation.y = ang * Math.PI / 2; gas.userData.step(dt) }
          }
        } },
      { v: '19', t: 'Fig. 19', camera: [3.2, 2.4, 10.5], note: 'Equal opposite potentials. A battery of two equal cells, minus on one side, plus on the other, and the zero of balance between them.',
        build (S) {
          const hot = S.tone(2); const cold = S.tone(6)
          S.box([6.4, 2.6, 2.2], { width: 2.6 })
          for (const x of [-1.5, 1.5]) { S.solid(new THREE.CylinderGeometry(0.26, 0.26, 0.16, 24)).position.set(x, 1.38, 0); S.solid(new THREE.CylinderGeometry(0.15, 0.15, 0.3, 20)).position.set(x, 1.6, 0) }
          for (const [s, c] of [[-1, cold], [1, hot]]) { S.solid(new THREE.BoxGeometry(3.2, 2.6, 2.2), { color: c, opacity: 0.07 }).position.x = s * 1.6; text(S, s < 0 ? '\u2212' : '+', { pos: [s * 2.1, 0, 1.2], size: 0.9, color: c }) }
          zero(S, [0, 0, 1.2], { size: 0.55 })
          const a = S.flow(8, (u, i, o) => o.set(lerp(2.6, -2.6, u), 0.45, 0), { size: 0.13, speed: 0.1, color: hot }); const b = S.flow(8, (u, i, o) => o.set(lerp(-2.6, 2.6, u), -0.45, 0), { size: 0.13, speed: 0.1, color: cold })
          return (t, dt) => { a.userData.step(dt); b.userData.step(dt) }
        } },
      { v: '20', t: 'Fig. 20', camera: [3.2, 2.4, 11], note: 'Balanced interchange between equal conditions. The line AB is the still, static equator that divides the cells. The line CD runs across them as the dynamic equator, at right angles to it.',
        build (S) {
          const hot = S.tone(2); const cold = S.tone(6)
          S.box([6.4, 2.6, 2.2], { width: 2.6 })
          for (const x of [-1.5, 1.5]) { S.solid(new THREE.CylinderGeometry(0.26, 0.26, 0.16, 24)).position.set(x, 1.38, 0); S.solid(new THREE.CylinderGeometry(0.15, 0.15, 0.3, 20)).position.set(x, 1.6, 0) }
          S.line([[0, -3.1, 0], [0, 3, 0]], { width: 2.4 }); S.line([[-4.1, 0, 0], [4.1, 0, 0]], { width: 2.4 })
          const mid = S.plane(2.2, 2.6, { opacity: 0.1 }); mid.rotation.y = Math.PI / 2
          for (const [s, c] of [[-1, cold], [1, hot]]) text(S, s < 0 ? '\u2212' : '+', { pos: [s * 1.7, 0.6, 1.2], size: 0.8, color: c })
          for (const [l, p] of [['A', [0, 3.5, 0]], ['B', [0, -3.5, 0]], ['C', [-4.6, 0, 0]], ['D', [4.6, 0, 0]]]) text(S, l, { pos: p, size: 0.42, weight: 600 })
          zero(S, [0, 0, 0], { size: 0.55 })
          const a = S.flow(8, (u, i, o) => o.set(lerp(4, -4, u), 0, 0), { size: 0.13, speed: 0.1, color: hot }); const b = S.flow(8, (u, i, o) => o.set(lerp(-4, 4, u), 0, 0.3), { size: 0.13, speed: 0.1, color: cold })
          return (t, dt) => { a.userData.step(dt); b.userData.step(dt) }
        } }
    ]
  }
}
