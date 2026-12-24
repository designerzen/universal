// Polarity: the father-mother drawings (A New Concept, Figs. 78-83; Atomic Suicide? Figs. 11-16),
// the life and death drawings (Figs. 17-18), polar rings (35), orbit, top, wheel and see-saw (46),
// thought-rings (49-50) and the stone in water (56-57).
import { TAU, lerp, vec, THREE, path, arc, text, flat, textOn, arcText, arrowOn, zero, fill, dust, gauss, coil, cone, nebula, person, random } from './kit.js'

const PI = Math.PI
const bez = (a, b, c) => (u) => [lerp(lerp(a[0], b[0], u), lerp(b[0], c[0], u), u), lerp(lerp(a[1], b[1], u), lerp(b[1], c[1], u), u), 0]
const star = (S, p, parent, r = 0.13) => { const s = S.sun(r, { parent }); s.position.set(...p); return s }
// A soft cloud of dust, densest at its centre c with spread s on each axis.
const cloud = (S, n, c, s, o = {}) => dust(S, n, (i, rnd, p) => { const a = gauss(rnd); const b = gauss(rnd); const d = gauss(rnd); p.set(c[0] + a * s[0], c[1] + b * s[1], c[2] + d * s[2]); return Math.exp(-(a * a + b * b + d * d) / 4) }, { size: 0.05, ...o })
// The mother's whirl, lying in the drawing. Returns the part to turn.
function swirl (S, pos, parent, color) {
  const h = S.group(parent); h.position.set(...pos); h.rotation.x = PI / 2
  return nebula(S, { r: 0.85, arms: 2, turns: 1, n: 800, width: 0.25, size: 0.04, color, parent: h })
}
// Two lights joined by a tube, with the equator plane across its middle.
// ends: { n name, s sign, c sign colour, sub text beneath, light: false for none }
function bar (S, x0, x1, y, ends, { eq = ['EQUATOR'], parent } = {}) {
  const g = S.group(parent); const h = (x1 - x0) / 2; g.position.set((x0 + x1) / 2, y, 0)
  S.box([x1 - x0, 0.34, 0.5], { parent: g, width: 1.3 })
  ends.forEach((e, i) => {
    const x = i ? h : -h
    if (e.light !== false) star(S, [x, 0, 0], g)
    text(S, e.n, { pos: [x, 0.8, 0], size: 0.24, parent: g })
    text(S, e.s, { pos: [x, 0.47, 0], size: 0.34, color: e.c, weight: 600, parent: g })
    if (e.sub) text(S, e.sub, { pos: [x, -0.6, 0], size: 0.24, parent: g })
  })
  S.line([[0, -0.95, 0], [0, 0.95, 0]], { parent: g, width: 1.6 })
  S.plane(1.5, 1.9, { opacity: 0.07, parent: g }).rotation.y = PI / 2
  eq.forEach((s, k) => flat(S, s, { pos: [k ? -0.22 : 0.22, 0, 0], rot: [0, 0, PI / 2], size: 0.2, spacing: 0.1, parent: g }))
  return g
}
// Two bars with their inner lights brought together, as in Fig. 80.
function twin (S, y, ends, eqs = [['EQUATOR'], ['EQUATOR']]) {
  bar(S, -3.5, -0.8, y, [ends[0], ends[1]], { eq: eqs[0] })
  bar(S, 0.8, 3.5, y, [ends[2], ends[3]], { eq: eqs[1] })
}
// The dividing line down the middle of a drawing, lettered.
function divide (S, y0, y1, ly) {
  S.line([[0, y0, 0], [0, y1, 0]], { width: 1.5 })
  S.plane(2.4, y1 - y0, { opacity: 0.05 }).rotation.y = PI / 2
  flat(S, 'EQUATOR', { pos: [-0.2, ly, 0], rot: [0, 0, PI / 2], size: 0.24, spacing: 0.35 })
}
const ends = (S) => ({ f: { n: 'FATHER', s: '+', c: S.tone(2) }, m: { n: 'MOTHER', s: '−', c: S.tone(6) }, mp: { n: 'MOTHER', s: '+', c: S.tone(6) } })

// Figs. 78 and 79: one bar, father at one end, mother with her whirl at the other.
function single (S, flip) {
  const { f, m } = ends(S); const mx = flip ? -2.7 : 2.7; const turn = []
  bar(S, -2.7, 2.7, 0, flip ? [m, f] : [f, m])
  turn.push(swirl(S, [mx, 0, 0], undefined, S.tone(6)))
  cloud(S, 500, [-mx, 0, 0], [0.5, 0.35, 0.3], { color: S.tone(2) })
  return (t, dt) => turn.forEach((n) => { n.rotation.y += dt * 0.4 })
}
// Fig. 80: the two pairs moved together, their inner lights sharing one glow.
function pairs (S, y, e) {
  twin(S, y, e)
  cloud(S, 1400, [0, y, 0], [0.95, 0.4, 0.4])
}
// Fig. 81: the inner lights united in one sphere.
function united (S, y, { names = ['NEGATIVE', 'POSITIVE'], signs = ['−', '+'], split = false } = {}) {
  const lo = S.tone(6); const hi = S.tone(2)
  bar(S, -3.6, -0.8, y, [{ n: names[0], s: signs[0], c: lo, sub: split ? 'FATHER' : '' }, { n: names[1], s: signs[1], c: hi, light: false }])
  bar(S, 0.8, 3.6, y, [{ n: names[0], s: signs[0], c: lo, light: false }, { n: names[1], s: signs[1], c: hi, sub: split ? 'MOTHER' : '' }])
  const g = S.globe(0.72, { lines: 9 }); g.position.y = y
  S.glow(3.4, { opacity: 0.55 }).position.y = y
  text(S, '+', { pos: [-0.22, y, 0.8], size: 0.3, color: hi, weight: 600 }); text(S, '−', { pos: [0.22, y, 0.8], size: 0.3, color: lo, weight: 600 })
  return g
}
// Fig. 82: the pair of coils winding in to the sphere. Turns as screws.
function coils (S, y, { len = 4, rmax = 1.2 } = {}) {
  const g = S.group(); g.position.y = y; const hs = []
  for (const s of [-1, 1]) {
    const h = S.group(g); hs.push([h, s])
    coil(S, { a: [s * len, 0, 0], b: [s * 0.55, 0, 0], r: (u) => lerp(rmax, 0.14, u ** 0.8), turns: 11, color: S.tone(s < 0 ? 2 : 6), width: 1.7, parent: h })
    for (const q of [-1, 1]) S.line([[s * len, q * rmax, 0], [s * 0.5, q * 0.14, 0]], { parent: g, width: 1, dashed: true, color: S.theme.dim })
  }
  S.line([[-len - 0.4, 0, 0], [len + 0.4, 0, 0]], { parent: g, width: 1.3, color: S.theme.dim })
  const b = S.globe(0.42, { lines: 7, parent: g }); S.glow(2.4, { opacity: 0.5, parent: g })
  text(S, '+', { pos: [-0.14, 0, 0.5], size: 0.24, color: S.tone(2), weight: 600, parent: g }); text(S, '−', { pos: [0.14, 0, 0.5], size: 0.24, color: S.tone(6), weight: 600, parent: g })
  return (t, dt) => { for (const [h, s] of hs) h.rotation.x += dt * 0.7 * -s; b.rotation.y += dt * 0.3 }
}
// Fig. 83: the fan of rings from the pole to the sun, on a sphere cut by the equator.
function fan (S, { signs = ['+', '−'], gravity = false } = {}) {
  const R = 3.6; const Ry = 2.7; const g = S.group(); g.position.y = -1.6; const dim = S.theme.line; const wob = []
  for (let k = 0; k < 3; k++) { const m = S.group(g); m.rotation.y = k * PI / 3; S.line(arc(R, 0, PI, { ry: Ry }), { parent: m, width: 1.2, color: dim }) }
  S.ring(R, { parent: g, width: 1.2, color: dim })
  S.line([[0, 0, 0], [0, Ry, 0]], { parent: g, width: 2 })
  const pl = S.plane(R * 1.5, Ry, { opacity: 0.05, parent: g }); pl.rotation.y = PI / 2; pl.position.y = Ry / 2
  flat(S, 'EQUATOR', { pos: [-0.2, 1.0, 0], rot: [0, 0, PI / 2], size: 0.24, spacing: 0.15, parent: g })
  const sun = S.sun(0.2, { parent: g }); sun.position.y = Ry + 0.04
  ;[-1, 1].forEach((s, side) => [32, 54, 73, 85].forEach((d, k) => {
    const ph = d * PI / 180; const tip = [s * R * Math.cos(ph), Ry * Math.sin(ph)]; const L = Math.hypot(tip[0], tip[1]); const col = S.tone(s < 0 ? 1 + k : 7 - k)
    S.line([[0, 0, 0], [tip[0], tip[1], 0]], { parent: g, width: 1.5 })
    const h = S.group(g); h.rotation.z = Math.atan2(tip[1], tip[0]); const tilt = S.group(h)
    for (let j = 0; j < 2; j++) S.line(arc(L * (0.45 - 0.1 * j), 0, TAU, { c: [L * 0.55, 0, 0], ry: L * (0.2 - 0.05 * j), n: 64 }), { parent: tilt, color: col, width: j ? 1.1 : 2.2, opacity: j ? 0.65 : 1 })
    wob.push([tilt, 0.85 * -s, k + side * 2])
    text(S, `${k + 1}${signs[side]}`, { pos: [tip[0] * 1.07, tip[1] * 1.07 - 1.6 + 0.24, 0], size: 0.27, parent: undefined })
  }))
  text(S, signs[0], { pos: [-2.5, 1.7, 0], size: 0.6, color: S.tone(2), weight: 600 }); text(S, signs[1], { pos: [2.5, 1.7, 0], size: 0.6, color: S.tone(6), weight: 600 })
  if (gravity) {
    text(S, 'MOTHER', { pos: [-3.7, -1.2, 0], size: 0.26 }); text(S, 'FATHER', { pos: [3.7, -1.2, 0], size: 0.26 })
    flat(S, 'AXIS OF GRAVITY', { pos: [-1.7, -1.0, 0.1], rot: [0, 0, 0.36], size: 0.2, spacing: 0.12, parent: g })
  }
  return (t) => { for (const [h, a, k] of wob) h.rotation.x = a + 0.12 * Math.sin(t * 0.6 + k); sun.scale.setScalar(1 + 0.1 * Math.sin(t * 1.6)) }
}

// A thought-ring: the rim, and spiral arms that turn inside it. More arms for a denser ring.
function thought (S, r, { sense = 1, arms = 4, parent } = {}) {
  const g = S.group(parent); const sp = S.group(g)
  S.line(arc(r, 0, TAU, { n: 80 }), { parent: g, width: 3.2 }); S.line(arc(r * 0.9, 0, TAU, { n: 80 }), { parent: g, width: 1.2, opacity: 0.7 })
  S.line(arc(r * 0.8, 0, TAU, { n: 80 }), { parent: sp, width: 1.4, dashed: true, dash: r * 0.14, gap: r * 0.1 })
  for (let k = 0; k < arms; k++) S.line(path(40, (u) => { const q = r * (0.18 + 0.62 * u); const a = (k / arms) * TAU + sense * u * 2.2; return [Math.cos(a) * q, Math.sin(a) * q, 0] }), { parent: sp, width: 1.2, opacity: 0.85 })
  return sp
}
// Rings spreading out from a point, growing and fading in turn. Returns the per-frame step.
function ripples (S, parent, n, R) {
  const rs = Array.from({ length: n }, () => S.ring(1, { parent, width: 1.5 }))
  return (t) => rs.forEach((l, i) => { const u = (((t * 0.1 + i / n) % 1) + 1) % 1; l.scale.setScalar(0.12 + R * u); l.material.opacity = 0.2 + 0.8 * (1 - u) })
}

export default {
  'ncu-78-83': {
    camera: [1.2, 0.8, 8.6],
    note: 'Russell draws the building of a body as division of light into a father pole and a mother pole, each pair with an equator between. Moving the pairs together, uniting them in one sphere and winding coils into it show the reverse: two opposed wave-fields becoming one body.',
    figs: [
      { v: '78', t: 'Fig. 78', note: 'Father and mother as two lights joined by a bar, with the equator across its middle. The mother is drawn with a whirl round her.', build: (S) => single(S, false) },
      { v: '79', t: 'Fig. 79', note: 'The same pair with the places exchanged: mother at the left with her whirl, father at the right.', build: (S) => single(S, true) },
      { v: '80', t: 'Fig. 80', camera: [1.6, 1.0, 10.4], note: 'Two such pairs set end to end, the inner father and mother lights sharing one glow at the middle.',
        build (S) { const { f, m } = ends(S); pairs(S, 0, [m, f, m, f]); divide(S, -1.7, 1.7, 1.0) } },
      { v: '81', t: 'Fig. 81', camera: [1.4, 1.2, 10], note: 'The inner lights have merged into a single sphere. Negative and positive stand at the far ends, and each bar keeps its equator.',
        build (S) { const g = united(S, 0); return (t, dt) => { g.rotation.y += dt * 0.25 } } },
      { v: '82', t: 'Fig. 82', camera: [1.8, 1.3, 10.6], note: 'Two coils, plus and minus, wind inward and meet at the sphere. They are drawn turning as screws: wide and slow at the ends, tight near the sphere.',
        build (S) { text(S, '+', { pos: [-2.8, 2.3, 0], size: 0.6, color: S.tone(2), weight: 600 }); text(S, '−', { pos: [2.8, 2.3, 0], size: 0.6, color: S.tone(6), weight: 600 }); return coils(S, 0) } },
      { v: '83', t: 'Fig. 83', camera: [1.6, 1.5, 9.2], note: 'A fan of tilted rings rises from the pole to a sun on the equator line. Plus rings on one side, minus on the other, numbered 1 to 4 toward the sun.', build: (S) => fan(S) }
    ]
  },
  'as-11-16': {
    camera: [1.6, 1.0, 10.4],
    note: 'Atomic Suicide? reprints the father-mother drawings with new lettering, then adds the same idea as anodes, as the two sexes and as their union. Russell says polarity, sex and electric potential are one thing seen from different sides.',
    figs: [
      { v: '11', t: 'Fig. 11', camera: [1.4, 1.2, 11.4], note: 'The first four drawings of the New Concept plate in one frame. Both poles carry plus here, and several equators are also marked as cathodes.',
        build (S) {
          const { f, mp } = ends(S)
          const spin = []
          twin(S, 1.55, [f, mp, mp, f], [['EQUATOR'], ['EQUATOR', 'CATHODE']]); spin.push(swirl(S, [-0.8, 1.55, 0], undefined, S.tone(6)), swirl(S, [0.8, 1.55, 0], undefined, S.tone(6)))
          pairs(S, -1.2, [mp, f, mp, f]); divide(S, -2.4, 2.7, 1.0)
          return (t, dt) => spin.forEach((n) => { n.rotation.y += dt * 0.4 })
        } },
      { v: '12', t: 'Fig. 12', camera: [1.6, 1.0, 11.4], note: 'The united sphere above and the coil pair below, with the axis of gravity running through both.',
        build (S) {
          const run = coils(S, -1.7)
          const g = united(S, 1.9, { names: ['POSITIVE', 'POSITIVE'], signs: ['+', '+'], split: true })
          flat(S, 'AXIS OF', { pos: [-2.7, -1.4, 0.8], size: 0.26, spacing: 0.2 }); flat(S, 'GRAVITY', { pos: [2.7, -1.4, 0.8], size: 0.26, spacing: 0.2 })
          return (t, dt) => { run(t, dt); g.rotation.y += dt * 0.25 }
        } },
      { v: '13', t: 'Fig. 13', camera: [1.8, 1.8, 10.4], note: 'The fan of rings, with mother on one side, father on the other and the axis of gravity along the outer rays.', build: (S) => fan(S, { signs: ['+', '+'], gravity: true }) },
      { v: '14', t: 'Fig. 14', camera: [1.2, 1.4, 10.6], note: 'A cathode between two anodes. Russell says the cathode is the still point from which motion starts, and the anodes are where it builds up.',
        build (S) {
          const red = S.tone(2); const blue = S.tone(6); const arcs = []
          for (const s of [-1, 1]) {
            star(S, [s * 3.2, 0, 0], undefined, 0.16); cloud(S, 900, [s * 3.3, 0, 0], [0.75, 0.75, 0.75], { color: s < 0 ? blue : red })
            text(S, 'ANODE', { pos: [s * 3.3, -0.72, 0], size: 0.28 })
            for (let j = 0; j < 3; j++) for (const q of [-1, 1]) for (const h of [2.1, 1.3]) {
              const m = S.group(); m.rotation.x = j * PI / 3; const c = bez([s * 3.1, 0], [s * 1.3, q * h * 1.7], [s * 0.05, q * h]); S.line(path(36, c), { parent: m, width: 1, dashed: true, color: S.theme.dim, opacity: 0.8 })
              if (j === 0 && q === 1) { arcs.push(c); arrowOn(S, path(8, (u) => c(lerp(0.62, 0.78, u))), { color: h > 2 ? blue : red, head: 0.2, width: 1.8, parent: m }) }
            }
          }
          divide(S, -2.6, 2.6, 0.9); S.line([[0, -2.6, 0], [0, 2.6, 0]], { width: 1.5 })
          text(S, 'CATHODE', { pos: [0.1, -0.2, 0.2], size: 0.3, weight: 500 })
          text(S, 'BLUE', { pos: [-3.8, 2.6, 0], size: 0.28, color: blue }); text(S, 'RED', { pos: [3.8, 2.6, 0], size: 0.28, color: red })
          text(S, '+', { pos: [-2.8, 1.5, 0], size: 0.5, color: blue, weight: 600 }); text(S, '+', { pos: [2.8, 1.5, 0], size: 0.5, color: red, weight: 600 })
          const go = S.flow(18, (u, i, o) => { const c = arcs[i % 2](i % 4 < 2 ? u : 1 - u); o.set(c[0], c[1], 0) }, { size: 0.12, speed: 0.12, color: red })
          return (t, dt) => go.userData.step(dt)
        } },
      { v: '15', t: 'Fig. 15', camera: [1.2, 1.2, 10.8], note: 'Sex division: the same two anodes drawn as a woman and a man, moving apart from the still equator between them.',
        build (S) {
          const red = S.tone(2); const blue = S.tone(6)
          const a = person(S, { h: 2.4, pos: [-3.1, -1.9, 0], reach: 1, color: blue }); const b = person(S, { h: 2.4, pos: [3.1, -1.9, 0], reach: -1, color: red })
          cloud(S, 800, [-3.1, -0.7, 0], [0.8, 1.0, 0.6], { color: blue }); cloud(S, 800, [3.1, -0.7, 0], [0.8, 1.0, 0.6], { color: red })
          divide(S, -2.2, 2.4, 0.6); zero(S, [0, 0.1, 0], { size: 0.45 })
          const arrows = []
          for (const s of [-1, 1]) { for (const h of [1.9, 1.3]) { const c = bez([s * 2.6, 0.4], [s * 1.5, h * 1.7], [s * 0.1, h]); S.line(path(36, c), { width: 1, dashed: true, color: S.theme.dim }); arrows.push(arrowOn(S, path(8, (u) => c(lerp(0.62, 0.78, u))), { color: s < 0 ? blue : red, head: 0.2, width: 1.8 })) }
            arrowOn(S, [[s * 1.35, -2.75, 0], [s * 2.35, -2.75, 0]], { head: 0.22, width: 2.4 }); text(S, '+', { pos: [s * 2.75, -2.75, 0], size: 0.4, color: s < 0 ? blue : red, weight: 600 }) }
          text(S, 'SEX DIVISION', { pos: [0, -2.75, 0], size: 0.34, weight: 500 })
          text(S, 'BLUE', { pos: [-3.8, 2.4, 0], size: 0.28, color: blue }); text(S, 'RED', { pos: [3.8, 2.4, 0], size: 0.28, color: red })
          text(S, '+', { pos: [-3.0, 1.6, 0], size: 0.5, color: blue, weight: 600 }); text(S, '+', { pos: [3.0, 1.6, 0], size: 0.5, color: red, weight: 600 })
          return (t) => { a.rotation.y = 0.45 * Math.sin(t * 0.4); b.rotation.y = -0.45 * Math.sin(t * 0.4) }
        } },
      { v: '16', t: 'Fig. 16', camera: [1.2, 1.3, 10.8], note: 'Union: the same two bodies with the arrows turned round. Red and blue converge on one cathode line at each side, with the equator and its zero between.',
        build (S) {
          const red = S.tone(2); const blue = S.tone(6); const pulse = []
          divide(S, -2.2, 2.2, 0.9); zero(S, [0, 0, 0], { size: 0.45 })
          for (const x of [-2.7, 2.7]) {
            S.line([[x, -1.7, 0], [x, 1.7, 0]], { width: 2.2 }); star(S, [x - 0.1, 0, 0], undefined, 0.11); star(S, [x + 0.1, 0, 0], undefined, 0.11)
            cloud(S, 700, [x, 0, 0], [0.8, 0.5, 0.5]); S.box([3.4, 0.5, 0.5], { width: 1.1 }).position.set(x, 0, 0)
            text(S, 'RED', { pos: [x - 0.55, 1.95, 0], size: 0.26, color: red }); text(S, 'BLUE', { pos: [x + 0.6, 1.95, 0], size: 0.26, color: blue })
            for (const s of [-1, 1]) pulse.push([arrowOn(S, [[x + s * 1.6, 0.9 - (s + 1) * 0.3, 0], [x + s * 0.55, 0.9 - (s + 1) * 0.3, 0]], { head: 0.22, width: 2.2, color: s < 0 ? red : blue }), s])
            text(S, 'SEX', { pos: [x - 0.9, -2.3, 0], size: 0.32, weight: 500 }); text(S, 'UNION', { pos: [x + 0.9, -2.3, 0], size: 0.32, weight: 500 })
            arrowOn(S, [[x - 0.45, -2.3, 0], [x - 0.05, -2.3, 0]], { head: 0.16, width: 2 }); arrowOn(S, [[x + 0.45, -2.3, 0], [x + 0.05, -2.3, 0]], { head: 0.16, width: 2 })
          }
          return (t) => pulse.forEach(([a, s], i) => { a.position.x = -s * 0.16 * (0.5 + 0.5 * Math.sin(t * 1.6)) })
        } }
    ]
  },
  'as-17-18': {
    camera: [1.2, 1.0, 13.8],
    target: [0.3, 0, 0],
    note: 'Both drawings show how Russell pictures the interchange between the still Mind and the moving universe. Life is charging and death discharging, and he says death is not a negative life but a return to rest.',
    figs: [
      { v: '17', t: 'Fig. 17', note: 'The sphere of matter at the left, red and blue, with life and death arrows going out and coming in. The lines of force curve round into the nested shells of Mind at the right, which stay still.',
        build (S) {
          const red = S.tone(2); const blue = S.tone(6); const C = [-1.9, 0, 0]; const R = 0.85; const M = 3.4; const dim = S.theme.dim
          const sph = S.globe(R, { lines: 9 }); sph.position.set(...C); S.glow(3.2, { opacity: 0.5 }).position.set(...C)
          dust(S, 1500, (i, rnd, o) => { const y = (rnd() * 2 - 1) * 3.6; o.set(C[0] + gauss(rnd) * (0.3 + 0.08 * Math.abs(y)), y, gauss(rnd) * 0.3); return 0.55 * (1 - Math.abs(y) / 3.9) }, { size: 0.05, opacity: 0.7 })
          text(S, 'LIFE', { pos: [C[0], 0.45, R], size: 0.22, weight: 600, color: S.theme.bg }); text(S, 'N', { pos: [C[0], 0.1, R], size: 0.3, weight: 600, color: S.theme.bg })
          text(S, 'BLUE', { pos: [C[0] - 0.3, -0.25, R], size: 0.17, color: blue }); text(S, 'RED', { pos: [C[0] + 0.3, -0.25, R], size: 0.17, color: red })
          text(S, 'MATTER', { pos: [C[0], -R - 0.25, 0.3], size: 0.3, weight: 500 })
          // the axis of rest, with N and S marks
          S.line([[-5.3, 0, 0], [C[0] - R, 0, 0]], { width: 1.4 })
          text(S, 'LIFE IS BUT MOTION', { pos: [-4.0, 0.95, 0], size: 0.26 }); text(S, 'DEATH IS REST', { pos: [-4.1, -0.95, 0], size: 0.26 })
          arrowOn(S, [[-5.3, 0.4, 0], [-4.6, 0.4, 0]], { color: red, head: 0.2, width: 2 }); text(S, 'N +', { pos: [-4.1, 0.4, 0], size: 0.3, weight: 500 })
          arrowOn(S, [[-3.9, -0.4, 0], [-5.3, -0.4, 0]], { color: blue, head: 0.2, width: 2 }); text(S, 'S −', { pos: [-3.45, -0.4, 0], size: 0.3, weight: 500 })
          for (const sy of [1, -1]) {
            const d = bez([C[0] - 1.0, sy * 0.9], [C[0] - 1.9, sy * 1.9], [C[0] - 2.6, sy * 2.4]); const l = bez([C[0] - 0.7, sy * 0.6], [C[0] - 1.7, sy * 1.3], [C[0] - 2.5, sy * 1.7])
            arrowOn(S, path(30, d), { color: blue, head: 0.22, width: 2.2 }); arrowOn(S, path(30, (u) => l(1 - u)), { color: red, head: 0.22, width: 2.2 })
            text(S, 'DEATH −', { pos: [-4.8, sy * 2.6, 0], size: 0.3, color: blue }); text(S, 'LIFE +', { pos: [-4.7, sy * 1.5, 0], size: 0.3, color: red })
          }
          // lines of force into the shells of Mind
          const streams = []
          for (const sy of [1, -1]) for (const [b, cy, tau] of [[0.8, 3.4, 0.9], [1.3, 2.7, 1.25], [1.75, 2.1, 1.5]]) {
            const c = bez([C[0] + R * Math.cos(b), sy * R * Math.sin(b)], [C[0] + 3.4, sy * cy], [M - 2.3 * Math.cos(tau), sy * 1.5 * Math.sin(tau)]); streams.push(c)
            for (let j = 0; j < 3; j++) { const m = S.group(); m.rotation.x = j * PI / 3; S.line(path(40, c), { parent: m, width: 1, color: dim, opacity: 0.85 }) }
            arrowOn(S, path(8, (u) => c(sy > 0 ? lerp(0.4, 0.52, u) : lerp(0.52, 0.4, u))), { color: sy > 0 ? red : blue, head: 0.2, width: 2 })
          }
          const mind = S.group(); mind.position.x = M
          for (let j = 0; j < 3; j++) { const m = S.group(mind); m.rotation.x = j * PI / 3; [[2.3, 1.5], [1.75, 1.12], [1.2, 0.76], [0.65, 0.4]].forEach(([a, b], q) => S.line(arc(a, 0, TAU, { ry: b }), { parent: m, width: q ? 1.3 : 2, opacity: 0.9 - q * 0.1 })) }
          text(S, 'MIND', { pos: [M, 0, 0], size: 0.5, weight: 600 })
          textOn(S, 'DEATH IS ETERNAL LIFE', (u) => { const a = lerp(0.88, 0.12, u) * PI; return [M + 1.55 * Math.cos(a), 0.95 * Math.sin(a), 0.05] }, { size: 0.26, weight: 500 })
          text(S, 'charging', { pos: [1.4, 2.6, 0], size: 0.3, color: red }); text(S, 'discharging', { pos: [1.4, -2.6, 0], size: 0.3, color: blue })
          const go = S.flow(18, (u, i, o) => { const c = streams[i % 6]((i % 6) < 3 ? u : 1 - u); o.set(c[0], c[1], 0) }, { size: 0.11, speed: 0.07, color: red })
          return (t, dt) => { go.userData.step(dt); sph.rotation.y += dt * 0.25; mind.rotation.x += dt * 0.08 }
        } },
      { v: '18', t: 'Fig. 18', camera: [1.2, 0.8, 10.6], target: [0, 0, 0], note: 'Two spheres at the ends of a Mind shaft, joined by long lens-shaped lines of force. North is the charging direction and south the discharging one, and the centre between them stays still.',
        build (S) {
          const red = S.tone(2); const blue = S.tone(6); const X = 3.7; const R = 0.8; const curves = []; const sp = []
          for (const s of [-1, 1]) {
            const g = S.globe(R, { lines: 9 }); g.position.x = s * X; sp.push(g); S.glow(3, { opacity: 0.5 }).position.x = s * X
            text(S, 'LIFE', { pos: [s * X, 0.3, R], size: 0.2, weight: 600, color: S.theme.bg }); text(S, 'N', { pos: [s * X, -0.08, R], size: 0.3, weight: 600, color: S.theme.bg })
            text(S, '+', { pos: [s * X - 0.52, -0.08, R * 0.8], size: 0.24, color: red, weight: 600 }); text(S, '+', { pos: [s * X + 0.52, -0.08, R * 0.8], size: 0.24, color: red, weight: 600 })
          }
          for (const [k, h] of [0.55, 1.15, 1.75, 2.3].entries()) {
            const c = (q) => (u) => [lerp(-X + R, X - R, u), q * h * Math.sin(PI * u) ** 0.8, 0]
            for (let j = 0; j < 3; j++) for (const q of [1, -1]) { const m = S.group(); m.rotation.x = j * PI / 3; S.line(path(60, c(q)), { parent: m, width: 1.3, opacity: j ? 0.4 : 0.9 }) }
            for (const q of [1, -1]) {
              const f = c(q); const inward = k > 1
              if (q > 0) curves.push(f)
              for (const s of [-1, 1]) arrowOn(S, path(8, (u) => f(s < 0 ? (inward ? lerp(0.1, 0.26, u) : lerp(0.26, 0.1, u)) : (inward ? lerp(0.9, 0.74, u) : lerp(0.74, 0.9, u)))), { color: inward ? red : blue, head: 0.2, width: 2 })
            }
          }
          S.line([[-X + R, 0, 0], [X - R, 0, 0]], { width: 2 }); zero(S, [0, 0, 0], { size: 0.7 })
          S.plane(4.8, 4.8, { opacity: 0.04 }).rotation.y = PI / 2; S.ring(2.3, { width: 1, color: S.theme.dim }).rotation.z = PI / 2
          text(S, 'MIND SHAFT', { pos: [0, -0.62, 0.2], size: 0.24, weight: 500 })
          const along = (str, h, q, at = 0.5) => textOn(S, str, (u) => [lerp(-X + R, X - R, u), q * h * Math.sin(PI * u) ** 0.8 + 0.2, 0.05], { size: 0.2, at })
          along('North is the direction of charging', 2.3, 1); along('South is the direction of discharge', 1.15, 1); along('North is the direction of life', 1.15, -1); along('Discharging electricity divides power', 2.3, -1)
          const go = S.flow(16, (u, i, o) => { const c = curves[i % 4](i % 8 < 4 ? u : 1 - u); o.set(c[0], c[1], 0) }, { size: 0.11, speed: 0.08, color: red })
          return (t, dt) => { go.userData.step(dt); sp.forEach((g, i) => { g.rotation.y += dt * 0.25 * (i ? -1 : 1) }) }
        } }
    ]
  },
  'as-35': {
    camera: [2.2, 2.0, 12.6],
    target: [0, -0.3, 0],
    note: 'Russell says matter is built where rings thrown out from two cathodes meet as anodes. The spirals on the floor are the cathodes, the discs are the rings meeting along the arcs, and the sun at the top is where they collide.',
    build (S) {
      const red = S.tone(2); const blue = S.tone(6); const Y = -2.1; const spin = []; const wheels = []
      S.line([[-4.5, Y, 2], [3.6, Y, 2], [4.5, Y, -2], [-3.6, Y, -2]], { closed: true, width: 1.3, color: S.theme.line })
      S.plane(8.6, 4, { opacity: 0.06 }).rotation.x = PI / 2
      const pts = { L: [[-3.1, Y + 0.05, 0.3], [-3.0, -0.6, 0.2], [-2.0, 0.45, 0], [-0.95, 1.0, 0], [0, 1.3, 0]], R: [[3.1, Y + 0.05, 0.3], [3.0, -0.4, 0.2], [1.9, 0.5, 0], [0.95, 1.0, 0], [0, 1.3, 0]] }
      const rad = [0.95, 0.55, 0.38]
      for (const [s, key] of [[-1, 'L'], [1, 'R']]) {
        const col = s < 0 ? red : blue; const g = S.group(); g.position.set(s * 3.1, Y + 0.02, 0.3)
        for (let k = 1; k <= 5; k++) S.ring(0.4 * k, { parent: g, width: k % 2 ? 1.2 : 1.8, opacity: 0.85 })
        S.line(path(160, (u) => { const a = u * 6 * PI; const r = 0.15 + u * 1.9; return [Math.cos(a) * r * s, 0.02, Math.sin(a) * r] }), { parent: g, width: 1.8, color: col })
        cloud(S, 400, [0, 0.05, 0], [0.8, 0.03, 0.8], { parent: g, color: col, size: 0.04 }); spin.push([g, -s])
        const curve = new THREE.CatmullRomCurve3(pts[key].map((p) => vec(...p)))
        S.line(path(60, (u) => curve.getPoint(u)), { width: 2, opacity: 0.85 })
        pts[key].slice(1, 4).forEach((p, k) => {
          const h = S.group(); h.position.set(...p); const tilt = S.group(h); tilt.rotation.set(0.5, 0, s * 0.35); const w = S.group(tilt)
          ;[1, 0.7, 0.4].forEach((q, j) => S.ring(rad[k] * q, { parent: w, width: j ? 1 : 2, opacity: 0.9 }))
          cloud(S, 280 - k * 60, [0, 0, 0], [rad[k] * 0.45, 0.03, rad[k] * 0.45], { parent: w, size: 0.04 }); wheels.push([w, s])
        })
        S.add(S.flow(14, (u, i, o) => o.copy(curve.getPoint(u)), { size: 0.12, speed: 0.07, color: col, seed: s }))
      }
      const sun = S.sun(0.28); sun.position.set(0, 1.3, 0)
      // the fan of rays from the foot to the arc of rings
      const arcCurve = new THREE.CatmullRomCurve3([...pts.L.slice(1, 4), vec(0, 1.3, 0), ...pts.R.slice(1, 4).reverse()].map((p) => (p.isVector3 ? p : vec(...p))))
      const apex = [0, Y + 0.05, 0.3]; const tips = path(14, (u) => arcCurve.getPoint(u).toArray())
      S.segments(tips.flatMap((p) => [apex, p]), { width: 1, opacity: 0.7 })
      tips.forEach((p, i) => { if (i < 14 && i % 2 === 0) fill(S, [[0, Y + 0.05], [p[0], p[1]], [tips[i + 1][0], tips[i + 1][1]]], { opacity: 0.07 }) })
      return (t, dt) => { for (const [g, s] of spin) g.rotation.y += dt * 0.3 * s; for (const [w, s] of wheels) w.rotation.y += dt * 0.6 * s; sun.scale.setScalar(1 + 0.1 * Math.sin(t * 1.5)) }
    }
  },
  'as-46': {
    camera: [2, 1.8, 12.6],
    target: [-0.2, -0.2, 0],
    note: 'Russell uses four ordinary machines to show how a body turns about a still centre. A top, an orbit and a wheel all stay true while their pivot holds, and wobble when the axis leans or sits off the centre of mass. The see-saw balances about one still fulcrum.',
    figs: [
      { v: 'A', t: 'A: the top', note: 'A: a top spinning upright. A1: its axis leans and the spin sweeps a cone. A2: the lean is wider and the sweep slower. The dotted cone is the path of the axis tip.',
        build (S) {
          const H = 1.8; const r = 0.75; const tops = []
          // A is one upright top; A1 and A2 are several tilted tops sharing the apex, fanned round the upright one
          ;[[-4.3, 0, 0, 0, 'A'], [-1.2, 0.5, 5, 0.3, 'A1'], [2.6, 0.85, 7, 0.2, 'A2']].forEach(([x, tilt, n, sweep, name]) => {
            const g = S.group(); g.position.set(x, -1.5, 0); const prec = S.group(g)
            for (let k = 0; k <= n; k++) {
              const lean = S.group(prec); const up = k === 0
              lean.rotation.y = up ? 0 : (k - 1) / n * TAU; const tl = S.group(lean); tl.rotation.z = up ? 0 : tilt; const sp = S.group(tl)
              cone(S, { apex: [0, 0, 0], base: [0, H, 0], r, rays: up ? 14 : 8, rings: 0, parent: sp, ...(up ? {} : { opacity: 0.6 }) })
              S.ring(r, { parent: sp, width: up ? 2.6 : 2, dashed: up, dash: 0.3, gap: 0.2 }).position.y = H
              if (up) S.annulus(0, r, { opacity: 0.1, parent: sp }).position.y = H
              S.line([[0, -0.3, 0], [0, H * 1.25, 0]], { parent: tl, dashed: true, width: 1.1, color: S.theme.dim })
              if (up) tops.push([sp, 3.5])
            }
            if (tilt) {
              const hy = H * Math.cos(tilt); const tr = H * Math.sin(tilt)
              S.ring(tr, { parent: g, dashed: true, width: 1.3, color: S.theme.dim }).position.y = hy
              S.ring(tr + r, { parent: g, dashed: true, width: 1.1, color: S.theme.dim }).position.y = hy
              arrowOn(S, path(24, (u) => { const a = lerp(0.2, 0.7, u) * PI; return [Math.cos(a) * (tr + r) * 1.1, hy, Math.sin(a) * (tr + r) * 1.1] }), { parent: g, head: 0.2, width: 1.8, color: S.tone(2) })
            }
            text(S, name, { pos: [x, -2.3, 0], size: 0.45, weight: 600 }); tops.push([prec, sweep])
          })
          return (t, dt) => tops.forEach(([p, w]) => { p.rotation.y += dt * w })
        } },
      { v: 'B', t: 'B: the orbit', camera: [2, 2.5, 13.4], target: [0, 0, 0], note: 'B: the earth at the centre of a level orbit with a small body circling it. B1: the orbit plane is tilted. B2: it is tilted further and its tilt slowly turns round.',
        build (S) {
          const mk = []
          ;[[-4.2, 0, 0, 'B'], [-0.4, 0.5, 0, 'B1'], [3.6, 0.8, 0.35, 'B2']].forEach(([x, tilt, sweep, name], q) => {
            const g = S.group(); g.position.set(x, 0, 0); const prec = S.group(g); const lean = S.group(prec); lean.rotation.z = tilt
            const ball = S.globe(0.6, { lines: 9, parent: lean }); S.line([[0, -1.0, 0], [0, 1.0, 0]], { parent: lean, width: 1.6 })
            S.ring(1.8, { parent: lean, width: 2.2 })
            const e = S.group(lean); S.globe(0.2, { lines: 5, parent: e }); S.line([[0, -0.38, 0], [0, 0.38, 0]], { parent: e, width: 1.4 })
            text(S, name, { pos: [x, -2.4, 0], size: 0.45, weight: 600 }); mk.push({ prec, e, ball, sweep, a: q * 2 })
          })
          return (t, dt) => mk.forEach((m) => { m.a += dt * 0.6; m.e.position.set(Math.cos(m.a) * 1.8, 0, Math.sin(m.a) * 1.8); m.ball.rotation.y += dt * 0.5; m.prec.rotation.y += dt * m.sweep })
        } },
      { v: 'C', t: 'C: the wheel', camera: [2, 3.2, 11.4], target: [0, 0, 0], note: 'C: a wheel turning true on a shaft through its centre. C1: the shaft is off the centre, so the wheel swings round it, shown with the dashed circle its centre follows.',
        build (S) {
          const hubs = []
          ;[[-3.0, 0, 'C'], [2.3, 0.6, 'C1']].forEach(([x, e, name]) => {
            const g = S.group(); g.position.set(x, -0.4, 0); S.line([[0, -1.2, 0], [0, 1.7, 0]], { parent: g, width: 2 })
            const hub = S.group(g); const w = S.group(hub); w.position.x = e
            S.ring(1.5, { parent: w, width: 2.8 }); S.ring(1.32, { parent: w, width: 1, opacity: 0.6 }); S.annulus(0, 1.5, { opacity: 0.08, parent: w })
            S.segments(path(7, (u) => u).flatMap((u) => [[Math.cos(u * PI) * 1.5, 0, Math.sin(u * PI) * 1.5], [-Math.cos(u * PI) * 1.5, 0, -Math.sin(u * PI) * 1.5]]), { parent: w, width: 1, opacity: 0.8 })
            S.solid(new THREE.SphereGeometry(0.1, 12, 10), { parent: w })
            if (e) { S.ring(e, { parent: g, dashed: true, width: 1.3, color: S.theme.dim }); S.ring(1.5 + e, { parent: g, dashed: true, width: 1.1, color: S.theme.dim }); S.ring(1.5, { parent: g, dashed: true, width: 1.1, color: S.theme.dim }).position.x = -e; S.solid(new THREE.SphereGeometry(0.1, 12, 10), { color: S.tone(2), parent: g }) }
            text(S, name, { pos: [x, -2.3, 0], size: 0.45, weight: 600 }); hubs.push(hub)
          })
          return (t, dt) => hubs.forEach((h, i) => { h.rotation.y += dt * (i ? 0.9 : 1.4) })
        } },
      { v: 'D', t: 'D: the see-saw', camera: [3, 4.2, 9.6], target: [0, -0.6, 0], note: 'D: a plank tilting on a fulcrum, with a figure at each end. The plank also swings round, so each end traces one of the circles drawn on the ground.',
        build (S) {
          const dim = S.theme.dim; const gr = S.group(); gr.position.y = -1.6
          S.ring(3.3, { parent: gr, dashed: true, width: 1.3, color: dim }); S.ring(2.7, { parent: gr, width: 1.8 })
          for (const x of [-1.3, 1.3]) { S.ring(1.1, { parent: gr, width: 1.4 }).position.x = x; S.ring(0.08, { parent: gr, width: 6 }).position.x = x }
          S.ring(0.5, { parent: gr, width: 1.2, color: dim })
          S.solid(new THREE.ConeGeometry(0.55, 1.5, 28), { parent: gr }).position.y = 0.75
          const turn = S.group(); turn.position.y = 0.0; const plank = S.group(turn)
          arrowOn(S, [[-2.7, 0, 0], [2.7, 0, 0]], { parent: plank, both: true, width: 3.2, head: 0.3 })
          person(S, { h: 0.9, pos: [-2.4, 0.05, 0], parent: plank }); person(S, { h: 0.7, pos: [2.4, 0.05, 0], parent: plank, reach: -1 })
          text(S, 'D', { pos: [-3.3, -1.6, 1.5], size: 0.45, weight: 600 })
          return (t, dt) => { turn.rotation.y += dt * 0.25; plank.rotation.z = 0.32 * Math.sin(t * 0.8) }
        } }
    ]
  },
  'as-49-50': {
    camera: [1.6, 1.2, 12.6],
    target: [0.2, 0, 0],
    note: 'Russell draws each thought-ring as motion round a still Mind source, and says the same ring is a slice of an electric current. As the ring shrinks it turns faster and denser, which he reads as more life, more heat and more potential.',
    figs: [
      { v: '49', t: 'Fig. 49', note: 'A: a thought-ring round the Mind source. B: a slice of a current, with the source at rest in the middle. C: a cable made of many such rings, with a large hole of non-motion within.',
        build (S) {
          const red = S.tone(2); const blue = S.tone(6); const spins = []
          for (const [x, sense, name, hub, word] of [[-3.6, 1, 'A', 'MIND', 'motion'], [0, -1, 'B', 'REST', 'motion']]) {
            const g = S.group(); g.position.set(x, 0.2, 0); g.rotation.y = 0.3; spins.push([thought(S, 1.35, { sense, arms: 4, parent: g }), sense])
            zero(S, [x, 0.2, 0.05], { size: 0.45 }); text(S, hub, { pos: [x, 0.65, 0.1], size: 0.2, weight: 500 })
            arcText(S, word, { a: PI / 2, r: 1.75, c: [x, 0.2, 0], span: 1.1, size: 0.22 }); arcText(S, name === 'A' ? 'Thought-ring' : 'Electric current', { a: -PI / 2, r: 1.75, c: [x, 0.2, 0], under: true, span: 1.5, size: 0.22 })
            text(S, name, { pos: [x - 1.5, -1.7, 0], size: 0.5, weight: 600 })
            arrowOn(S, arc(1.55, 0.25 * PI, 0.0, { c: [x, 0.2, 0], n: 20 }), { color: sense > 0 ? red : blue, head: 0.2, width: 2 })
          }
          text(S, 'Energy source', { pos: [-3.6, -0.3, 0.1], size: 0.17 })
          const cab = S.group(); cab.position.set(3.5, 0.2, -0.5); cab.scale.setScalar(0.85); cab.rotation.y = -0.85
          for (let k = 0; k < 7; k++) { S.line(arc(1.3, 0, TAU, { c: [0, 0, k * 0.45 - 1.35], n: 64 }), { parent: cab, width: 2 }); S.line(arc(0.95, 0, TAU, { c: [0, 0, k * 0.45 - 1.35], n: 64 }), { parent: cab, width: 1, opacity: 0.6 }) }
          zero(S, [3.0, 0.2, 0.6], { size: 0.4 })
          const cur = S.flow(14, (u, i, o) => { const a = i * 0.7 + u * 3; o.set(Math.cos(a) * 1.4, Math.sin(a) * 1.4, lerp(-1.4, 1.6, u)) }, { parent: cab, size: 0.12, speed: 0.1, color: red })
          text(S, 'C', { pos: [2.3, -1.7, 0], size: 0.5, weight: 600 }); text(S, 'Electric current', { pos: [4.0, -1.7, 0], size: 0.22 })
          return (t, dt) => { cur.userData.step(dt); spins.forEach(([s, k]) => { s.rotation.z += dt * 0.5 * k }) }
        } },
      { v: '50', t: 'Fig. 50', camera: [1.8, 1.0, 12.6], target: [0, -0.8, 0], note: 'Four rings from slow and wide (A) to fast and dense (D), each turning faster as it shrinks. Along the bottom, the arrows read left to right for the processes of life and right to left for those of death.',
        build (S) {
          const red = S.tone(2); const blue = S.tone(6); const spins = []
          ;[[-3.4, 1.45, 3, 'A', -1.2], [-0.7, 0.95, 5, 'B', -0.4], [1.4, 0.6, 7, 'C', 0.4], [3.1, 0.4, 10, 'D', 1.2]].forEach(([x, r, arms, name, z]) => {
            const g = S.group(); g.position.set(x, 0.4, z); g.rotation.y = -0.4
            spins.push([thought(S, r, { sense: 1, arms, parent: g }), 0.3 * (1.45 / r) ** 1.6]); zero(S, [0, 0, 0.05], { size: Math.max(0.18, r * 0.32), parent: g })
            text(S, name, { pos: [x, -1.45, z], size: 0.45, weight: 600 })
          })
          text(S, 'SLOW', { pos: [-3.4, 2.1, -1.2], size: 0.24 }); text(S, 'ENERGY SOURCE', { pos: [-3.4, -0.35, -1.1], size: 0.14 })
          text(S, 'Faster, more frequencies', { pos: [-0.7, 1.75, -0.4], size: 0.2 }); text(S, 'Faster, hotter', { pos: [1.4, 1.45, 0.4], size: 0.2 }); text(S, 'Faster, more dense', { pos: [3.1, 1.3, 1.2], size: 0.2 })
          const rows = [['Mind concentration: greater thought power', 1, 3.1], ['Mind decentration: less thought power', -1, 2.65], ['Electric compression increases potential', 1, -2.2], ['Electric expansion lowers potential', -1, -2.65], ['More vitality, life, growth, polarity', 1, -3.1], ['Death, decay, depolarization', -1, -3.55], ['Generoactivity: Nature’s life process', 1, -4.0], ['Radioactivity: Nature’s death process', -1, -4.45]]
          for (const [str, d, y] of rows) { arrowOn(S, [[-4.8 * d, y, 0], [4.8 * d, y, 0]], { color: d > 0 ? red : blue, head: 0.2, width: 2 }); text(S, str, { pos: [0, y + 0.2, 0], size: 0.2 }) }
          return (t, dt) => spins.forEach(([s, w]) => { s.rotation.z += dt * w })
        } }
    ]
  },
  'as-56-57': {
    camera: [3, 1.6, 12.4],
    target: [0, 0, 0],
    note: 'Russell says every action meets an equal reaction, so a thrown stone makes expanding rings while the stone itself moves in along its shaft. Rings and shaft are the two halves of one wave, and he reads them as the loops and the cathode of an electric current.',
    figs: [
      { v: '56', t: 'Fig. 56', note: 'A stone dropped in water. Two cones draw in toward the point of impact, red above and blue below, and the rings spread out from the plane between them.',
        build (S) {
          const red = S.tone(2); const blue = S.tone(6); const L = 3.0; const r = 1.05; const g = S.group(); g.rotation.z = 0.1
          cone(S, { apex: [0, 0, 0], base: [0, L, 0], r, rays: 18, rings: 6, color: red, parent: g }); cone(S, { apex: [0, 0, 0], base: [0, -L, 0], r, rays: 18, rings: 6, color: blue, parent: g })
          const rip = ripples(S, g, 8, 2.8)
          S.line(path(60, (u) => [0.3 * Math.sin(u * TAU * 1.3), lerp(-L - 0.3, L + 0.3, u), 0]), { parent: g, width: 1.8, dashed: true })
          const up = S.flow(14, (u, i, o) => { const a = i * 2.4 + u * 5; o.set(Math.cos(a) * r * (1 - u), L * (1 - u), Math.sin(a) * r * (1 - u)) }, { parent: g, size: 0.1, speed: 0.07, color: red })
          const dn = S.flow(14, (u, i, o) => { const a = i * 2.4 + u * 5; o.set(Math.cos(a) * r * (1 - u), -L * (1 - u), Math.sin(a) * r * (1 - u)) }, { parent: g, size: 0.1, speed: 0.07, color: blue })
          flat(S, 'CENTRIPETAL', { pos: [-1.6, 1.9, 0], rot: [0, 0, PI / 2], size: 0.26, color: red, parent: g, spacing: 0.1 }); flat(S, 'GRAVITY SHAFT', { pos: [0.2, -1.9, 0], rot: [0, 0, PI / 2], size: 0.2, parent: g, spacing: 0.1 })
          text(S, 'RED', { pos: [-3.2, 2.7, 0], size: 0.3, color: red }); text(S, 'BLUE', { pos: [-3.2, -2.7, 0], size: 0.3, color: blue })
          text(S, 'CENTRIFUGAL', { pos: [-3.1, 0.3, 0], size: 0.24 }); text(S, 'DEATH', { pos: [2.5, -0.5, 0.3], size: 0.22, color: blue }); arrowOn(S, [[1.4, -0.25, 0.3], [2.7, -0.25, 0.3]], { color: blue, head: 0.2, width: 2 })
          text(S, 'LIFE', { pos: [1.8, 2.5, 0], size: 0.24, color: red }); arrowOn(S, [[1.3, 2.2, 0], [0.9, 1.3, 0]], { color: red, head: 0.2, width: 2 })
          text(S, 'center of gravity', { pos: [2.5, 0.65, 0], size: 0.2 }); S.line([[0.15, 0.05, 0], [1.5, 0.5, 0]], { width: 1 })
          return (t, dt) => { rip(t); up.userData.step(dt); dn.userData.step(dt) }
        } },
      { v: '57', t: 'Fig. 57', camera: [2.6, 1.6, 10.2], note: 'The same drawing turned on its side as one gravity shaft. Blue and red cones meet at the middle, where the rings spread from the centre of gravity.',
        build (S) {
          const red = S.tone(2); const blue = S.tone(6); const L = 3.7; const r = 1.2
          cone(S, { apex: [-0.25, 0, 0], base: [-L, 0, 0], r, rays: 18, rings: 6, color: blue }); cone(S, { apex: [0.25, 0, 0], base: [L, 0, 0], r, rays: 18, rings: 6, color: red })
          const d = S.group(); d.rotation.z = PI / 2; const rip = ripples(S, d, 7, 1.8)
          S.line([[-L - 0.3, 0, 0], [L + 0.3, 0, 0]], { width: 2 })
          S.line(path(60, (u) => [Math.sin(u * TAU) * 0.4, Math.sin(u * 2 * TAU) * 0.18, 0.1]), { width: 2.2 }); S.line(path(60, (u) => [Math.sin(u * TAU) * 0.4, -Math.sin(u * 2 * TAU) * 0.18, 0.1]), { width: 1.4 })
          const fl = (s, col) => S.flow(14, (u, i, o) => { const a = i * 2.4 + u * 5; const k = 1 - u; o.set(s * (0.3 + (L - 0.3) * k), Math.cos(a) * r * k, Math.sin(a) * r * k) }, { size: 0.1, speed: 0.07, color: col })
          const a = fl(-1, blue); const b = fl(1, red)
          flat(S, 'GRAVITY SHAFT', { pos: [-2.3, 0.2, 0.1], size: 0.26, spacing: 0.1 }); flat(S, 'GRAVITY SHAFT', { pos: [2.3, 0.2, 0.1], size: 0.26, spacing: 0.1 })
          text(S, 'POLARIZATION', { pos: [-2.9, 1.95, 0], size: 0.2 }); arrowOn(S, [[-3.7, 1.55, 0], [-2.1, 1.1, 0]], { head: 0.2, width: 1.8 })
          text(S, 'CHARGE', { pos: [3.0, 1.95, 0], size: 0.2 }); arrowOn(S, [[3.7, 1.55, 0], [2.1, 1.1, 0]], { head: 0.2, width: 1.8 })
          text(S, 'MULTIPLIED SPEED', { pos: [-2.7, -1.9, 0], size: 0.2 }); text(S, 'MULTIPLIED POTENTIAL', { pos: [2.8, -1.9, 0], size: 0.2 })
          text(S, 'center of gravity', { pos: [0, 2.2, 0], size: 0.2 }); text(S, 'DISCHARGE', { pos: [0, -2.2, 0], size: 0.2 })
          text(S, 'BLUE', { pos: [-3.0, -2.7, 0], size: 0.3, color: blue }); text(S, 'MOTHER', { pos: [-3.0, -3.1, 0], size: 0.2 }); text(S, 'RED', { pos: [3.0, -2.7, 0], size: 0.3, color: red }); text(S, 'FATHER', { pos: [3.0, -3.1, 0], size: 0.2 })
          return (t, dt) => { rip(t); a.userData.step(dt); b.userData.step(dt) }
        } }
    ]
  }
}
