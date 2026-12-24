// Universal Mathematics: the dimension charts of The Universal One, and the wave figures
// that The Secret of Light and A New Concept of the Universe redraw from them.
import { TAU, lerp, vec, THREE, UI, path, arc, text, flat, textOn, arcText, zero, hatch, arrowOn, cone, coil, dust, random } from './kit.js'

const HALF = Math.PI / 2
const A4 = [HALF, 0.84, 0.38, 0.13, 0] // where tones 0 to 4 sit on a quarter wave, as angles from its 4 end
// Quarter ellipse from p to q, leaving p upright (vert) or level; a runs 0 to a quarter turn.
const qpt = (p, q, vert, a) => vert ? [q[0] + (p[0] - q[0]) * Math.cos(a), p[1] + (q[1] - p[1]) * Math.sin(a)] : [p[0] + (q[0] - p[0]) * Math.sin(a), q[1] + (p[1] - q[1]) * Math.cos(a)]
const L = (a, b, z = 0) => [[a[0], a[1], z], [b[0], b[1], z]]
const tube = (S, pts, r = 0.07, o = {}) => S.solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => vec(p[0], p[1], p[2] || 0))), pts.length * 3, r, 8), o)
const dot = (S, pos, r, color, parent) => { const m = S.solid(new THREE.SphereGeometry(r, 14, 10), { color, parent }); m.position.set(...pos); return m }

// Russell's lettered circle; a sprite, so it always faces the viewer.
function badge (S, str, pos, size = 0.44, parent) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')
  g.beginPath(); g.arc(64, 64, 58, 0, TAU); g.fillStyle = S.theme.bg; g.fill(); g.lineWidth = 8; g.strokeStyle = S.theme.ink; g.stroke()
  g.fillStyle = S.theme.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `500 ${str.length > 2 ? 46 : 58}px "${UI}", sans-serif`; g.fillText(str, 64, 68)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.setScalar(size); s.position.set(...pos); s.renderOrder = 9
  return S.add(s, parent)
}
const node = (S, n, pos, size, parent) => n === '0' ? zero(S, pos, { size, parent }) : badge(S, n, pos, size, parent)

// Thin upright sheets standing on a set of rays, so a fan can be seen as walls from the side.
function sheets (S, rays, depth, opacity = 0.07) {
  const pos = []
  for (const [a, b] of rays) pos.push(a[0], a[1], -depth / 2, b[0], b[1], -depth / 2, b[0], b[1], depth / 2, a[0], a[1], -depth / 2, b[0], b[1], depth / 2, a[0], a[1], depth / 2)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  return S.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: S.theme.ink, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false })))
}

// Russell's big plus and minus signs, drawn flat in the chart.
function sign (S, [x, y, z = 0], kind, parent, k = 1) {
  const red = S.tone(2); const blue = S.tone(6); const a = 0.3 * k; const b = 0.1 * k
  if (kind === '+') S.segments([...L([x - a, y], [x + a, y], z), ...L([x, y - a], [x, y + a], z)], { color: red, width: 2.4, parent })
  else S.segments([...L([x - a, y + b], [x + a, y + b], z), ...L([x - b, y - b], [x + b, y - b], z), ...L([x, y - 2 * b], [x, y], z)], { color: blue, width: 2.4, parent })
}

// The wave of four quarter ellipses with its frame and the fans of rays that fix its tones: one fan from the
// top centre through the lower bowl, one from each bottom corner through the arms. The sheets give the rays depth.
function waveFans (S, { w = 8, h = 4, c = [0, 0, 0], depth = 0.8, nodes = true } = {}) {
  const prev = S.root; const g = S.group(prev); g.position.set(...c); S.root = g
  const x = w / 2; const y = h / 2; const dim = S.theme.dim
  const Q = [[[-x, y], [-x / 2, 0], false], [[-x / 2, 0], [0, -y], true], [[0, -y], [x / 2, 0], false], [[x / 2, 0], [x, y], true]]
  const at = (q, n) => qpt(Q[q][0], Q[q][1], Q[q][2], q % 2 ? HALF - A4[n] : A4[n])
  const wave = []
  Q.forEach(([p, e, v], i) => path(36, (u) => qpt(p, e, v, u * HALF)).forEach((q, j) => { if (!i || j) wave.push([q[0], q[1], 0]) }))
  tube(S, wave, 0.075, { color: S.theme.ink })
  S.segments([...L([-x, y], [x, y]), ...L([-x, -y], [x, -y]), ...[-x, -x / 2, x / 2, x].flatMap((px) => L([px, -y], [px, y]))], { width: 1.2 })
  S.line([[-x, 0, 0], [x, 0, 0]], { dashed: true, width: 1.4, color: dim }); S.line([[0, -y, 0], [0, y, 0]], { dashed: true, width: 1.2, color: dim })
  S.box([w, h, depth], { color: S.theme.line, opacity: 0.5 })
  const ext = (a, b, ye) => { const k = (ye - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * k, ye] }
  const T = [0, y]; const rays = []
  for (const [q, n] of [[1, 1], [1, 2], [1, 3], [1, 4], [2, 3], [2, 2], [2, 1]]) rays.push({ a: T, b: ext(T, at(q, n), -y), fan: 'top', q, n })
  for (const [q, f] of [[0, [-x, -y]], [3, [x, -y]]]) for (const n of [3, 2, 1]) rays.push({ a: f, b: ext(f, at(q, n), y), fan: 'side', q, n })
  S.segments(rays.flatMap((r) => L(r.a, r.b)), { width: 1.1 }); sheets(S, rays.map((r) => [r.a, r.b]), depth)
  if (nodes) {
    for (const px of [-x, 0, x]) for (const py of [-y, y]) badge(S, '4‡', [px, py, 0], 0.46)
    for (const px of [-x / 2, x / 2]) for (const py of [-y, 0, y]) zero(S, [px, py, 0], { size: py ? 0.42 : 0.56 })
    for (const px of [-x, x]) zero(S, [px, 0, 0], { size: 0.34 })
  }
  for (let q = 0; q < 4; q++) for (const n of [1, 2, 3]) {
    const p = at(q, n); const [s, e, v] = Q[q]; const C = v ? [e[0], s[1]] : [s[0], e[1]]
    const d = vec(C[0] - p[0], C[1] - p[1], 0).normalize(); const col = S.tone(q % 2 ? 8 - n : n)
    dot(S, [p[0], p[1], 0], 0.09, col)
    text(S, n + (q % 2 ? '∓' : '±'), { size: 0.2, color: col, pos: [p[0] + d.x * 0.3, p[1] + d.y * 0.3, 0] })
  }
  S.root = prev
  return { g, at, rays, x, y, Q }
}
// Lettering along a ray, between fractions u0 and u1 of its length.
const onRay = (S, r, str, { u0 = 0.1, u1 = 0.5, size = 0.17, off = 0.12, parent, ...o } = {}) => {
  const dx = r.b[0] - r.a[0]; const dy = r.b[1] - r.a[1]; const n = Math.hypot(dx, dy); const ox = -dy / n * off; const oy = dx / n * off
  return textOn(S, str, (u) => [lerp(r.a[0], r.b[0], lerp(u0, u1, u)) + ox, lerp(r.a[1], r.b[1], lerp(u0, u1, u)) + oy, 0], { size, parent, ...o })
}
const spaced = (S, str, o) => flat(S, str, { spacing: 0.3, ...o })

// 3 x 3 x 3 grid of lines through a cube of half-side s
const lattice = (S, s, o = {}) => { const k = [-s, 0, s]; const p = []; for (const a of k) for (const b of k) p.push([-s, a, b], [s, a, b], [a, -s, b], [a, s, b], [a, b, -s], [a, b, s]); return S.segments(p, o) }
// Russell's plus-over-minus sign at a corner
const sign4 = (S, [x, y, z]) => S.segments([[x, y - 0.3, z], [x, y + 0.3, z], [x - 0.13, y + 0.1, z], [x + 0.13, y + 0.1, z], [x - 0.13, y - 0.1, z], [x + 0.13, y - 0.1, z]], { width: 2 })

// The cube of 27 nodes (4 at the corners, 0 elsewhere) with the three inner planes hatched and the wave
// running corner to corner through the centre. Used for chart 4 and for Fig. 75.
function nodeCube (S, { s = 2, size = 0.4, tones = false } = {}) {
  const g = S.group(); const prev = S.root; S.root = g
  lattice(S, s, { width: 1.1, color: S.theme.dim }); S.box(2 * s, { width: 2.2 })
  const sq = [[-s, -s], [s, -s], [s, s], [-s, s]]
  hatch(S, sq, { gap: 0.075, opacity: 0.6 })
  const side = S.group(); side.rotation.y = HALF; hatch(S, sq, { gap: 0.075, angle: HALF, opacity: 0.65, parent: side })
  const floor = S.group(); floor.rotation.x = HALF; hatch(S, sq, { gap: 0.2, opacity: 0.3, parent: floor })
  const curve = (u) => [-s + 2 * s * u, s * Math.cos(Math.PI * u), s * (1 - 2 * u)]
  tube(S, path(80, curve), 0.055, { color: S.theme.ink })
  for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) for (const k of [-1, 0, 1]) node(S, i && j && k ? '4‡' : '0', [i * s, j * s, k * s], size)
  if (tones) [[0, '4‡', 4], [0.055, '3±', 3], [0.125, '2±', 2], [0.26, '1±', 1], [0.74, '1∓', 7], [0.875, '2∓', 6], [0.945, '3∓', 5], [1, '4‡', 4]].forEach(([u, t, n]) => {
    const p = curve(u); const dir = u < 0.5 ? -1 : 1
    text(S, t, { size: 0.24, color: S.tone(n), pos: [p[0] + 0.32 * dir, p[1] + (u === 0 || u === 1 ? 0.35 : 0.18), p[2] + 0.2] })
  })
  S.root = prev
  return { g, curve, s }
}

// ---------------------------------------------------------------- the plates
const plates = {}

// Dimension chart 5
plates['u1-184'] = {
  camera: [1.4, 1.0, 11.2], target: [0, 0.45, 0],
  note: ['Russell draws one wave and measures every dimension inside it. Four tone points on each arm sit at distances 8, 4, 2 and 1, which the ruler above repeats.', 'Rays from the top centre and from the lower corners fix those tones. Turn the chart to see each ray as a thin wall standing on the wave field.'],
  build (S) {
    const wv = waveFans(S, { w: 8.2, h: 4, c: [0, -0.7, 0] }); const P = wv.g
    const k = 8.2 / 30; const b = [0, 8, 12, 14, 15, 16, 18, 22, 30].map((v) => v * k - 4.1); const tn = ['0', '1±', '2±', '3±', '4‡', '3∓', '2∓', '1∓', '0']
    b.forEach((px, i) => { node(S, tn[i], [px, 3.65, 0], i === 0 || i === 8 ? 0.4 : 0.34) })
    for (let i = 0; i < 8; i++) {
      const wd = b[i + 1] - b[i]; const op = [0.9, 0.7, 0.5, 0.3][Math.min(i, 7 - i)]; const m = (b[i] + b[i + 1]) / 2
      S.plane(wd, 0.26, { opacity: op }).position.set(m, 3.15, 0); S.box([wd, 0.26, 0.3], { width: 1.1 }).position.set(m, 3.15, 0)
      text(S, ['8', '4', '2', '1', '1', '2', '4', '8'][i], { size: 0.2, pos: [m, 2.82, 0.2] })
    }
    S.line(L([b[0], 2.45], [b[4] - 0.2, 2.45]), { width: 1.2 }); S.line(L([b[4] + 0.2, 2.45], [b[8], 2.45]), { width: 1.2 })
    text(S, 'THE ACTION', { size: 0.2, pos: [-3.2, 2.2, 0] }); text(S, 'THE REACTION', { size: 0.2, pos: [3.1, 2.2, 0] }); text(S, 'THE LAW', { size: 0.26, pos: [0, 2.2, 0] })
    text(S, '15', { size: 0.26, pos: [-0.9, 2.45, 0.1] }); text(S, '15', { size: 0.26, pos: [0.9, 2.45, 0.1] })
    for (const [px, py, kd] of [[-2.9, 1.0, '+'], [-1.0, 1.0, '-'], [1.0, 1.0, '+'], [2.9, 1.0, '-'], [-2.9, -2.35, '-'], [-1.7, -2.35, '+'], [1.7, -2.35, '+'], [2.9, -2.35, '-']]) sign(S, [px, py, 0.05], kd)
    for (const [px, str] of [[-3.1, 'THE ACTION'], [-1.0, 'THE REACTION'], [1.0, 'THE ACTION'], [3.1, 'THE REACTION']]) flat(S, str, { pos: [px, 0.16, 0.02], size: 0.2, color: S.theme.dim, parent: P })
  }
}

// Dimension chart 6
plates['u1-186'] = {
  camera: [1.2, 1.0, 11.6], target: [0, 0.45, 0],
  note: ['Two waves stand one above the other. Each has its fan of rays, and Russell names the rays by the colours of the spectrum, from the infra red to the ultra violet.', 'The seven elements, lithium to fluorine, are set along the foot as the planes of ecliptic of the seven tones.'],
  build (S) {
    const ws = [1.95, -0.4].map((cy) => waveFans(S, { w: 8.2, h: 2.3, c: [0, cy, 0], depth: 0.7 }))
    const T = ['ULTRA VIOLET', 'VIOLET', 'BLUE', 'YELLOW', 'ORANGE', 'RED', 'INFRA RED']; const Sd = ['YELLOW ORANGE', 'RED', 'INFRA RED', 'GREEN', 'BLUE', 'VIOLET']
    for (const wv of ws) {
      wv.rays.slice(0, 7).forEach((r, i) => onRay(S, { a: r.b, b: r.a }, T[i], { u0: 0.12, u1: 0.62, size: 0.16, parent: wv.g }))
      wv.rays.slice(7).forEach((r, i) => onRay(S, { a: r.a, b: r.b }, Sd[i], { u0: 0.1, u1: 0.55, size: 0.15, parent: wv.g }))
      ;[[-3.08, 'PLUS'], [-1.05, 'MINUS'], [1.11, 'PLUS'], [3.0, 'MINUS']].forEach(([px, str]) => flat(S, str, { pos: [px, 0.02, -0.05], size: 0.5, color: S.theme.dim, opacity: 0.55, parent: wv.g }))
    }
    const seq = []; for (let q = 0; q < 4; q++) for (const n of q % 2 ? [0, 1, 2, 3] : [4, 3, 2, 1]) seq.push([q, n]); seq.push([3, 4])
    S.plane(8.2, 0.1, { opacity: 0.8 }).position.set(0, 3.55, 0)
    for (const [q, n] of seq) { const px = ws[0].at(q, n)[0]; text(S, n === 0 ? '0' : n === 4 ? '4‡' : n + (q % 2 ? '∓' : '±'), { size: 0.2, pos: [px, 3.85, 0], color: n && n < 4 ? S.tone(q % 2 ? 8 - n : n) : S.theme.ink }) }
    const el = [['LITHIUM', '1±'], ['BERYLLIUM', '2±'], ['BORON', '3±'], ['CARBON', '4‡'], ['NITROGEN', '3∓'], ['OXYGEN', '2∓'], ['FLUORINE', '1∓']]
    el.forEach(([nm, tn], i) => {
      const px = (i - 3) * 1.18; S.line([[px - 0.54, -2.55, 0], [px + 0.54, -2.55, 0], [px + 0.54, -3.15, 0], [px - 0.54, -3.15, 0]], { closed: true, width: 1.3 })
      text(S, nm, { size: 0.15, pos: [px, -2.97, 0] }); text(S, tn, { size: 0.2, pos: [px, -2.72, 0], color: S.tone(i < 3 ? i + 1 : i === 3 ? 4 : 8 - (7 - i)) })
    })
  }
}

// The wave of one octave of the elements, shared by A New Concept Fig. 88 and The Secret of Light Fig. 72.
function elementWave (S, { w = 8.4, h = 3.7, c = [0, 0, 0], acid = false, act = false } = {}) {
  const wv = waveFans(S, { w, h, c, depth: 0.8 }); const P = wv.g; const x = w / 2; const y = h / 2
  const plus = ['LITHIUM', 'BERYLLIUM', 'BORON']; const minus = ['FLUORINE', 'OXYGEN', 'NITROGEN']; const lab = (str, px, py, o = {}) => text(S, str, { size: 0.15, pos: [px, py, 0.05], parent: P, ...o })
  const L3 = wv.rays.slice(7, 10); const R3 = wv.rays.slice(10)
  L3.forEach((r, i) => lab(plus[2 - i], r.b[0] + [0.0, -0.05, -0.1][i], y + [0.62, 0.42, 0.22][2 - i] + [0, 0, 0][i]))
  R3.forEach((r, i) => lab(minus[i], r.b[0] + [-0.55, 0.0, 0.05][i], y + [0.22, 0.42, 0.62][i]))
  lab('CARBON', -x + 0.65, y + 0.82); lab('CARBON', x - 0.3, y + 0.82)
  const bot = [['1∓', 'FLUORINE', 0.3], ['2∓', 'OXYGEN', 0.3], ['3∓', 'NITROGEN', 0.58], ['4‡', 'CARBON', 0.86], ['3±', 'BORON', 0.58], ['2±', 'BERYLLIUM', 0.3], ['1±', 'LITHIUM', 0.3]]
  const dx = [-0.1, -0.2, -0.3, 0, 0.3, 0.2, 0.1]
  wv.rays.slice(0, 7).forEach((r, i) => { const col = S.tone(i < 3 ? 8 - (i + 1) : i === 3 ? 4 : 7 - i); lab(bot[i][0], r.b[0] + dx[i], -y - bot[i][2] + 0.12, { size: 0.2, color: col }); lab(bot[i][1], r.b[0] + dx[i], -y - bot[i][2] - 0.08) })
  ;[[-1.45, 'ACID', y - 0.35], [1.45, 'ALKALINE', y - 0.35], [-3.1, 'ALKALINE', -y + 0.3], [2.6, 'ACID', -y + 0.3]].forEach(([px, str, py]) => acid && spaced(S, str, { pos: [px, py, 0.02], size: 0.2, parent: P }))
  if (act) [[-3.15, 'THE REACTION'], [-1.2, 'THE ACTION'], [1.15, 'THE REACTION'], [3.1, 'THE ACTION']].forEach(([px, str]) => flat(S, str, { pos: [px, -0.2, 0.02], size: 0.16, color: S.theme.dim, parent: P }))
  for (const sx of [-1, 1]) text(S, 'HELIUM', { size: 0.13, pos: [sx * x / 2, 0, 0.1], plate: S.theme.bg, parent: P })
  ;[[-3.0, 0.45 * y, '+'], [-1.3, 0.5 * y, '-'], [3.0, 0.45 * y, '-'], [-3.0, -0.5 * y, '-'], [3.0, -0.5 * y, '+'], [1.3, 0.5 * y, '+']].forEach(([px, py, kd]) => sign(S, [px, py, 0.05], kd, P))
  ;[[-3.1, 'PLUS'], [-1.05, 'MINUS'], [1.1, 'PLUS'], [3.0, 'MINUS']].forEach(([px, str]) => flat(S, str, { pos: [px, 0.02, -0.05], size: 0.5, color: S.theme.dim, opacity: 0.5, parent: P }))
  return wv
}

// One of the nine octaves of matter
plates['ncu-88'] = {
  look: 'paper', camera: [1.4, 1.0, 11.2], target: [0, 0, 0],
  note: ['One octave of the elements drawn as a single wave. Russell puts lithium, beryllium, boron and carbon on the rising side and carbon to fluorine on the falling side, with helium at the two crossings.', 'The same wave also carries his acid and alkaline halves.'],
  build (S) { elementWave(S, { acid: true }) }
}

// Dimension chart 7
plates['u1-188'] = {
  camera: [1.1, 0.65, 9.9], target: [0, 0.2, 0],
  note: ['Russell starts from a plain line of inertia, then marks its tones and overtones. Below, a lattice of rest points (0) and amplitude points (4) holds the waves that Russell says are built up from inertia.', 'Each fan of rays fixes the vortex points where the wave crosses the tone positions. Turn the chart to see the rays as sheets.'],
  build (S) {
    const dx = 1.4; const dy = 1.08; const gx = (c) => (c - 2) * dx; const gy = (r) => 1.5 - r * dy; const dim = S.theme.dim
    flat(S, 'ENERGY DISPLACEMENT', { pos: [0, 3.55, 0], size: 0.46, spacing: 0.12 })
    for (const yy of [3.0, 2.4]) {
      S.line(L([-3.2, yy], [3.2, yy]), { width: 4.5 }); for (const sx of [-1, 1]) zero(S, [sx * 3.5, yy, 0], { size: 0.42 })
      spaced(S, 'STABILITY', { pos: [0, yy + 0.02, -0.02], size: 0.4, color: dim, opacity: 0.9 })
    }
    S.segments([0, 8, 12, 14, 15, 16, 18, 22, 30].flatMap((v) => L([v * 6.4 / 30 - 3.2, 2.28], [v * 6.4 / 30 - 3.2, 2.52])), { width: 1.6 })
    const rows = []; for (let r = 0; r < 5; r++) rows.push(...L([gx(0), gy(r)], [gx(4), gy(r)]))
    for (let c = 0; c < 5; c++) rows.push(...L([gx(c), gy(0)], [gx(c), gy(4)]))
    S.segments(rows, { width: 1.1, color: dim })
    for (let r = 0; r < 5; r++) spaced(S, 'STABILITY', { pos: [0, gy(r) + 0.02, -0.02], size: 0.42, color: dim, opacity: 0.7 })
    for (let c = 0; c < 5; c++) spaced(S, 'STABILITY', { pos: [gx(c), (gy(0) + gy(4)) / 2, -0.02], rot: [0, 0, -HALF], size: 0.4, color: dim, opacity: 0.4 })
    const pt = (c, r) => [gx(c), gy(r)]; const arcs = [[1, 0, 2, 1, true, 0], [2, 1, 3, 0, false, 0], [0, 1, 1, 2, false, 1], [3, 2, 4, 1, true, 0], [1, 2, 2, 3, true, 1], [2, 3, 3, 2, false, 0], [0, 3, 1, 4, false, 0], [3, 4, 4, 3, true, 0]]
    const rays = []; const heavy = []
    arcs.forEach(([c0, r0, c1, r1, vert, thick], i) => {
      const p = pt(c0, r0); const q = pt(c1, r1)
      tube(S, path(30, (u) => qpt(p, q, vert, u * HALF)), thick ? 0.06 : 0.032, { color: S.theme.ink })
      const F = [0, (i < 4 ? gy(0) : gy(2)) + 7.5]; const y0 = i < 4 ? gy(0) : gy(2); const y1 = i < 4 ? gy(2) : gy(4)
      for (const n of [1, 2, 3]) {
        const t = qpt(p, q, vert, vert ? HALF - A4[n] : A4[n]); const f = (yy) => [F[0] + (t[0] - F[0]) * (yy - F[1]) / (t[1] - F[1]), yy]
        const r = [f(y0), f(y1)]; rays.push(r); if (thick) heavy.push(...L(r[0], r[1]))
        const b = S.solid(new THREE.BoxGeometry(0.1, 0.1, 0.1), { color: S.theme.ink }); b.position.set(t[0], t[1], 0)
        if (thick) text(S, `${n}${i === 2 ? '±' : '∓'} Vortex`, { size: 0.15, pos: i === 2 ? [t[0] + 0.45, t[1] + [0.1, 0.16, 0.26][n - 1], 0.1] : [t[0] + [-0.5, -0.45, -0.3][n - 1], t[1] - [0.1, 0.18, 0.3][n - 1], 0.1], plate: S.theme.bg })
      }
    })
    S.segments(rays.flatMap((r) => L(r[0], r[1])), { width: 1 }); S.segments(heavy, { width: 3.4 }); sheets(S, rays, 0.7, 0.06)
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) node(S, r % 2 && c % 2 === 0 ? '4‡' : '0', [gx(c), gy(r), 0.02], 0.42)
    text(S, 'Universal reproductive constant of opposed motion built up out of inertia', { size: 0.17, pos: [0, -3.1, 0] })
  }
}

// Dimension chart 4: Stability
plates['u1-182'] = {
  camera: [3.4, 2.4, 11.4], target: [0, 0.55, 0],
  note: ['Russell draws the mass of a wave as a cube of 27 nodes: four at the eight corners, zero at the other nineteen. The three planes through the middle stand for stability; the six faces stand for instability.', 'His wave begins at one corner, passes through the centre and ends at the opposite corner. Charge and discharge leave one end, solidity and tenuity meet at the other.'],
  build (S) {
    const s = 1.95; const { g, curve } = nodeCube(S, { s, size: 0.42 }); g.position.y = -0.5; const P = g
    const ins = 'INSTABILITY ←  STABILITY  → INSTABILITY'
    flat(S, '←  PLUS  →←  MINUS  →', { pos: [0, s + 0.5, -s], size: 0.3, parent: P }); flat(S, ins, { pos: [0, s + 0.95, -s], size: 0.2, parent: P })
    flat(S, '←  PLUS  →←  MINUS  →', { pos: [0, -s - 0.55, s], size: 0.3, parent: P }); flat(S, ins, { pos: [0, -s - 1.0, s], size: 0.2, parent: P })
    flat(S, 'INSTABILITY → STABILITY → INSTABILITY', { pos: [-s - 0.55, 0, s], rot: [0, 0, HALF], size: 0.2, parent: P }); flat(S, 'INSTABILITY → STABILITY → INSTABILITY', { pos: [s + 0.55, 0, -s], rot: [0, 0, -HALF], size: 0.2, parent: P })
    const A = curve(0); const B = curve(1)
    arrowOn(S, [[A[0] + 1.1, A[1] + 0.12, A[2]], [A[0] + 0.3, A[1] + 0.12, A[2]]], { width: 1.2, head: 0.14, parent: P }); arrowOn(S, [[A[0] + 0.3, A[1] - 0.12, A[2]], [A[0] + 1.1, A[1] - 0.12, A[2]]], { width: 1.2, head: 0.14, parent: P })
    text(S, 'CHARGE', { size: 0.16, pos: [A[0] + 0.7, A[1] + 0.3, A[2]], parent: P }); text(S, 'DISCHARGE', { size: 0.16, pos: [A[0] + 0.75, A[1] - 0.3, A[2]], parent: P })
    arrowOn(S, [[B[0] - 1.1, B[1] + 0.12, B[2]], [B[0] - 0.3, B[1] + 0.12, B[2]]], { width: 1.2, head: 0.14, parent: P }); arrowOn(S, [[B[0] - 0.3, B[1] - 0.12, B[2]], [B[0] - 1.1, B[1] - 0.12, B[2]]], { width: 1.2, head: 0.14, parent: P })
    text(S, 'SOLIDITY', { size: 0.16, pos: [B[0] - 0.75, B[1] + 0.3, B[2]], parent: P }); text(S, 'TENUITY', { size: 0.16, pos: [B[0] - 0.7, B[1] - 0.3, B[2]], parent: P })
    flat(S, 'STABILITY', { pos: [0, 3.35, 0], size: 0.62, spacing: 0.05 })
    // the two small key cubes
    const key = S.group(); key.position.set(-3.6, 3.2, 0)
    for (const r of [[0, 0, 0], [0, HALF, 0], [HALF, 0, 0]]) { const q = S.plane(1.1, 1.1, { opacity: 0.12, parent: key }); q.rotation.set(...r); S.line([[-0.55, -0.55, 0], [0.55, -0.55, 0], [0.55, 0.55, 0], [-0.55, 0.55, 0]], { closed: true, width: 1.3, parent: key }).rotation.set(...r) }
    const out = S.box(1.1, { width: 1.5 }); out.position.set(3.6, 3.2, 0)
    text(S, 'inertial planes', { size: 0.17, pos: [-3.6, 2.45, 0] }); text(S, 'outer planes', { size: 0.17, pos: [3.6, 2.45, 0] })
    const give = S.flow(5, (u, i, o) => { const c = curve(u); o.set(c[0], c[1] - 0.4, c[2]) }, { size: 0.24, speed: 0.1, color: S.tone(2) })
    return { update (t, dt) { give.userData.step(dt); key.rotation.y = 0.35 * Math.sin(t * 0.3); out.rotation.y = 0.35 * Math.sin(t * 0.3) } }
  }
}

// Cones of energy in inertia
plates['u1-168'] = {
  camera: [3.8, 2.4, 10.6], target: [0, 0, 0],
  note: ['Russell shows the cones of energy in concept, before they are expressed in motion: two cones share one base, which sits in the middle plane of a cube of three lines each way.', 'Plus and minus signs mark the corners. The faint dashed cones and ellipses around it suggest that the same pair stands at every point of a lattice.'],
  build (S) {
    const r = 1.5
    lattice(S, r, { width: 1.2 }); S.box(2 * r, { width: 2.5 })
    for (const sy of [1, -1]) cone(S, { apex: [0, sy * 2 * r, 0], base: [0, 0, 0], r, rays: 56, rings: 1, shade: 0.04, width: 0.9 })
    for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) sign4(S, [i * r, j * r, k * r])
    const ghost = (x, z) => {
      const G = S.group(); G.position.set(x, 0, z)
      S.line([[0, 2 * r, 0], [r, 0, 0], [0, -2 * r, 0], [-r, 0, 0]], { closed: true, dashed: true, width: 1.1, color: S.theme.dim, opacity: 0.7, parent: G })
      S.ring(r, { dashed: true, width: 1.1, color: S.theme.dim, opacity: 0.7, parent: G })
      S.line([[0, 2 * r, 0], [0, -2 * r, 0]], { dashed: true, width: 1, color: S.theme.dim, opacity: 0.6, parent: G })
    }
    for (const [x, z] of [[-3, 0], [3, 0], [-3, -3], [0, -3], [3, -3]]) ghost(x, z)
    for (const y of [2 * r, -2 * r]) S.ring(r, { dashed: true, width: 1, color: S.theme.dim, opacity: 0.6 }).position.y = y
    text(S, 'THE INERTIAL POSITION\nOF THE CONES OF ENERGY', { size: 0.2, pos: [-2.7, -3.5, 1.5] })
  }
}

// Dimension chart 8
plates['u1-190'] = {
  camera: [2.2, 1.5, 10.2], target: [0.7, 0, 0],
  note: ['The upper circle is a rigid mass: one spiral winds in through points A, B, C and D, each half the distance of the one before. Every point turns together, so the outer ones travel fastest.', 'The lower circle holds freely moving masses on orbits that halve inwards. Russell gives them speeds that double inwards, so the inner ones go round far more often. Both circles are crossed by a heavy equatorial band.'],
  build (S) {
    const R = 1.5; const cx = -1.9; const y1 = 1.85; const y2 = -1.65; const PHI = 2.65
    const ring = (c, r, z = 0, o = {}) => S.line(arc(r, 0, TAU, { c: [c[0], c[1], z], n: 96 }), { width: 1.3, ...o })
    const bars = (y) => { for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { const r0 = R / 2 ** i; const r1 = i < 3 ? r0 / 2 : 0; S.plane(r0 - r1, 0.16 / 2 ** (i * 0.6), { opacity: 0.9 }).position.set(cx + sx * (r0 + r1) / 2, y, 0.01) } }
    // rigid mass
    const rig = S.group(); rig.position.set(cx, y1, 0)
    const sp = (a, b, k = 1, ph = 0) => path(64, (u) => { const th = lerp(a, b, u) * TAU; const r = R * k * 2 ** (-th / TAU); return [Math.cos(PHI + ph + th) * r, Math.sin(PHI + ph + th) * r, -(1 - r / R) * 0.9] })
    ;[[0, 1, 0.055], [1, 2, 0.042], [2, 3, 0.032], [3, 3.8, 0.024]].forEach(([a, b, rad]) => tube(S, sp(a, b), rad, { color: S.theme.ink, parent: rig }))
    S.line(sp(0, 3.6, 0.97, Math.PI), { dashed: true, width: 1.2, color: S.theme.dim, parent: rig })
    for (let i = 0; i < 4; i++) { const r = R / 2 ** i; S.line(arc(r, 0, TAU, { n: 96 }), { width: i ? 1 : 2, parent: rig }); const p = [Math.cos(PHI) * r, Math.sin(PHI) * r, -(1 - r / R) * 0.9]; dot(S, p, 0.045, S.theme.ink, rig); text(S, 'ABCD'[i], { size: 0.24, pos: [p[0] - 0.12, p[1] + 0.1, p[2] + 0.1], parent: rig, weight: 600 }) }
    S.line([[Math.cos(PHI) * R, Math.sin(PHI) * R, 0], [0, 0, -0.9]], { dashed: true, width: 1.1, color: S.theme.dim, parent: rig })
    badge(S, '4‡', [0, 0, -0.9], 0.28, rig)
    bars(y1)
    arcText(S, 'EAST LEADS TO NORTH', { r: R + 0.16, a: 2.35, c: [cx, y1, 0], span: 0.9, size: 0.14 }); arcText(S, 'WEST LEADS TO SOUTH', { r: R * 0.8, a: 3.5, c: [cx, y1, 0], span: 0.8, size: 0.12, under: true })
    text(S, 'POTENTIAL RATIOS FOR RIGID MASS', { size: 0.19, pos: [cx, y1 - R - 0.2, 0] })
    // freely moving masses
    const free = S.group(); free.position.set(cx, y2, 0)
    const w0 = 0.035; const ms = []
    for (let i = 0; i < 4; i++) {
      const r = R / 2 ** i; const z = i * 0.2; S.line(arc(r, 0, TAU, { c: [0, 0, z], n: 96 }), { width: i ? 1.2 : 1.8, parent: free })
      const m = S.solid(new THREE.SphereGeometry(0.075, 20, 14), { parent: free }); const lab = text(S, 'ABCD'[i], { size: 0.22, parent: free, weight: 600 })
      ms.push({ m, lab, r, z, w: w0 * 4 ** i }); text(S, String(i + 1), { size: 0.16, pos: [0, r - 0.14, z], parent: free })
    }
    arcText(S, 'UNIT CONSTANT', { r: R * 0.9, a: HALF, c: [0, 0, 0], span: 0.9, size: 0.12, parent: free })
    badge(S, '4‡', [0, 0, 0.7], 0.28, free); bars(y2)
    const dir = vec(Math.cos(0.62), Math.sin(0.62), 0)
    arrowOn(S, [[cx + dir.x * 0.3, y2 + dir.y * 0.3, 0.7], [cx + dir.x * R * 1.12, y2 + dir.y * R * 1.12, 0.7]], { width: 1.8, head: 0.2, color: S.tone(2) })
    arrowOn(S, [[cx - dir.x * 0.3, y2 - dir.y * 0.3, 0.7], [cx - dir.x * R * 1.12, y2 - dir.y * R * 1.12, 0.7]], { width: 1.8, head: 0.2, color: S.tone(6) })
    ;[[1.12, 1, '1±'], [0.62, 2, '2±'], [0.3, 3, '3±']].forEach(([k, n, t]) => { text(S, t, { size: 0.19, color: S.tone(n), pos: [cx + dir.x * R * k + 0.05, y2 + dir.y * R * k + 0.22, 0.7] }); text(S, t.replace('±', '∓'), { size: 0.19, color: S.tone(8 - n), pos: [cx - dir.x * R * k - 0.05, y2 - dir.y * R * k - 0.22, 0.7] }) })
    text(S, 'POTENTIAL RATIOS FOR FREELY MOVING MASSES WITHIN ANY SYSTEM', { size: 0.17, pos: [0.4, y2 - R - 0.3, 0] })
    // the figures Russell gives for each point
    text(S, 'ROTATION, miles an hour\nA 1000   B 500   C 250   D 125', { size: 0.17, pos: [2.7, 2.9, 0] }); text(S, 'MELTING POINT\nA 2000°   B 8000°   C 64000°   D 512000°', { size: 0.15, pos: [2.7, 2.25, 0] })
    text(S, 'PRESSURE\neight times the last at each step inwards', { size: 0.15, pos: [2.9, 1.65, 0] }); text(S, 'VOLUME\nA 1   B 1/8   C 1/64   D 1/512   ‡ 1/4096', { size: 0.15, pos: [2.9, 1.0, 0] })
    text(S, 'REVOLUTION, miles a second\nA 3   B 6   C 12   D 24', { size: 0.17, pos: [2.9, -1.0, 0] }); text(S, 'ROTATION, one turn in\nA 4 hours   B 8   C 16   D 32', { size: 0.15, pos: [2.9, -1.75, 0] })
    return { update (t) {
      rig.rotation.z = t * 0.1
      for (const o of ms) { const a = PHI + o.w * t; o.m.position.set(Math.cos(a) * o.r, Math.sin(a) * o.r, o.z); o.lab.position.set(Math.cos(a) * (o.r + 0.2), Math.sin(a) * (o.r + 0.2) + 0.05, o.z) }
    } }
  }
}

// The stepped block of Russell's area ratios: squares of 8, 4, 2 and 1 cells stacked upright.
function stairs (S, { cell = 0.2, depth = 0.2, pos = [0, 0, 0], size = 0.2, parent } = {}) {
  const g = S.group(parent); g.position.set(...pos); const prev = S.root; S.root = g
  let y = 0
  for (const n of [8, 4, 2, 1]) {
    const w = n * cell; S.box([w, w, depth], { width: 1.6 }).position.set(0, y + w / 2, 0)
    S.plane(w, w, { opacity: 0.1 }).position.set(0, y + w / 2, depth / 2 + 0.002)
    const gl = []; for (let i = 1; i < n; i++) gl.push(...L([-w / 2 + i * cell, y], [-w / 2 + i * cell, y + w], depth / 2), ...L([-w / 2, y + i * cell], [w / 2, y + i * cell], depth / 2))
    if (gl.length) S.segments(gl, { width: 0.8, color: S.theme.dim })
    text(S, String(n * n), { size: size * (0.7 + 0.08 * n), pos: [0, y + w / 2, depth / 2 + 0.05], plate: S.theme.bg })
    y += w
  }
  S.root = prev
  return g
}
// The ruler 8 4 2 1 1 2 4 8, drawn across a circle of radius R at c.
function ruler8 (S, c, R, { z = 0, size = 0.13, parent } = {}) {
  const u = R / 15
  for (const sx of [-1, 1]) [8, 4, 2, 1].forEach((n, i) => {
    const x0 = [0, 8, 12, 14][i] * u; const hgt = [0.18, 0.13, 0.09, 0.06][i] * R / 1.5
    const q = S.plane(n * u, hgt, { opacity: 0.85, parent }); q.position.set(c[0] + sx * (R - x0 - n * u / 2), c[1], z)
    if (R > 0.6) text(S, String(n), { size, pos: [c[0] + sx * (R - x0 - n * u / 2), c[1] + hgt, z + 0.05], parent })
  })
}

// Ratios as circles
plates['u1-178'] = {
  camera: [2.3, 1.3, 9.0], target: [0, -0.45, 0],
  note: ['Four circles stand one above another, each twice the width of the one above. Russell calls them the four pressure zones, and draws smaller circles inside each in the same pattern.', 'Beside them, a block of squares of 1, 4, 16 and 64 cells shows the same ratios as area. Turn the tower to see each circle as a sphere with its great circles.'],
  build (S) {
    const R = [1.5, 0.75, 0.375, 0.1875]; const cx = -0.6; const yb = -3.2; const cy = []; let y = yb
    R.forEach((r) => { cy.push(y + r); y += 2 * r })
    const ringPairs = (c, r, z) => { const out = []; const n = 44; for (let i = 0; i < n; i++) { const a = (i / n) * TAU; const b = ((i + 1) / n) * TAU; out.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, z], [c[0] + Math.cos(b) * r, c[1] + Math.sin(b) * r, z]) } return out }
    const pairs = []
    const flower = (c, r, d) => { pairs.push(...ringPairs(c, r, 0)); if (d > 0) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) flower([c[0] + dx * r / 2, c[1] + dy * r / 2], r / 2, d - 1) }
    flower([cx, cy[0]], R[0], 2); flower([cx, cy[1]], R[1], 2); flower([cx, cy[2]], R[2], 1); flower([cx, cy[3]], R[3], 0)
    S.segments(pairs, { width: 1.1 })
    R.forEach((r, i) => { S.line(arc(r, 0, TAU, { c: [cx, cy[i], 0], n: 90 }), { width: 2 }); for (const rz of [0, HALF]) { const q = S.ring(r, { width: 1, color: S.theme.dim, opacity: 0.6, n: 72 }); q.position.set(cx, cy[i], 0); q.rotation.z = rz }
      text(S, ['64', '16', '4', '1'][i], { size: 0.22, pos: [cx + r + 0.2, cy[i], 0] }) })
    ruler8(S, [cx, cy[0]], R[0]); ruler8(S, [cx, cy[0] - R[0] / 2], R[0] / 2, { size: 0.1 }); ruler8(S, [cx, cy[1] - R[1] / 2], R[1] / 2, { size: 0.08 })
    // side scale and zone names
    const sx = -3.5; const edges = [yb, yb + 2 * R[0], yb + 2 * (R[0] + R[1]), yb + 2 * (R[0] + R[1] + R[2]), yb + 2 * (R[0] + R[1] + R[2] + R[3])]
    ;[0.3, 0.2, 0.13, 0.08].forEach((wd, i) => { const hgt = edges[i + 1] - edges[i]; S.plane(wd, hgt, { opacity: 0.8 }).position.set(sx, (edges[i] + edges[i + 1]) / 2, 0); text(S, ['8', '4', '2', ''][i], { size: 0.16, pos: [sx - 0.3, (edges[i] + edges[i + 1]) / 2, 0.05] }) })
    for (const e of edges) S.line(L([sx, e], [cx - 1.2, e]), { dashed: true, width: 1, color: S.theme.dim })
    ;['FIRST', 'SECOND', 'THIRD', 'FOURTH'].forEach((nm, i) => text(S, nm + (i < 2 ? '\nPRESSURE\nZONE' : i < 3 ? '\nZONE' : ' ZONE'), { size: [0.17, 0.17, 0.15, 0.15][i], pos: [-2.55, [-0.9, 0.75, 1.68, 2.24][i], 0] }))
    flat(S, 'UNIVERSAL RATIOS', { pos: [1.9, 2.7, 0], size: 0.38, weight: 600 })
    text(S, 'All dimensions are pressure dimensions', { size: 0.2, pos: [1.9, 2.2, 0] })
    stairs(S, { cell: 0.2, depth: 0.2, pos: [2.5, yb, 0] })
  }
}

// Ratios as nested spheres, in three parts
const cutGlobe = (S, r, o = {}) => S.globe(r, { geometry: new THREE.SphereGeometry(1, 64, 48, 0.75 * Math.PI, 1.5 * Math.PI, 0, Math.PI), ...o })
plates['u1-180'] = {
  note: 'Russell lets one quantity grow by doubling its distance: area by four, volume by eight. Choose a part to look at.',
  figs: [
    { v: 'steps', t: 'Stepped blocks', camera: [2.6, 2.0, 10.2], target: [0, -0.8, 0],
      note: 'Squares of 1, 4, 16 and 64 cells make the area, 85 in all. Beside them stand cubes of 1, 8, 64 and 512, which add to 585. Each cube is eight times the one before.',
      build (S) {
        const c = 0.26
        stairs(S, { cell: c, depth: c, pos: [-2.6, -2.4, 0] }); text(S, 'AREA', { size: 0.26, pos: [-2.6, -2.8, 0.3] })
        let x = -0.2; const ys = -2.4
        ;[8, 4, 2, 1].forEach((n, i) => {
          const w = n * c; const b = S.box(w, { width: 1.6 }); b.position.set(x + w / 2, ys + w / 2, 0); S.plane(w, w, { opacity: 0.08 }).position.set(x + w / 2, ys + w / 2, w / 2 + 0.002)
          text(S, String(n ** 3), { size: 0.18 + n * 0.03, pos: [x + w / 2, ys + w / 2, w / 2 + 0.05], plate: S.theme.bg }); text(S, ['x 64 = 512', 'x 8 = 64', 'x 8 = 8', '1'][i], { size: 0.18, pos: [x + w / 2, ys + w + 0.25 + 0.03 * n, 0] }); x += w + 0.12
        })
        text(S, 'VOLUME', { size: 0.26, pos: [1.0, -2.95, 1.5] })
        text(S, 'AREA  1 x 4 x 4 x 4 = 64 = 85\nVOLUME  1 x 8 x 8 x 8 = 512 = 585', { size: 0.22, pos: [0, -3.7, 1.5] })
      } },
    { v: 'slabs', t: 'Plus and minus slabs', camera: [5.4, 3.5, 9.4], target: [0, -0.35, 0],
      note: 'Two equal slabs, plus above and minus below, each of volume 512 and so 585 in Russell\'s sum. Between them stands the small stepped block that grows into both.',
      build (S) {
        const slab = (y, word) => {
          S.box([5, 0.5, 5], { width: 1.8 }).position.y = y
          const v = []; for (let i = 1; i < 60; i++) { const px = -2.5 + (i / 60) * 5; v.push([px, y - 0.25, 2.5], [px, y + 0.25, 2.5]) }
          S.segments(v, { width: 0.7, color: S.theme.dim })
          flat(S, word, { pos: [0, y + 0.26, 0], rot: [-HALF, 0, 0], size: 1.0, color: S.theme.dim, opacity: 0.7 }); flat(S, '512 = 585', { pos: [2.52, y, 0], rot: [0, HALF, 0], size: 0.34 }); flat(S, '512 = 585', { pos: [1.3, y, 2.52], size: 0.3 })
        }
        slab(1.75, 'PLUS'); slab(-1.75, 'MINUS')
        let y = -0.3; for (const n of [8, 4, 2, 1]) { const w = n * 0.26; S.box([w, 0.1, w], { width: 1.4 }).position.y = y + 0.05; y += 0.1 }
      } },
    { v: 'spheres', t: 'Nested spheres and orbits', camera: [2.2, 1.6, 10.4], target: [0, 0, 0],
      note: 'Left, a sphere cut open shows spheres of 512, 64, 8 and 1 inside one another. Right, four masses A to D on orbits that double outwards; Russell says that A goes round four times for each turn of B.',
      build (S) {
        const rs = [1.8, 0.9, 0.45, 0.225]; const cx = -2.7
        rs.forEach((r, i) => { const m = i < 3 ? cutGlobe(S, r, { lines: 15 - 2 * i }) : S.globe(r, { lines: 7 }); m.position.x = cx; m.material.side = THREE.DoubleSide })
        ;['512', '64', '8', '1'].forEach((t, i) => text(S, t, { size: 0.3 - i * 0.03, pos: [cx + [-0.05, 0, 0, 0][i], [2.05, 1.05, 0.55, 0.0][i], [0, 0.9, 1.0, 1.1][i]], plate: S.theme.bg }))
        const rg = S.group(); rg.position.set(2.1, 0, 0); rg.rotation.x = -0.95
        const rr = [0.24, 0.48, 0.95, 1.9]; const ms = []
        rr.forEach((r, i) => {
          S.ring(r, { width: i ? 1.3 : 1.9, parent: rg }); const mm = S.solid(new THREE.SphereGeometry(0.06 * 2 ** i, 24, 16), { parent: rg })
          const lab = text(S, 'ABCD'[i], { size: 0.24, weight: 600, parent: rg }); ms.push({ mm, lab, r, w: 1.6 / 4 ** i })
          text(S, ['1', '4', '16', '64'][i], { size: 0.17, pos: [0, 0.04, -r + 0.12], parent: rg })
        })
        return { update (t) { for (const o of ms) { const a = 2.4 + o.w * t; o.mm.position.set(Math.cos(a) * o.r, 0, Math.sin(a) * o.r); o.lab.position.set(Math.cos(a) * (o.r + 0.2 + 0.26 * o.r), 0.1, Math.sin(a) * (o.r + 0.2 + 0.26 * o.r)) } } }
      } }
  ]
}

// Figs. 72 to 76 of The Secret of Light
const tones7 = (S, r, c, z = 0, size = 0.34, parent) => [[152, '1±'], [125, '2±'], [107, '3±'], [90, '4‡'], [73, '3∓'], [55, '2∓'], [28, '1∓']].map(([d, t]) => { const a = d * Math.PI / 180; const p = [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, z]; badge(S, t, p, size, parent); return p })
plates['sl-72-76'] = {
  note: 'Russell\'s wave of one octave, drawn five ways in Part Four of The Secret of Light. Choose a figure.',
  figs: [
    { v: '72', t: 'Fig. 72', camera: [1.4, 1.0, 11.2], target: [0, 0, 0],
      note: 'The wave of one octave with its pressure rays. Lithium to carbon stand on the rising side and carbon to fluorine on the falling side, with helium at the two crossings. Fan sheets stand on the rays when you turn it.',
      build (S) { elementWave(S, { act: true }) } },
    { v: '73', t: 'Fig. 73', camera: [1.6, 2.8, 10.6], target: [0, 1.2, 0],
      note: 'The cycle of the elements from rest to rest. Russell winds a spiral round a still shaft on each side of the central point of rest, in opposite senses, and the tones sit on the arc above.',
      build (S) {
        const rx = 4.2; const ry = 2.9; const spin = []
        S.line(arc(rx, 0, Math.PI, { ry }), { dashed: true, width: 1.6 }); S.line(arc(rx * 0.8, 0, Math.PI, { ry: ry * 0.72 }), { dashed: true, width: 1.1, color: S.theme.dim })
        S.line([[-rx, 0, 0], [rx, 0, 0]], { width: 2.2 }); for (const px of [-rx, 0, rx]) zero(S, [px, 0, 0], { size: 0.5 })
        const rays = [-36, -24, -12, 0, 12, 24, 36].map((d) => { const a = d * Math.PI / 180; return [[0, 0], [Math.sin(a) * 2.45, Math.cos(a) * 2.45]] })
        S.segments(rays.flatMap((r) => L(...r)), { width: 1.5 }); sheets(S, rays, 0.7)
        arrowOn(S, [[0, 2.5, 0], [0, 2.9, 0]], { width: 1.4, head: 0.14 })
        ;[[-152, '1±', 1], [125, '2±', 2], [107, '3±', 3], [97, '4‡', 4], [90, '0', 0], [83, '4‡', 4], [73, '3∓', 5], [55, '2∓', 6], [28, '1∓', 7]].forEach(([d, t]) => { const a = Math.abs(d) * Math.PI / 180 * (d < 0 ? -1 : 1); const pa = d < 0 ? Math.PI - 28 * Math.PI / 180 : a; node(S, t, [Math.cos(pa) * 3.9, Math.sin(pa) * 3.1, 0], 0.4) })
        for (const sx of [-1, 1]) {
          const G = S.group(); G.position.set(sx * 2.2, 0, 0); spin.push([G, -sx])
          coil(S, { a: [0, 0, 0], b: [0, 2.3, 0], r: (u) => 1.7 * (1 - u) ** 0.9 + 0.18, turns: 6, squash: 0.8, width: 2.2, parent: G, color: S.tone(sx < 0 ? 2 : 6) })
          S.line([[sx * 2.2, 0, 0], [sx * 2.2, 2.3, 0]], { width: 3 }); dot(S, [sx * 2.2, 1.3, 0], 0.12, S.theme.bg)
          arrowOn(S, [[sx * 2.2, 1.3, 0], [sx * 3.2, 2.3, 0]], { width: 1.2, head: 0.14 })
        }
        sign(S, [-2.2, -0.7, 0], '+', undefined, 1.5); sign(S, [2.2, -0.7, 0], '-', undefined, 1.5)
        return { update (t) { for (const [G, k] of spin) G.rotation.y = k * t * 0.4 } }
      } },
    { v: '74', t: 'Fig. 74', camera: [1.2, 1.4, 10.2], target: [0, 0.2, 0],
      note: 'Half a wheel of tones set against the spectrum. The seven tone circles on the inner arc line up with the seven colours of the heavy outer band and of the strip beneath, from blue violet to red violet.',
      build (S) {
        const R0 = 3.15; const R1 = 3.95
        const sh = new THREE.Shape(); sh.absarc(0, 0, R1, 0, Math.PI, false); sh.lineTo(-R0, 0); sh.absarc(0, 0, R0, Math.PI, 0, true); sh.closePath()
        const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.45, bevelEnabled: false, curveSegments: 64 }); geo.translate(0, 0, -0.225)
        S.solid(geo, { color: S.theme.ink })
        for (let k = 0; k < 7; k++) { const a = Math.PI * (1 - (k + 0.5) / 7); S.line(arc((R0 + R1) / 2, a - 0.1, a + 0.1, { c: [0, 0, 0.24], n: 8 }), { width: 14, color: S.tone(7 - k) }) }
        S.line(arc(2.85, 0, Math.PI, { n: 90 }), { width: 3 }); for (const sx of [-1, 1]) zero(S, [sx * 2.85, 0, 0], { size: 0.5 })
        const ps = tones7(S, 2.85, [0, 0], 0, 0.36); const rays = ps.map((p) => [[0, 0], [p[0], p[1]]])
        S.segments(rays.flatMap((r) => L(...r)), { width: 1.4 }); sheets(S, rays, 0.4); zero(S, [0, 0, 0], { size: 0.3 })
        sign(S, [-1.7, 1.0, 0], '-', undefined, 2); sign(S, [1.7, 1.0, 0], '+', undefined, 2)
        S.plane(8.6, 0.24, { opacity: 0.9 }).position.set(0, -0.35, 0); spaced(S, 'STATIC EQUATOR', { pos: [0, -0.35, 0.02], size: 0.15, color: S.theme.bg })
        S.plane(8.6, 0.26, { opacity: 0.1 }).position.set(0, -0.75, 0); text(S, 'THE OCTAVE WAVE - ITS ELEMENTS - ITS SPECTRUM', { size: 0.17, pos: [0, -0.75, 0.02] })
        S.plane(8.8, 0.34, { opacity: 0.95 }).position.set(0, -1.3, 0)
        const nm = ['BLUE VIOLET', 'BLUE', 'GREEN', 'YELLOW', 'ORANGE', 'RED', 'RED VIOLET']
        nm.forEach((n, i) => { const px = (i - 3) * 1.05; S.plane(0.85, 0.22, { color: S.tone(7 - i), opacity: 0.95 }).position.set(px, -1.3, 0.02); text(S, n, { size: 0.12, pos: [px, -1.62, 0] }) })
        for (const sx of [-1, 1]) zero(S, [sx * 4.1, -1.3, 0.03], { size: 0.3 })
      } },
    { v: '75', t: 'Fig. 75', camera: [3.4, 2.3, 11], target: [0, 0.4, 0],
      note: 'The same cube of nodes as in Universal Mathematics, now with the tones marked on the wave. Russell says the three inner planes act and the outer planes react, and that elements form at the focal points on the wave.',
      build (S) {
        const s = 1.9; const { g } = nodeCube(S, { s, size: 0.42, tones: true }); g.position.y = -0.2
        flat(S, '←  PLUS  →←  MINUS  →', { pos: [0, s + 0.5, -s], size: 0.34, parent: g }); flat(S, '←  PLUS  →←  MINUS  →', { pos: [0, -s - 0.55, s], size: 0.34, parent: g })
      } },
    { v: '76', t: 'Fig. 76', camera: [1.6, 3.4, 11.4], target: [0, 1.3, 0],
      note: 'The octave gyroscopic principle. Two shaded lobes lie on a slab of cubes, each turning about a focal point, and a fan of wheels rises from the central cube to the tone circles. Each wheel stands in its own plane.',
      build (S) {
        const c = 1.2; const dimc = { color: S.theme.dim, width: 1.1 }
        const cell = (x, y, z) => S.box(c, dimc).position.set(x, y, z)
        for (const sx of [-1, 1]) for (const i of [0, 1]) for (const j of [0, 1]) cell(sx * (0.6 + c * (i + 0.5)), c * (j + 0.5), 0)
        cell(0, c / 2, 0)
        const O = [0, c, 0]; const blades = []
        for (let k = 0; k < 9; k++) {
          const th = ((k - 4) * 17) * Math.PI / 180; const G = S.group(); G.position.set(...O); blades.push([G, th])
          const m = vec(Math.cos(th) * 0.5, -Math.sin(th) * 0.5, 0.85).normalize().multiplyScalar(0.42); const d = vec(Math.sin(th), Math.cos(th), 0)
          S.line(path(40, (u) => { const a = u * TAU; return d.clone().multiplyScalar(1.4 * (1 - Math.cos(a))).addScaledVector(m, Math.sin(a)) }), { width: 1.8, parent: G, closed: false })
        }
        S.line(arc(3.4, 0.35, Math.PI - 0.35, { c: [0, c, 0], ry: 2.5, n: 60 }), { dashed: true, width: 1.3, color: S.theme.dim })
        ;[[152, '1±'], [125, '2±'], [107, '3±'], [90, '4‡'], [73, '3∓'], [55, '2∓'], [28, '1∓']].forEach(([d, t]) => { const a = d * Math.PI / 180; badge(S, t, [Math.cos(a) * 3.4, c + Math.sin(a) * 2.5, 0], 0.4) })
        for (const sx of [-1, 1]) {
          const A = [sx * 3.0, 0.15, 0.1]; const B = [sx * 1.0, 2.1, 0]; const n = 1100
          dust(S, n, (i, rnd, o) => { const u = rnd(); const a = rnd() * TAU; const r = Math.sin(Math.PI * u ** 0.8) * (0.55 + 0.45 * rnd() ** 0.5) * 0.95
            o.set(lerp(A[0], B[0], u) + Math.cos(a) * r * 0.4 * sx, lerp(A[1], B[1], u) + Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.55); return 0.55 + 0.45 * rnd() }, { size: 0.045, seed: 3 + sx })
          dot(S, [sx * 1.9, 1.05, 0.3], 0.11, S.theme.bg)
          S.line(path(30, (u) => [sx * lerp(1.1, 2.9, u) - sx * 0.3 * Math.sin(u * Math.PI), lerp(2.0, 0.1, u), 0.2]), { width: 2.4 })
        }
        text(S, '1±', { size: 0.17, pos: [-2.9, 1.9, 0.7] }); text(S, '3±', { size: 0.17, pos: [-2.8, 0.5, 0.7] }); text(S, '2±', { size: 0.17, pos: [0, 0.5, 0.65] }); text(S, '1∓', { size: 0.17, pos: [2.9, 1.9, 0.7] })
        return { update (t) { blades.forEach(([G, th], i) => { G.rotation.z = Math.sin(t * 0.5 + i * 0.7) * 0.03 }) } }
      } }
  ]
}

// Pressure walls. Laid out in the plate's own proportions: k turns its pixels into scene units, the
// wave's middle crossing is the origin, and the lower half is the upper one turned through half a circle.
plates['u1-142'] = {
  camera: [1.7, 1.0, 9.5], target: [0, -0.12, 0],
  note: ['Russell draws one wave upright, crossing a still axis he calls the white light of inertia. From the focal point at the right, lines run to the tones of the left lobe; from the focal point at the left, lines run to the tones of the right lobe.', 'Each line, with its partner in the other lobe, bounds a rectangle. For him this shows that like planes of gyration run parallel and seek each other.', 'The dashed curves of the plate are raised here as walls. Turn the drawing to see them standing across the four pressure zones.'],
  build (S) {
    const k = 134; const at = (x, y, z = 0) => [(x - 570) / k, (775 - y) / k, z]; const turn = (p, s) => (s > 0 ? p : [-p[0], -p[1], p[2]])
    const dim = S.theme.dim; const ink = S.theme.ink; const a = 334 / k; const b = 187.5 / k
    // The wave is two half ellipses, one on each side of the axis.
    const lobe = path(48, (u) => { const w = HALF + u * Math.PI; return [Math.cos(w) * a, b + Math.sin(w) * b, 0] })
    tube(S, [at(790, 352), at(700, 383), ...lobe, ...lobe.slice(0, -1).reverse().map((p) => turn(p, -1))], 0.05, { color: ink })
    // The axis and the ratio bar are thick at the crossings and halve in width towards the lobes' ends.
    const rod = (p, q, r) => { const A = vec(...p); const B = vec(...q); const m = S.solid(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 20), { color: ink }); m.position.copy(A).lerp(B, 0.5); m.quaternion.setFromUnitVectors(vec(0, 1, 0), B.sub(A).normalize()) }
    const cut = [0, 8, 12, 14, 15].map((v) => v / 15); const thick = [0.1, 0.06, 0.035, 0.018]
    const low = -2 * b - 0.42
    for (let i = 0; i < 4; i++) {
      for (const y of [-2 * b, 0, 2 * b]) for (const s of [-1, 1]) if (Math.abs(y + s * b) <= 2 * b) rod([0, y + s * cut[i] * b, 0], [0, y + s * cut[i + 1] * b, 0], thick[i])
      for (const s of [-1, 1]) rod([s * cut[i] * a, low, 0], [s * cut[i + 1] * a, low, 0], thick[i])
    }
    for (const y of [-2 * b, 0, 2 * b, low]) { const g = S.globe(0.15, { lines: 9 }); g.position.y = y; if (y === low) g.scale.set(0.2, 0.12, 0.15) }

    const zones = [[[405, 372], [385, 438], [360, 590], [380, 740], [428, 870], [460, 1000], [435, 1120]], [[322, 360], [277, 513], [268, 590], [277, 665], [318, 800], [375, 960], [335, 1110]],
      [[303, 360], [245, 553], [241, 590], [245, 627], [292, 780], [355, 960], [310, 1115]], [[285, 360], [239, 565], [237, 590], [239, 615], [270, 770], [335, 960], [285, 1120]]]
    const marks = [[385, 438], [277, 513], [245, 555], [237, 590], [245, 625], [277, 665], [380, 740]] // 1- 2- 3- 4 3+ 2+ 1+
    const names = [['LITHIUM', 'BERYLLIUM', 'BORON', 'CARBON'], ['FLUORINE', 'OXYGEN', 'NITROGEN', 'CARBON']]
    for (const s of [1, -1]) {
      const T = (x, y, z) => turn(at(x, y, z), s); const F = T(905, 590)
      S.segments(marks.flatMap((m) => [F, T(...m)]), { width: 1.3 })
      dot(S, F, 0.07, S.tone(s > 0 ? 2 : 6))
      // the shaded half of each lobe lies below its carbon line
      const half = path(30, (u) => { const w = Math.PI + u * HALF; return [s * Math.cos(w) * a, s * b + Math.sin(w) * b] }); half.push([0, s * b])
      hatch(S, half, { gap: 0.045, opacity: 0.45, angle: 0.5 })
      zones.forEach((z, i) => {
        const c = new THREE.CatmullRomCurve3(z.map((p) => vec(...T(...p)))).getPoints(40).map((p) => [p.x, p.y])
        for (const d of [-0.45, 0.45]) S.line(c.map((p) => [...p, d]), { dashed: true, width: 1.1, color: dim })
        S.segments([c[0], c[40]].flatMap((p) => [[...p, -0.45], [...p, 0.45]]), { width: 1, color: dim })
        sheets(S, c.slice(1).map((p, j) => [c[j], p]), 0.9, 0.05 + 0.02 * i)
      })
      marks.forEach((m, i) => { if (i === 3) return; const n = i < 3 ? i + 1 : 7 - i; const plus = s > 0 ? i > 3 : i < 3; const p = T(m[0] - [18, 32, 28][n - 1], m[1] + (i < 3 ? -1 : 1) * [14, 20, 14][n - 1]); text(S, n + (plus ? '+' : '−'), { size: 0.17, weight: 600, color: S.tone(plus ? n : 8 - n), pos: [p[0], p[1], 0.1] }) })
      text(S, '4‡', { size: 0.22, weight: 600, pos: T(212, 590, 0.1) })
      for (const [x, z] of [[80, 0.26], [237, 0.17]]) ['ONE', 'TONE'].forEach((w, i) => flat(S, w, { pos: at(570 - s * x, (s > 0 ? 590 : 965) + (i ? -1 : 1) * z * 340, 0.02), rot: [0, 0, HALF], size: z, color: dim }))
    }
    // the controlling planes: each tone line, its partner, and the two sides that join them
    ;[[[380, 740], [905, 590], [948, 762], [425, 912], 'VIOLET', 2], [[277, 665], [905, 590], [934, 880], [310, 956]], [[245, 625], [905, 590], [911, 934], [262, 965]], [[237, 590], [905, 590], [905, 965], [237, 965]]].forEach((q, i) => {
      const p = q.slice(0, 4).map((c) => at(...c)); S.line(p, { closed: true, width: i ? 1.1 : 1.7 })
      if (!i) flat(S, 'VIOLET', { pos: at(668, 752, 0.03), rot: [0, 0, 0.275], size: 0.62, spacing: 0.32, color: S.tone(7), opacity: 0.45 })
    })
    const lab = (str, x, y, o = {}) => text(S, str, { size: 0.13, pos: at(x, y, 0.1), ...o })
    const along = (str, x, y, r, o = {}) => flat(S, str, { size: 0.115, pos: at(x, y, 0.04), rot: [0, 0, r], ...o })
    names[0].forEach((n, i) => along(n, [668, 630, 715, 625][i], [660, 633, 608, 581][i], [0.28, 0.12, 0.05, 0][i]))
    names[1].forEach((n, i) => along(n, [497, 490, 405, 500][i], [881, 921, 947, 975][i], [0.27, 0.12, 0.05, 0][i]))
    flat(S, 'THE WHITE LIGHT OF INERTIA', { pos: at(545, 560, 0.04), rot: [0, 0, HALF], size: 0.13, spacing: 0.12 })
    text(S, 'THE SIMULATED WHITE LIGHT OF MOTION', { size: 0.1, pos: at(735, 957, 0.1), plate: S.theme.bg })
    ;[['BLUE VIOLET', 385, 7], ['BLUE', 490, 6], ['GREEN', 548, 5], ['YELLOW', 570, 4], ['WHITE', 590, 0], ['YELLOW', 610, 4], ['ORANGE', 632, 3], ['RED', 685, 2]].forEach(([n, y, t]) => lab(n, 150, y, { color: t ? S.tone(t) : ink }))
    ;[['GREEN', 900, 5], ['YELLOW', 945, 4], ['WHITE', 965, 0], ['YELLOW', 985, 4], ['ORANGE', 1022, 3], ['RED', 1065, 2], ['RED VIOLET', 1150, 1]].forEach(([n, y, t]) => lab(n, 992, y, { color: t ? S.tone(t) : ink }))
    // Russell numbers the lines in boxes and leads each box to its line
    ;[[385, 693, 588], [440, 710, 599], [495, 733, 608], [550, 755, 632]].forEach(([y, x1, y1], i) => { S.line([at(940, y), at(912, y), at(x1, y1)], { width: 1, color: dim }); badge(S, String(4 - i), at(958, y), 0.27) })
    lab('GRAVITATIONAL LINES', 945, 346); lab('FOCAL POINT', 965, 612)
    ;[[1000, 531, 882], [1055, 541, 929], [1110, 547, 949], [1165, 553, 970]].forEach(([y, x1, y1], i) => { S.line([at(200, y), at(330, y - 10), at(x1 - 8, y1 + 60), at(x1, y1)], { width: 1, color: dim }); badge(S, String(i + 1), at(182, y), 0.27) })
    lab('RADIATIONAL LINES', 160, 1200); lab('FOCAL POINT', 175, 940)
    lab('PRESSURE ZONES  4  3  2', 262, 338); lab('1', 408, 352)
    arrowOn(S, [[-a, low - 0.22, 0], [-0.1, low - 0.22, 0]], { width: 1.2, head: 0.13 }); arrowOn(S, [[0.1, low - 0.22, 0], [a, low - 0.22, 0]], { width: 1.2, head: 0.13 })
    text(S, 'EXPANSION PRESSURE, DIRECT RATIO', { size: 0.12, pos: [-a / 2, low - 0.4, 0] }); text(S, 'CONTRACTION PRESSURE, INVERSE RATIO', { size: 0.12, pos: [a / 2, low - 0.4, 0] })
    const run = S.flow(6, (u, i, o) => { const w = (u < 0.5 ? 0.25 + u : 1.25 - u) * TAU; if (u < 0.5) o.set(Math.cos(w) * a, b + Math.sin(w) * b, 0.08); else o.set(-Math.cos(w) * a, -b - Math.sin(w) * b, 0.08) }, { size: 0.2, speed: 0.05, color: S.tone(2) })
    return { update (t, dt) { run.userData.step(dt) } }
  }
}

export default plates
