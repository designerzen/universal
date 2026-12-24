// Walter Russell's paintings of nebulae and planets, redrawn as particle and solid models.
import { TAU, lerp, clamp, vec, THREE, path, gauss, dust, text, textOn, arrowOn, person, coil, stars, zero } from './kit.js'

// ---------------------------------------------------------------- shared pieces
// Curve through three points, as functions of u (z optional).
const bez = (a, m, b) => { const q = (p) => [p[0], p[1], p[2] || 0]; [a, m, b] = [q(a), q(m), q(b)]; const c = [0, 1, 2].map((i) => 2 * m[i] - (a[i] + b[i]) / 2); return (u) => vec(...[0, 1, 2].map((i) => (1 - u) ** 2 * a[i] + 2 * u * (1 - u) * c[i] + u * u * b[i])) }
const sweep = (S, a, m, b, o = {}) => arrowOn(S, path(22, bez(a, m, b)), { head: 0.22, width: 2.2, ...o })
// Picture pixels to scene units: centre (cx, cy) in the source, k units per pixel.
const pic = (cx, cy, k, z = 0) => (x, y) => [(x - cx) * k, (cy - y) * k, z]
const tilted = (g, [x, y, z]) => { g.rotation.order = 'ZXY'; g.rotation.set(x, y, z); return g }

// The painted square or panel: a window box in depth, stars scattered through it, the
// title at its top left. The box reaches a little in front of the object at z = 0.
function sky (S, w, h, d, title, { seed = 5, n = 230, at = [0, 0], size = 0.3, out = false } = {}) {
  const z0 = 0.7
  S.box([w, h, d], { color: S.theme.line, width: 1 }).position.set(at[0], at[1], z0 - d / 2)
  const put = (i, rnd, o) => o.set(at[0] + (rnd() - 0.5) * w * 0.98, at[1] + (rnd() - 0.5) * h * 0.98, z0 - rnd() * d)
  dust(S, n, (i, rnd, o) => { put(i, rnd, o); return 0.2 + rnd() ** 3 * 0.8 }, { size: 0.045, seed })
  dust(S, 9, (i, rnd, o) => { put(i, rnd, o); return 1 }, { size: 0.1, seed: seed + 7 })
  if (!title) return
  const rows = title.split('\n'); const wide = Math.max(...rows.map((r) => r.length)) * size * 0.66
  return text(S, title, { size, weight: 500, pos: [at[0] - w / 2 + 0.25 + wide / 2, at[1] + h / 2 + (out ? 0.3 : -0.2 - rows.length * size * 0.62), z0] })
}

// A spiral or lenticular nebula as a disc of points in the local XY plane. arms, wind
// (turns from centre to rim), sense (+1 anticlockwise outward), a bulge, optional bar,
// dotted ring and knots. `tilt` is [inclination, azimuth, roll].
function galaxy (S, { r = 2.2, arms = 2, wind = 0.8, sense = 1, n = 7000, bulge = 0.2, core = 0.12, flat = 0.5, bar = 0, barA = 0.5, knots = 0.12, ring = 0, ringKnots = 22, haze = 0.28, spread = 0.34, thick = 0.04, lop = 0.5, tilt = [0, 0, 0], seed = 3, size = 0.034, dim = 1, glow = 0.65, parent } = {}) {
  const g = tilted(S.group(parent), tilt); const spin = S.group(g)
  const nb = n * bulge | 0; const nh = n * haze | 0; const nbar = bar ? n * 0.1 | 0 : 0; const nr = ring ? n * 0.06 | 0 : 0; const q0 = bar * 0.5
  const arm = (u, k) => { const th = sense * wind * TAU * u + k * TAU / arms + barA; const q = r * (q0 + (1 - q0) * u); return [Math.cos(th) * q, Math.sin(th) * q] }
  const pick = (rnd) => (arms > 1 && rnd() > lop ? 1 + Math.floor(rnd() * (arms - 1)) : 0)
  dust(S, n, (i, rnd, o) => {
    if (i < nb) { const q = Math.abs(gauss(rnd)) * r * core; const a = rnd() * TAU; o.set(Math.cos(a) * q, Math.sin(a) * q * (bar ? 0.7 : 1), gauss(rnd) * r * core * flat); return clamp(1.1 - q / (r * core * 2.6)) }
    if (i < nb + nh) { const q = r * rnd() ** 0.6 * 1.05; const a = rnd() * TAU; o.set(Math.cos(a) * q, Math.sin(a) * q, gauss(rnd) * thick * r); return 0.1 + 0.2 * (1 - q / r) }
    if (i < nb + nh + nbar) { const t = (rnd() - 0.5) * bar * r * 2; const w = gauss(rnd) * r * 0.06; o.set(Math.cos(barA) * t - Math.sin(barA) * w, Math.sin(barA) * t + Math.cos(barA) * w, gauss(rnd) * thick * r); return 0.7 - Math.abs(t) / (bar * r * 2) }
    if (i < nb + nh + nbar + nr) { const a = rnd() * TAU; const q = r * ring * (1 + gauss(rnd) * 0.025); o.set(Math.cos(a) * q, Math.sin(a) * q, gauss(rnd) * thick * r); return 0.45 }
    const u = rnd() ** 0.8; const [x, y] = arm(u, pick(rnd)); const w = spread * r * (0.25 + u) * 0.5
    o.set(x + gauss(rnd) * w, y + gauss(rnd) * w, gauss(rnd) * thick * r * (1 - u * 0.4)); return (1 - u * 0.6) * (0.35 + 0.65 * rnd()) * dim
  }, { size, seed, parent: spin })
  const nk = (n * knots | 0) + (ring ? ringKnots : 0)
  dust(S, nk, (i, rnd, o) => {
    if (ring && i < ringKnots) { const a = (i + rnd() * 0.5) / ringKnots * TAU; o.set(Math.cos(a) * r * ring, Math.sin(a) * r * ring, gauss(rnd) * thick * r); return 0.9 }
    const u = 0.12 + 0.88 * rnd(); const [x, y] = arm(u, pick(rnd)); const w = spread * r * u * 0.25
    o.set(x + gauss(rnd) * w, y + gauss(rnd) * w, gauss(rnd) * thick * r); return 0.6 + rnd() * 0.4
  }, { size: size * 1.7, seed: seed + 1, parent: spin })
  if (glow) S.glow(r * 0.9, { opacity: glow, parent: spin })
  return { g, spin, turn: (dt, k = 1) => { spin.rotation.z -= sense * dt * 0.035 * k } }
}
const slow = (G) => (t, dt) => G.turn(dt)

// ---------------------------------------------------------------- Coma Berenices: the horned coil
// Loops about a bent axis, widening from both ends to a bright disc seen edge on.
// `as` selects the lettering of Atomic Suicide?, Fig. 53; otherwise Fig. 131.
function horn (S, as) {
  sky(S, 7.4, 6.9, 3.2, 'Coma Berenices', { seed: 12, at: [0, as ? 0.14 : 0] })
  const c = bez([-3.1, 1.4], [0.25, 0.45], [2.6, -2.3]); const axis = (u) => { const p = c(u); p.z = 3 * (u - 0.5) + 4 * (u - 0.5) ** 3; return p }
  const frame = (u) => { const p = axis(u); const t = axis(u + 0.01).sub(axis(u - 0.01)).normalize(); const a = vec(0, 0, 1).cross(t).normalize(); return { p, t, a, b: t.clone().cross(a) } }
  const F = path(80, frame); const at = (u) => F[Math.round(clamp(u) * 80)]
  const R = (u) => 0.8 * (0.3 + 1.2 * Math.sin(Math.PI * u) ** 0.8 + 0.4 * (1 - u))
  const around = (u, k, s) => { const f = at(u); return f.p.clone().addScaledVector(f.a, Math.cos(s) * R(u) * k).addScaledVector(f.b, Math.sin(s) * R(u) * k) }
  for (let i = 0; i < 22; i++) { const u = 0.03 + i * 0.044; if (Math.abs(u - 0.5) > 0.03) S.line(path(64, (s) => around(u, 1, s * TAU)), { width: 1.5, opacity: 0.88 }) }
  for (const [k, d] of [[1, 0], [0.97, 0.09], [0.93, -0.09]]) S.line(path(64, (s) => around(0.5, k, s * TAU).addScaledVector(at(0.5).t, d)), { width: 1.8 })
  dust(S, 2400, (i, rnd, o) => { const u = 0.03 + rnd() * 0.94; o.copy(around(u, rnd() ** 0.5 * 0.96, rnd() * TAU)); return 0.12 + 0.3 * rnd() }, { size: 0.03, seed: 4 })
  dust(S, 1800, (i, rnd, o) => { const q = R(0.5) * rnd() ** 0.8; const s = rnd() * TAU; o.copy(at(0.5).p).addScaledVector(at(0.5).a, Math.cos(s) * q).addScaledVector(at(0.5).b, Math.sin(s) * q).addScaledVector(at(0.5).t, gauss(rnd) * 0.04); return 0.4 + 0.6 * (1 - q / R(0.5)) }, { size: 0.034, seed: 6 })
  S.glow(2.2, { opacity: 0.6 })
  const go = S.flow(16, (u, i, o) => { const uu = i % 2 ? lerp(0.97, 0.53, u) : lerp(0.03, 0.47, u); o.copy(around(uu, 0.92, i * 2.4 + u * TAU * 6)) }, { size: 0.09, speed: 0.05, color: S.tone(2) })
  const mark = (str, x, y) => text(S, str, { size: 0.36, pos: [x, y, 0.3], weight: 500 })
  const arrow = (a, b, color) => arrowOn(S, [[...a, 0.3], [...b, 0.3]], { head: 0.2, width: 2, color: color || S.theme.ink })
  const along = (str, a, m, b, o) => textOn(S, str, bez([...a, 0.3], [...m, 0.3], [...b, 0.3]), { size: 0.3, ...o })
  if (!as) {
    mark('A−', -3.15, 2.36); mark('B+', 0.86, 1.69); mark('B−', 1.73, 1.09); mark('A+', 3.34, -2.06)
    arrow([-2.5, 2.14], [-2.25, 2.01]); arrow([0.08, 1.71], [-0.34, 1.69]); arrow([1.99, 0.38], [2.06, 0.12]); arrow([2.48, -1.69], [2.18, -1.43])
  } else {
    mark('A', 1.5, 1.87); mark('A', -1.7, -2.0); text(S, 'Death', { size: 0.34, pos: [1.1, 2.6, 0.3] }); arrow([0.55, 2.55], [0.15, 2.5])
    along('Discharge', [1.9, 1.6], [2.5, 0.9], [2.55, -0.1], { color: S.tone(6) }); arrow([2.55, -0.25], [2.55, -0.6], S.tone(6))
    along('Radiation', [-2.7, -0.7], [-2.2, -1.2], [-1.4, -1.6], { color: S.tone(6) }); arrow([-2.75, -0.55], [-3.0, -0.3], S.tone(6))
    text(S, 'Polarization', { size: 0.3, pos: [-0.5, -2.8, 0.3] }); arrow([0.5, -1.9], [0.5, -1.5])
    text(S, 'Compression\nCharge', { size: 0.3, color: S.tone(2), pos: [1.9, -3.05, 0.3] }); arrow([2.5, -1.2], [2.1, -0.9], S.tone(2))
  }
  return (t, dt) => go.userData.step(dt)
}

// ---------------------------------------------------------------- the two spirals under it
// `as` gives the lettering and arrow weights of Atomic Suicide?, Figs. 54 and 55.
function hv1 (S, as) {
  sky(S, 6.0, 5.3, 2.8, 'H.V.1 Camelopardalis', { seed: 21, out: as })
  const G = galaxy(S, { r: 1.9, arms: 2, wind: 0.5, sense: 1, bulge: 0.35, core: 0.22, knots: 0.14, flat: 0.6, spread: 0.45, seed: 4, tilt: [0.6, 0, 0.55] })
  const p = as ? pic(348, 560, 0.0088, 0.5) : pic(362, 337, 0.0095, 0.5)
  const arrows = as
    ? [[[385, 340], [350, 318], [310, 322], 1], [[190, 700], [195, 740], [215, 780], 1], [[40, 500], [85, 450], [150, 435], 0], [[485, 620], [430, 665], [355, 685], 0]]
    : [[[600, 200], [585, 150], [548, 112], 1], [[115, 470], [125, 535], [155, 565], 1], [[75, 280], [120, 240], [180, 225], 0], [[485, 395], [430, 430], [365, 455], 0]]
  for (const [a, m, b, k] of arrows) sweep(S, p(...a), p(...m), p(...b), { width: k ? 3.4 : 1.8 })
  if (as) {
    text(S, 'Expansion', { size: 0.3, color: S.tone(6), pos: [-1.45, 2.2, 0.5] })
    textOn(S, 'Compression', bez(p(500, 610), p(590, 450), p(600, 330)), { size: 0.28, color: S.tone(2) })
  }
  return slow(G)
}
function m101 (S, as) {
  sky(S, 6.0, 5.3, 2.8, 'M.101 Ursa Major', { seed: 31, out: as })
  const G = galaxy(S, { r: as ? 1.8 : 2.3, arms: 2, wind: 0.75, sense: -1, lop: 0.75, bulge: 0.2, core: 0.12, knots: as ? 0.2 : 0.14, ring: as ? 0.5 : 0, ringKnots: 14, seed: 7, tilt: [0.35, 0, -0.2], spread: 0.3 })
  if (as) G.g.position.set(-0.15, 0.3, 0)
  const p = as ? pic(1125, 560, 0.0085, 0.5) : pic(1090, 300, 0.0095, 0.5)
  const arrows = as
    ? [[[1060, 340], [1090, 312], [1120, 285], 1], [[1420, 435], [1375, 418], [1330, 400], 1], [[860, 500], [842, 470], [825, 440], 1], [[820, 685], [880, 690], [935, 705], 0]]
    : [[[860, 215], [868, 180], [865, 145], 1], [[1350, 225], [1300, 200], [1262, 190], 1], [[790, 455], [835, 470], [890, 470], 0], [[1275, 478], [1255, 515], [1245, 550], 1]]
  for (const [a, m, b, k] of arrows) sweep(S, p(...a), p(...m), p(...b), { width: k ? 3.4 : 1.8 })
  if (as) {
    text(S, 'Discharge\nby the way\nof equators', { size: 0.26, color: S.tone(6), pos: [2.1, 2.05, 0.5] })
    text(S, 'Charge\nby the way\nof poles', { size: 0.26, color: S.tone(2), pos: [-0.1, -2.0, 0.5] })
  }
  return slow(G)
}

// ---------------------------------------------------------------- arrows and words laid over a painting
// list rows: [from, middle, to, colour?, width?] in picture pixels.
const flock = (S, p, list, o = {}) => list.forEach(([a, m, b, color, width]) => sweep(S, p(...a), p(...m), p(...b), { width: width || 3, color: color || S.theme.ink, ...o }))

// ---------------------------------------------------------------- Figs. 134 to 145: single nebulae
const frame = (title, seed, make, size = [6.2, 5.6]) => (S) => { sky(S, size[0], size[1], 2.8, title, { seed }); return make(S) }
const spiral = (o) => (S) => slow(galaxy(S, o))

// A soft ball of points, for nebulae without structure.
function ball (S, { r = 1, n = 4000, sigma = 0, squash = 1, dim = 1, size = 0.04, seed = 2, pos = [0, 0, 0], parent } = {}) {
  return dust(S, n, (i, rnd, o) => {
    const v = vec(gauss(rnd), gauss(rnd), gauss(rnd)); const q = sigma ? 1 : Math.cbrt(rnd()); v.normalize().multiplyScalar(sigma ? Math.abs(gauss(rnd)) * sigma * r : q * r)
    o.set(v.x + pos[0], v.y * squash + pos[1], v.z * 0.8 + pos[2]); return clamp((1 - v.length() / (r * (sigma ? 2.6 : 1.1))) * dim * (0.7 + 0.3 * rnd()))
  }, { size, seed, parent })
}

// Fig. 134: a shell seen nearly end on, a ring with a star in the hole.
function ringLyra (S) {
  const g = tilted(S.group(), [0.55, 0, 0.45]); const spin = S.group(g)
  dust(S, 4300, (i, rnd, o) => { const a = rnd() * TAU; const q = 1 + gauss(rnd) * 0.2; o.set(Math.cos(a) * q * 1.12, Math.sin(a) * q, gauss(rnd) * 0.34); return clamp(0.85 - Math.abs(q - 1) * 1.6) * (0.55 + 0.45 * Math.sin(a * 3 + 1) ** 2) }, { size: 0.036, seed: 3, parent: spin })
  dust(S, 700, (i, rnd, o) => { const a = rnd() * TAU; const q = Math.sqrt(rnd()) * 0.85; o.set(Math.cos(a) * q * 1.12, Math.sin(a) * q, gauss(rnd) * 0.3); return 0.14 }, { size: 0.03, seed: 5, parent: spin })
  dust(S, 1, (i, rnd, o) => { o.set(0, 0, 0); return 1 }, { size: 0.16, parent: g })
  return (t, dt) => { spin.rotation.z += dt * 0.03 }
}

// Fig. 136: a round shell with two dark holes through it and a bright eye in each.
function owl (S) {
  const g = tilted(S.group(), [0.15, 0.2, 0.35]); const spin = S.group(g)
  dust(S, 4400, (i, rnd, o) => {
    for (let k = 0; k < 6; k++) { o.set(gauss(rnd), gauss(rnd), gauss(rnd)).normalize().multiplyScalar(1.15 * (1 + gauss(rnd) * 0.04)); if (Math.hypot(o.x, Math.abs(o.y) - 0.34) > 0.26 || o.z * o.z > 0.5) break }
    return 0.25 + 0.75 * (1 - Math.abs(o.z)) ** 1.5 * (0.6 + 0.4 * Math.sin(o.x * 9 + o.y * 5) ** 2)
  }, { size: 0.036, seed: 4, parent: spin })
  dust(S, 420, (i, rnd, o) => { o.set(gauss(rnd) * 0.07, (i % 2 ? 1 : -1) * 0.34 + gauss(rnd) * 0.07, gauss(rnd) * 0.1); return 1 }, { size: 0.045, seed: 6, parent: spin })
  return (t, dt) => { spin.rotation.y += dt * 0.04 }
}

// A tilted globe: Jupiter, Mars and Saturn are textures painted in this file.
function bands (rows, wob = 2) {
  return (c, W, H) => { for (const [y0, g] of rows) { c.fillStyle = `rgb(${g},${g},${g})`; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 8) c.lineTo(x, y0 * H + wob * (Math.sin(x * 0.045 + y0 * 40) + 0.5 * Math.sin(x * 0.11 + y0 * 9))); c.lineTo(W, H); c.fill() } }
}
const blob = (c, W, H, x, y, rx, ry, g, a) => { c.save(); c.translate(x * W, y * H); c.scale(rx, ry); const q = c.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${g},${g},${g},${a})`); q.addColorStop(1, `rgba(${g},${g},${g},0)`); c.fillStyle = q; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore() }
function planet (S, r, draw, parent) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; draw(c.getContext('2d'), 512, 256)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 64, 48), new THREE.MeshStandardMaterial({ map: t, roughness: 1, color: 0x9a9a9a }))
  return S.add(m, parent)
}
const jupiter = (c, W, H) => { bands([[0, 70], [0.09, 150], [0.18, 100], [0.26, 175], [0.33, 115], [0.4, 190], [0.5, 125], [0.56, 200], [0.62, 95], [0.68, 175], [0.76, 110], [0.84, 155], [0.92, 80]], 3)(c, W, H); blob(c, W, H, 0.2, 0.3, 40, 14, 40, 0.95) }
const mars = (c, W, H) => { c.fillStyle = 'rgb(190,190,190)'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgb(240,240,240)'; c.fillRect(0, 0, W, H * 0.06); [[0.25, 0.3, 24, 70, 60], [0.31, 0.45, 50, 40, 85], [0.19, 0.55, 40, 30, 80], [0.22, 0.75, 90, 18, 70], [0.3, 0.84, 50, 14, 110], [0.12, 0.45, 30, 50, 110]].forEach(([x, y, rx, ry, g]) => blob(c, W, H, x, y, rx, ry, g, 0.9)) }
const saturnSkin = bands([[0, 120], [0.12, 165], [0.22, 140], [0.3, 185], [0.4, 150], [0.5, 190], [0.6, 160], [0.7, 185], [0.8, 145], [0.9, 120]], 1)

function saturn (S, r = 1.5) {
  const g = tilted(S.group(), [0.3, 0, 0.12]); const ball = planet(S, r, saturnSkin, g); ball.scale.y = 0.91
  for (const [a, b, o] of [[1.28, 1.52, 0.3], [1.55, 2.0, 0.82], [2.05, 2.3, 0.55]]) S.annulus(r * a, r * b, { opacity: o, parent: g })
  dust(S, 2600, (i, rnd, o) => { const q = r * (1.3 + rnd() * 1.0); const a = rnd() * TAU; o.set(Math.cos(a) * q, gauss(rnd) * 0.01, Math.sin(a) * q); return Math.abs(q / r - 2.02) < 0.04 ? 0 : 0.4 + 0.6 * rnd() }, { size: 0.03, seed: 9, parent: g })
  return (t, dt) => { ball.rotation.y += dt * 0.08 }
}

// ---------------------------------------------------------------- Figs. 146, 147, 36, 37
// `as` gives the arrows and wording of Atomic Suicide?, which differ a little from Fig. 146 and 147.
function ms44 (S, as) {
  const p = as ? pic(450, 280, 0.0084, 0.6) : pic(725, 390, 0.0055, 0.6)
  sky(S, 7.6, 3.9, 2.6, 'Spiral nebula\nM.V.44 Camelopardalis', { seed: 41 })
  const G = galaxy(S, { r: 2.4, arms: 2, wind: 0.6, sense: 1, bulge: 0.3, core: 0.15, flat: 0.5, spread: 0.5, haze: 0.3, seed: 5, tilt: [0.7, 0, 1.25] })
  flock(S, p, as
    ? [[[522, 220], [498, 193], [476, 173]], [[330, 236], [306, 266], [283, 309]], [[379, 385], [361, 353], [349, 326]], [[488, 393], [522, 405], [556, 404]]]
    : [[[440, 420], [465, 360], [510, 320]], [[545, 470], [555, 510], [590, 555]], [[815, 295], [780, 250], [745, 225]], [[855, 580], [810, 580], [765, 565]]])
  return slow(G)
}
function m33 (S, as) {
  const p = as ? pic(450, 950, 0.0078, 0.6) : pic(720, 640, 0.00486, 0.6); const B = S.tone(6); const Rd = S.tone(2)
  sky(S, 7.0, 6.2, 2.6, 'Spiral nebula\nM.33 Triangulum', { seed: 43 })
  const G = galaxy(S, { r: 3.0, arms: 2, wind: 0.55, sense: 1, bulge: 0.22, core: 0.1, flat: 0.5, spread: 0.45, haze: 0.3, knots: 0.14, seed: 6, tilt: [0.35, 0, 0.2] })
  const lab = (str, x, y, color) => text(S, str, { size: 0.3, color, pos: [x, y, 0.8], plate: S.theme.bg })
  if (!as) {
    flock(S, p, [[[830, 445], [805, 375], [735, 348], B], [[1030, 535], [1015, 650], [945, 745], Rd], [[385, 745], [420, 650], [535, 588], Rd], [[625, 795], [660, 885], [733, 925], B]])
    lab('Radiation\ndegenerates', 1.3, 2.4, B); lab('Gravitation\ngenerates', 2.7, 1.1, Rd); lab('Inward pull of\ngravitation', -2.5, -1.1, Rd); lab('Outward thrust\nof radiation', 1.0, -2.4, B)
  } else {
    flock(S, p, [[[525, 805], [500, 770], [450, 757], B], [[655, 885], [650, 960], [600, 1012], Rd], [[230, 1010], [270, 945], [335, 910], Rd], [[400, 1063], [425, 1105], [458, 1130], B]])
    lab('Radiation\ndegenerates', 1.3, 2.4, B); lab('Compression\ngenerates', 2.7, 1.1, Rd); lab('Centripetal\ncompression', -2.5, -1.1, Rd); lab('Centrifugal\noutward thrust', 1.0, -2.4, B)
  }
  return slow(G)
}

// ---------------------------------------------------------------- Fig. 148: the Dumb-bell nebula
function dumbbell (S) {
  sky(S, 7.4, 4.8, 3, 'Dumb-bell Nebula\nin Vulpecula', { seed: 51, out: true })
  const g = tilted(S.group(), [0.55, 0, 0.42]); const R = 0.78; const cone = (y) => 0.32 + 0.1 * y
  dust(S, 3800, (i, rnd, o) => { const v = vec(gauss(rnd), gauss(rnd), gauss(rnd)).normalize(); o.copy(v).multiplyScalar(R * (0.8 + 0.2 * rnd() ** 0.3)); const m = 0.65 + 0.35 * Math.sin(v.x * 7 + v.y * 5) * Math.sin(v.z * 6 + v.x * 3); return clamp((0.55 + 0.45 * v.dot(vec(-0.5, 0.6, 0.6))) * m) }, { size: 0.04, seed: 8, parent: g })
  dust(S, 260, (i, rnd, o) => { o.set(gauss(rnd) * 0.12, gauss(rnd) * 0.12, gauss(rnd) * 0.12); return 1 }, { size: 0.05, seed: 9, parent: g })
  S.line([[0, -2.7, 0], [0, 2.7, 0]], { width: 1.7, parent: g })
  for (const s of [1, -1]) {
    for (let k = 0; k < 7; k++) { const y = 1.05 + k * 0.22; S.line(path(48, (u) => [Math.cos(u * TAU) * cone(k), s * y, Math.sin(u * TAU) * cone(k)]), { width: 1.5, parent: g }) }
    for (const [w, d] of [[0.7, 0.1], [0.5, 0], [0.3, -0.1]]) S.line(path(60, (u) => [s * (1.85 + Math.cos(u * TAU)), d, Math.sin(u * TAU) * w]), { width: 1.5, parent: g })
    S.ring(0.16, { width: 1.4, parent: g }).position.y = s * R
  }
  const out = S.flow(28, (u, i, o) => { const s = i % 2 ? 1 : -1; const y = 1.05 + u * 1.5; o.set(Math.cos(i * 1.7 + u * 30) * (0.3 + 0.6 * u), s * y, Math.sin(i * 1.7 + u * 30) * (0.3 + 0.6 * u)) }, { size: 0.09, speed: 0.05, color: S.tone(6), parent: g })
  const eq = S.flow(16, (u, i, o) => { const a = u * TAU + i * 0.4; o.set((i % 2 ? 1 : -1) * (1.85 + Math.cos(a)), 0, Math.sin(a) * 0.5) }, { size: 0.09, speed: 0.035, color: S.tone(6), parent: g })
  return (t, dt) => { out.userData.step(dt); eq.userData.step(dt) }
}

// ---------------------------------------------------------------- Fig. 149: a bright cloud forming in Orion
function orion (S) {
  sky(S, 6.6, 4.9, 3, 'Nebula forming\nin Orion', { seed: 61 })
  const g = S.group(); const lobes = [[0.1, -0.3, 1.5, 1.0, 1], [-1.7, -0.1, 0.4, 1.1, 0.6], [1.1, 0.5, 0.8, 0.8, 0.7], [0.3, 0.95, 1.2, 0.5, 0.55], [1.3, -1.25, 0.4, 0.22, 1]]; const wt = lobes.reduce((a, l) => a + l[4], 0)
  const dark = (x, y) => x > 0.7 && y < -0.2 && y > -1.0 + 0.6 * (x - 0.7) - 0.4
  dust(S, 6200, (i, rnd, o) => {
    for (let k = 0; k < 4; k++) { let t = rnd() * wt; let l = lobes[0]; for (const q of lobes) { if ((t -= q[4]) <= 0) { l = q; break } } o.set(l[0] + gauss(rnd) * l[2] * 0.5, l[1] + gauss(rnd) * l[3] * 0.5, gauss(rnd) * 0.4); if (!dark(o.x, o.y)) break }
    return clamp(l_b(o, lobes) * (0.6 + 0.4 * rnd()))
  }, { size: 0.055, seed: 11, parent: g })
  dust(S, 800, (i, rnd, o) => { const y = 0.6 + rnd() * 1.5; o.set(1.0 + rnd() * 1.1 + (y - 0.6) * 0.15 + Math.sin(i * 0.9) * 0.05, y, gauss(rnd) * 0.2); return 0.35 + 0.4 * rnd() }, { size: 0.035, seed: 12, parent: g })
  for (const [x, y, s] of [[-0.57, 1.35, 1.0], [1.83, 1.75, 0.8], [2.55, 1.9, 0.7]]) { dust(S, 1, (i, rnd, o) => { o.set(x, y, 0.3); return 1 }, { size: 0.2 * s }); S.glow(0.9 * s).position.set(x, y, 0.3) }
  return (t) => g.scale.setScalar(1 + 0.02 * Math.sin(t * 0.4))
}
const l_b = (o, lobes) => lobes.reduce((a, l) => a + l[4] * Math.exp(-(((o.x - l[0]) / l[2]) ** 2 + ((o.y - l[1]) / l[3]) ** 2)), 0)

// ---------------------------------------------------------------- Figs. 3 and 4 of Atomic Suicide?
function giants (S) {
  stars(S, 220, { r: 9, seed: 5 })
  const j = planet(S, 1.55, jupiter); j.scale.y = 0.93; j.position.y = 1.9; j.rotation.y = 0.2
  const m = planet(S, 1.3, mars); m.position.y = -1.95; m.rotation.y = 0.1
  text(S, 'Jupiter', { size: 0.34, pos: [2.9, 1.9, 0] }); text(S, 'Mars', { size: 0.34, pos: [2.5, -1.95, 0] })
  return (t, dt) => { j.rotation.y += dt * 0.05; m.rotation.y += dt * 0.04 }
}
function ringedSaturn (S) {
  stars(S, 220, { r: 9, seed: 6 })
  const up = saturn(S, 1.45); text(S, 'Saturn', { size: 0.34, pos: [0, -2.7, 0] })
  return up
}

// ---------------------------------------------------------------- Fig. 29 of Atomic Suicide?
function born (S) {
  sky(S, 5.8, 6.9, 2.4, '', { seed: 81, n: 120, at: [0, -0.8] })
  const R = S.tone(2); const B = S.tone(6); const dim = { color: S.theme.dim }
  person(S, { h: 3.7, pos: [-1.75, -1.4, 0], reach: 1 }); person(S, { h: 3.7, pos: [1.75, -1.4, 0], reach: -1 })
  const floor = S.plane(5.4, 2.4, { opacity: 0.1 }); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.4
  S.line([[0, -4.1, 0], [0, 2.7, 0]], { width: 1.2, dashed: true, color: S.theme.dim })
  text(S, '+', { size: 0.42, pos: [-0.4, 2.5, 0] }); text(S, '+', { size: 0.42, pos: [0.4, 2.5, 0] })
  text(S, 'This is how\nmatter is born', { size: 0.24, pos: [0, 2.0, 0.2] })
  const glow = S.glow(1.1, { opacity: 0.8 }); glow.position.set(0, 1.57, 0)
  for (const k of [0, 1, 2]) S.line(path(8, (u) => [(u - 0.5) * 0.7 + (k - 1) * 0.04, 1.57 + (k - 1) * 0.12 + (u % 0.25 < 0.125 ? 0.1 : -0.1) * Math.sin(u * 40 + k), 0.1]), { width: 1.4 })
  textOn(S, 'Red violet', bez([-2.75, -1.0], [-2.75, 0.2], [-2.75, 1.5]), { size: 0.3, color: S.tone(1) }); textOn(S, 'Blue violet', bez([2.75, 1.5], [2.75, 0.2], [2.75, -1.0]), { size: 0.3, color: S.tone(7) })
  ;['Red', 'Orange', 'Yellow', 'Green', 'Blue'].forEach((t, i) => text(S, t, { size: 0.36, weight: 600, color: S.tone(i + 2), pos: [0, 0.8 - i * 0.4, 0.2] }))
  const left = coil(S, { a: [-2.7, -1.95, 0], b: [-0.85, -1.95, 0], r: 0.2, turns: 9, width: 2, color: R }); const right = coil(S, { a: [2.7, -1.95, 0], b: [0.85, -1.95, 0], r: 0.2, turns: 9, width: 2, color: B })
  text(S, 'Red', { size: 0.44, color: R, pos: [-1.7, -2.45, 0] }); text(S, 'Blue', { size: 0.44, color: B, pos: [1.7, -2.45, 0] }); text(S, '+', { size: 0.3, pos: [-0.55, -2.3, 0] }); text(S, '+', { size: 0.3, pos: [0.55, -2.3, 0] })
  S.line([[-0.85, -1.95, 0], [-0.5, -2.1, 0], [-0.3, -1.85, 0], [0, -2.05, 0], [0.3, -1.85, 0], [0.5, -2.1, 0], [0.85, -1.95, 0]], { width: 1.5 })
  const big = (s, color) => coil(S, { a: [s * 2.7, -3.05, 0], b: [s * 0.45, -3.05, 0], r: (u) => 0.05 + 0.8 * (1 - u) ** 1.2, turns: 7, width: 1.6, color })
  big(-1, R); big(1, B); S.line([[-2.9, -3.05, 0], [2.9, -3.05, 0]], { width: 1.1, color: S.theme.line })
  zero(S, [-2.9, -3.05, 0], { size: 0.38 }); zero(S, [2.9, -3.05, 0], { size: 0.38 }); text(S, 'Gravity', { size: 0.17, color: S.theme.dim, pos: [-1.7, -3.2, 0] })
  S.globe(0.34, { lines: 9 }).position.set(0, -3.05, 0)
  const rays = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; const r = i % 2 ? 0.58 : 0.72; rays.push([Math.cos(a) * 0.4, -3.05 + Math.sin(a) * 0.4, 0], [Math.cos(a) * r, -3.05 + Math.sin(a) * r, 0]) }
  S.segments(rays, { width: 1.2 })
  text(S, 'Male', { size: 0.12, pos: [-0.14, -3.05, 0.4] }); text(S, 'Female', { size: 0.12, pos: [0.16, -3.05, 0.4] })
  S.line([[-0.65, -4.0, 0], [0.65, -4.0, 0], [0.65, -3.7, 0], [-0.65, -3.7, 0]], { closed: true, width: 1.2 }); text(S, 'Equator', { size: 0.24, pos: [0, -3.85, 0] })
  const inl = S.flow(10, (u, i, o) => { const x = lerp(-2.6, -0.5, u); o.set(x, -3.05 + Math.sin(u * 40 + i) * (0.05 + 0.8 * (1 - u) ** 1.2) * 0.6, Math.cos(u * 40 + i) * 0.4 * (1 - u)) }, { size: 0.09, speed: 0.06, color: R })
  const inr = S.flow(10, (u, i, o) => { const x = lerp(2.6, 0.5, u); o.set(x, -3.05 + Math.sin(u * 40 + i) * (0.05 + 0.8 * (1 - u) ** 1.2) * 0.6, Math.cos(u * 40 + i) * 0.4 * (1 - u)) }, { size: 0.09, speed: 0.06, color: B })
  return (t, dt) => { inl.userData.step(dt); inr.userData.step(dt); glow.scale.setScalar(1.1 * (1 + 0.1 * Math.sin(t * 3))) }
}

// ---------------------------------------------------------------- Fig. 51 of Atomic Suicide?
function tornado (S) {
  sky(S, 5.6, 6.9, 3.2, '', { seed: 71, n: 70, at: [0, 0.2] })
  const base = -2.4; const top = 3.0; const ink = new THREE.Color(S.theme.ink); const bg = new THREE.Color(S.theme.bg); const c = new THREE.Color()
  const lean = (y) => 0.5 * Math.sin((y - base) * 0.55); const rad = (y) => 0.06 + 2.5 * ((y - base) / (top - base)) ** 2.6
  const funnel = S.flow(3200, (u, i, o) => { const y = lerp(base, top, u ** 1.5); const r = rad(y) * (0.55 + 0.45 * ((i * 0.618) % 1)); const a = i * 2.399 + u * TAU * 3; o.set(lean(y) + Math.cos(a) * r, y, Math.sin(a) * r) }, { size: 0.045, speed: 0.025, colorAt: (u) => c.copy(ink).lerp(bg, 0.15 + u * 0.55) })
  const debris = S.flow(260, (u, i, o) => { const r = 0.3 + 1.8 * u ** 0.8; const a = i * 2.4 + u * TAU * 2; o.set(Math.cos(a) * r, base + 0.1 + 1.4 * u ** 1.3 * (0.4 + ((i * 0.37) % 1)), Math.sin(a) * r) }, { size: 0.07, speed: 0.04, color: S.theme.dim })
  dust(S, 3000, (i, rnd, o) => { const a = rnd() * TAU; const q = 3.4 * rnd() ** 0.55; o.set(Math.cos(a) * q, top + 0.15 + gauss(rnd) * 0.12 - 0.5 * Math.exp(-((q / 1.4) ** 2)), Math.sin(a) * q); return 0.18 + 0.25 * rnd() }, { size: 0.05, seed: 3 })
  dust(S, 420, (i, rnd, o) => { const a = rnd() * TAU; const q = 3 * Math.sqrt(rnd()); o.set(Math.cos(a) * q, top - Math.abs(gauss(rnd)) * 0.3, Math.sin(a) * q); return 0.3 }, { size: 0.08, seed: 4 })
  dust(S, 1800, (i, rnd, o) => { const x = (rnd() - 0.5) * 5.2; const z = (rnd() - 0.5) * 3; o.set(x, base - 0.05 + 0.18 * Math.sin(x * 2.1 + z) + 0.08 * Math.sin(x * 5 + z * 3), z); return 0.12 + 0.18 * rnd() }, { size: 0.045, seed: 5 })
  dust(S, 600, (i, rnd, o) => { const a = rnd() * TAU; const q = 0.2 + 2.3 * rnd(); o.set(Math.cos(a) * q, base + Math.abs(gauss(rnd)) * 0.12, Math.sin(a) * q); return 0.35 }, { size: 0.05, seed: 6 })
  for (const [x, z, h, lean] of [[-2.3, 0.5, 1.5, -0.25], [-1.7, -0.6, 1.1, -0.2], [2.2, 0.3, 1.6, -0.3], [1.6, -0.7, 1.0, -0.25]]) { const t = S.solid(new THREE.ConeGeometry(0.3, h, 8), { color: S.theme.line }); t.position.set(x, base + h / 2, z); t.rotation.z = lean }
  return (t, dt) => { funnel.userData.step(dt); debris.userData.step(dt) }
}

// ---------------------------------------------------------------- Figs. 38 to 40 of Atomic Suicide?
function ursa (S) {
  const p = pic(355, 300, 0.0085, 0.5); sky(S, 6.0, 4.8, 2.6, 'Ursa Major', { seed: 91 })
  const G = galaxy(S, { r: 1.9, arms: 2, wind: 0.3, bulge: 0.5, core: 0.2, spread: 0.5, dim: 0.5, ring: 1.0, ringKnots: 30, knots: 0.04, seed: 8, tilt: [1.0, 0, 0.45], haze: 0.3 })
  flock(S, p, [[[305, 120], [285, 142], [268, 165]], [[502, 405], [492, 425], [485, 445]], [[262, 505], [285, 485], [310, 465]]], { width: 2.4 })
  arrowOn(S, [p(130, 305), p(130, 270), p(130, 235)], { both: true, head: 0.2, width: 2.4 })
  return slow(G)
}
function piscium (S) {
  const p = pic(1140, 300, 0.0085, 0.5); sky(S, 5.6, 4.8, 2.6, 'Piscium', { seed: 93 })
  const G = galaxy(S, { r: 1.7, arms: 2, wind: 1.2, bulge: 0.25, core: 0.12, spread: 0.3, knots: 0.2, seed: 9, tilt: [0.25, 0, 0.1] })
  flock(S, p, [[[1000, 165], [975, 180], [945, 200]], [[1032, 380], [1015, 350], [1020, 323]], [[1330, 225], [1325, 250], [1318, 268]], [[1320, 420], [1337, 402], [1355, 390]]], { width: 2.4 })
  return slow(G)
}
function andromeda (S) {
  sky(S, 6.6, 6.6, 3, 'Great Nebula\nin Andromeda', { seed: 95 })
  const G = galaxy(S, { r: 3.5, arms: 2, wind: 0.5, bulge: 0.35, core: 0.17, flat: 0.5, haze: 0.4, spread: 0.55, knots: 0.06, seed: 10, tilt: [1.2, 0, 0.9], dim: 0.8 })
  return slow(G)
}

export default {
  'ncu-131-133': {
    camera: [1.8, 0.9, 11.6], target: [0, 0, -0.3],
    note: ['Fig. 131 shows a coil of rings that widens from both ends toward a bright disc seen edge on. Russell says the loops multiply darkness into incandescence, which is then divided to become darkness again.', 'Figs. 132 and 133 show two spirals with arrows both ways: compression of darkness into light, and expansion of light back into darkness.'],
    figs: [
      { v: '131', t: 'Fig. 131', build: (S) => horn(S, false) },
      { v: '132', t: 'Fig. 132', camera: [1.2, 0.6, 9.2], target: [0, 0, 0], build: (S) => hv1(S, false) },
      { v: '133', t: 'Fig. 133', camera: [1.2, 0.6, 9.2], target: [0, 0, 0], build: (S) => m101(S, false) }
    ]
  },
  'as-53-55': {
    camera: [1.8, 0.9, 11.6], target: [0, 0, -0.3],
    note: ['The same three drawings as Figs. 131 to 133 of A New Concept of the Universe, here with words. The coil takes charge in at one end and discharges at the other, with death named at the disc.', 'Russell calls the two spirals expansion and compression, discharge by the equators and charge by the poles.'],
    figs: [
      { v: '53', t: 'Fig. 53', build: (S) => horn(S, true) },
      { v: '54', t: 'Fig. 54', camera: [1.2, 0.7, 9.6], target: [0, 0.2, 0], build: (S) => hv1(S, true) },
      { v: '55', t: 'Fig. 55', camera: [1.2, 0.7, 9.6], target: [0, 0.2, 0], build: (S) => m101(S, true) }
    ]
  },
  'ncu-134-139': {
    camera: [1.2, 0.8, 9.8], target: [0, 0, -0.3],
    note: 'Russell says electricity unwinds a sphere by its equator. Rings are thrown off, and the process runs on until matter expands to zero. Each picture here is a nebula at a stage of that unwinding, from ring to ringed to edge on.',
    figs: [
      { v: '134', t: 'Fig. 134', build: frame('Ring Nebula\nin Lyra', 101, ringLyra) },
      { v: '135', t: 'Fig. 135', build: frame('Saturn', 102, (S) => saturn(S, 1.25)) },
      { v: '136', t: 'Fig. 136', build: frame('Owl Nebula', 103, owl) },
      { v: '137', t: 'Fig. 137', build: frame('Sextans', 104, spiral({ r: 2.9, arms: 2, wind: 0.2, bulge: 0.4, core: 0.2, flat: 0.35, haze: 0.4, spread: 0.6, knots: 0.03, dim: 0.7, tilt: [1.42, 0, -0.72], seed: 12 })) },
      { v: '138', t: 'Fig. 138', build: frame('Pegasus', 105, spiral({ r: 2.0, arms: 2, wind: 0.4, bulge: 0.55, core: 0.36, flat: 0.8, spread: 0.5, dim: 0.55, ring: 1.0, ringKnots: 34, knots: 0.04, haze: 0.2, tilt: [0.25, 0, 0.3], seed: 13, glow: 0.8 })) },
      { v: '139', t: 'Fig. 139', build: frame('Coma Berenices', 106, spiral({ r: 2.2, arms: 2, wind: 0.95, bulge: 0.25, core: 0.12, spread: 0.3, ring: 1.0, ringKnots: 34, knots: 0.12, tilt: [1.0, 0, -0.85], seed: 14 })) }
    ]
  },
  'ncu-140-145': {
    camera: [1.2, 0.8, 9.8], target: [0, 0, -0.3],
    note: 'Russell says electricity winds light around the poles of a sphere, and gravity winds it into high centres of lesser spheres. Here the nebulae are small, tight or still round, at the start of that winding.',
    figs: [
      { v: '140', t: 'Fig. 140', build: frame('M.61 Virgo', 111, spiral({ r: 1.3, arms: 3, wind: 0.6, bulge: 0.35, core: 0.22, spread: 0.5, knots: 0.2, tilt: [0.5, 0.2, 0.5], seed: 15, size: 0.03 })) },
      { v: '141', t: 'Fig. 141', build: frame('M.36 Leo', 112, spiral({ r: 2.5, arms: 2, wind: 0.65, bulge: 0.22, core: 0.1, spread: 0.5, knots: 0.2, haze: 0.2, tilt: [1.15, 0, 0.22], seed: 16 })) },
      { v: '142', t: 'Fig. 142', build: frame('Hydra', 113, (S) => { ball(S, { r: 1.25, n: 5200, squash: 0.92, dim: 1.1, seed: 4 }); S.glow(3.2, { opacity: 0.5 }); return () => {} }) },
      { v: '143', t: 'Fig. 143', build: frame('Ring Nebula\nin Hydra', 114, (S) => { ball(S, { r: 1.2, n: 1500, sigma: 0.7, dim: 0.35, seed: 5, size: 0.05 }); return slow(galaxy(S, { r: 0.85, arms: 2, wind: 0.9, bulge: 0.35, core: 0.2, spread: 0.3, tilt: [0.9, 0, 0.5], seed: 17, size: 0.028 })) }) },
      { v: '144', t: 'Fig. 144', build: frame('Canes Venatici', 115, spiral({ r: 1.4, arms: 2, wind: 1.6, bulge: 0.25, core: 0.2, spread: 0.25, knots: 0.2, tilt: [0.7, 0, -0.5], seed: 18, size: 0.03 })) },
      { v: '145', t: 'Fig. 145', build: frame('H.1.55 Pegasus', 116, spiral({ r: 0.85, arms: 2, wind: 0.45, bar: 0.8, barA: 1.3, bulge: 0.2, core: 0.2, spread: 0.3, ring: 1.9, ringKnots: 30, knots: 0.1, tilt: [0.9, 0, 0.2], seed: 19, size: 0.03 })) }
    ]
  },
  'ncu-146-147': {
    camera: [0.8, 0.5, 11], target: [0, 0, -0.2],
    note: ['Two spirals past middle age, with arrows drawn both ways. For Russell the lower one, M.33, shows the two polarizing forces in perfect balance: the inward pull of gravitation against the outward thrust of radiation.', 'Words follow the curves of the arms. Red marks gravitation and blue marks radiation.'],
    figs: [
      { v: '146', t: 'Fig. 146', camera: [0.8, 0.5, 9.8], target: [0, 0, 0], build: (S) => ms44(S, false) },
      { v: '147', t: 'Fig. 147', build: (S) => m33(S, false) }
    ]
  },
  'ncu-148-149': {
    camera: [1, 0.6, 10], target: [0, 0, -0.2],
    note: ['Fig. 148 shows death by expansion. Russell says centrifugal force has bored through a once incandescent sun and made a ring of it, with coils out of both poles and long thin loops at the equator.', 'Fig. 149 shows birth by contraction: a formless bright cloud in Orion that he says will be wound up over ages.'],
    figs: [
      { v: '148', t: 'Fig. 148', build: dumbbell },
      { v: '149', t: 'Fig. 149', camera: [1, 0.6, 9.4], target: [0, 0, 0], build: orion }
    ]
  },
  'as-3-4': {
    camera: [1.4, 0.8, 11.4], target: [0, 0, 0],
    note: 'Three planets as Russell shows them: Jupiter wrinkled into many bands, Mars marked with dark patches, and Saturn with the rings he says were thrown off at its equator. Look at how the rings lie in the equator plane.',
    figs: [
      { v: '3', t: 'Fig. 3', build: giants },
      { v: '4', t: 'Fig. 4', camera: [1, 0.9, 9.5], target: [0, 0, 0], build: ringedSaturn }
    ]
  },
  'as-29': {
    camera: [2.2, 0.6, 11.8], target: [0, -0.8, 0],
    note: 'Russell says matter is born when two opposite conditions reach toward one light and meet. The colour names run from red violet to blue violet between the two, and the red and blue coils below collide at the equator of a sphere.',
    build: born
  },
  'as-36-40': {
    camera: [1, 0.6, 9.6], target: [0, 0, 0],
    note: 'Nebulae that Russell says misled Rutherford and Bohr into the picture of a nuclear atom. His arrows show compression and expansion at once in each. Figs. 36 and 37 are the pair drawn again in Fig. 146 and 147.',
    figs: [
      { v: '36', t: 'Fig. 36', camera: [0.8, 0.5, 9.8], build: (S) => ms44(S, true) },
      { v: '37', t: 'Fig. 37', camera: [0.8, 0.5, 11], build: (S) => m33(S, true) },
      { v: '38', t: 'Fig. 38', camera: [1, 0.6, 9.2], build: ursa },
      { v: '39', t: 'Fig. 39', camera: [1, 0.6, 9.2], build: piscium },
      { v: '40', t: 'Fig. 40', camera: [1, 0.7, 10.6], build: andromeda }
    ]
  },
  'as-51': {
    camera: [2, 0.6, 11.8], target: [0, 0.2, 0],
    note: 'A tornado over dark land, drawn by Russell as the polarizing principle: power multiplied by multiplying motion. The funnel turns slowly. Watch how it narrows and spins faster toward the ground, with the cloud base above and debris below.',
    build: tornado
  }
}
