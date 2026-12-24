// The Universal One: the plates of the wave. Cones and discs of the atom, the oblate
// Earth, the basis of the atom, the true wave, pressure zones, the sun and mass.
import { TAU, lerp, clamp, vec, THREE, path, arc, text, textOn, arcText, flat, tag, zero, hatch, arrowOn, coil, cone, random, gauss } from './kit.js'

const P = Math.PI
const ell = (a, b, o = {}) => arc(a, 0, TAU, { n: 96, ry: b, ...o })
const lab = (S, str, pos, o = {}) => text(S, str, { pos, size: 0.2, ...o })
const axisCone = (S, r, parent) => cone(S, { apex: [0, 0, 0], base: [0, 1, 0], r, rays: 14, rings: 0, parent })

// A wire spheroid: meridians and parallels as scaled unit rings. `lat` holds heights in -1..1.
function spheroid (S, a, b, { m = 6, lat = [-0.6, 0.6], width = 1, opacity = 0.55, color, parent, thick = 0 } = {}) {
  const g = S.group(parent); g.scale.set(a, b, a)
  for (let i = 0; i < m; i++) {
    const w = S.group(g); w.rotation.y = (i * P) / m
    S.ring(1, { width: i === 0 && thick ? thick : width, opacity: i === 0 && thick ? 1 : opacity, color, parent: w }).rotation.x = P / 2
  }
  for (const l of [0, ...lat]) S.ring(Math.sqrt(1 - l * l), { width: l ? width : width * 1.8, opacity, color, parent: g }).position.y = l
  return g
}

// Dash a polyline by arc length into segment pairs, for S.segments.
function dashes (pts, d = 0.12, gap = 0.08) {
  const out = []; let on = true; let left = d
  for (let i = 1; i < pts.length; i++) {
    const a = vec(...pts[i - 1]); const b = vec(...pts[i]); let len = a.distanceTo(b); let at = 0
    const dir = b.clone().sub(a).normalize()
    while (len - at > left) {
      if (on) out.push(a.clone().addScaledVector(dir, at), a.clone().addScaledVector(dir, at + left))
      at += left; on = !on; left = on ? d : gap
    }
    if (on) out.push(a.clone().addScaledVector(dir, at), b.clone())
    left -= len - at
  }
  return out
}

// Chain of half ellipses alternating about y0, as Russell draws his wave. signs: +1 crest, -1 trough.
function chain (x0, y0, r, A, signs, n = 30) {
  const pts = []
  signs.forEach((s, i) => { for (let k = i ? 1 : 0; k <= n; k++) { const q = (k / n) * P; pts.push([x0 + 2 * r * i + r - r * Math.cos(q), y0 + s * A * Math.sin(q)]) } })
  return pts
}

// Open ribbon of a curve in XY, extruded along z: the surface of the water.
function ribbon (S, pts, z, { opacity = 0.08, parent } = {}) {
  const pos = []; const idx = []
  pts.forEach((p, i) => { pos.push(p[0], p[1], -z, p[0], p[1], z); if (i) { const b = (i - 1) * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2) } })
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx)
  return S.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: S.theme.ink, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false })), parent)
}

// A small plus (kind 'p') or minus (kind 'm') drawn with strokes.
function mark (S, kind, x, y, s = 0.3, o = {}) {
  const seg = [[x - s, y, 0], [x + s, y, 0]]
  if (kind === 'p') seg.push([x, y - s, 0], [x, y + s, 0])
  return S.segments(seg, { width: 2.6, ...o })
}

// A cone with apex at the origin and base at y = 1, scaled in y to any length.
function wedge (S, r, parent) {
  const g = S.group(parent); const seg = []
  for (let i = 0; i < 12; i++) { const w = (i / 12) * TAU; seg.push([0, 0, 0], [Math.cos(w) * r, 1, Math.sin(w) * r]) }
  S.segments(seg, { opacity: 0.6, parent: g })
  for (let i = 1; i <= 3; i++) S.ring((r * i) / 3, { width: i === 3 ? 1.8 : 1, opacity: 0.8, parent: g }).position.y = i / 3
  const geo = new THREE.ConeGeometry(r, 1, 40, 1, true); geo.rotateX(P); geo.translate(0, 0.5, 0)
  g.userData.shade = S.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: S.theme.ink, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false })), g)
  return g
}

// Octahedron with edges: the diamond at the heart of the cones.
function gem (S, w, h, { opacity = 0.35, parent } = {}) {
  const g = S.group(parent); const geo = new THREE.OctahedronGeometry(1); geo.scale(w, h, w)
  S.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: S.theme.ink, transparent: true, opacity, depthWrite: false })), g)
  S.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: S.theme.ink })), g)
  return g
}

export default {
  // ------------------------------------------------------------------ 117
  'u1-117': {
    camera: [2.4, 1.4, 12.4],
    target: [0, 0.3, 0],
    note: ['Russell draws force as a double spiral, one arm solid and giving out, one dashed and drawing in. Seen from the side, he says, the spiral lies on the surface of a cone.', 'Slide the cone from hydrogen to carbon. As it shortens, the cone flattens until the spiral is a watch spring in one plane.'],
    controls: [{ k: 'cone', type: 'range', label: 'Cone depth', min: 0, max: 3, step: 0.01, value: 2, ends: ['Deep cone', 'Flat spring'], names: ['1+ hydrogen', '2+ magnesium', '3+ aluminium', '4 carbon'] }],
    build (S) {
      const R = 2.4; const T = 8; const N = 360; const spin = S.group()
      const depth = (s) => 3.4 * Math.pow(1 - s / 3, 1.3)
      const sp = (ph, d) => path(N, (u) => { const q = 0.015 + u * 0.985; const a = ph - u * T * TAU; return [Math.cos(a) * R * q, Math.sin(a) * R * q, -d * (1 - q)] })
      const rays = (d) => { const o = []; for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; o.push([0, 0, -d], [Math.cos(a) * R, Math.sin(a) * R, 0]) } return o }
      let D = depth(2)
      const ray = S.line(rays(D), { width: 1, color: S.theme.line, opacity: 0.5, parent: spin })
      const solid = S.line(sp(0, D), { width: 2.4, parent: spin })
      const dash = S.line(sp(P, D), { width: 1.8, dashed: true, dash: 0.1, gap: 0.07, parent: spin })
      S.line(ell(R, R), { width: 1.6, color: S.theme.dim, parent: spin })
      const onSolid = (u, i, o) => { const q = 0.015 + u * 0.985; const a = -u * T * TAU; o.set(Math.cos(a) * R * q, Math.sin(a) * R * q, -D * (1 - q)) }
      const onDash = (u, i, o) => { const w = 1 - u; const q = 0.015 + w * 0.985; const a = P - w * T * TAU; o.set(Math.cos(a) * R * q, Math.sin(a) * R * q, -D * (1 - q)) }
      const out = S.flow(18, onSolid, { size: 0.15, speed: 0.05, color: S.tone(6), parent: spin })
      const inn = S.flow(18, onDash, { size: 0.15, speed: 0.05, color: S.tone(2), parent: spin })
      // arrows at the rim: discharge (blue, solid) and charge (red, dashed), both clockwise
      const Ra = R * 1.32
      const big = (a0, a1, c, o = {}) => arrowOn(S, arc(Ra, a0, a1, { n: 40 }), { width: 4.5, head: 0.42, color: S.tone(c), ...o })
      big(2.0, 0.2, 6); big(-1.1, -2.95, 6)
      big(0.55, -0.4, 2, { dashed: true, width: 2.6, head: 0.3 }); big(3.7, 2.75, 2, { dashed: true, width: 2.6, head: 0.3 })
      arcText(S, 'EXPANDING, CENTRIFUGAL ORBIT OF RADIATION', { r: R * 1.17, a: 1.75, size: 0.14, span: 1.3 })
      arcText(S, 'CONTRACTING, CENTRIPETAL ORBIT OF GENERATION', { r: R * 1.06, a: 1.55, size: 0.12, span: 1.3, color: S.theme.dim })
      arcText(S, 'EXPANDING, CENTRIFUGAL ORBIT OF RADIATION', { r: R * 1.17, a: -1.4, size: 0.14, span: 1.3, under: true })
      arcText(S, 'CONTRACTING, CENTRIPETAL ORBIT OF GENERATION', { r: R * 1.06, a: -1.6, size: 0.12, span: 1.3, under: true, color: S.theme.dim })
      lab(S, 'DISCHARGING', [3.9, 2.35, 0], { size: 0.19 }); lab(S, 'DISCHARGING', [-3.9, -2.35, 0], { size: 0.19 })
      lab(S, 'CHARGING', [3.7, 0.2, 0], { size: 0.19 }); lab(S, 'CHARGING', [-3.7, -0.2, 0], { size: 0.19 })
      mark(S, 'p', 3.9, 1.9, 0.14); mark(S, 'm', 3.9, 2.8, 0.2); mark(S, 'p', 3.7, 0.65, 0.2); mark(S, 'm', 3.7, -0.3, 0.2)
      mark(S, 'p', -3.9, -2.8, 0.14); mark(S, 'm', -3.9, -1.9, 0.2); mark(S, 'p', -3.7, 0.3, 0.2); mark(S, 'm', -3.7, -0.65, 0.2)
      lab(S, 'ALL DIRECTION IS CURVED - ALL MOTION IS SPIRAL', [0, 4.0, 0], { size: 0.28, weight: 600 })
      lab(S, 'Generating matter seeks\nhigher pressure zones', [-4.1, 3.0, 0], { size: 0.25, color: S.theme.dim }); lab(S, 'Radiating matter seeks\nlower pressure zones', [4.1, -2.2, 0], { size: 0.25, color: S.theme.dim })
      let goal = 2; let cur = 2; let shown = -1
      return {
        set (k, v) { goal = v },
        update (t, dt) {
          cur = S.ease(cur, goal, dt)
          if (Math.abs(cur - shown) > 1e-4) { shown = cur; D = depth(cur); S.setLine(solid, sp(0, D)); S.setLine(dash, sp(P, D)); S.setLine(ray, rays(D)) }
          spin.rotation.z = -t * 0.05
          out.userData.step(dt); inn.userData.step(dt)
        }
      }
    }
  },

  // ------------------------------------------------------------------ 120
  'u1-120': {
    camera: [1.8, 3.4, 16.5],
    target: [0.5, 0.5, 0],
    note: ['Four positions of the one ecliptic. Russell draws the cone of the ecliptic inside a sphere, then inside ever flatter ellipses, until the cone is a single disc.', 'Look at the corners marked A: they travel outwards and the axis between them shrinks. For him this is why the carbon type behaves differently from the hydrogen type.'],
    build (S) {
      const rows = [
        { a: 1.45, b: 1.45, f: 0.66, y: 3.3, n: 'FIRST POSITION\nhydrogen type', tag: '1+', side: 1.5 },
        { a: 2.55, b: 0.95, f: 0.62, y: 0.85, n: 'SECOND POSITION\nmagnesium type', tag: '2+', side: 1.55 },
        { a: 3.4, b: 0.62, f: 0.8, y: -1.2, n: 'THIRD POSITION\naluminium type', tag: '3+', side: 1.3 },
        { a: 4.0, b: 0.17, f: 0.93, y: -2.9, n: 'FOURTH POSITION\ncarbon type', tag: '4', side: 1.3 }
      ]
      const spins = []
      rows.forEach((r, i) => {
        const g = S.group(); g.position.y = r.y
        spheroid(S, r.a, r.b, { parent: g, m: 6, lat: [], opacity: 0.6, thick: 2.2 })
        const xa = r.a * r.f; const ya = r.b * Math.sqrt(1 - r.f * r.f)
        const rot = S.group(g)
        for (const s of [1, -1]) { const c = cone(S, { apex: [0, 0, 0], base: [0, s * ya, 0], r: xa, rays: 16, rings: 1, shade: 0.07, width: 1.2, parent: rot }); c.userData.s = s }
        spins.push(rot)
        S.annulus(0, r.a, { opacity: 0.07, parent: g })
        for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) lab(S, 'A', [sx * (xa + 0.22), sy * (ya + 0.18), 0], { size: 0.22, parent: g, weight: 600 })
        for (const s of [1, -1]) S.line([[-r.a - 0.3, s * ya, 0], [r.a + 0.3, s * ya, 0]], { dashed: true, dash: 0.06, gap: 0.08, width: 1, color: S.theme.dim, parent: g })
        for (const s of [1, -1]) arrowOn(S, [[0, s * (r.b + 0.5), 0], [0, s * r.b * 0.5, 0]], { head: 0.17, width: 1.4, color: S.tone(2), parent: g })
        tag(S, r.tag, { r: 0.27, pos: [-r.a - 0.5, 0, 0], parent: g, size: 0.3 })
        const x = r.a + r.side; const y = 0
        lab(S, r.n, [x, y, 0], { parent: g, size: 0.22 })
      })
      lab(S, 'CONE OF THE ECLIPTIC', [-2.6, 4.2, 0], { size: 0.17, color: S.theme.dim })
      lab(S, 'DIMENSIONS OF THE ECLIPTIC FOR ALL SYSTEMS', [0, 5.7, 0], { size: 0.3, weight: 600 })
      return (t) => spins.forEach((g, i) => { g.rotation.y = t * 0.07 * (i + 1) })
    }
  },

  // ------------------------------------------------------------------ 192
  'u1-192': {
    camera: [3.0, 1.7, 12.4],
    target: [0, 0, 0],
    note: ['Russell shows the Earth as a flattened sphere with a magnetic base at each pole and a spiral cone running from each base to the centre. For him mass forms as the electric poles contract and the radiative cones open out to the equator.', 'Red dots flow into the poles and blue dots flow out through the shaded Cancer to Capricorn belt. The rings between show the east and west flow in the latitudes.'],
    build (S) {
      const a = 3.4; const b = 3.05; const bb = b * 0.94; const flows = []
      spheroid(S, a, b, { m: 6, lat: [-0.3, 0.3], opacity: 0.5, thick: 3.4 })
      S.line(ell(3.15, 3.15), { dashed: true, dash: 0.1, gap: 0.08, width: 1.4, color: S.theme.dim })
      const la = Math.asin(0.3)
      const bg = new THREE.SphereGeometry(1, 72, 6, 0, TAU, P / 2 - la, 2 * la)
      S.add(new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: S.theme.ink, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }))).scale.set(a * 1.004, b * 1.004, a * 1.004)
      const hs = []; for (let k = 0; k < 90; k++) { const w = (k / 90) * TAU; const c = Math.sqrt(0.91); hs.push([a * c * 1.004 * Math.cos(w), -0.3 * b, a * c * 1.004 * Math.sin(w)], [a * c * 1.004 * Math.cos(w), 0.3 * b, a * c * 1.004 * Math.sin(w)]) }
      S.segments(hs, { opacity: 0.55, width: 1 })
      for (const s of [1, -1]) {
        S.annulus(0, 1.2, { opacity: 0.5 }).position.y = s * bb
        S.ring(1.2, { width: 2 }).position.y = s * bb
        cone(S, { apex: [0, s * 0.1, 0], base: [0, s * bb, 0], r: 1.2, rays: 14, rings: 0, shade: 0.05 })
        const c = coil(S, { a: [0, s * bb, 0], b: [0, s * 0.1, 0], r: (u) => 1.2 * (1 - u) + 0.03, turns: 6, width: 2.4 })
        const f1 = S.flow(8, (u, i, o) => c.at(u, o, 0.98), { size: 0.15, speed: 0.07, color: S.tone(2) })
        cone(S, { apex: [0, 0, 0], base: [s * a * 0.96, 0, 0], r: 0.85, rays: 14, rings: 0, shade: 0.05 })
        const e = coil(S, { a: [s * 0.15, 0, 0], b: [s * a * 0.96, 0, 0], r: (u) => 0.85 * u + 0.03, turns: 6, width: 2.4 })
        const f2 = S.flow(8, (u, i, o) => e.at(u, o, 0.98), { size: 0.15, speed: 0.07, color: S.tone(6) })
        flows.push(f1, f2)
        // east-west flow in the latitudes, opposite ways in the two hemispheres
        for (const l of [0.5, 0.8]) {
          const r = a * Math.sqrt(1 - l * l)
          S.line(path(120, (u) => [Math.cos(u * TAU) * r, s * l * b, Math.sin(u * TAU) * r]), { dashed: true, dash: 0.14, gap: 0.09, width: 2.2, closed: true })
          flows.push(S.flow(10, (u, i, o) => { const w = s * u * TAU; o.set(Math.cos(w) * r, s * l * b, Math.sin(w) * r) }, { size: 0.13, speed: 0.04, color: S.tone(6) }))
        }
        for (const k of [0, 1, 2]) for (const q of [1, -1]) S.line(arc(0.3 + 0.2 * k, q > 0 ? -0.9 : P - 0.9, q > 0 ? 0.9 : P + 0.9, { c: [q * a * 1.04, s * 0.0, 0], n: 20 }), { dashed: true, dash: 0.06, gap: 0.05, width: 1, color: S.theme.dim, opacity: 0.8 })
      }
      lab(S, 'CHARGE', [0, b + 0.95, 0], { size: 0.36, weight: 600 }); lab(S, 'CHARGE', [0, -b - 0.95, 0], { size: 0.36, weight: 600 })
      lab(S, 'NORTH MAGNETIC BASE', [0, bb + 0.42, 0.4], { size: 0.15 }); lab(S, 'SOUTH MAGNETIC BASE', [0, -bb - 0.42, 0.4], { size: 0.15 })
      lab(S, 'NORTH "MAGNETIC" POLE', [-2.7, b + 0.5, 0], { size: 0.14 }); lab(S, 'SOUTH "MAGNETIC" POLE', [2.7, -b - 0.5, 0], { size: 0.14 })
      arrowOn(S, [[-2.1, b + 0.35, 0], [-1.25, bb + 0.05, 0]], { head: 0.14, width: 1.3, color: S.tone(2) }); arrowOn(S, [[2.1, -b - 0.35, 0], [1.25, -bb - 0.05, 0]], { head: 0.14, width: 1.3, color: S.tone(2) })
      flat(S, 'DISCHARGE', { pos: [-a - 1.15, 0, 0.3], rot: [0, 0, P / 2], size: 0.34, weight: 600 }); flat(S, 'DISCHARGE', { pos: [a + 1.15, 0, 0.3], rot: [0, 0, -P / 2], size: 0.34, weight: 600 })
      flat(S, 'ECLIPTIC EXPANSION', { pos: [-a - 1.75, 0, 0.3], rot: [0, 0, P / 2], size: 0.22, color: S.theme.dim }); flat(S, 'ECLIPTIC EXPANSION', { pos: [a + 1.75, 0, 0.3], rot: [0, 0, -P / 2], size: 0.22, color: S.theme.dim })
      for (const q of [1, -1]) {
        lab(S, 'CANCER', [q * 1.9, 0.3 * b + 0.17, 3.0], { size: 0.14 }); lab(S, 'CAPRICORN', [q * 1.9, -0.3 * b - 0.17, 3.0], { size: 0.14 })
      }
      return (t, dt) => flows.forEach((f) => f.userData.step(dt))
    }
  },

  // ------------------------------------------------------------------ 194
  'u1-194': {
    camera: [1.6, 1.0, 12.8],
    target: [0, -0.1, 0],
    note: ['Russell puts the wave between two spheres. Each is cut by four planes, which he calls the locked potentials: the pressure walls that become the bases of the elements and the controlling planes of every system.', 'On the left the planes carry lithium to carbon and the colours infra-red to yellow. On the right they carry the elements from fluorine to carbon and violet to yellow. Turn the drawing to see how the planes stand one behind another inside the lattice.'],
    build (S) {
      const Z = vec(0, 0, 1)
      const edge = (c, s, o) => { const h = s / 2; const V = [[-h, -h, -h], [h, -h, -h], [h, -h, h], [-h, -h, h], [-h, h, -h], [h, h, -h], [h, h, h], [-h, h, h]].map((p) => [p[0] + c[0], p[1] + c[1], p[2] + c[2]]); for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) S.line([V[i], V[j]], o) }
      edge([0.2, -0.8, 0], 4.2, { dashed: true, dash: 0.1, gap: 0.09, width: 1.3, color: S.theme.dim })
      S.box(2.6, { width: 1.3, color: S.theme.dim }).position.set(-0.5, -1.0, 0.5)
      const ball = (c, n, tones, below, above, belowSide, aboveSide) => {
        const cc = vec(...c); const nn = vec(...n).normalize()
        spheroid(S, 2.05, 2.05, { m: 4, lat: [-0.5, 0.5], opacity: 0.25 }).position.copy(cc)
        tones.forEach((tn, k) => {
          const d = (k - 1.5) * 0.62; const r = Math.sqrt(2.05 * 2.05 - d * d); const g = S.group(); g.position.copy(cc).addScaledVector(nn, d); g.quaternion.setFromUnitVectors(Z, nn)
          const pts = arc(r, 0, TAU, { n: 56 }); hatch(S, pts, { gap: 0.1, color: S.tone(tn), opacity: 0.85, parent: g }); S.line(pts, { color: S.tone(tn), width: 2.2, parent: g })
          const rim = (q) => vec(r * Math.cos(q), r * Math.sin(q), 0).applyQuaternion(g.quaternion).add(g.position)
          const lead = (str, pos, q) => { lab(S, str, pos, { size: 0.18, plate: S.theme.bg, weight: 500 }); arrowOn(S, [[pos[0] + (pos[0] < 0 ? 0.55 : -0.55) * 0 + (pos[0] < 0 ? 0.9 : -0.9), pos[1], pos[2]], rim(q).toArray()], { head: 0.12, width: 1, color: S.theme.dim }) }
          lead(above[k], aboveSide(k), 1.75 - k * 0.12); lead(below[k], belowSide(k), -1.75 + k * 0.1)
        })
      }
      ball([-1.8, 0.45, 0], [0.55, 0.05, 0.83], [1, 2, 3, 4], ['4 YELLOW', '3+ ORANGE', '2+ RED', '1+ INFRA-RED'].reverse(), ['LITHIUM LINE', 'BERYLLIUM LINE', 'BORON LINE', 'CARBON LINE'], (k) => [-4.2, -1.3 - (3 - k) * 0.28 - 0.1, 0], (k) => [-4.3, 2.55 - k * 0.27, 0])
      ball([1.5, -1.3, 0], [0.6, 0.05, 0.8], [7, 6, 5, 4], ['FLUORINE LINE', 'OXYGEN LINE', 'NITROGEN LINE', 'CARBON LINE'], ['1- VIOLET', '2- BLUE', '3- GREEN', '4 YELLOW'], (k) => [k > 1 ? 4.2 : 1.1, -3.85 - (k % 2) * 0.3, 0], (k) => [4.3, 0.62 - k * 0.2, 0])
      // the wave between them: thin full line, thick middle, nodes at the two points of rest
      const wv = (u) => vec(lerp(-2.7, 2.7, u), 2.4 - (0.65 * Math.sin((u - 0.5) * 3)) / 0.997, 0.2)
      S.line(path(100, wv), { width: 1.6 }); S.line(path(60, (u) => wv(lerp(0.3, 0.7, u))), { width: 5.5 })
      arrowOn(S, [wv(0.07), wv(0)], { head: 0.22, width: 1.4 }); arrowOn(S, [wv(0.93), wv(1)], { head: 0.22, width: 1.4 })
      const dg = new THREE.CatmullRomCurve3([[0, 2.33, 0.2], [-0.45, 1.3, 0.2], [-0.4, 0.4, 0.3], [0.05, -0.35, 0.3], [0.4, -0.85, 0.3], [1.0, -1.45, 0.3]].map((p) => vec(...p)))
      S.line(dg.getPoints(60), { width: 4.5 })
      zero(S, [0, 2.33, 0.25], { size: 0.34 }); zero(S, [0.25, -0.7, 0.3], { size: 0.34 })
      textOn(S, 'P-O-S-I-T-I-V-E', (u) => wv(lerp(0.02, 0.5, u)).add(vec(0, 0.28, 0)), { size: 0.3, at: 0.5, color: S.theme.ink, weight: 500 })
      textOn(S, 'N-E-G-A-T-I-V-E', (u) => wv(lerp(0.4, 0.98, u)).add(vec(0.05, -0.32, 0)), { size: 0.3, at: 0.5, weight: 500 })
      lab(S, 'HIGH\nPRESSURE', [-3.3, 3.0, 0], { size: 0.17 }); lab(S, 'LOW\nPRESSURE', [0.9, 3.2, 0], { size: 0.17 }); lab(S, 'HIGH\nPRESSURE', [3.55, 1.7, 0], { size: 0.17 })
      mark(S, 'p', -1.5, 2.15, 0.28); mark(S, 'm', -1.5, 1.7, 0.2); mark(S, 'p', 1.3, 2.65, 0.14); mark(S, 'm', 1.3, 2.95, 0.2)
      lab(S, 'THE BASIS OF THE ATOM', [-0.2, 4.2, 0], { size: 0.3, weight: 600 })
      const go = S.flow(6, (u, i, o) => o.copy(wv(u)), { size: 0.2, speed: 0.06, color: S.tone(2) })
      return (t, dt) => go.userData.step(dt)
    }
  },

  // ------------------------------------------------------------------ 196
  'u1-196': {
    camera: [1.2, 0.8, 12.4],
    target: [0, 0, 0],
    look: 'paper',
    note: ['Russell says a wave is not the stretch from A to A that is usually measured. For him a wave is the swing from crest B to trough B through the point C on the inertia line, where the impact falls.', 'The three levels are set at different depths. Switch on the helix: seen from the side it casts the same wave, which is how he pictures a wave as a spiral unit.'],
    controls: [{ k: 'helix', type: 'toggle', label: 'Helix behind the wave', value: true }],
    build (S) {
      const k = 0.0046; const X = (x) => (x - 760) * k; const Y = (y) => (970 - y) * k
      const r = 225 * k; const A = 228 * k
      const wave = (y0, z) => chain(X(85), Y(y0), r, A, [1, -1, 1]).map((p) => [p[0], p[1], z])
      const zE = -0.5; const zH = 0; const zT = 0.5
      const w1 = wave(460, zE); const w2 = wave(710, zH)
      S.line(w1, { width: 4.5 }); S.line(w2, { width: 4.5 })
      for (const [y0, z] of [[460, zE], [710, zH]]) S.line([[X(60), Y(y0), z], [X(1455), Y(y0), z]], { width: 1.2, color: S.theme.dim })
      // the true wave: two quarter circles, crest B to trough B through C
      const q = 440 * k; const cx = X(320); const cy = Y(1240)
      const truth = [...path(40, (u) => [cx + q * Math.cos((1 - u) * P / 2), cy + q * Math.sin((1 - u) * P / 2), zT]), ...path(40, (u) => [X(1215) - q * Math.cos(u * P / 2), cy - q * Math.sin(u * P / 2), zT]).slice(1)]
      S.line(truth, { width: 4.5 }); S.line([[X(85), cy, zT], [X(1435), cy, zT]], { width: 1.2, color: S.theme.dim })
      // dashed verticals: A to A on the error wave, B to B through all
      for (const x of [85, 535, 985, 1440]) S.line([[X(x), Y(190), zE], [X(x), Y(450), zE]], { dashed: true, dash: 0.07, gap: 0.08, width: 1, color: S.theme.dim })
      for (const x of [320, 1215]) S.line([[X(x), Y(500), zH], [X(x), Y(1730), zT]], { dashed: true, dash: 0.08, gap: 0.09, width: 1, color: S.theme.dim })
      S.line([[X(760), Y(700), zH], [X(760), Y(960), zH]], { dashed: true, dash: 0.08, gap: 0.09, width: 1, color: S.theme.dim })
      for (const x of [85, 535, 985, 1440]) lab(S, 'A', [X(x), Y(175), zE], { size: 0.22, weight: 600 })
      for (const x of [310, 1200]) lab(S, 'B B', [X(x), Y(255 + (x > 700 ? -25 : 0)), zE], { size: 0.2 })
      for (const [x, y, z] of [[85, 460, zE], [535, 460, zE], [985, 460, zE], [1440, 460, zE], [85, 710, zH], [535, 710, zH], [985, 710, zH], [1440, 710, zH]]) lab(S, 'C', [X(x) + (x < 100 ? -0.2 : 0.2), Y(y) + 0.02, z], { size: 0.2, weight: 600 })
      lab(S, 'C', [X(790), Y(1215), zT], { size: 0.22, weight: 600 }); lab(S, 'B B', [X(320) - 0.1, Y(780), zT], { size: 0.2 }); lab(S, 'B B', [X(1235), Y(1715), zT], { size: 0.2 })
      lab(S, 'B', [X(760) - 0.15, Y(955), zH], { size: 0.2 })
      lab(S, 'INERTIA LINE', [X(250), Y(438), zE], { size: 0.17 }); lab(S, 'INERTIA LINE', [X(210), Y(745), zH], { size: 0.17 }); lab(S, 'INERTIA LINE', [X(190), Y(1260), zT], { size: 0.18 })
      lab(S, 'OVERTONE', [X(315), Y(558), zH], { size: 0.17 }); lab(S, 'OVERTONE', [X(930), Y(1060), zH], { size: 0.17 }); lab(S, 'OVERTONE', [X(1215), Y(530), zH], { size: 0.17 })
      lab(S, 'HARMONIC', [X(420), Y(690), zH], { size: 0.16 }); lab(S, 'HARMONIC', [X(1115), Y(690), zH], { size: 0.14 }); lab(S, 'HARMONIC', [X(1385), Y(690), zH], { size: 0.14 })
      lab(S, 'ERROR', [X(760), Y(215), zE], { size: 0.36, weight: 600 }); lab(S, 'A TO A, SAYS THE COMMON VIEW', [X(760), Y(300), zE], { size: 0.14, color: S.theme.dim })
      lab(S, 'TRUTH', [X(1090), Y(895), zT], { size: 0.36, weight: 600 }); lab(S, 'THE WAVE IS B TO B', [X(1090), Y(970), zT], { size: 0.16, color: S.theme.dim })
      lab(S, 'THE INERTIA LINE IS\nTHE AXIS OF THE WAVE', [X(500), Y(1370), zT], { size: 0.17, color: S.theme.dim })
      arrowOn(S, [[X(765), Y(1630), zT], [X(325), Y(1630), zT]], { head: 0.17, width: 1.3, both: true }); arrowOn(S, [[X(765), Y(1630), zT], [X(1210), Y(1630), zT]], { head: 0.17, width: 1.3 })
      lab(S, 'THE UNIVERSAL REPRODUCTIVE\nOCTAVE CONSTANT', [X(560), Y(1730), zT], { size: 0.18 })
      // the helix whose side view is the middle wave
      const fy = (x) => { const s = Math.floor((x - X(85)) / (2 * r)); const m = (x - X(85)) - s * 2 * r; const ps = ((s % 2) + 2) % 2 ? -1 : 1; return ps * Math.sqrt(Math.max(0, r * r - (m - r) ** 2)) * (A / r) }
      const helix = S.line(path(240, (u) => { const x = lerp(X(85), X(1435), u); return [x, Y(710) + fy(x), zH + 0.8 * fy(x + r) * (1)] }), { width: 1.6, color: S.tone(6), opacity: 0.75 })
      const run = S.flow(5, (u, i, o) => o.set(...truth[Math.min(truth.length - 1, Math.floor(u * (truth.length - 1)))]), { size: 0.2, speed: 0.07, color: S.tone(2) })
      return { set (k2, v) { if (k2 === 'helix') helix.visible = !!v }, update (t, dt) { run.userData.step(dt) } }
    }
  },

  // ------------------------------------------------------------------ 198
  'u1-198': {
    camera: [2.2, 1.8, 12.5],
    target: [0, 0, 0],
    note: ['A stone falls on still water. Russell reads the impact as energy meeting inertia, and the water then answers in four pressure zones. The thin dashed lines are the zones; the heavy part of the wave is the part already formed.', 'Each strip is a sheet of water seen edge on, so you can turn it and see the wave as a surface. Pick a stage to bring one strip forward.'],
    controls: [{ k: 'stage', type: 'choice', label: 'Show', value: 'all', options: [{ v: 'all', t: 'All six' }, ...[1, 2, 3, 4, 5, 6].map((n) => ({ v: String(n), t: 'Stage ' + n }))] }],
    build (S) {
      const W = 8; const H = 0.86; const pitch = 1.3; const panels = []
      const caps = ['Stone C falls on the still line A-B', 'E: the impact reproduced along the inertia line', 'First pressure zone', 'Second pressure zone', 'Third pressure zone, nearing crest and trough', 'Fourth zone: the overtone of the wave']
      const rr = 0.62; const A = 0.4
      const full = chain(-4.36, 0, rr, A, [-1, 1, -1, 1, -1, 1, -1], 24).filter((p) => Math.abs(p[0]) <= 4)
      let stone = null; let st0 = null
      caps.forEach((cp, i) => {
        const g = S.group(); g.position.y = (2.5 - i) * pitch
        const sc = i + 1
        S.line([[-W / 2, -H / 2, 0], [W / 2, -H / 2, 0], [W / 2, H / 2, 0], [-W / 2, H / 2, 0]], { closed: true, width: 1.4, color: S.theme.line, parent: g })
        lab(S, cp, [0, -H / 2 - (i > 3 ? 0.24 : 0.17), 0.1], { size: 0.19, parent: g, color: S.theme.dim, plate: S.theme.bg })
        if (sc <= 2) {
          const yy = sc === 1 ? (x) => 0 : (x) => 0.012 * Math.sin(x * 9)
          S.line(path(160, (u) => [lerp(-W / 2, W / 2, u), yy(lerp(-W / 2, W / 2, u)), 0]), { width: 1.8, parent: g })
          S.plane(W, 1.0, { opacity: 0.05, parent: g }).rotation.x = P / 2
          lab(S, 'A', [-W / 2 - 0.2, 0, 0], { size: 0.2, parent: g }); lab(S, 'B', [W / 2 + 0.2, 0, 0], { size: 0.2, parent: g })
          lab(S, 'D', [1.9, -0.2, 0], { size: 0.17, parent: g })
          if (sc === 1) { const dot = S.add(new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), new THREE.MeshBasicMaterial({ color: S.theme.ink })), g); dot.position.set(1.9, 0, 0) }
          if (sc === 1) { stone = S.solid(new THREE.SphereGeometry(0.1, 16, 12), { parent: g }); stone.scale.set(1, 0.7, 1); st0 = lab(S, 'C', [2.35, 0.3, 0], { size: 0.2, parent: g }) }
          if (sc === 2) {
            for (const x of [-3.3, -1.92, -0.66, 0.66, 3.2]) { S.line([[x - 0.06, -0.06, 0], [x + 0.06, 0.06, 0]], { width: 2.5, parent: g }); lab(S, 'E', [x, -0.22, 0], { size: 0.17, parent: g }) }
            S.add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), new THREE.MeshBasicMaterial({ color: S.theme.ink })), g).position.set(1.94, 0.03, 0)
            S.line([[1.94, 0, 0], [2.5, 0.28, 0]], { width: 1.5, parent: g }); lab(S, 'C', [2.6, 0.3, 0], { size: 0.2, parent: g })
          }
        } else {
          const lim = [0, 0, 0.3, 0.55, 0.85, 1.1][i] * A
          const thick = []; const thin = []
          full.forEach((p, k) => { if (k && Math.abs(p[1]) <= lim) thick.push([full[k - 1][0], full[k - 1][1], 0], [p[0], p[1], 0]) })
          full.forEach((p, k) => { if (k && Math.abs(p[1]) > lim) thin.push(vec(full[k - 1][0], full[k - 1][1], 0), vec(p[0], p[1], 0)) })
          S.segments(thick, { width: 5, parent: g })
          const faint = dashes(full.map((p) => [p[0], p[1], 0]), 0.13, 0.09); S.segments(faint, { width: 1.2, opacity: 0.75, parent: g })
          S.line([[-W / 2, 0, 0], [W / 2, 0, 0]], { width: 1.2, color: S.theme.dim, parent: g })
          ribbon(S, full, 0.55, { parent: g })
          for (let j = 1; j <= i - 1; j++) for (const sg of [1, -1]) S.segments(dashes(path(120, (u) => { const x = lerp(-W / 2, W / 2, u); return [x, sg * j * 0.1 + sg * 0.035 * j * Math.cos((TAU * x) / 2.48), 0] }), 0.18, 0.1), { width: 1, opacity: 0.8, parent: g })
        }
        panels.push({ g, to: 1, now: 1 })
      })
      let pick = 'all'
      return {
        set (k, v) { if (k === 'stage') pick = v },
        update (t, dt) {
          panels.forEach((p, i) => { p.to = pick === 'all' || pick === String(i + 1) ? 1 : 0.12; p.now = S.ease(p.now, p.to, dt); S.fade(p.g, p.now) })
          const f = (t * 0.3) % 1; stone.position.set(1.9 + (1 - f) * 0.45, lerp(0.42, 0.04, f * f), 0); void st0
        }
      }
    }
  },

  // ------------------------------------------------------------------ 200
  'u1-200': {
    camera: [1.6, 0.5, 10.6],
    target: [0, 0, 0],
    note: ['The wave stood upright, as Russell draws it. The lettered circles are the nine tones of the octave: 0, 1+, 2+, 3+, 4, 3-, 2-, 1-, 0, then the next octave begins. The straight line through the zeros is the inertia line.', 'Here the wave is a helix about that line, so the front view gives his drawing. The dashed curves are the pressure zones, four on each side. Red dots rise through the tones.'],
    build (S) {
      const k = 0.0039; const X = (x) => (x - 750) * k; const Y = (y) => (1035 - y) * k; const Rr = 395
      const fx = (t) => { const s = Math.floor(t / P); const q = t - s * P; return (s % 2 ? -1 : 1) * Rr * Math.sin(q) }
      const fy = (t) => { const s = Math.floor(t / P); const q = t - s * P; return 255 + Rr * (2 * s + 1) - Rr * Math.cos(q) }
      const at = (t, o = vec(0, 0, 0)) => o.set(X(750 + fx(t)), Y(fy(t)), 0.3 * (fx(t + P / 2) / Rr) * 1.6)
      const Ta = -P / 8; const Tb = (18 * P) / 8
      S.line(path(400, (u) => at(lerp(Ta, Tb, u)).toArray()), { width: 4 })
      const names = ['0', '1+', '2+', '3+', '4', '3−', '2−', '1−']
      for (let m = -1; m <= 18; m++) { const t = (m * P) / 8; const p = at(t); p.z += 0.12; tag(S, names[((m % 8) + 8) % 8], { r: 0.25, pos: p.toArray(), size: 0.3, width: 1.8 }) }
      S.line([[0, Y(150), 0], [0, Y(1930), 0]], { width: 1.4, color: S.theme.dim })
      S.line([[X(750), Y(650), 0], [X(1560), Y(650), 0]], { width: 1.2, dashed: true, dash: 0.05, gap: 0.07, color: S.theme.dim })
      S.line([[X(-60), Y(1440), 0], [X(750), Y(1440), 0]], { width: 1.2, dashed: true, dash: 0.05, gap: 0.07, color: S.theme.dim })
      lab(S, 'OVER-TONE', [X(1420), Y(650), 0], { size: 0.24, plate: S.theme.bg }); lab(S, 'OVER-TONE', [X(100), Y(1440), 0], { size: 0.24, plate: S.theme.bg })
      for (const [y, d] of [[255, -90], [1045, 90], [1835, -90]]) lab(S, 'HARMONIC', [X(1080), Y(y + d), 0], { size: 0.22, plate: S.theme.bg })
      lab(S, 'INERTIA LINE', [X(755), Y(90), 0], { size: 0.24 })
      // pressure zones: dashed curves weaving with the wave, four each side
      for (const sd of [1, -1]) {
        for (let j = 1; j <= 4; j++) {
          const d = 125 * j + 20
          const pts = path(120, (u) => { const y = lerp(150, 1930, u); const w = Rr * Math.sin((TAU * (y - 255)) / 1590); return [X(750 + sd * d + 0.55 * w), Y(y), -0.25 * j] })
          S.segments(dashes(pts, 0.14, 0.11), { width: 1.1, opacity: 0.85 })
          flat(S, ['1st', '2nd', '3rd', '4th'][j - 1] + ' zone', { pos: [X(750 + sd * (d + 55) + 0.55 * Rr * Math.sin((TAU * (sd > 0 ? 1500 : 600 - 255) ) / 1590)), Y(sd > 0 ? 1560 : 600), -0.25 * j], rot: [0, 0, sd > 0 ? -P / 2 : P / 2], size: 0.2, color: S.theme.dim })
        }
      }
      for (const [x, y, up] of [[940, 520, 1], [935, 830, 0], [555, 1310, 1], [560, 1540, 0]]) {
        mark(S, 'p', X(x), Y(y) + (up ? 0.05 : -0.1), 0.34, { width: 3 }); S.segments([[X(x) - 0.3, Y(y) + (up ? -0.38 : 0.28), 0], [X(x) + 0.3, Y(y) + (up ? -0.38 : 0.28), 0]], { width: 3 })
      }
      const go = S.flow(9, (u, i, o) => at(lerp(Ta, Tb, u), o), { size: 0.17, speed: 0.04, color: S.tone(2) })
      return (t, dt) => go.userData.step(dt)
    }
  },

  // ------------------------------------------------------------------ 214
  'u1-214': {
    camera: [0.8, 0.6, 12.4],
    target: [0.7, -0.3, 0],
    note: ['Russell says the sun breathes. At sun-spot minimum the polar generative cones are short and wide and the equatorial cones are only lines meeting at the centre. At maximum the polar cones run long and thin to the centre and the equatorial cones open into wedges.', 'On the face of the sun at right, the spots north of the equator turn anticlockwise and those south of it clockwise. Move the control and the rows of spots shift toward the equator as the cones change.'],
    controls: [{ k: 's', type: 'range', label: 'Sun-spot cycle', min: 0, max: 100, step: 1, value: 0, unit: '', ends: ['Minimum', 'Maximum'] }],
    build (S) {
      const R = 2.0; const cx = -2.5; const fx = 3.7; const Rf = 1.75
      const main = S.group(); main.position.x = cx
      spheroid(S, R, R, { parent: main, m: 4, lat: [], opacity: 0.45, thick: 3.2 })
      const pol = [1, -1].map((sg) => { const w = wedge(S, 0.5, main); w.rotation.z = sg > 0 ? 0 : P; w.userData.shade.material.opacity = 0.4; return w })
      const eq = [1, -1].map((sg) => { const w = wedge(S, 0.56, main); w.rotation.z = sg > 0 ? -P / 2 : P / 2; return w })
      const core = gem(S, 0.54, 0.33, { parent: main, opacity: 0.85 }); const coreMat = core.children[0].material
      const dl = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(() => S.line([[0, 0, 0], [1, 0, 0]], { dashed: true, dash: 0.1, gap: 0.08, width: 1.2, color: S.theme.dim, parent: main }))
      for (const sy of [1, -1]) arrowOn(S, [[cx + R * 0.94, sy * R * 0.36, 0], [fx - Rf * 0.9, sy * R * 0.36, 0]], { dashed: true, dash: 0.1, gap: 0.08, width: 1.4, head: 0.2 })
      // the sun's face with four spots on each side of the equator
      const face = S.group(); face.position.x = fx
      spheroid(S, Rf, Rf, { parent: face, m: 5, lat: [-0.5, 0.5], opacity: 0.4, thick: 2.6 })
      const spots = []
      for (const sg of [1, -1]) for (const lon of [-0.8, -0.27, 0.27, 0.8]) {
        const g = S.group(face); const q = S.group(g)
        S.line(path(36, (u) => { const a = u * 2.2 * TAU; const r = 0.03 + 0.2 * u; return [Math.cos(a) * r, Math.sin(a) * r, 0] }), { width: 2, parent: q })
        spots.push({ g, q, sg, lon })
      }
      const place = (lat) => spots.forEach((p) => { const la = p.sg * lat; const n = vec(Math.sin(p.lon) * Math.cos(la), Math.sin(la), Math.cos(p.lon) * Math.cos(la)); p.g.position.copy(n).multiplyScalar(Rf * 1.01); p.g.quaternion.setFromUnitVectors(vec(0, 0, 1), n) })
      const pairs = (a, b, pos, o = {}) => [a, b].map((s) => lab(S, s, pos, { size: 0.24, ...o }))
      const [gMin, gMax] = pairs('GENERATIVE MINIMUM', 'GENERATIVE MAXIMUM', [cx, R + 0.42, 0], { size: 0.17 }); const [gMin2, gMax2] = pairs('GENERATIVE MINIMUM', 'GENERATIVE MAXIMUM', [cx, -R - 0.42, 0], { size: 0.17 })
      const [cMin, cMax] = pairs('SUN-SPOT MINIMUM: SOLAR GRAVITATIVE CENTRE EXPANDED TO MAXIMUM', 'SUN-SPOT MAXIMUM: SOLAR GRAVITATIVE CENTRE CONTRACTED TO MINIMUM', [0.6, -R - 1.0, 0], { size: 0.22, weight: 600 })
      const hot = lab(S, 'HOT BELT OF THE SUN', [fx + 1.9, 0.45, 0.6], { size: 0.15, color: S.theme.dim })
      lab(S, 'NORTH OF EQUATOR: SPOTS TURN ANTICLOCKWISE', [fx, Rf + 0.35, 0], { size: 0.17 }); lab(S, 'SOUTH OF EQUATOR: SPOTS TURN CLOCKWISE', [fx, -Rf - 0.35, 0], { size: 0.17 })
      lab(S, 'SOLAR EQUATOR', [fx, 0.16, 0.2], { size: 0.17, plate: S.theme.bg })
      lab(S, 'AREA OF\nMINIMUM\nRIGIDITY', [0.7, 0.05, 0], { size: 0.2 })
      let goal = 0; let cur = 0; let shown = -1
      const apply = (s) => {
        const d = lerp(0.76, 0.15, s) * R; const e = lerp(0, 0.27, s) * R
        pol.forEach((w, i) => { const sg = i ? -1 : 1; w.position.y = sg * d; w.scale.y = R * 0.97 - d })
        eq.forEach((w, i) => { const sg = i ? -1 : 1; w.position.x = sg * e; w.scale.y = R * 0.95 - e; w.userData.shade.material.opacity = lerp(0.08, 0.4, s) })
        coreMat.opacity = lerp(0.85, 0.5, s)
        ;[[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([sx, sy], i) => S.setLine(dl[i], [[0, sy * d, 0], [sx * R * 0.94, -sy * R * 0.36, 0]]))
        place(lerp(0.35, 0.18, s))
        S.fade(gMin, 1 - s); S.fade(gMin2, 1 - s); S.fade(cMin, 1 - s); S.fade(gMax, s); S.fade(gMax2, s); S.fade(cMax, s); S.fade(hot, s)
      }
      apply(0)
      return {
        set (k, v) { if (k === 's') goal = v / 100 },
        update (t, dt) {
          cur = S.ease(cur, goal, dt)
          if (Math.abs(cur - shown) > 1e-4) { shown = cur; apply(cur) }
          spots.forEach((p) => { p.q.rotation.z = p.sg * t * 0.6 })
        }
      }
    }
  },

  // ------------------------------------------------------------------ 216
  'u1-216': {
    look: 'board',
    figs: [
      { v: 'corona', t: 'The corona', camera: [1.2, 0.6, 11.5], target: [0, 0, 0],
        note: 'The corona around the dark disc of the moon: the streamers swing toward the equator and stand upright at the poles. Here they are built as lines around a dark ball, as a model and not a photograph.',
        build (S) {
          const Rc = 1.6
          S.add(new THREE.Mesh(new THREE.SphereGeometry(Rc * 0.985, 48, 32), new THREE.MeshBasicMaterial({ color: S.theme.bg })))
          S.line(ell(Rc, Rc), { width: 2.4 })
          const rnd = random(5); const bright = []; const dim = []; const N = 1500
          for (let i = 0; i < N; i++) {
            const al = ((i + rnd()) / N) * TAU; const z0 = (rnd() - 0.5) * 0.7 * Rc; const r0 = Math.sqrt(Rc * Rc - z0 * z0) * 1.01
            const len = Rc * (0.4 + rnd() * 0.5 + 0.95 * Math.cos(al) ** 2 * rnd() ** 0.7); const out = i % 3 ? dim : bright
            for (let k = 0; k < 3; k++) for (const u of [k / 3, (k + 1) / 3]) { const th = al - 0.5 * u * Math.sin(2 * al); const r = r0 + len * u; out.push([Math.cos(th) * r, Math.sin(th) * r, z0 * (1 + 0.6 * u)]) }
          }
          S.segments(bright, { width: 1.3 }); S.segments(dim, { width: 1, opacity: 0.6 })
          lab(S, 'THE SOLAR CORONA', [0, 3.55, 0], { size: 0.3, weight: 600 })
        } },
      { v: 'section', t: 'Section of the sun', camera: [1.0, 1.0, 13.2], target: [0, 0, 0],
        note: 'Russell\'s section of the sun. He ties the corona to the magnetic bases at the poles, the hot non-rigid belt, and lines of force that leave the poles and arc across the ecliptic plane.',
        build (S) {
          const Rs = 1.0; const sec = S.group(); sec.scale.setScalar(1.25)
          spheroid(S, Rs, Rs, { parent: sec, m: 6, lat: [-0.31, 0.31], opacity: 0.6, thick: 3 })
          const la = Math.asin(0.31)
          S.add(new THREE.Mesh(new THREE.SphereGeometry(1.004, 64, 6, 0, TAU, P / 2 - la, 2 * la), new THREE.MeshBasicMaterial({ color: S.theme.ink, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })), sec)
          const hs = []; for (let k = 0; k < 72; k++) { const w = (k / 72) * TAU; const c = Math.sqrt(1 - 0.31 ** 2) * 1.004; hs.push([c * Math.cos(w), -0.31, c * Math.sin(w)], [c * Math.cos(w), 0.31, c * Math.sin(w)]) }
          S.segments(hs, { opacity: 0.5, parent: sec })
          for (const s of [1, -1]) {
            S.annulus(0, 0.38, { opacity: 0.6, parent: sec }).position.y = s * 0.96
            cone(S, { apex: [0, 0, 0], base: [0, s * 0.96, 0], r: 0.38, rays: 12, rings: 0, shade: 0.08, parent: sec })
          }
          // lines of force: dipole loops, the ones in the plane of the page bold, two turned loops fainter
          const loop = (L, sd, ry, o) => { const th0 = Math.asin(Math.sqrt(1 / L)); const g = S.group(sec); g.rotation.y = ry; arrowOn(S, path(70, (u) => { const th = lerp(th0, P - th0, u); const r = L * Math.sin(th) ** 2 * Rs; return [sd * r * Math.sin(th), r * Math.cos(th), 0] }), { dashed: true, dash: 0.1, gap: 0.08, parent: g, head: 0.16, ...o }) }
          for (const sd of [1, -1]) {
            for (const L of [1.7, 2.3, 3.1, 4.2]) loop(L, sd, 0, { width: 1.5 })
            for (const L of [1.7, 3.1]) for (const ry of [P / 3, -P / 3]) loop(L, sd, ry, { width: 1, opacity: 0.4, head: 0.1 })
            S.line([[sd * 1.08, 0, 0], [sd * 4.5, 0, 0]], { width: 1.2, dashed: true, dash: 0.14, gap: 0.08, color: S.theme.dim, parent: sec })
          }
          const flows = [1, -1].map((sd) => S.flow(8, (u, i, o) => { const L = 2.3; const th0 = Math.asin(Math.sqrt(1 / L)); const th = lerp(th0, P - th0, u); const r = L * Math.sin(th) ** 2 * Rs; o.set(sd * r * Math.sin(th), r * Math.cos(th), 0) }, { size: 0.12, speed: 0.04, color: S.tone(2), parent: sec }))
          const T = (str, pos, o = {}) => lab(S, str, pos, { parent: sec, size: 0.17, plate: S.theme.bg, ...o })
          T('NORTH MAGNETIC BASE', [0, 1.4, 0]); T('SOUTH MAGNETIC BASE', [0, -1.4, 0]); T('SOLAR HOT\nNON-RIGID\nBELT', [0, 0, 1.15], { size: 0.15 })
          T('RADIATIVE\nCENTRE', [-1.9, 0.9, 0]); T('GRAVITATIVE\nCENTRE', [1.9, 0.9, 0])
          for (const sd of [1, -1]) arrowOn(S, [[sd * 1.5, 0.65, 0], [sd * 0.12, 0.06, 0]], { head: 0.1, width: 1, color: S.theme.dim, parent: sec })
          T('THE ULTIMATE\nSOLAR ECLIPTIC\nPLANE', [2.8, 0.0, 0], { size: 0.16 })
          T('GENERO-ACTIVE\nLINES OF FORCE', [3.2, 2.35, 0], { plate: null }); T('RADIO-ACTIVE\nLINES OF FORCE', [3.2, 1.8, 0], { plate: null })
          T('RADIO-ACTIVE\nMAXIMUM', [3.9, 0.95, 0], { size: 0.15 }); T('RADIO-ACTIVE\nMAXIMUM', [3.9, -0.65, 0], { size: 0.15 })
          return (t, dt) => flows.forEach((f) => f.userData.step(dt))
        } }
    ]
  },

  // ------------------------------------------------------------------ 229
  'u1-229': {
    camera: [1.6, 1.2, 13.4],
    target: [0, 0.1, 0],
    note: ['Two states of one sphere. Above, Russell\'s generative cones contract toward the electric poles and the sphere is perfected; below, the radiative cones have flattened into the plane of the ecliptic and the sphere is spent into a disc.', 'He says generation slows rotation and degeneration quickens it. The upper cones turn slowly here and the lower disc turns fast. Red arrows contract toward the poles, blue ones toward the equator.'],
    build (S) {
      const R = 1.7; const top = S.group(); top.position.x = -2.85; const bot = S.group(); bot.position.x = 2.85
      // generation
      spheroid(S, R, R * 1.02, { parent: top, m: 4, lat: [], opacity: 0.4, thick: 3.4 })
      S.line(ell(R * 1.2, R * 1.14), { dashed: true, dash: 0.08, gap: 0.08, width: 1, color: S.theme.dim, parent: top })
      for (const k of [0.45, 0.8]) S.line(ell(R * k, R * k), { dashed: true, dash: 0.08, gap: 0.08, width: 1, color: S.theme.dim, parent: top })
      S.line([[-R * 1.5, 0, 0], [R * 1.5, 0, 0]], { dashed: true, dash: 0.1, gap: 0.08, width: 1, color: S.theme.dim, parent: top })
      const rot = S.group(top)
      for (const [k, h, sh] of [[1.0, 1.2, 0.03], [0.4, 0.95, 0.07], [0.18, 0.85, 0.12]]) for (const sg of [1, -1]) cone(S, { apex: [0, 0, 0], base: [0, sg * h * R, 0], r: k * R, rays: 14, rings: 1, shade: sh, parent: rot })
      for (const sg of [1, -1]) cone(S, { apex: [0, 0, 0], base: [sg * R * 0.98, 0, 0], r: 0.2 * R, rays: 10, rings: 0, shade: 0.3, parent: rot })
      for (const [w, h, o] of [[0.34, 0.47, 0.25], [0.22, 0.32, 0.3], [0.1, 0.18, 0.4]]) gem(S, w * R, h * R, { opacity: o, parent: top })
      for (const [s, x, y] of [['A', -0.27, 0.92], ['B', -0.56, 0.79], ["A'", -0.82, 0.65], ["B'", -1.07, 0.59]]) lab(S, s, [x * R, y * R, 0.05], { parent: top, size: 0.2, weight: 600 })
      for (const sg of [1, -1]) lab(S, '+', [0, sg * R * 0.98, 0.05], { parent: top, size: 0.22 })
      const arrows = (g, pts, c) => pts.forEach(([a0, a1]) => arrowOn(S, arc(R * 1.3, a0, a1, { n: 30 }), { width: 2.6, head: 0.22, color: S.tone(c), parent: g }))
      arrows(top, [[2.88, 1.83], [0.26, 1.31], [3.4, 4.45], [6.02, 4.97]], 2)
      const T = (g, str, a, o = {}) => arcText(S, str, { r: R * 1.55, a, size: 0.15, span: 1.25, parent: g, ...o })
      lab(S, 'CONTRACTION OF GENERATIVE\nCONES TOWARD ELECTRIC POLE', [-2.85, 3.0, 0], { size: 0.17 }); T(top, 'CONQUEST OF CENTRIFUGAL FORCE', 0.75)
      T(top, 'PERFECTION OF SPHERICAL FORM', 3.9, { under: true }); T(top, 'PERFECTION OF GYROSCOPIC MOTION', 5.5, { under: true })
      lab(S, 'GENERATION of MASS', [-2.85, 4.05, 0], { size: 0.3, weight: 600 }); lab(S, 'generation decelerates rotation', [-2.85, 3.65, 0], { size: 0.2, color: S.theme.dim })
      lab(S, 'DISAPPEARANCE OF ROTATION\nIN ELECTRIC POLE', [-2.85, -3.15, 0], { size: 0.22, weight: 600 })
      // degeneration
      spheroid(S, R, R, { parent: bot, m: 4, lat: [], opacity: 0.4, thick: 3.4 })
      for (const k of [0.4, 0.75]) S.line(ell(R * k, R * k * 0.9), { dashed: true, dash: 0.08, gap: 0.08, width: 1, color: S.theme.dim, parent: bot })
      const rim = S.group(bot)
      S.annulus(0.3 * R, 1.18 * R, { opacity: 0.16, parent: rim })
      for (const k of [0.5, 0.7, 0.9, 1.05, 1.18]) S.ring(R * k, { width: k > 1.1 ? 2.4 : 1, opacity: 0.75, parent: rim })
      for (const sg of [1, -1]) cone(S, { apex: [0, sg * 0.05 * R, 0], base: [0, sg * 0.38 * R, 0], r: 0.98 * R, rays: 28, rings: 2, shade: 0.05, parent: rim })
      gem(S, 0.3 * R, 0.13 * R, { opacity: 0.5, parent: bot })
      S.line([[0, -R * 1.1, 0], [0, R * 1.1, 0]], { width: 1, color: S.theme.dim, parent: bot })
      arrows(bot, [[1.9, 2.95], [1.25, 0.2], [4.4, 3.3], [5.0, 6.05]], 6)
      lab(S, 'EXPANSION OF RADIATIVE CONES\nTOWARD PLANE OF ECLIPTIC', [2.85, 3.0, 0], { size: 0.17 }); T(bot, 'MAXIMUM EXPANSION', 0.75)
      T(bot, 'DIRECTION OF MAXIMUM RADIATION', 3.9, { under: true }); T(bot, 'CONQUEST OF CENTRIPETAL FORCE', 5.5, { under: true })
      lab(S, 'DEGENERATION of MASS', [2.85, 4.05, 0], { size: 0.3, weight: 600 }); lab(S, 'degeneration accelerates rotation', [2.85, 3.65, 0], { size: 0.2, color: S.theme.dim })
      lab(S, 'MAXIMUM OF ROTATION\nIN THE ECLIPTIC', [2.85, -3.15, 0], { size: 0.22, weight: 600 })
      return (t) => { rot.rotation.y = t * 0.05; rim.rotation.y = t * 0.35 }
    }
  }
}
