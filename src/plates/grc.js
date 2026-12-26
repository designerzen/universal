// The Russell Genero-Radiative Concept (1930), Figs. 1 to 16, with the tanks of p. 48 and the pith balls of p. 52.
import { TAU, lerp, clamp, smooth, vec, THREE, path, arc, text, flat, arcText, textOn, arrowOn, dust, random, person, hatch } from './kit.js'

const PI = Math.PI
const rad = (d) => (d * PI) / 180
const polar = (r, a, z = 0) => [Math.cos(a) * r, Math.sin(a) * r, z]
// Quadratic and cubic Bezier points, for the curved arrows and field lines.
const bez2 = (a, b, c, u) => [0, 1, 2].map((k) => (1 - u) ** 2 * a[k] + 2 * (1 - u) * u * b[k] + u * u * c[k])
const bez3 = (a, b, c, d, u) => [0, 1, 2].map((k) => (1 - u) ** 3 * a[k] + 3 * (1 - u) ** 2 * u * b[k] + 3 * (1 - u) * u * u * c[k] + u ** 3 * d[k])
const T = (S, str, pos, o = {}) => text(S, str, { pos, weight: 500, ...o })

// Many arrows in two draw calls: one set of shafts and one instanced set of heads.
function sheaf (S, list, { color = S.theme.ink, head = 0.2, width = 1.4, opacity = 1, parent } = {}) {
  const g = S.group(parent)
  S.segments(list.flatMap(([a, b]) => [a, b]), { color, width, opacity, parent: g })
  const m = new THREE.InstancedMesh(new THREE.ConeGeometry(head * 0.34, head, 10), new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity }), list.length)
  const d = vec(0, 0, 0); const q = new THREE.Quaternion(); const M = new THREE.Matrix4(); const up = vec(0, 1, 0); const one = vec(1, 1, 1); const p = vec(0, 0, 0)
  list.forEach(([a, b], i) => {
    d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); q.setFromUnitVectors(up, d)
    p.set(b[0] - d.x * head / 2, b[1] - d.y * head / 2, b[2] - d.z * head / 2); m.setMatrixAt(i, M.compose(p, q, one))
  })
  m.frustumCulled = false
  S.add(m, g)
  return g
}
// A sphere that is only an outline in the book: a translucent body and a ring that faces the reader.
function ball (S, r, { parent, lines = 0, fill = 0.12 } = {}) {
  const g = S.group(parent)
  S.add(new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), new THREE.MeshBasicMaterial({ color: S.theme.ink, transparent: true, opacity: fill, depthWrite: false })), g)
  if (lines) S.globe(r * 0.995, { lines, opacity: 0.35, parent: g })
  return g
}
const sp = (S, r, o = {}) => S.solid(new THREE.SphereGeometry(r, 24, 18), o)

export default {
  // ---- Figs. 1 and 2 (p. 5): the solar gravitational experiment
  'gr-1-2': {
    look: 'paper',
    note: [
      'Russell hung a heavy bar magnet as a sun and lighter ones on long threads round it. He says each found a place by its density and none moved to fall in. The threads lean away more the farther out they hang.',
      'Turn the crank and the smaller bodies follow, the near ones fast and the far ones slowly, as he describes. Orbit the view to see that they are set round the sun in space.'
    ],
    controls: [{ k: 'turn', type: 'toggle', label: 'Turn the crank', value: false }],
    figs: [
      { v: '1', t: 'Fig. 1 bar magnets', camera: [1.4, 1.5, 9.2], target: [0, 0.6, 0], note: 'Fig. 1: bar magnets, all south poles up, hang round the large central bar. Each is marked s and n.', build: (S) => solar(S, 1) },
      { v: '2', t: 'Fig. 2 spheres', camera: [1.4, 1.5, 9.2], target: [0, 0.6, 0], note: 'Fig. 2: the same experiment repeated with spheres, small needles standing for moons.', build: (S) => solar(S, 2) }
    ]
  },

  // ---- Figs. 3 and 4 (p. 8): arrows toward a centre and away from it
  'gr-3-4': {
    look: 'paper',
    camera: [0.5, 1.2, 12],
    note: 'Russell uses two rings of sixteen arrows to set pull against thrust. In Fig. 3 they all meet at one centre and in Fig. 4 they all leave it. Here the ring of the book is a cut through a sphere that is pulled or pushed from every side.',
    build (S) {
      const rnd = random(4); const gs = []
      for (const [cx, inward, name, sub] of [[-2.5, true, 'FIGURE 3', 'ALL ARROWS MEET AT ONE POINT'], [2.5, false, 'FIGURE 4', 'ALL ARROWS LEAVE ONE POINT']]) {
        const g = S.group(); g.position.set(cx, 0.3, 0); const R = 1.4
        S.line(arc(R, 0, TAU, { n: 96 }), { width: 3.4, parent: g })
        const dir = (a, b) => { const q = [R * 0.5, R * 1.55]; return inward ? [polar(q[1], a, b), polar(q[0], a, b)] : [polar(q[0] + 0.15, a, b), polar(q[1] + 0.1, a, b)] }
        // the sixteen of the book, a little uneven like the hand that drew them
        sheaf(S, Array.from({ length: 16 }, (_, i) => dir((i + (rnd() - 0.5) * 0.25) * TAU / 16, 0)), { width: 1.8, head: 0.2, parent: g })
        // the same pull or thrust in two more planes through the centre, so the ring is a sphere
        for (const [rx, ry] of [[PI / 2, 0], [0, PI / 2]]) {
          const h = S.group(g); h.rotation.set(rx, ry, 0)
          S.line(arc(R, 0, TAU, { n: 72 }), { width: 1, color: S.theme.dim, parent: h })
          sheaf(S, Array.from({ length: 8 }, (_, i) => dir((i + 0.5) * TAU / 8 + (rx ? 0.2 : 0), 0)), { width: 1, head: 0.14, opacity: 0.7, color: S.theme.dim, parent: h })
        }
        S.add(new THREE.Mesh(new THREE.SphereGeometry(R, 40, 28), new THREE.MeshBasicMaterial({ color: S.theme.ink, transparent: true, opacity: 0.05, depthWrite: false })), g)
        T(S, name, [cx, -2.2, 0], { size: 0.32, weight: 400 }); T(S, sub, [cx, -2.65, 0], { size: 0.2 })
        gs.push(g)
      }
      return (t) => gs.forEach((g, i) => { g.rotation.y = 0.22 * Math.sin(t * 0.3 + i * 1.6) })
    }
  },

  // ---- Fig. 5 (p. 10): the room and the tank
  'gr-5': {
    look: 'paper',
    camera: [1.2, 0.8, 10.8],
    note: [
      'Russell asks us to picture a room of a thousand cubic feet at one even air pressure, which does no work. A one-cubic-foot tank stands at its centre.',
      'Slide the control to pump the room into the tank. Russell compares this to nature stepping energy up into dense solid matter, which leaves the space around it at lower pressure.'
    ],
    controls: [{ k: 'comp', type: 'range', label: 'Pumped into the tank', min: 0, max: 100, step: 1, value: 4, unit: '%', ends: ['Equal pressure', 'All in the tank'] }],
    build (S) {
      const H = 2.5; const Z = 1.9
      const f = (s, z) => [[-s, -s, z], [s, -s, z], [s, s, z], [-s, s, z]]
      const front = f(H, Z); const back = f(H, -Z)
      S.line(front, { closed: true, width: 2.4 }); S.line(back, { closed: true, width: 2.4 })
      S.segments(front.flatMap((p, i) => [p, back[i]]), { width: 2 })
      for (const [w, ro, p, q] of [['floor', [-PI / 2, 0, 0], [0, -H, 0], 0.05], ['ceil', [PI / 2, 0, 0], [0, H, 0], 0.03], ['l', [0, PI / 2, 0], [-H, 0, 0], 0.04], ['r', [0, -PI / 2, 0], [H, 0, 0], 0.04]]) {
        const m = S.plane(2 * H, 2 * Z, { opacity: q }); m.rotation.set(...ro); m.position.set(...p)
      }
      const tank = S.group(); tank.position.set(-0.3, -0.05, -0.2); const a = 0.5
      const cube = S.solid(new THREE.BoxGeometry(a, a, a), { color: S.tone(2), opacity: 0.2, parent: tank })
      S.box(a, { width: 2.8, parent: tank })
      const rnd = random(5); const N = 900
      const home = []; const inTank = []; const order = []
      const pts = dust(S, N, (i, r, o) => { o.set((r() - 0.5) * 2 * (H - 0.1), (r() - 0.5) * 2 * (H - 0.1), (r() - 0.5) * 2 * (Z - 0.1)); home.push(o.clone()); inTank.push(vec(tank.position.x + (rnd() - 0.5) * a * 0.9, tank.position.y + (rnd() - 0.5) * a * 0.9, tank.position.z + (rnd() - 0.5) * a * 0.9)); order.push(rnd()); return 0.8 }, { size: 0.075, seed: 5 })
      const pos = pts.geometry.attributes.position
      const draw = (c) => {
        for (let i = 0; i < N; i++) { const s = smooth(0, 1, clamp(c * 1.6 - order[i] * 0.6)); pos.setXYZ(i, lerp(home[i].x, inTank[i].x, s), lerp(home[i].y, inTank[i].y, s), lerp(home[i].z, inTank[i].z, s)) }
        pos.needsUpdate = true; cube.material.opacity = 0.2 + 0.7 * c
      }
      T(S, 'ROOM OF 1,000 CU. FT.', [-1.9, -H - 0.4, Z], { size: 0.28 }); T(S, 'TANK OF 1 CU. FT.', [-0.3, 0.55, -0.2], { size: 0.2, plate: S.theme.bg })
      let tgt = 0.04; let cur = tgt; let shown = -1; draw(cur); shown = cur
      return {
        set (key, v) { if (key === 'comp') tgt = v / 100 },
        update (t, dt) { cur = S.ease(cur, tgt, dt, 4); if (Math.abs(cur - tgt) < 0.001) cur = tgt; if (cur !== shown) { shown = cur; draw(cur) } }
      }
    }
  },

  // ---- Figs. 6 to 8 (pp. 14, 15): resistance bends a straight force into a spiral
  'gr-6-8': {
    look: 'paper',
    note: 'Russell says resistance deflects every straight pull or thrust until the deflection reaches 90 degrees, and so each force travels as a curve. Fig. 6 shows the wave, Fig. 7 the spiral of a mass with its pulling and thrusting arms, Fig. 8 the orbit that results.',
    figs: [
      { v: '6', t: 'Fig. 6 the wave', camera: [1.2, 1.0, 10.8], target: [0, 0.45, -0.5], note: 'Fig. 6: the dotted arrows turn from the line of action toward 90 degrees as they meet the wave. The thrust of the reaction is always opposite the action.', build: wave },
      { v: '7', t: 'Fig. 7 A to B', camera: [0.5, 0.4, 11.8], target: [0.1, -0.5, -0.3], note: 'Fig. 7: a force at A cannot run straight to B. It is deflected into the arms of a spiral, and the dense core turns.', build: whirl },
      { v: '8', t: 'Fig. 8 orbit', camera: [0.4, 0.8, 11.2], target: [0.2, -0.1, -0.3], note: 'Fig. 8: the finished picture, a spiral pressure gradient round a centre, with charging and discharging orbits running opposite ways.', build: orbit }
    ]
  },

  // ---- Fig. 9 (p. 17): the exchange of time for power
  'gr-9': {
    look: 'paper',
    camera: [0, 4.3, 10.2],
    note: 'Russell says a body in the high pressure near the sun has less volume and more density, so it turns slowly and revolves fast. One in the low pressure far out has more volume and less density, so it turns fast and revolves slowly. Watch the two planets: the inner one circles quickly and spins slowly, the outer the reverse.',
    build: sunOrbits
  },

  // ---- Fig. 10 (p. 20): Earth, Moon and the spatial bar magnet
  'gr-10': {
    look: 'paper',
    camera: [0.6, 0.6, 9.8],
    target: [0, 0.2, 0],
    note: 'Above, Russell sets Earth and Moon on one invisible bar magnet whose middle is their equilibrium point. Below, the same pair in section: the field wraps each mass and pinches to a point of maximum vacuity between them. He says tides come from the extra thrust at the sides, along the line A to B.',
    build: earthMoon
  },

  // ---- Figs. 11 and 12 (pp. 22, 23): the cycle and the dial of preponderances
  'gr-11-12': {
    look: 'paper',
    note: 'Russell holds that everything is both male and female and differs only by preponderance. Fig. 11 sets life and death on one ring, born together at the foot and meeting at the top. Fig. 12 gives the same cycle as a dial of ratios that always sum to fifty.',
    controls: [{ k: 'pos', type: 'range', label: 'Turn the dial', min: 0, max: 50, step: 1, value: 35, unit: '', ends: ['0 : 50', '25 : 25'], figs: ['12'] }],
    figs: [
      { v: '11', t: 'Fig. 11 the cycle', camera: [0.5, 0.6, 12.4], target: [0, -0.35, 0], note: 'Fig. 11: one force in two directions. Life gains where death loses, round the ring.', build: cycle },
      { v: '12', t: 'Fig. 12 the dial', camera: [0.5, 0.6, 12.4], target: [0, -0.35, 0], note: 'Fig. 12: the pair read at one spoke always adds to fifty. Turn the diameter to light a pair.', build: dial }
    ]
  },

  // ---- Fig. 13 (p. 24): two masses and the invisible bar between them
  'gr-13': {
    look: 'paper',
    camera: [0.8, 1.2, 11.4],
    target: [0, 0.5, 0],
    note: 'Russell says an invisible bar magnet joins every two masses. Its plus and minus equilibrium ends, and the equilibrium at its middle, control how the two masses keep their distance. Each mass keeps its own gravitative centre.',
    build: barMagnet
  },

  // ---- Figs. 14 to 16 (pp. 45, 46): distortion as an illusion of potential
  'gr-14-16': {
    look: 'paper',
    note: 'Russell argues that what we see of a distant thing is an image in curved layers of pressure, as with a stone seen through water. Fig. 14 hides a stone in an empty pool and shows it lifted in a full one. Fig. 15 shows the symmetry of those apparent positions, and Fig. 16 carries the idea to starlight.',
    figs: [
      { v: '14', t: 'Fig. 14 two pools', camera: [0.4, 0.8, 11.8], target: [0, 0.2, 0], note: 'Fig. 14: in the empty pool the stone lies in the invisible range. In the full pool the observer sees it as a reflected image, higher up.', build: pools },
      { v: '15', t: 'Fig. 15 the tank', camera: [0.4, 0.9, 11.6], target: [0, 0.4, 0], note: 'Fig. 15: nine observers A to I look at the stone E. Their lines of sight cross at one point and meet a symmetrical curve of apparent positions.', build: tank },
      { v: '16', t: 'Fig. 16 starlight', camera: [0.4, 0.4, 12], target: [0, 0, 0], note: 'Fig. 16: starlight spreads into darkness and is condensed again to a bright point by a planet.', build: stars }
    ]
  },

  // ---- p. 48: pumping air between tanks
  'gr-48': {
    look: 'paper',
    camera: [0.6, 1.0, 10.2],
    target: [-0.3, 0, 0],
    note: 'Russell likens electric action to a pump between two tanks of equal air pressure, which draws air from one and forces it into the other. Equal tanks are dead. Unequal ones are polarised and alive. Move the control to pump air across in the second pair.',
    controls: [{ k: 'pump', type: 'range', label: 'Pump', min: 0, max: 100, step: 1, value: 80, unit: '%', ends: ['Equal', 'Polarised'] }],
    build: tanks
  },

  // ---- p. 52: two polarised pith balls
  'gr-52': {
    look: 'paper',
    camera: [0.5, 0.6, 8.8],
    target: [0, 0.4, 0],
    note: 'Russell says each polarised ball is wrapped in an insulating field of flux that keeps it from another like ball. Joined, they are dead at the touch, and their signs move to the far ends of the pair, so the two act as one bar.',
    controls: [{ k: 'state', type: 'choice', label: 'Balls', value: 'apart', options: [{ v: 'apart', t: 'Apart' }, { v: 'joined', t: 'Joined' }] }],
    build: pith
  },
  // @@PLATES
}

// ---------------------------------------------------------------- the experiment of Figs. 1 and 2
// Bars: [x px, top px, bottom px, width px, style] read off the book, equator at y 497, sun at x 935.
const BARS = [[363, 445, 555, 28, 'h'], [418, 490, 502, 8, 'd'], [447, 458, 540, 14, 'd'], [485, 460, 525, 14, 'd'], [585, 450, 555, 18, 'h'], [657, 480, 500, 12, 'd'], [690, 462, 525, 14, 's'], [782, 447, 545, 18, 'd'], [835, 465, 520, 16, 'd'],
  [1040, 447, 530, 22, 'd'], [1075, 478, 510, 28, 'd'], [1152, 417, 540, 14, 's'], [1280, 438, 540, 18, 's'], [1325, 465, 498, 10, 'd'], [1480, 413, 545, 50, 'h'], [1550, 455, 490, 20, 'h']]
// Balls: [x px, centre y px, radius px, thread top x px, style]; equator at y 395, sun at x 772.
const BALLS = [[232, 345, 7, 300, 'r'], [277, 350, 28, 345, 'g'], [413, 375, 22, 470, 'g'], [497, 330, 7, 525, 'r'], [520, 340, 20, 567, 'o'], [565, 390, 14, 605, 'd'],
  [965, 387, 15, 935, 'd'], [1035, 403, 10, 1002, 'd'], [1097, 408, 4, 1057, 'x'], [1138, 405, 18, 1095, 'o'], [1280, 420, 30, 1225, 'g'], [1350, 390, 10, 1290, 'r']]

function solar (S, kind) {
  const ink = S.theme.ink; const bg = S.theme.bg; const H = kind === 1 ? 2.9 : 2.7
  const k = kind === 1 ? 0.0062 : 0.0064; const vy = kind === 1 ? 1.9 : 1.45; const x0 = kind === 1 ? 935 : 772; const y0 = kind === 1 ? 497 : 395
  const spins = []
  // the ceiling ring the threads hang from
  S.ring(3.4, { color: S.theme.dim, width: 1.2 }).position.y = H
  S.line([[-4.1, 0, 0], [4.1, 0, 0]], { width: 1.1, dashed: true, color: S.theme.dim }); S.ring(3.7, { width: 1, dashed: true, color: S.theme.dim })
  // the sun: bar or ball, turned by a crank handle on its wire
  const sun = S.group(); const sunH = kind === 1 ? 3.3 : 1.1
  if (kind === 1) S.solid(new THREE.BoxGeometry(0.46, sunH, 0.46), { color: ink, parent: sun }).position.y = 0.0
  else sp(S, sunH, { color: ink, parent: sun })
  const top = kind === 1 ? sunH / 2 : sunH
  S.line([[0, top, 0], [0, H, 0]], { width: 1.4, parent: sun }); S.line([[0, H, 0], [0.5, H, 0], [0.5, H + 0.35, 0]], { width: 3, parent: sun })
  T(S, 's', [0.2, top + 0.2, 0], { size: 0.2, parent: sun }); T(S, 'n', [0.2, -top - 0.18, 0], { size: 0.2, parent: sun })
  spins.push({ g: sun, w: 0.7 })
  const list = kind === 1 ? BARS : BALLS
  list.forEach((b, i) => {
    const X = (b[0] - x0) * k; const zz = (i % 2 ? 1 : -1) * (0.3 + ((i * 0.37) % 1) * 0.6)
    const r = Math.hypot(X, zz)
    const piv = S.group(); const body = S.group(piv)
    const kk = 0.86
    let y
    if (kind === 1) {
      const w = Math.max(b[3] * k * 1.5, 0.09); const h = (b[2] - b[1]) * k * vy; y = (y0 - b[1]) * k * vy
      const style = b[4]
      body.position.set(X, y, zz)
      const m = S.solid(new THREE.BoxGeometry(w, h, w), { color: style === 'd' ? ink : style === 's' ? S.theme.dim : bg, parent: body }); m.position.y = -h / 2
      if (style === 'h') { S.box([w, h, w], { width: 1.4, parent: body }).position.y = -h / 2; S.segments([[-w * 0.22, 0, w / 2 + 0.002], [-w * 0.22, -h, w / 2 + 0.002], [w * 0.22, 0, w / 2 + 0.002], [w * 0.22, -h, w / 2 + 0.002]], { width: 1, parent: body }) }
      T(S, 's', [w * 0.9 + 0.04, 0.05, 0], { size: 0.13, parent: body }); T(S, 'n', [0, -h - 0.1, 0], { size: 0.13, parent: body })
          } else {
      const rr = Math.max(b[2] * k * 1.35, 0.06); y = (y0 - b[1]) * k * vy + rr; body.position.set(X, y, zz)
      const m = b[4]
      const bl = S.group(body); bl.position.y = -rr
      if (m === 'd' || m === 'x') sp(S, rr, { color: m === 'x' ? S.tone(2) : ink, parent: bl })
      else if (m === 'g') sp(S, rr, { color: S.theme.dim, parent: bl })
      else { S.add(new THREE.Mesh(new THREE.SphereGeometry(rr, 28, 20), new THREE.MeshBasicMaterial({ color: bg })), bl); if (m === 'r') S.ring(rr, { width: 1.8, parent: bl }).rotation.x = PI / 2; else S.globe(rr, { lines: 6, parent: bl }); if (m === 'o') for (const q of [0.62, 0.32]) S.ring(rr * q, { width: 1.1, parent: bl }).rotation.x = PI / 2 }
      T(S, 's', [rr + 0.1, -0.02, 0], { size: 0.13, parent: body }); T(S, 'n', [0, -2 * rr - 0.1, 0], { size: 0.13, parent: body })
    }
    S.line([[X * kk, H, zz * kk], [X, y, zz]], { width: 1.3, parent: piv })
    piv.rotation.y = 0; spins.push({ g: piv, w: Math.max(0.5 / (0.4 + r) - 0.04 * r, 0.06), own: body })
  })
  let on = false
  return {
    set (key, v) { if (key === 'turn') on = !!v },
    update (t, dt) { if (!on) return; for (const s of spins) { s.g.rotation.y -= s.w * dt; if (s.own) s.own.rotation.y += 1.1 * s.w * dt * 3 } }
  }
}


// ---------------------------------------------------------------- Figs. 6 to 8
// A short run of feathers at the tail of a force arrow, as the book draws them.
const feathers = (x, y, dir, n = 3, z = 0) => Array.from({ length: n }, (_, j) => [[x + dir * j * 0.07, y, z], [x + dir * (j * 0.07 + 0.1), y + 0.08, z], [x + dir * j * 0.07, y, z], [x + dir * (j * 0.07 + 0.1), y - 0.08, z]]).flat()

function wave (S) {
  const A = 1.62; const L = 3.8; const D = 1.6
  const f = (x) => A * Math.sin(PI * x / (2 * L)); const ink = S.theme.ink; const dim = S.theme.dim
  const cur = path(80, (u) => { const x = lerp(-L, L, u); return [x, f(x), 0] })
  S.line(cur, { width: 4.2 }); S.line(cur.map(([x, y]) => [x, y, -D]), { width: 1.2, color: dim })
  S.line([[-L, 0, 0], [L, 0, 0]], { width: 1.5 }); S.line([[-L, 0, -D], [L, 0, -D]], { width: 1, color: dim })
  // the wave and the axis as sheets standing in the depth
  const sh = new THREE.BufferGeometry(); const v = []; const ix = []
  cur.forEach(([x, y], i) => { v.push(x, y, 0, x, y, -D); if (i) ix.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i) })
  sh.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); sh.setIndex(ix)
  S.add(new THREE.Mesh(sh, new THREE.MeshBasicMaterial({ color: ink, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false })))
  const ax = S.plane(2 * L, D, { opacity: 0.05 }); ax.rotation.x = PI / 2; ax.position.z = -D / 2
  // families of dotted arrows: from each end of the axis they bend toward 90 degrees to meet the wave
  const xs = [3.55, 3.14, 2.71, 2.22, 1.74, 1.25, 0.9, 0.52]; const lines = []; const heads = []
  for (const sg of [-1, 1]) {
    const O = [sg * L, 0]
    for (const x of [...xs, L]) {
      const P = [sg * x, f(sg * x)]; const C = [sg * x, 0]
      const q = (u, z = 0) => [bez2(O, C, P, u)[0], bez2(O, C, P, u)[1], z]
      if (x === L) { S.line([[O[0], 0, 0], [O[0], f(O[0]), 0]], { dashed: true, dash: 0.06, gap: 0.07, width: 1.3 }); continue }
      for (const [z, w, op] of [[0, 1.3, 1], [-D, 1, 0.35]]) S.line(path(30, (u) => q(u, z)), { dashed: true, dash: 0.06, gap: 0.07, width: w, opacity: op, color: z ? dim : ink })
      lines.push(q); heads.push([q(0.9), q(1)])
    }
  }
  sheaf(S, heads, { head: 0.16, width: 1.2 })
  S.flow(40, (u, i, o) => { const q = lines[i % lines.length]; o.set(...q(u)) }, { size: 0.08, speed: 0.07, seed: 3 })
  // pull and thrust, double-headed in the sense of action and reaction
  const T0 = 2.72; const T1 = 1.98
  sheaf(S, [[[-0.3, T0, 0], [-3.55, T0, 0]], [[0.2, T0, 0], [3.65, T0, 0]], [[-3.4, T1, 0], [-0.1, T1, 0]], [[3.5, T1, 0], [0.2, T1, 0]]], { head: 0.26, width: 1.8 })
  S.segments([...feathers(-0.3, T0, 1), ...feathers(0.2, T0, -1), ...feathers(-3.4, T1, -1), ...feathers(3.5, T1, 1)], { width: 1.1 })
  for (const [s, x, y] of [['PULL', -1.9, 3.05], ['PULL', 2.0, 3.05], ['THRUST', -1.9, 2.3], ['THRUST', 2.0, 2.3]]) T(S, s, [x, y, 0], { size: 0.26 })
  for (const [s, x, y] of [['+', -3.95, T0], ['+', 3.95, T0], ['+', -3.95, T1], ['+', 3.95, T1]]) T(S, s, [x, y, 0], { size: 0.3 })
  T(S, 'Direction of the action', [0, 2.42, 0], { size: 0.2 }); T(S, 'Direction of the reaction to the action', [0, 1.7, 0], { size: 0.2 })
  T(S, 'always 180° to the direction of the action', [-1.7, 1.4, 0], { size: 0.17 })
  T(S, 'High\n+', [4.2, 1.3, 0], { size: 0.22 }); T(S, 'High +', [-3.75, -2.05, 0], { size: 0.22 })
  T(S, '0', [0.12, -0.28, 0], { size: 0.3 }); T(S, 'Low', [0.1, -0.7, 0], { size: 0.22 }); T(S, '−', [0.1, -1.0, 0], { size: 0.28 })
  T(S, 'Dotted arrows: resistance to the action, accumulating to 90°', [1.9, -1.35, 0], { size: 0.17 })
}

// Lettering that runs beside a curve: d is how far to the left of the direction of travel its centre line sits.
const beside = (cv, d) => (u) => { const p = cv.getPoint(u); const t = cv.getTangent(u); return [p.x - t.y * d, p.y + t.x * d, 0] }

function whirl (S) {
  const s = 0.0058; const P = ([x, y]) => vec((x - 655) * s, (695 - y) * s, 0)
  const cr = (pts) => new THREE.CatmullRomCurve3(pts.map(P)); const ink = S.theme.ink; const red = S.tone(2); const blue = S.tone(6)
  const Rc = 1.12; const D = 0.9; const hh = (r) => -D * (1 - r / Rc) ** 1.5
  // dense core: a funnel with the spiral of its turns drawn in the paper's colour
  const core = S.group()
  const lathe = new THREE.Mesh(new THREE.LatheGeometry(path(28, (u) => new THREE.Vector2(u * Rc, hh(u * Rc))), 72), new THREE.MeshBasicMaterial({ color: ink, side: THREE.DoubleSide }))
  lathe.rotation.x = PI / 2; S.add(lathe, core)
  const turns = 7; const sp = (ph, r1) => path(turns * 40, (u) => { const r = lerp(0.04, r1, u); const a = ph - u * turns * TAU; return [Math.cos(a) * r, Math.sin(a) * r, hh(r) + 0.02] })
  S.line(sp(0, Rc * 0.97), { width: 2.6, color: S.theme.bg, parent: core }); S.line(sp(PI, Rc * 0.97), { width: 1.2, color: S.theme.bg, dashed: true, dash: 0.05, gap: 0.05, parent: core })
  T(S, 'B', [0, 0, hh(0.05) + 0.1], { size: 0.26, color: S.theme.bg })
  // A to B in a straight line, which Nature does not allow
  const A1 = P([460, 218]); const A2 = P([880, 1190])
  S.line([A1, vec(0, 0, 0), A2], { width: 1.3, dashed: true, dash: 0.07, gap: 0.07 })
  T(S, 'A', [A1.x + 0.05, A1.y + 0.28, 0], { size: 0.32 }); T(S, 'A', [A2.x + 0.3, A2.y - 0.05, 0], { size: 0.32 })
  // an arm in pieces, so that its weight can change along the way
  const arm = (c, w0, w1, head) => { const n = 12; for (let i = 0; i < n; i++) { const q = path(12, (u) => c.getPoint((i + u) / n)); const width = lerp(w0, w1, i / (n - 1)); if (i === n - 1) arrowOn(S, q, { width, head }); else S.line(q, { width }) } }
  const back = (f) => (u) => f(1 - u)
  // attraction: two heavy arms winding in to the core, thinning as they go
  const a1 = cr([[465, 195], [330, 290], [252, 450], [237, 620], [290, 790], [400, 900], [540, 965], [690, 965], [800, 895], [843, 790]]); arm(a1, 8, 2.6, 0.3)
  const a3 = cr([[905, 1205], [1000, 1090], [1050, 950], [1055, 800], [1010, 660], [930, 550], [830, 480], [720, 455], [610, 480], [540, 530], [500, 590]]); arm(a3, 8, 2.6, 0.3)
  // repulsion: two dashed arms winding out of it
  const dashed = (c) => arrowOn(S, c.getPoints(90), { width: 2, dashed: true, dash: 0.09, gap: 0.05, head: 0.28 })
  const a4 = cr([[590, 880], [470, 790], [410, 660], [415, 540], [470, 420], [570, 345], [700, 310], [850, 310], [990, 360], [1100, 440], [1185, 560]]); dashed(a4)
  const a5 = cr([[690, 515], [800, 535], [890, 610], [935, 720], [935, 830], [890, 960], [800, 1060], [680, 1130], [560, 1165], [440, 1180]]); dashed(a5)
  arrowOn(S, [P([400, 1140]), P([310, 1143])], { width: 5, head: 0.36 })
  // lettering along the arms
  const big = { size: 0.27, weight: 700 }; const small = { size: 0.145, weight: 600 }
  textOn(S, 'THE ATTRACTIVE PULL OF GRAVITATION', beside(a1, -0.24), { ...big, color: red, at: 0.54 })
  textOn(S, 'THE REPELLENT THRUST OF RADIATION', back(beside(a5, -0.24)), { size: 0.23, weight: 700, color: blue, at: 0.2 })
  textOn(S, 'CONTRACTIVE PULL ALONG THIS LINE RETARDS ITS ROTATION', beside(a1, 0.17), { ...small, at: 0.46 })
  textOn(S, 'GRAVITATIVE PULL FROM WITHIN EXERTS ITSELF SPIRALLY BY RESISTING ROTATION', back(beside(a3, -0.17)), { ...small, at: 0.46 })
  textOn(S, 'RADIATIVE PUSH FROM WITHIN EXERTS ITSELF SPIRALLY ASSISTING ROTATION', beside(a4, 0.16), { ...small, at: 0.66 })
  textOn(S, 'EXPANSION THRUST ALONG THIS LINE ACCELERATES ITS ROTATION', back(beside(a5, 0.17)), { ...small, at: 0.44 })
  T(S, 'ATTRACTION PULLS INWARD FROM WITHIN', [0.2, -3.5, 0], { size: 0.2, color: red }); T(S, 'REPULSION PUSHES OUTWARD FROM WITHIN', [0.2, -3.82, 0], { size: 0.2, color: blue })
  return (t, dt) => { core.rotation.z -= 0.14 * dt }
}

function orbit (S) {
  const R = 2.15; const fun = (r) => -0.55 * (1 - r / R) ** 2; const ink = S.theme.ink
  const g = S.group()
  const sp = (r0, ph, turns) => path(turns * 56, (u) => { const r = lerp(r0, R, u); const a = ph - u * turns * TAU; return [Math.cos(a) * r, Math.sin(a) * r, fun(r)] })
  S.line(sp(0.12, 0, 15), { width: 1.3, parent: g }); S.line(sp(0.08, PI * 0.9, 14), { width: 1, dashed: true, dash: 0.035, gap: 0.045, parent: g })
  const c = sp(0.0, 0, 1)[0]; S.solid(new THREE.SphereGeometry(0.13, 20, 14), { parent: g }).position.set(0, 0, fun(0))
  // the four rims of lettering: expanding and contracting, magnetic and electric
  const top = [['EXPANDING, CENTRIFUGAL ORBIT OF RADIATION', 2.82, 75, 2.3], ['MAGNETIC, EXOTHERMAL ORBIT', 2.66, 55, 1.7], ['CONTRACTING, CENTRIPETAL ORBIT OF GENERATION', 2.5, 52, 2.2], ['ELECTRIC, ENDOTHERMAL ORBIT', 2.34, 38, 1.6]]
  const low = [['CONTRACTING, CENTRIPETAL ORBIT OF GENERATION', 2.34, -90, 2.1], ['ELECTRIC, ENDOTHERMAL OR HEAT ABSORBING', 2.5, -95, 2.1], ['MAGNETIC, EXOTHERMAL OR HEAT LIBERATING', 2.66, -100, 2.2], ['EXPANDING, CENTRIFUGAL ORBIT OF RADIATION', 2.82, -100, 2.3]]
  for (const [w, r, a, span] of top) arcText(S, w, { r, a: rad(a), span, size: 0.14, weight: 600 })
  for (const [w, r, a, span] of low) arcText(S, w, { r, a: rad(a), span, size: 0.14, weight: 600, under: true })
  // heavy arrows at the corners, and the signs of charging and discharging
  for (const [a0, a1] of [[46, 28], [16, 0], [196, 216], [244, 224]]) arrowOn(S, arc(3.15, rad(a0), rad(a1), { n: 12 }), { width: 6, head: 0.5 })
  const sg = [['DISCHARGING', 3.15, 2.2], ['+', 3.15, 1.95], ['+', 4.0, 0.78], ['CHARGING', 4.0, 0.4], ['−', 4.0, 0.1], ['+', -3.4, -0.12], ['CHARGING', -3.4, -0.42], ['−', -3.4, -0.72], ['DISCHARGING', -3.5, -2.1], ['+', -3.5, -2.38]]
  for (const [w, x, y] of sg) T(S, w, [x, y, 0], { size: w.length > 1 ? 0.15 : 0.32 })
  S.segments([[2.7, 2.4, 0], [3.6, 2.4, 0], [3.6, 0.6, 0], [4.4, 0.6, 0], [-3.9, 0.0, 0], [-2.9, 0.0, 0], [-4.0, -1.95, 0], [-3.0, -1.95, 0]], { width: 1.4 })
  // the two laws, boxed
  for (const [x, y, lines] of [[-2.7, 2.25, ['THE LAW', 'GENERATING', 'MATTER SEEKS', 'HIGHER', 'PRESSURE ZONES']], [2.7, -2.2, ['THE LAW', 'RADIATING', 'MATTER SEEKS', 'LOWER', 'PRESSURE ZONES']]]) {
    S.line([[x - 1.0, y + 0.62], [x + 1.0, y + 0.62], [x + 1.0, y - 0.62], [x - 1.0, y - 0.62]].map(([a, b]) => [a, b, 0]), { closed: true, width: 1.4 })
    lines.forEach((w, i) => T(S, w, [x, y + 0.45 - i * 0.24, 0], { size: 0.15, weight: i ? 600 : 700 }))
  }
  T(S, 'ALL DIRECTION IS CURVED, ALL MOTION IS SPIRAL', [0, 3.25, 0], { size: 0.27, weight: 700 })
  T(S, 'EVERY POINT IN THE UNIVERSE IS THE GRAVITATIVE', [0, -3.2, 0], { size: 0.22, weight: 700 }); T(S, 'CENTER OF A CONSTANTLY CHANGING POTENTIAL', [0, -3.5, 0], { size: 0.22, weight: 700 })
  return (t, dt) => { g.rotation.z -= 0.05 * dt }
}

// ---------------------------------------------------------------- Fig. 9
function sunOrbits (S) {
  const rnd = random(9); const rays = []
  const sun = S.sun(0.42)
  for (let i = 0; i < 160; i++) {
    const y = 1 - (2 * i + 1) / 160; const a = i * 2.39996; const q = Math.sqrt(1 - y * y); const l = 0.62 + 0.1 + rnd() * 0.16
    rays.push([Math.cos(a) * q * 0.62, y * 0.62, Math.sin(a) * q * 0.62], [Math.cos(a) * q * l, y * l, Math.sin(a) * q * l])
  }
  S.segments(rays, { width: 1, opacity: 0.8 }); S.line(arc(0.64, 0, PI, { n: 40 }), { width: 2.6 })
  T(S, 'N', [0, 0.02, 0.5], { size: 0.56, weight: 700 })
  T(S, "NATURE'S METHOD OF EXCHANGING TIME FOR POWER", [0, 3.1, 0], { size: 0.3, weight: 600 })
  S.line([[-3.6, 2.85, 0], [3.6, 2.85, 0]], { width: 1, color: S.theme.dim })
  for (const sg of [-1, 1]) { arrowOn(S, [[sg * 3.75, 0, 0], [sg * 4.25, 0, 0]], { width: 2, head: 0.24 }); T(S, 'S', [sg * 4.55, 0, 0], { size: 0.4, weight: 700 }) }
  const orb = (r, ry) => { const o = S.group(); S.ring(r, { width: 2.2, parent: o }); return o }
  const planet = (r, parent) => {
    const g = S.group(parent); const tilt = S.group(g); tilt.rotation.x = 0.4; S.annulus(r * 1.4, r * 1.85, { opacity: 0.55, parent: tilt }); S.ring(r * 1.85, { width: 1.2, parent: tilt })
    const body = S.group(g); S.globe(r, { lines: 9, parent: body }); sp(S, r * 0.3, { parent: body }).position.set(r * 0.92, r * 0.2, 0)
    return body
  }
  const set = [[1.8, 0.19, 0.55, 0.25], [3.3, 0.3, 0.12, 1.8]].map(([r, pr, w, spin], i) => {
    orb(r); const piv = S.group(); const p = S.group(piv); p.position.x = r; piv.rotation.y = i ? 0.6 : 2.3
    return { piv, body: planet(pr, p), w, spin }
  })
  // lettering along the orbits
  const el = (r, a0, a1) => (u) => { const a = lerp(a0, a1, u); return [Math.cos(a) * r, a < 0 ? 0.2 : -0.22, Math.sin(a) * r] }
  const o = { weight: 600 }
  textOn(S, 'GREATER VOLUME AND LESS DENSITY', el(3.3, -PI / 2 - 0.95, -PI / 2 + 0.95), { size: 0.24, ...o })
  textOn(S, 'FAST ROTATION AND SLOW REVOLUTION', el(3.3, PI / 2 + 0.95, PI / 2 - 0.95), { size: 0.24, ...o })
  textOn(S, 'LESS VOLUME, GREATER DENSITY', el(1.8, -PI / 2 - 0.95, -PI / 2 + 0.95), { size: 0.18, ...o })
  textOn(S, 'SLOW ROTATION AND FAST REVOLUTION', el(1.8, PI / 2 + 1.0, PI / 2 - 1.0), { size: 0.18, ...o })
  return (t, dt) => set.forEach((s) => { s.piv.rotation.y -= s.w * dt; s.body.rotation.y += s.spin * dt })
}

// ---------------------------------------------------------------- Fig. 10
function earthMoon (S) {
  const k = 1 / 125; const P = (x, y, z = 0) => [(x - 790) * k, (455 - y) * k, z]; const dim = S.theme.dim; const ink = S.theme.ink
  const up = S.group(); up.position.z = -0.35; const lo = S.group(); lo.position.z = 0.35
  const put = (g, str, x, y, size = 0.15, weight = 600) => T(S, str, P(x, y, 0.05), { parent: g, size, weight })
  const signs = (g, list, width = 2.4) => S.segments(list.flatMap(([kind, x, y, q]) => {
    const l = kind === '-' ? [[-1, 0], [1, 0]] : kind === '+' ? [[-1, 0], [1, 0], [0, -1], [0, 1]] : [[0, -1.5], [0, 1.5], [-1, 0.55], [1, 0.55], [-1, -0.55], [1, -0.55]]
    return l.map(([a, b]) => P(x + a * q, y + b * q, 0.06))
  }), { width, parent: g })
  const outline = (g, x, y, q, width) => { const c = P(x, y); ball(S, q * k, { parent: g, fill: 0.07 }).position.set(...c); S.line(arc(q * k, 0, TAU, { c, n: 90 }), { width, parent: g }) }
  T(S, 'ALL MASS IS CONTROLLED BY INVISIBLE POLARIZED FORCE IN SPACE', P(800, 142), { size: 0.24, weight: 700 })
  // ---- the setting, above: a bar magnet of space joins the Earth and the Moon
  outline(up, 512, 318, 137, 2)
  for (const [rx, ry] of [[88, 78], [46, 34]]) S.line(arc(rx * k, 0, TAU, { c: P(512, 318), n: 70, ry: ry * k }), { width: 1.3, dashed: true, dash: 0.03, gap: 0.05, parent: up })
  arcText(S, 'EARTH', { r: 106 * k, a: PI / 2, c: P(512, 318), size: 0.28, weight: 600, span: 1.5, parent: up })
  outline(up, 1083, 314, 36, 1.8); arcText(S, 'MOON', { r: 54 * k, a: PI / 2, c: P(1083, 314), size: 0.22, weight: 600, span: 1.9, parent: up })
  const bar = P(775, 314); const bs = [346 * k, 0.21, 0.21]
  S.add(new THREE.Mesh(new THREE.BoxGeometry(...bs), new THREE.MeshBasicMaterial({ color: S.theme.bg })), up).position.set(...bar); S.box(bs, { width: 2.2, parent: up }).position.set(...bar)
  signs(up, [['‡', 512, 318, 10], ['+', 470, 318, 7], ['-', 424, 318, 9], ['‡', 1083, 314, 7]])
  const onBar = S.group(up); onBar.position.z = 0.1; signs(onBar, [['+', 616, 314, 7], ['‡', 710, 314, 6], ['-', 930, 314, 10]])
  put(up, 'N', 584, 315, 0.28, 700); put(up, 'S', 966, 315, 0.28, 700)
  put(up, 'TIDES ARE CENTRIFUGALLY DOMINATED', 960, 186, 0.16); put(up, 'MUTUAL GRAVITATIVE CENTER AROUND', 868, 224); put(up, 'WHICH BOTH MASSES REVOLVE', 868, 246); put(up, 'EQUILIBRIUM PRESSURE POINT', 812, 284, 0.14)
  arrowOn(S, [P(690, 232), P(622, 298)], { width: 2.2, head: 0.24, parent: up })
  put(up, 'SPATIAL BAR MAGNET', 806, 347, 0.19); put(up, 'WHICH CONTROLS EARTH AND MOON', 806, 372, 0.14)
  // ---- the notes between
  arrowOn(S, [P(940, 412), P(940, 338)], { width: 1.8, head: 0.2 }); arrowOn(S, [P(934, 498), P(934, 548)], { width: 1.8, head: 0.2 })
  ;['MUTUAL REPELLATIVE CENTER', 'OF MAXIMUM VACUITY WHICH', 'DETERMINES ORBIT OF BOTH'].forEach((w, i) => put(undefined, w, 926, 430 + i * 25, 0.16))
  S.line([P(1100, 358), P(1322, 358), P(1322, 462), P(1100, 462)], { closed: true, width: 2.6 })
  ;['DISINTEGRATIVE', 'PREPONDERANCE', 'IS IN THE DIRECTION', 'OF THE LINE A-B'].forEach((w, i) => put(undefined, w, 1211, 376 + i * 23, 0.16, 700))
  // ---- the section, below. Two crescents close on the Earth from the sides
  const Ec = P(512, 621); const R = 133 * k
  const sh = new THREE.Shape(); sh.absellipse(0, 0, 153 * k, R, 0, TAU, false); const hole = new THREE.Path(); hole.absellipse(0, 0, 131 * k, R * 0.992, 0, TAU, true); sh.holes.push(hole)
  S.add(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.24, bevelEnabled: false, curveSegments: 60 }), new THREE.MeshBasicMaterial({ color: ink })), lo).position.set(Ec[0], Ec[1], -0.12)
  const rays = []
  for (const [r0, r1, n] of [[20, 44, 12], [52, 76, 20]]) for (let i = 0; i < n; i++) { const a = (i + 0.5) * TAU / n; rays.push([P(512 + Math.cos(a) * r0, 621 - Math.sin(a) * r0), P(512 + Math.cos(a) * r1, 621 - Math.sin(a) * r1)]) }
  // from the minus and the plus, curved arrows run up and down to the shell and short ones to the side
  for (const sd of [-1, 1]) for (const v of [-1, 1]) for (const a of [12, 34, 54, 70, 84]) {
    const o = [512 + sd * 94, 621]; const t = [512 + sd * 126 * Math.cos(rad(a)), 621 - v * 126 * Math.sin(rad(a))]; const c = [o[0] + sd * 6, lerp(o[1], t[1], 0.62)]
    const q = path(16, (u) => { const [x, y] = bez2([...o, 0], [...c, 0], [...t, 0], lerp(0.12, 1, u)); return P(x, y) })
    S.line(q, { width: 1.5, parent: lo }); rays.push([q[14], q[16]])
  }
  // the point of repulsion draws its arrows in
  for (const [r0, r1, n, f] of [[62, 24, 10, 0.5], [84, 66, 10, 0]]) for (let i = 0; i < n; i++) { const a = (i + f) * TAU / n; if (Math.abs(Math.sin(a)) < 0.1) continue; rays.push([P(933 + Math.cos(a) * r0, 610 - Math.sin(a) * r0), P(933 + Math.cos(a) * r1, 610 - Math.sin(a) * r1)]) }
  sheaf(S, rays, { width: 1.3, head: 0.1, parent: lo })
  signs(lo, [['‡', 512, 621, 10], ['-', 418, 621, 10], ['+', 606, 621, 10], ['‡', 704, 621, 11], ['-', 933, 610, 12], ['‡', 1024, 609, 5], ['‡', 1083, 607, 7]], 3)
  outline(lo, 1083, 607, 38, 1.8)
  for (const [a, b] of [[318, 358], [668, 690], [720, 905], [960, 1014], [1036, 1045], [1121, 1205]]) S.line([P(a, 617), P(b, 612)], { width: 1.2, dashed: true, dash: 0.07, gap: 0.05, parent: lo })
  put(lo, 'A', 300, 621, 0.34, 700); put(lo, 'B', 1232, 607, 0.34, 700)
  // dotted lines of force run round both bodies and pinch in at the point between them
  const ways = []
  for (let i = 0; i < 6; i++) {
    const h = 143 + i * 9; const side = 346 - i * 5; const top = [[side, 621], [392, 621 - h * 0.7], [512, 621 - h], [640, 621 - h * 0.7], [760, 621 - h * 0.34], [880, 607 - 20 - i * 6], [960, 607 - 24 - i * 7], [1083, 607 - 48 - i * 8], [1128 + i * 9, 607 - 28 - i * 4], [1140 + i * 11, 607]]
    const all = [...top, ...top.slice(1, -1).reverse().map(([x, y]) => [x, (x < 800 ? 1242 : x < 900 ? 1228 : 1214) - y])]
    const c = new THREE.CatmullRomCurve3(all.map(([x, y]) => vec(...P(x, y, (i % 2 ? 1 : -1) * 0.05 * i))), true, 'centripetal'); ways.push(c)
    S.line(c.getPoints(260), { closed: true, width: 1.4, dashed: true, dash: 0.035, gap: 0.05, opacity: 0.9, parent: lo })
  }
  for (const rx of [196, 232, 276]) S.line(arc(rx * k, -0.5, 0.5, { c: Ec, n: 40, ry: 165 * k }), { width: 1.3, dashed: true, dash: 0.035, gap: 0.05, parent: lo })
  put(lo, 'TIDES, RINGS AND SATELLITES OBLATE PLANETS', 1010, 742, 0.16); put(lo, 'AND IN TIME DISINTEGRATE THEM', 1010, 767, 0.16)
  const v = vec(0, 0, 0)
  S.flow(48, (u, i, o) => { ways[i % 6].getPoint(u, v); o.copy(v) }, { size: 0.09, speed: 0.02, color: S.tone(2), parent: lo })
}

// ---------------------------------------------------------------- Figs. 11 and 12
const SIGN = (S, x, y, big, w = 1.6, parent) => { S.segments([[x - big, y, 0], [x + big, y, 0], [x, y - big, 0], [x, y + big, 0]], { width: w, parent }) }
// Lettering that can be changed: a sprite whose canvas is redrawn.
function badge (S, size, color) {
  const c = document.createElement('canvas'); c.width = 192; c.height = 96; const g = c.getContext('2d')
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false })); sp.scale.set(size * 2, size, 1); sp.renderOrder = 11
  sp.userData.set = (str) => { g.clearRect(0, 0, 192, 96); g.font = '700 72px "Jost Variable", sans-serif'; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, 96, 50); t.needsUpdate = true }
  return S.add(sp)
}
function titles (S, y0, y1) {
  T(S, 'ALL THINGS ARE BOTH MALE AND FEMALE', [0, y0, 0], { size: 0.3, weight: 700 }); T(S, 'BEING ONE OR THE OTHER ONLY IN PREPONDERANCE', [0, y0 - 0.34, 0], { size: 0.27, weight: 700 })
  T(S, 'ALL EFFECTS OF MOTION OBEY THIS UNIVERSAL', [0, y1, 0], { size: 0.28, weight: 700 }); T(S, 'RHYTHMIC CYCLIC LAW OF ORDERLY PREPONDERANCES', [0, y1 - 0.34, 0], { size: 0.28, weight: 700 })
}
function cycle (S, g) {
  const k = 0.88; const G = S.group(); G.scale.setScalar(k); S.root = G
  const R = 3; const r2 = 2.65; const D = 0.6; const ink = S.theme.ink; const dim = S.theme.dim
  S.line(arc(R, 0, TAU, { n: 120 }), { width: 2.4 }); S.line(arc(r2, 0, TAU, { n: 120 }), { width: 2 })
  for (const q of [R, r2]) S.line(arc(q, 0, TAU, { n: 100, c: [0, 0, -D] }), { width: 1, color: dim, opacity: 0.6 })
  S.segments(Array.from({ length: 12 }, (_, i) => [polar(R, i * TAU / 12), polar(R, i * TAU / 12, -D)]).flat(), { width: 1, opacity: 0.35, color: dim })
  S.line([[0, 2.1, 0], [0, -R, 0]], { width: 1.6 })
  // plus over minus on the right, minus over plus on the left
  SIGN(S, 1.0, 0.55, 0.6, 2.4); S.segments([[0.75, -0.35, 0], [1.25, -0.35, 0]], { width: 2.4 })
  S.segments([[-1.55, 0.6, 0], [-0.5, 0.6, 0]], { width: 2.6 }); SIGN(S, -1.0, 0.1, 0.18, 1.8)
  // the two currents round the ring
  for (const sg of [-1, 1]) {
    arrowOn(S, [[sg * 3.4, 0.15 - sg * 0.35, 0], [sg * 3.4, 0.15 + sg * 0.35, 0]], { width: 5, head: 0.46 }); arrowOn(S, [[sg * 2.82, 0.15 + sg * 0.35, 0], [sg * 2.82, 0.15 - sg * 0.35, 0]], { width: 3, head: 0.34 })
  }
  T(S, '−', [-2.82, 0.85, 0], { size: 0.4, weight: 700 }); T(S, '+', [-3.4, -0.55, 0], { size: 0.4, weight: 700 }); T(S, '+', [3.4, 0.85, 0], { size: 0.4, weight: 700 }); T(S, '−', [2.82, -0.55, 0], { size: 0.4, weight: 700 })
  const o = { weight: 600 }
  arcText(S, 'MATURITY', { r: 2.83, a: PI / 2, span: 1.5, size: 0.27, ...o }); arcText(S, 'LIFE AND DEATH MEET HERE', { r: 3.25, a: PI * 0.45, span: 1.3, size: 0.17, ...o })
  arcText(S, 'EQUILIBRIUM', { r: 2.4, a: PI / 2, span: 1.3, size: 0.24, ...o }); arcText(S, 'All opposite effects of motion always in opposite directions', { r: 2.05, a: PI * 0.55, span: 2.5, size: 0.16 })
  arcText(S, 'LIFE CYCLE', { r: 2.83, a: -PI * 0.25, span: 1.1, size: 0.26, under: true, ...o }); arcText(S, 'GENERATION', { r: 3.22, a: -PI * 0.18, span: 1.2, size: 0.28, under: true, ...o })
  arcText(S, 'DEATH CYCLE', { r: 2.83, a: -PI * 0.75, span: 1.2, size: 0.26, under: true, ...o }); arcText(S, 'DEGENERATION', { r: 3.22, a: -PI * 0.82, span: 1.4, size: 0.28, under: true, ...o })
  arcText(S, 'LIFE AND DEATH ARE BORN HERE', { r: 3.5, a: -PI / 2, span: 1.4, size: 0.18, under: true, ...o }); arcText(S, 'ALL OPPOSITE EFFECTS OF MOTION ARE BORN TOGETHER', { r: 3.72, a: -PI / 2, span: 1.9, size: 0.15, under: true })
  arcText(S, 'Life loses its preponderance in this direction and death gains', { r: 2.05, a: -PI * 0.2, span: 1.7, size: 0.15, under: true }); arcText(S, 'Death loses its preponderance in this direction and life gains', { r: 2.05, a: -PI * 0.8, span: 1.7, size: 0.15, under: true })
  T(S, 'ONE FORCE', [0, -1.7, 0], { size: 0.3, weight: 600 }); const tg = (str, y) => { S.add(new THREE.Mesh(new THREE.CircleGeometry(0.2, 32), new THREE.MeshBasicMaterial({ color: S.theme.bg })), G).position.set(0, y, 0.01); S.line(arc(0.2, 0, TAU, { n: 32, c: [0, y, 0.02] }), { width: 2 }); T(S, str, [0, y, 0.03], { size: 0.22, weight: 700 }) }
  tg('1', -2.78); tg('2', -3.12)
  titles(S, 4.0 / k * 0.93, -4.15)
  // two currents run round the rings in opposite directions, as the arrows show
  const dn = (u, i, o2) => { const a = PI / 2 + TAU * u; o2.set(Math.cos(a) * R, Math.sin(a) * R, 0) }
  const upc = (u, i, o2) => { const a = PI / 2 - TAU * u; o2.set(Math.cos(a) * r2, Math.sin(a) * r2, 0) }
  S.flow(40, dn, { size: 0.11, speed: 0.05 }); S.flow(40, upc, { size: 0.11, speed: 0.05, color: S.tone(2) })
  return (t, dt) => { G.rotation.y = 0.12 * Math.sin(t * 0.25) }
}

function dial (S, g) {
  const k = 0.88; const G = S.group(); G.scale.setScalar(k); S.root = G
  const R = 3; const ink = S.theme.ink; const red = S.tone(2); const blue = S.tone(6)
  const phi = (n) => -PI / 2 - n * PI / 25
  S.line(arc(3.0, 0, TAU, { n: 140 }), { width: 1.6 }); S.line(arc(2.78, 0, TAU, { n: 140 }), { width: 3 })
  const ticks = []; for (let n = 0; n < 50; n++) { const a = phi(n); const l = n % 5 ? 0.08 : 0.22; ticks.push(polar(2.78, a), polar(2.78 + l, a)) }
  S.segments(ticks, { width: 1.6 })
  // the spokes: each diameter joins n and n + 25
  S.line([[0, 2.1, 0], [0, -2.1, 0]], { width: 4.4 })
  for (const n of [5, 10, 15, 20]) S.line([polar(2.1, phi(n)), polar(2.1, phi(n) + PI)], { width: 1.3 })
  S.segments(Array.from({ length: 10 }, (_, i) => [polar(2.72, phi(i * 5)), polar(3.1, phi(i * 5))]).flat(), { width: 4 })
  // the small numerals of both scales, on one sheet
  const px = 2048; const c = document.createElement('canvas'); c.width = c.height = px; const q = c.getContext('2d'); const u = px / 8
  q.fillStyle = S.theme.ink; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `500 ${0.13 * u}px "Jost Variable", sans-serif`
  for (let n = 0; n < 50; n++) {
    if (n % 5 === 0) continue
    for (const [r, v] of [[3.2, n], [2.52, 50 - n]]) {
      const a = phi(n); q.save(); q.translate(px / 2 + Math.cos(a) * r * u, px / 2 - Math.sin(a) * r * u); q.rotate(Math.sin(a) < 0 ? -PI / 2 - a : PI / 2 - a); q.fillText(String(v), 0, 0); q.restore()
    }
  }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8
  const sheet = S.add(new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })), G); sheet.position.z = 0.01
  for (const n of [0, 5, 10, 15, 20, 25, 30, 35, 40, 45]) {
    const a = phi(n); const o = polar(3.42, a); const i = polar(2.4, a)
    T(S, String(n % 50 === 0 && n ? 50 : n), [o[0], o[1], 0.02], { size: 0.34, weight: 700 }); T(S, String((50 - n) % 50 || (n ? 0 : 50)), [i[0], i[1], 0.02], { size: 0.34, weight: 700 })
  }
  for (const sg of [-1, 1]) { arrowOn(S, [[sg * 3.3, -sg * 0.38, 0], [sg * 3.3, sg * 0.38, 0]], { width: 5, head: 0.46 }); arrowOn(S, [[sg * 2.9, sg * 0.38, 0], [sg * 2.9, -sg * 0.38, 0]], { width: 3, head: 0.34 }) }
  arcText(S, 'UNIVERSAL', { r: 1.75, a: rad(135), span: 1.15, size: 0.4, weight: 700 }); arcText(S, 'RATIOS', { r: 1.25, a: rad(90), span: 1.0, size: 0.38, weight: 700 }); arcText(S, 'PREPONDERANCE', { r: 1.85, a: rad(38), span: 1.9, size: 0.38, weight: 700 })
  titles(S, 4.1 / k * 0.93, -4.15)
  // the turning diameter, and the pair of numbers it lights
  const ptr = S.group(); ptr.position.z = 0.15; const L = S.line([[0, 0, 0], [2.1, 0, 0]], { width: 5, color: red, parent: ptr }); S.line([[0, 0, 0], [-2.1, 0, 0]], { width: 5, color: blue, parent: ptr }); arrowOn(S, [[2.68, 0, 0], [3.16, 0, 0]], { width: 5, color: red, head: 0.26, parent: ptr }); arrowOn(S, [[-2.68, 0, 0], [-3.16, 0, 0]], { width: 5, color: blue, head: 0.26, parent: ptr })
  const hub = S.solid(new THREE.SphereGeometry(0.1, 16, 12), { parent: ptr })
  const lab = [badge(S, 0.5, red), badge(S, 0.5, blue), badge(S, 0.4, red), badge(S, 0.4, blue)]
  let tgt = 35; let cur = 35; let shown = -1
  const draw = (n) => {
    const a = phi(n); ptr.rotation.z = a
    ;[[0, 3.9, n, a], [1, 2.05, 50 - n, a], [2, 3.9, (n + 25) % 50, a + PI], [3, 2.05, (25 - n + 50) % 50, a + PI]].forEach(([i, r, v, aa]) => { lab[i].position.set(Math.cos(aa) * r, Math.sin(aa) * r, 0.2); lab[i].userData.set(String(Math.round(v))); lab[i].visible = Math.round(n) % 5 !== 0 })
  }
  return {
    set (key, v) { if (key === 'pos') tgt = v },
    update (t, dt) { cur = S.ease(cur, tgt, dt, 5); if (Math.abs(cur - tgt) < 0.01) cur = tgt; if (cur !== shown) { shown = cur; draw(cur) } }
  }
}

// ---------------------------------------------------------------- Fig. 13
function barMagnet (S) {
  const ink = S.theme.ink; const dim = S.theme.dim
  T(S, 'EVERY THING THAT IS IS OF EVERYTHING ELSE THAT IS', [0, 3.35, 0], { size: 0.25, weight: 700 }); T(S, 'AROUND THIS POINT BOTH MASSES SWING IN ORBITS CONTROLLED BY THIS POINT', [0, 3.02, 0], { size: 0.16, weight: 700 })
  const bar = [-0.1, 0.9]; const bl = 5.0
  S.add(new THREE.Mesh(new THREE.BoxGeometry(bl, 0.4, 0.4), new THREE.MeshBasicMaterial({ color: ink, transparent: true, opacity: 0.07, depthWrite: false })).translateX(bar[0]).translateY(bar[1]))
  S.box([bl, 0.4, 0.4], { width: 2 }).position.set(bar[0], bar[1], 0)
  const xl = bar[0] - bl / 2; const xr = bar[0] + bl / 2
  T(S, '+', [xl + 0.2, bar[1], 0.25], { size: 0.34, weight: 700 }); T(S, '‖', [xr - 0.2, bar[1], 0.25], { size: 0.34, weight: 700 })
  S.segments([[bar[0], bar[1] - 0.2, 0.2], [bar[0], bar[1] + 0.2, 0.2]], { width: 1.2, color: dim })
  const L = S.globe(0.8, { lines: 11 }); L.position.set(-3.6, bar[1] - 0.05, 0); T(S, '+', [-3.6, bar[1] - 0.05, 0.8], { size: 0.6, weight: 700 }); T(S, 's', [-3.45, bar[1] + 0.95, 0], { size: 0.14 })
  const Rr = S.globe(0.4, { lines: 8 }); Rr.position.set(3.55, bar[1] - 0.05, 0); T(S, '+', [3.55, bar[1] - 0.05, 0.4], { size: 0.34, weight: 700 }); T(S, 's', [3.6, bar[1] + 0.55, 0], { size: 0.14 })
  // equilibrium marks over the ends
  T(S, 'PLUS EQUILIBRIUM', [xl - 0.2, 2.15, 0], { size: 0.2, weight: 700 }); arrowOn(S, [[xl + 0.2, 2.0, 0], [xl + 0.2, 1.3, 0]], { width: 2.4, head: 0.26 })
  T(S, 'MINUS EQUILIBRIUM', [xr - 0.5, 2.15, 0], { size: 0.2, weight: 700 }); arrowOn(S, [[xr - 0.2, 2.0, 0], [xr - 0.2, 1.3, 0]], { width: 2.4, head: 0.26 })
  T(S, 'EQUILIBRIUM', [bar[0] + 0.2, 1.55, 0], { size: 0.24, weight: 700 })
  // the small up arrows mark gravitative centres
  const g = [[-3.6, 'Individual gravitative center', -3.1, -0.85], [xl + 0.2, 'MUTUAL GRAVITATIVE CENTER', xl + 1.5, -0.45], [xr - 0.3, 'MUTUAL RADIATIVE CENTER', xr - 0.4, -0.45], [3.55, 'Individual gravitative center', 3.1, -0.85]]
  for (const [x, w, tx, ty] of g) { arrowOn(S, [[x, ty + 0.15 > 0 ? 0 : -0.25, 0], [x, 0.4, 0]].map(([a, b, c]) => [a, b, c]), { width: 1.6, head: 0.2 }); T(S, w, [tx, ty, 0], { size: 0.16, weight: 600 }) }
  T(S, 'BETWEEN EVERY TWO MASSES IS AN INVISIBLE BAR MAGNET', [0, -1.55, 0], { size: 0.22, weight: 600 }); T(S, 'THAT CONTROLS THEIR PROXIMITIES AT ALL TIMES', [0, -1.85, 0], { size: 0.22, weight: 600 })
  T(S, 'THE UNIVERSE IS INDISSOLUBLY UNITED', [0, -2.55, 0], { size: 0.34, weight: 700 })
  return (t) => { L.rotation.y = t * 0.2; Rr.rotation.y = t * 0.5 }
}

// ---------------------------------------------------------------- Figs. 14 to 16
const tankProfile = (S, x0, x1, yb, yr, z, o = {}) => S.line([[x0 - 0.35, yr, z], [x0, yr, z], [x0, yb, z], [x1, yb, z], [x1, yr, z], [x1 + 0.35, yr, z]], { width: 2.6, ...o })
function tankBody (S, x0, x1, yb, yr, d, water) {
  tankProfile(S, x0, x1, yb, yr, d / 2); tankProfile(S, x0, x1, yb, yr, -d / 2, { width: 1.2, color: S.theme.dim, opacity: 0.7 })
  S.segments([[x0, yb, d / 2], [x0, yb, -d / 2], [x1, yb, d / 2], [x1, yb, -d / 2], [x0, yr, d / 2], [x0, yr, -d / 2], [x1, yr, d / 2], [x1, yr, -d / 2]], { width: 1.2, color: S.theme.dim })
  const f = S.plane(x1 - x0, d, { opacity: 0.06 }); f.rotation.x = -PI / 2; f.position.set((x0 + x1) / 2, yb, 0)
  const b = S.plane(x1 - x0, yr - yb, { opacity: 0.03 }); b.position.set((x0 + x1) / 2, (yr + yb) / 2, -d / 2)
  if (water !== undefined) { const w = S.plane(x1 - x0, d, { opacity: 0.1, color: S.tone(6) }); w.rotation.x = -PI / 2; w.position.set((x0 + x1) / 2, water, 0); S.line([[x0, water, d / 2], [x1, water, d / 2]], { width: 1.4 }) }
}

function pools (S) {
  const yb = -1.4; const yr = 1.7; const W = 0.9; const ink = S.theme.ink
  tankBody(S, -4.0, -0.7, yb, yr, 1.6); tankBody(S, 0.4, 3.7, yb, yr, 1.6, W)
  // the empty pool: the sight line passes over the stone
  const D1 = [-0.4, 2.45]; const hit = -2.45; const sl = (D1[1] - yb) / (D1[0] - hit)
  person(S, { h: 0.95, pos: [-0.35, yr, 0] }); person(S, { h: 0.95, pos: [3.95, yr, 0] })
  S.line([[D1[0], D1[1], 0], [hit, yb, 0]], { width: 1.5, dashed: true, dash: 0.05, gap: 0.07 })
  hatch(S, [[hit, yb], [-0.7, yb], [-0.7, yr], [D1[0] - (D1[1] - yr) / sl, yr]], { gap: 0.1, angle: PI / 4, opacity: 0.5, z: 0 })
  sp(S, 0.1, { parent: undefined }).position.set(-1.7, yb + 0.1, 0); T(S, 'Stone', [-1.7, yb - 0.3, 0], { size: 0.22 }); T(S, 'Invisible', [-1.55, -0.45, 0.01], { size: 0.2 }); T(S, 'range', [-1.55, -0.7, 0.01], { size: 0.2 })
  // the full pool: Snell's law fixes where the light leaves the water
  const B = [2.6, yb + 0.1]; const D2 = [3.95, 2.45]; const n = 1.33
  const f = (x) => (D2[0] - x) / Math.hypot(D2[0] - x, D2[1] - W) - n * (x - B[0]) / Math.hypot(x - B[0], W - B[1])
  let a = B[0]; let b = D2[0]; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(m) > 0) a = m; else b = m }
  const C = [(a + b) / 2, W]; const d = [C[0] - D2[0], C[1] - D2[1]]; const A = [C[0] + d[0] * (-0.8 - W) / d[1], -0.8]
  const spread = (P0, P1, w, N = 9) => Array.from({ length: N }, (_, j) => { const o = (j / (N - 1) - 0.5) * w; return [[P0[0], P0[1], 0], [P1[0] + o * 0.9, P1[1] + o * 0.3, 0]] }).flat()
  S.segments(spread(D2, A, 0.4), { width: 1, opacity: 0.55 })
  S.segments([...Array.from({ length: 9 }, (_, j) => { const o = (j / 8 - 0.5) * 0.3; return [[B[0] + o, B[1], 0], [C[0] + o * 0.3, C[1], 0]] }).flat(), ...spread(C, D2, 0.02)], { width: 1, opacity: 0.55 })
  S.line([[D2[0], D2[1], 0], [A[0] - d[0] * 0.5, yb, 0]], { width: 1.2, dashed: true, dash: 0.05, gap: 0.07 })
  S.line(path(24, (u) => [...bez2(A, [A[0] + 0.05, B[1] - 0.1], B, u).slice(0, 2), 0]), { width: 1.4, dashed: true, dash: 0.04, gap: 0.05 })
  sp(S, 0.1).position.set(B[0], B[1], 0); sp(S, 0.09).position.set(A[0], A[1], 0)
  T(S, 'B', [B[0], yb - 0.28, 0], { size: 0.22, weight: 700 }); T(S, 'stone', [B[0] + 0.05, yb - 0.55, 0], { size: 0.2 }); T(S, 'D', [D2[0] + 0.35, D2[1] + 0.3, 0], { size: 0.26, weight: 700 }); T(S, 'C', [C[0] - 0.12, C[1] + 0.2, 0], { size: 0.22, weight: 700 })
  T(S, "A'", [A[0] - 0.18, A[1] - 0.2, 0], { size: 0.22, weight: 700 }); T(S, 'Reflected', [A[0] - 0.55, A[1] + 0.95, 0], { size: 0.2 }); T(S, 'image of stone', [A[0] - 0.55, A[1] + 0.72, 0], { size: 0.2 }); arrowOn(S, [[A[0] - 0.4, A[1] + 0.55, 0], [A[0] - 0.08, A[1] + 0.12, 0]], { width: 1.4, head: 0.18 })
  T(S, 'Distortion is an illusion of potential variance.', [0, -2.35, 0], { size: 0.24, weight: 600 }); T(S, 'The universe is not distorted. It is symmetrical.', [0, -2.7, 0], { size: 0.24, weight: 600 })
}

function tank (S) {
  const x0 = -3.95; const x1 = 3.95; const yb = -1.6; const yr = 1.25; const W = 1.0
  tankBody(S, x0, x1, yb, yr, 1.5, W); T(S, 'AIR', [-3.45, 1.7, 0], { size: 0.26, weight: 600 }); T(S, 'WATER', [-3.3, 0.45, 0], { size: 0.26, weight: 600 }); T(S, 'TANK', [4.15, 1.5, 0], { size: 0.22, weight: 600 })
  const Q = [0, 0.72]; const E = [0, yb + 0.05]; const bowl = (x) => E[1] + 0.15 * x * x; const names = 'ABCDEFGHI'
  S.line(path(60, (u) => { const x = lerp(-3.7, 3.7, u); return [x, bowl(x), 0] }), { width: 1.3, dashed: true, dash: 0.07, gap: 0.06 })
  const lines = []; const dots = []
  for (let i = 0; i < 9; i++) {
    const xo = (i - 4) * 0.56; const O = [xo, 2.55]; const dir = [Q[0] - O[0], Q[1] - O[1]]
    let a = 1; let b = 6; for (let j = 0; j < 40; j++) { const m = (a + b) / 2; const x = O[0] + dir[0] * m; const y = O[1] + dir[1] * m; if (y > bowl(x)) a = m; else b = m }
    const t = (a + b) / 2; const P = [O[0] + dir[0] * t, O[1] + dir[1] * t, 0]
    lines.push([O[0], O[1], 0], P); dots.push([O[0], O[1], 0], P)
    T(S, names[i], [O[0], O[1] + 0.3, 0], { size: 0.2, weight: 700 }); T(S, names[i], [P[0] + Math.sign(P[0]) * (i === 4 ? 0 : 0.1), P[1] - 0.27, 0], { size: 0.2, weight: 700 })
  }
  S.segments(lines, { width: 1.1, opacity: 0.9 })
  dust(S, dots.length, (i, r, o) => { o.set(...dots[i]); return 1 }, { size: 0.16 })
  sp(S, 0.13).position.set(E[0], E[1] + 0.02, 0)
}

function stars (S) {
  const rnd = random(16); const ink = S.theme.ink; const bg = new THREE.Color(S.theme.bg); const ic = new THREE.Color(ink); const xs = [-3.2, -1.6, 0, 1.6, 3.2]
  const y0 = 3.0; const y1 = -3.05; const prof = (u) => 0.05 + 0.82 * Math.sin(PI * u) ** 0.9
  const col = new THREE.Color()
  xs.forEach((x, j) => {
    // the star: an outline with a fringe of rays
    S.line(Array.from({ length: 5 }, (_, i) => polar(0.2, PI / 2 + i * 4 * PI / 5)).map(([a, b]) => [a + x, b + y0, 0]), { closed: true, width: 1.6 })
    S.segments(Array.from({ length: 22 }, (_, i) => { const a = i * TAU / 22; const l = 0.3 + 0.25 * rnd(); return [[x + Math.cos(a) * 0.25, y0 + Math.sin(a) * 0.25, 0], [x + Math.cos(a) * l, y0 + Math.sin(a) * l, 0]] }).flat(), { width: 1 })
    if (j) sp(S, 0.2).position.set(x + 0.15, y0 - 0.85, 0.1)
    // the bright point the planet condenses it to
    S.glow(0.9, { opacity: 0.55 }).position.set(x, y1, 0); sp(S, 0.12).position.set(x, y1, 0); S.ring(0.2, { width: 1 }).position.set(x, y1, 0)
  })
  const N = 130
  // dotted light: still dots plus a few that travel down the cone
  xs.forEach((x, j) => { const wid = Array.from({ length: N }, () => rnd()); dust(S, N * 5, (i, r, o) => { const u = r(); const a = r() * TAU; const rr = prof(u) * (0.25 + 0.75 * Math.sqrt(r())); o.set(x + Math.cos(a) * rr, lerp(y0 - 0.3, y1 + 0.1, u), Math.sin(a) * rr * 0.9); return 0.9 - 0.65 * Math.sin(PI * u) ** 2 }, { size: 0.045, seed: j + 1 }) })
  xs.map((x, j) => S.flow(46, (u, i, o) => { const a = i * 2.4 + j; const rr = prof(u) * (0.3 + 0.7 * ((i * 0.37) % 1)); o.set(x + Math.cos(a) * rr, lerp(y0 - 0.3, y1 + 0.1, u), Math.sin(a) * rr * 0.9) }, { size: 0.09, speed: 0.05, seed: j * 7, colorAt: (u) => col.copy(ic).lerp(bg, 0.8 * Math.sin(PI * u) ** 2) }))
  T(S, 'DARKNESS', [0, 0.35, 0.3], { size: 0.62, weight: 500 })
  T(S, 'LIGHT EXPANDS TO A FAINT BLUR', [0, -0.35, 0.3], { size: 0.2, weight: 600, plate: S.theme.bg }); T(S, 'AND REGENERATES AS IT BENDS TOWARD A GRAVITATIONAL CENTRE', [0, -0.62, 0.3], { size: 0.2, weight: 600, plate: S.theme.bg })
  T(S, 'OUR PLANET IS A CONDENSER', [0, -1.9, 0.3], { size: 0.26, weight: 600, plate: S.theme.bg }); T(S, 'THE HIGHER ITS POTENTIAL, THE BRIGHTER THE REGENERATED LIGHT', [0, -3.75, 0], { size: 0.2, weight: 600 })
  const side = (x, y0s, y1s, str) => { arrowOn(S, [[x, y0s, 0], [x, y1s, 0]], { width: 2, head: 0.26 }); textOn(S, str, (u) => [x + 0.3, lerp(y0s, y1s, u), 0], { size: 0.25, weight: 600 }) }
  side(-4.35, 2.5, 1.0, 'Radiation'); side(-4.35, -0.3, -1.6, 'Gravitation'); side(4.15, 2.6, 0.8, 'Disappearance'); side(4.15, -0.2, -2.0, 'Reappearance')
}

// ---------------------------------------------------------------- p. 48: two pairs of tanks
function tanks (S) {
  const w = 1.55; const h = 1.9; const d = 1.0; const ink = S.theme.ink; const rnd = random(48)
  const pairs = [[-3.1, -1.45, false], [0.9, 2.55, true]]; const live = []
  for (const [xl, xr, pol] of pairs) {
    const yl = 0.15; const yr = -0.05
    for (const [x, y] of [[xl, yl], [xr, yr]]) { S.box([w, h, d], { width: 2.2 }).position.set(x, y, 0); S.solid(new THREE.BoxGeometry(w, h, d), { opacity: 0.05 }).position.set(x, y, 0) }
    // the pipe with its pump: a valve box and an arrow for the way the air is driven
    const px0 = xl + w / 2; const px1 = xr - w / 2; const py = -0.45
    S.solid(new THREE.CylinderGeometry(0.07, 0.07, px1 - px0, 12), { }).rotateZ(PI / 2).position.set((px0 + px1) / 2, py, 0)
    S.solid(new THREE.BoxGeometry(0.22, 0.26, 0.22)).position.set((px0 + px1) / 2, py + 0.2, 0)
    if (pol) arrowOn(S, [[px0 + 0.02, py + 0.62, 0], [px1 - 0.02, py + 0.62, 0]], { width: 2, head: 0.2 })
    // air: those that start in the left tank may be driven across
    const N = 120; const items = []
    const rel = () => [(rnd() - 0.5) * (w - 0.25), (rnd() - 0.5) * (h - 0.25), (rnd() - 0.5) * (d - 0.25)]
    for (let i = 0; i < N * 2; i++) { const side = i < N ? 0 : 1; const r = rel(); items.push({ side, r, o: rnd(), ph: rnd() * TAU, sp: 0.6 + rnd() }) }
    const pts = dust(S, N * 2, (i, r, o) => { o.set(0, 0, 0); return 0.85 }, { size: 0.085, seed: 3 + pairs.indexOf(pairs.find((q) => q[0] === xl)) })
    const pos = pts.geometry.attributes.position
    const L = (r) => [xl + r[0], yl + r[1], r[2]]; const Rr = (r) => [xr + r[0], yr + r[1], r[2]]
    const place = (it, s, t) => {
      const a = L(it.r); const b = Rr(it.r); const pa = [px0 - 0.1, py, 0]; const pb = [px1 + 0.1, py, 0]
      let p; if (it.side === 1) p = b; else if (s <= 0) p = a; else if (s >= 1) p = b
      else if (s < 0.35) p = [lerp(a[0], pa[0], s / 0.35), lerp(a[1], pa[1], s / 0.35), lerp(a[2], 0, s / 0.35)]
      else if (s < 0.65) p = [lerp(pa[0], pb[0], (s - 0.35) / 0.3), py, 0]
      else p = [lerp(pb[0], b[0], (s - 0.65) / 0.35), lerp(pb[1], b[1], (s - 0.65) / 0.35), lerp(0, b[2], (s - 0.65) / 0.35)]
      const jit = s > 0 && s < 1 ? 0 : 0.03; return [p[0] + jit * Math.sin(t * it.sp + it.ph), p[1] + jit * Math.cos(t * it.sp * 1.3 + it.ph), p[2] + jit * Math.sin(t * it.sp * 0.8 + it.ph)]
    }
    live.push({ items, pos, pol, place, N })
  }
  const lab = (str, x, y, o = {}) => T(S, str, [x, y, 0.7], { size: 0.2, weight: 500, ...o })
  lab('Depolarized', -2.3, 1.65, { size: 0.3 }); lab('Dead', -2.3, -1.45, { size: 0.34 }); lab('Polarised', 1.7, 1.65, { size: 0.3 }); lab('Alive', 1.7, -1.45, { size: 0.34 })
const on = { plate: S.theme.bg, weight: 600 }
  lab('Equal\npressure', -3.1, 0.62, on); lab('Equal\npressure', -1.45, 0.42, on); lab('minus\nequilibrium', 0.9, 0.62, on); lab('plus\nequilibrium', 2.55, 0.42, on)
  lab('−', 0.9, -0.15, { ...on, size: 0.5, weight: 700 }); lab('+', 2.55, -0.35, { ...on, size: 0.5, weight: 700 })
  let tgt = 0.8; let cur = tgt; let shown = -1
  const draw = (c, t) => live.forEach((q) => {
    q.items.forEach((it, i) => { const s = q.pol && it.side === 0 && it.o < 0.7 ? smooth(0, 1, clamp(c * 1.4 - it.o * 0.5)) : 0; const p = q.place(it, s, t); q.pos.setXYZ(i, p[0], p[1], p[2]) })
    q.pos.needsUpdate = true
  })
  draw(cur, 0)
  return {
    set (k, v) { if (k === 'pump') tgt = v / 100 },
    update (t, dt) { cur = S.ease(cur, tgt, dt, 3); if (Math.abs(cur - tgt) < 0.001) cur = tgt; draw(cur, t) }
  }
}

// ---------------------------------------------------------------- p. 52: the pith balls
function pith (S) {
  const R = 1.05; const H = 2.3; const ink = S.theme.ink; const dim = S.theme.dim; const anchor = 1.45
  // a dipole field line of reach Lr joins the poles round the ball; Russell's arrows all run up it from S to N
  const field = (b, phi) => path(36, (u) => { const q = bez3([0, R, 0], [b, R * 1.1, 0], [b, -R * 1.1, 0], [0, -R, 0], u); return [q[0] * Math.cos(phi), q[1], q[0] * Math.sin(phi)] })
  const flowOf = (ln) => [ln[19], ln[17]]
  const balls = [-1, 1].map((sg) => {
    const root = S.group(); const ax = S.group(root); const lines = []; const heads = []
    S.line(arc(R, 0, TAU, { n: 80 }), { width: 3.4, parent: root })
    for (const rot of [[PI / 2, 0], [0, PI / 2]]) { const q = S.group(root); q.rotation.set(rot[0], rot[1], 0); S.line(arc(R, 0, TAU, { n: 60 }), { width: 1, color: dim, opacity: 0.6, parent: q }) }
    S.add(new THREE.Mesh(new THREE.SphereGeometry(R, 32, 24), new THREE.MeshBasicMaterial({ color: ink, transparent: true, opacity: 0.05, depthWrite: false })), root)
    for (const bu of [1.6, 2.0, 2.45]) for (let k = 0; k < 8; k++) { const ln = field(bu * R, k * PI / 4); for (let i = 0; i < ln.length - 1; i++) lines.push(ln[i], ln[i + 1]); heads.push(flowOf(ln)) }
    const out = S.group(ax); S.segments(lines, { width: 1, parent: out }); sheaf(S, heads, { head: 0.12, width: 1, parent: out })
    const arrows = []; for (const [x, z] of [[0.55, 0], [-0.55, 0], [0.28, 0.5], [-0.28, 0.5], [0.28, -0.5], [-0.28, -0.5]]) { const y1 = Math.sqrt(Math.max(R * R - x * x - z * z, 0.01)) * 0.8; S.line([[x, -y1, z], [x, y1, z]], { width: 1.3, dashed: true, dash: 0.1, gap: 0.08, parent: ax }); arrows.push([[x, y1 - 0.25, z], [x, y1, z]]) }
    sheaf(S, arrows, { head: 0.18, width: 1.3, parent: ax })
    const nl = T(S, 'N', [0, R * 0.68, 0.05], { size: 0.34, weight: 700, plate: S.theme.bg, parent: ax }); const sl = T(S, 'S', [0, -R * 0.68, 0.05], { size: 0.34, weight: 700, plate: S.theme.bg, parent: ax })
    return { root, ax, out, sg, mid: sg < 0 ? sl : nl, thread: S.line([[0, 0, 0], [1, 1, 0]], { width: 2.2 }) }
  })
  // joined: one long field that wraps both, running from the south end to the north end inside
  const joined = S.group(); const A = 2.15; const jl = []; const jh = []
  for (const b of [1.3, 1.75, 2.25]) for (let k = 0; k < 6; k++) { const phi = k * PI / 6; const ln = path(60, (u) => { const s = PI * (1 - u); return [A * Math.cos(s) * (1 + 0.22 * Math.sin(s)), b * Math.sin(s) * Math.cos(phi), b * Math.sin(s) * Math.sin(phi)] }); for (let i = 0; i < 60; i++) jl.push(ln[i], ln[i + 1]); jh.push([ln[31], ln[29]]) }
  S.segments(jl, { width: 1, parent: joined }); sheaf(S, jh, { head: 0.12, width: 1, parent: joined })
  const dead = T(S, 'DEAD', [0, 0, 0.1], { size: 0.3, weight: 700, plate: S.theme.bg })
  let tgt = 0; let cur = 0; let shown = -1
  const draw = (p) => {
    const x = lerp(1.84, R, p)
    for (const b of balls) {
      b.root.position.x = b.sg * x; b.ax.rotation.z = p * PI / 2
      S.setLine(b.thread, [[b.sg * anchor, H, 0], [b.sg * x, R, 0]])
    }
    S.fade(balls[0].out, 1 - smooth(0, 0.5, p)); S.fade(balls[1].out, 1 - smooth(0, 0.5, p)); S.fade(joined, smooth(0.5, 1, p)); balls.forEach((b) => S.fade(b.mid, 1 - smooth(0.2, 0.6, p))); S.fade(dead, smooth(0.7, 1, p))
  }
  draw(0)
  return {
    set (k, v) { if (k === 'state') tgt = v === 'joined' ? 1 : 0 },
    update (t, dt) { cur = S.ease(cur, tgt, dt, 2.5); if (Math.abs(cur - tgt) < 0.002) cur = tgt; if (cur !== shown) { shown = cur; draw(cur) } }
  }
}
// @@HELPERS
