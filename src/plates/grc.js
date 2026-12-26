// The Russell Genero-Radiative Concept (1930): all numbered figures (Figs. 1–16)
// and the p. 52 polarized pith-ball diagrams.
import { TAU, lerp, vec, THREE, path, arc, text, flat, arcText, tag, border, arrowOn, zero, dust, random } from './kit.js'

const PI = Math.PI
const pol = (r, a, z = 0) => [Math.cos(a) * r, Math.sin(a) * r, z]

export default {
  // ---- Figs. 1–2 (p. 5): The Solar Gravitational Experiment
  'gr-1-2': {
    look: 'paper',
    note: 'Russell’s tabletop solar system: a large bar magnet hung from a crank acts as the sun while smaller bar magnets hang on long threads around it, settling into equilibrium distances by density rather than falling into the centre.',
    figs: [
      {
        v: '1', t: 'Fig. 1 (Side view)', camera: [1.8, 1.4, 10.6],
        note: 'Side view of the hanging bar magnets. All south poles face up; the densest bars settle nearest the central sun magnet while smaller needles hover beside larger bars like moons.',
        build (S) {
          const red = S.tone(2); const blue = S.tone(6)
          // Central sun magnet + crank handle
          S.line([[0, 2.5, 0], [0, 0.7, 0]], { width: 1.4 })
          S.line([[0, 2.5, 0], [0.55, 2.5, 0], [0.55, 2.85, 0]], { width: 2.2 })
          const sun = S.solid(new THREE.BoxGeometry(0.42, 1.4, 0.42), { color: S.theme.ink })
          flat(S, 'S', { pos: [0, 0.92, 0.25], size: 0.22, weight: 700, color: blue })
          flat(S, 'N', { pos: [0, -0.92, 0.25], size: 0.22, weight: 700, color: red })
          // Hanging planet magnets & small moon needles
          const bars = [
            [-3.3, 0.12, 0.65, 0.2], [-2.4, 0.16, 0.85, -0.4], [-1.75, 0.14, 0.75, 0.5], [-1.15, 0.18, 0.95, -0.2],
            [1.1, 0.2, 1.0, 0.3], [1.85, 0.15, 0.8, -0.35], [2.6, 0.14, 0.75, 0.25], [3.4, 0.1, 0.55, -0.2]
          ]
          const objs = bars.map(([x, w, h, z], i) => {
            const g = S.group(); g.position.set(x, 0, z)
            S.line([[0, 2.4, 0], [0, h / 2, 0]], { width: 1.0, color: S.theme.dim, parent: g })
            S.solid(new THREE.BoxGeometry(w, h, w), { color: i % 2 ? red : S.theme.ink, parent: g })
            return { g, x, z, ph: i }
          })
          return (t) => {
            sun.rotation.y = t * 0.8
            objs.forEach((o) => { o.g.position.x = o.x + 0.06 * Math.sin(t * 1.4 + o.ph); o.g.rotation.z = 0.04 * Math.cos(t * 1.2 + o.ph) })
          }
        }
      },
      {
        v: '2', t: 'Fig. 2 (Top view)', camera: [0.6, 1.8, 10.2],
        note: 'Top view of the same magnetic experiment: the central sun magnet and its orbiting smaller magnets spaced across concentric equilibrium orbits.',
        build (S) {
          const g = S.group()
          S.globe(0.95, { lines: 9, parent: g })
          flat(S, 'S', { pos: [0.7, 0.95, 0.2], size: 0.24, weight: 700, color: S.tone(6), parent: g })
          flat(S, 'N', { pos: [-0.3, -1.15, 0.2], size: 0.24, weight: 700, color: S.tone(2), parent: g })
          const sats = [
            { r: 1.75, sz: 0.2, a: 2.8, sp: 0.7 }, { r: 2.45, sz: 0.34, a: 3.3, sp: 0.48 },
            { r: 3.15, sz: 0.18, a: 0.2, sp: 0.36 }, { r: 3.75, sz: 0.26, a: 2.95, sp: 0.26 }
          ].map((s) => {
            S.line(arc(s.r, 0, TAU, { n: 80 }), { width: 1.0, dashed: true, color: S.theme.line, parent: g })
            const m = S.globe(s.sz, { lines: 7, color: S.tone(2), parent: g })
            return { ...s, m }
          })
          return (t) => sats.forEach((s) => { const a = s.a + t * s.sp; s.m.position.set(Math.cos(a) * s.r, Math.sin(a) * s.r, 0) })
        }
      }
    ]
  },

  // ---- Figs. 3–4 (p. 8): Convergence of Gravitation vs Divergence of Radiation
  'gr-3-4': {
    look: 'paper',
    camera: [1.6, 1.4, 10.6],
    note: 'Figure 3 shows electric gravitation as arrows converging toward a single centre; Figure 4 shows magnetic radiation as arrows diverging outward into space. Russell treats them as opposite halves of one transformer.',
    build (S) {
      const red = S.tone(2); const blue = S.tone(6)
      for (const [cx, inward, lbl, col] of [[-2.35, true, 'FIGURE 3 · GRAVITATION (+)', red], [2.35, false, 'FIGURE 4 · RADIATION (−)', blue]]) {
        const g = S.group(); g.position.x = cx
        S.line(arc(1.55, 0, TAU, { n: 72 }), { width: 2.2, parent: g })
        S.ring(1.55, { width: 1.1, color: S.theme.line, parent: g })
        for (let i = 0; i < 12; i++) {
          const a = (i * TAU) / 12; const z = Math.sin(i * 2.1) * 0.45
          const pOut = vec(Math.cos(a) * 2.15, Math.sin(a) * 2.15, z)
          const pIn = vec(Math.cos(a) * 0.35, Math.sin(a) * 0.35, z * 0.2)
          arrowOn(S, inward ? [pOut, pIn] : [pIn, pOut], { width: 1.9, head: 0.19, color: col, parent: g })
        }
        flat(S, lbl, { pos: [0, -2.55, 0], size: 0.22, weight: 700, color: col, parent: g })
      }
    }
  },

  // ---- Fig. 5 (p. 10): The Solenoid Room (1000 cu ft to 1 cu ft)
  'gr-5': {
    look: 'paper',
    camera: [3.2, 2.2, 10.4],
    note: [
      'A room of 1,000 cubic feet of equal air pressure with a 1-cubic-foot tank at its centre. Russell compares pumping all the room’s air into the small cube to nature stepping up energy electrically into high-pressure solid matter.',
      'Slide Compression to draw the ambient pressure inward into the central cube.'
    ],
    controls: [{ k: 'comp', type: 'range', label: 'Compression', min: 0, max: 100, step: 1, value: 55, unit: '%', ends: ['Equalized', 'Compressed'] }],
    build (S) {
      const C = 2.6
      S.box(2 * C, { width: 2.0 })
      const tank = S.group()
      S.box(0.85, { width: 2.4, color: S.tone(2), parent: tank })
      S.solid(new THREE.BoxGeometry(0.82, 0.82, 0.82), { color: S.tone(2), opacity: 0.22, parent: tank })
      const corners = []
      for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) corners.push(vec(x * C, y * C, z * C))
      S.segments(corners.flatMap((c) => [c, c.clone().multiplyScalar(0.18)]), { width: 1.0, dashed: true, color: S.theme.dim })
      const pts = dust(S, 700, (i, rnd, o) => {
        o.set((rnd() - 0.5) * 4.8, (rnd() - 0.5) * 4.8, (rnd() - 0.5) * 4.8); return 0.7
      }, { size: 0.08, color: S.tone(2), seed: 5 })
      const base = pts.geometry.attributes.position.array.slice()
      flat(S, '1,000 CU. FT. EQUILIBRIUM ROOM → 1 CU. FT. TANK', { pos: [0, -3.15, 0], size: 0.22, weight: 600 })
      let tgt = 0.55; let cur = 0.55; let shown = -1
      const apply = (c) => {
        const pos = pts.geometry.attributes.position
        const s = lerp(1, 0.16, c)
        for (let i = 0; i < pos.count; i++) pos.setXYZ(i, base[i * 3] * s, base[i * 3 + 1] * s, base[i * 3 + 2] * s)
        pos.needsUpdate = true
      }
      apply(cur); shown = cur
      return {
        set (k, v) { if (k === 'comp') tgt = v / 100 },
        update (t, dt) { cur = S.ease(cur, tgt, dt, 5); if (Math.abs(cur - tgt) < 0.002) cur = tgt; if (cur !== shown) { shown = cur; apply(cur) } }
      }
    }
  },

  // ---- Figs. 6–8 (p. 15): Deflection of Force into Waves and Spirals
  'gr-6-8': {
    look: 'paper',
    note: 'Three linked figures on page 15 of The Russell Genero-Radiative Concept showing why Russell says straight-line action deflects into waves and spirals.',
    figs: [
      {
        v: '6', t: 'Fig. 6 (Wave deflection)', camera: [1.4, 1.4, 12.2],
        note: 'Opposing pull and thrust accumulate resistance at 90 degrees, deflecting a straight line into a sine wave passing through a low-pressure zero.',
        build (S) {
          const red = S.tone(2); const blue = S.tone(6)
          S.line([[-4.2, 0, 0], [4.2, 0, 0]], { width: 1.6 })
          arrowOn(S, [[-3.8, 1.9, 0], [3.8, 1.9, 0]], { width: 2.0, head: 0.2, color: red })
          arrowOn(S, [[3.8, 1.45, 0], [-3.8, 1.45, 0]], { width: 2.0, head: 0.2, color: blue })
          flat(S, 'PULL · DIRECTION OF ACTION', { pos: [0, 2.22, 0], size: 0.2, color: red })
          flat(S, 'THRUST · REACTION AT 180°', { pos: [0, 1.15, 0], size: 0.2, color: blue })
          const w = (u) => vec(lerp(-3.8, 3.8, u), Math.sin((u - 0.5) * PI) * 1.45, Math.sin(u * TAU) * 0.35)
          S.line(path(80, w), { width: 3.0, color: S.theme.ink })
          // Dotted vertical resistance arrows between axis and wave
          for (let i = 1; i < 16; i++) {
            const u = i / 16; if (Math.abs(u - 0.5) < 0.05) continue
            const p = w(u)
            S.line([[p.x, 0, 0], [p.x, p.y, p.z]], { width: 1.1, dashed: true, color: p.y > 0 ? red : blue })
          }
          zero(S, [0, 0, 0.1], { size: 0.42 })
          text(S, '0 Low', { pos: [0.55, -0.35, 0], size: 0.22 })
          text(S, 'High +', { pos: [3.95, 1.55, 0], size: 0.22, color: red })
          text(S, 'High +', { pos: [-3.95, -1.55, 0], size: 0.22, color: blue })
        }
      },
      {
        v: '7', t: 'Fig. 7 (Tangential pull & thrust)', camera: [1.6, 1.4, 10.6],
        note: 'Tangential gravitational pull winds inward while radiative thrust pushes outward, producing rotation on an axis.',
        build (S) {
          const red = S.tone(2); const blue = S.tone(6)
          const g = S.group()
          S.line(path(300, (u) => pol(0.15 + 1.55 * u, -u * 5 * TAU, 0.35 * (1 - u))), { width: 2.2, color: S.theme.ink, parent: g })
          const R = 2.45
          arrowOn(S, path(60, (u) => pol(R, lerp(2.05, 4.75, u))), { width: 3.2, head: 0.28, color: red, parent: g })
          arrowOn(S, path(60, (u) => pol(R, lerp(4.75, 1.85 + TAU, u))), { width: 2.4, head: 0.24, dashed: true, color: blue, parent: g })
          arcText(S, 'THE ATTRACTIVE PULL OF GRAVITATION', { r: R + 0.35, a: PI * 1.15, span: 1.9, under: true, size: 0.22, weight: 700, color: red })
          arcText(S, 'THE REPELLENT THRUST OF RADIATION', { r: R + 0.35, a: -PI * 0.25, span: 1.9, under: true, size: 0.22, weight: 700, color: blue })
          return (t, dt) => { g.rotation.z -= dt * 0.2 }
        }
      },
      {
        v: '8', t: 'Fig. 8 (Spiral pressure gradient)', camera: [1.8, 1.4, 11.2],
        note: 'Every point in the universe sits inside an opening radiative spiral and a closing gravitational spiral.',
        build (S) {
          const red = S.tone(2); const blue = S.tone(6); const R = 2.5
          const sp = (s, a0) => (u) => pol(R * (0.04 + 0.96 * u), a0 + s * u * 5 * TAU, -0.8 * (1 - u) ** 2)
          for (const a0 of [0, PI]) S.line(path(360, sp(-1, a0)), { width: 2.2, color: red })
          for (const a0 of [PI / 2, 1.5 * PI]) S.line(path(360, sp(-1, a0)), { width: 1.3, dashed: true, color: blue })
          border(S, 7.6, 7.2, { z: -0.2 })
          flat(S, 'ALL DIRECTION IS CURVED — ALL MOTION IS SPIRAL', { pos: [0, 3.85, 0], size: 0.25, weight: 700 })
          text(S, 'CHARGING +', { pos: [-3.1, -0.9, 0], size: 0.22, color: red })
          text(S, 'DISCHARGING −', { pos: [3.1, 1.1, 0], size: 0.22, color: blue })
          const fl = S.flow(40, (u, i, o) => { const p = sp(-1, (i % 2) * PI)(i % 4 < 2 ? 1 - u : u); o.set(p[0], p[1], p[2]) }, { size: 0.1, speed: 0.06, color: S.tone(4) })
          return (t, dt) => fl.userData.step(dt)
        }
      }
    ]
  },

  // ---- Fig. 9 (p. 16): Nature's Method of Exchanging Time for Power
  'gr-9': {
    look: 'paper',
    camera: [1.8, 2.0, 12.2],
    note: 'A dense core rotates slowly and revolves fast; an expanded equatorial disc rotates fast and revolves slowly. Russell calls this Nature’s exchange of time for power.',
    build (S) {
      const red = S.tone(2); const blue = S.tone(6)
      const g = S.group()
      const core = S.globe(1.15, { lines: 9, color: red, parent: g }); core.scale.set(1.15, 0.72, 1.15)
      flat(S, 'N', { pos: [0, 0.15, 1.35], size: 0.44, weight: 700, color: red, parent: g })
      for (const r of [1.6, 2.15, 2.75, 3.35]) S.ring(r, { width: r === 3.35 ? 2.2 : 1.2, color: blue, parent: g })
      arrowOn(S, [[-3.35, 0, 0], [-4.35, 0, 0]], { width: 2.2, head: 0.22, color: blue, parent: g })
      arrowOn(S, [[3.35, 0, 0], [4.35, 0, 0]], { width: 2.2, head: 0.22, color: blue, parent: g })
      text(S, 'S', { pos: [-4.6, 0, 0], size: 0.32, weight: 700, color: blue })
      text(S, 'S', { pos: [4.6, 0, 0], size: 0.32, weight: 700, color: blue })
      flat(S, 'NATURE’S METHOD OF EXCHANGING TIME FOR POWER', { pos: [0, 2.65, 0], size: 0.24, weight: 700 })
      text(S, 'GREATER VOLUME · LESS DENSITY\nFAST ROTATION · SLOW REVOLUTION', { pos: [0, -2.05, 0], size: 0.22, color: blue })
      text(S, 'LESS VOLUME · GREATER DENSITY', { pos: [0, 1.65, 0], size: 0.2, color: red })
      return (t, dt) => { g.rotation.y += dt * 0.35 }
    }
  },

  // ---- Fig. 10 (p. 21): Earth, Moon & Spatial Bar Magnet
  'gr-10': {
    look: 'paper',
    camera: [1.4, 1.2, 12.2],
    note: [
      'Russell argues that the Earth and Moon are linked by an invisible polarized spatial bar magnet, balancing around a mutual gravitative centre and a mutual radiative centre.',
      'Below, the line A–B shows the equatorial plane of disintegrative tides that flatten planets over time.'
    ],
    build (S) {
      const red = S.tone(2); const blue = S.tone(6)
      // Upper diagram: Earth, bar magnet, Moon
      const yU = 1.65
      const earth = S.globe(1.25, { lines: 11 }); earth.position.set(-2.35, yU, 0)
      const moon = S.globe(0.45, { lines: 7 }); moon.position.set(3.25, yU, 0)
      flat(S, 'EARTH', { pos: [-2.35, yU + 1.55, 0], size: 0.24, weight: 700 })
      flat(S, 'MOON', { pos: [3.25, yU + 0.8, 0], size: 0.22, weight: 700 })
      // Spatial bar magnet between Earth & Moon
      S.box([3.2, 0.28, 0.28], { width: 1.8 }).position.set(0.7, yU, 0)
      flat(S, 'N+', { pos: [-1.1, yU + 0.35, 0.2], size: 0.22, color: red, weight: 700 })
      flat(S, 'S−', { pos: [2.5, yU + 0.35, 0.2], size: 0.22, color: blue, weight: 700 })
      flat(S, 'SPATIAL BAR MAGNET CONTROLLING EARTH & MOON', { pos: [1.05, yU - 0.56, 0], size: 0.17, color: S.theme.dim })
      // Lower diagram: tidal disintegration plane A - B
      const yL = -1.75
      S.line([[-4.2, yL, 0], [4.2, yL, 0]], { width: 1.4, dashed: true, color: S.theme.dim })
      flat(S, 'A', { pos: [-4.5, yL, 0], size: 0.3, weight: 700 }); flat(S, 'B', { pos: [4.5, yL, 0], size: 0.3, weight: 700 })
      const e2 = S.globe(1.25, { lines: 9 }); e2.position.set(-2.35, yL, 0); e2.scale.set(1.18, 0.92, 1.18)
      const m2 = S.globe(0.45, { lines: 7 }); m2.position.set(2.3, yL, 0)
      for (const r of [1.65, 2.05]) S.line(arc(r, 0, TAU, { n: 64, c: [-2.35, yL, 0], ry: r * 0.72 }), { width: 1.2, color: blue })
      for (const r of [0.85, 1.25]) S.line(arc(r, 0, TAU, { n: 48, c: [2.3, yL, 0], ry: r * 0.72 }), { width: 1.1, dashed: true, color: blue })
      flat(S, 'DISINTEGRATIVE PREPONDERANCE ON LINE A–B', { pos: [0, yL - 1.65, 0], size: 0.2, weight: 600, color: blue })
      return (t, dt) => { earth.rotation.y += dt * 0.25; moon.rotation.y += dt * 0.25; e2.rotation.y += dt * 0.35 }
    }
  },

  // ---- Figs. 11–12 (p. 38): Life/Death Cycle & Universal Preponderance Ratios (0–50 Wheel)
  'gr-11-12': {
    look: 'paper',
    note: 'Two circular charts on page 38: the life-and-death cycle where opposite forces move in opposite directions, and the 0–50 Universal Preponderance wheel where opposite ends of every diameter always total 100.',
    controls: [{ k: 'ang', type: 'range', label: 'Diameter angle', min: 0, max: 180, step: 1, value: 36, unit: '°', figs: ['12'] }],
    figs: [
      {
        v: '11', t: 'Fig. 11 (Life & death cycle)', camera: [1.4, 1.2, 10.6],
        note: 'Generation (life cycle) rises on the right while degeneration (death cycle) falls on the left. Both are born together at the bottom and meet in equilibrium at maturity at the top.',
        build (S) {
          const red = S.tone(2); const blue = S.tone(6); const R = 2.65
          S.line(arc(R, 0, TAU, { n: 96 }), { width: 2.2 })
          S.line(arc(R * 0.82, 0, TAU, { n: 96 }), { width: 1.2, color: S.theme.line })
          arrowOn(S, path(40, (u) => pol(R * 1.12, lerp(-PI / 2 + 0.15, PI / 2 - 0.15, u), 0.12)), { width: 3.0, head: 0.24, color: red })
          arrowOn(S, path(40, (u) => pol(R * 1.12, lerp(PI / 2 + 0.15, 1.5 * PI - 0.15, u), -0.12)), { width: 3.0, head: 0.24, color: blue })
          // Inner + and - signs
          S.segments([[0.4, 0, 0], [1.4, 0, 0], [0.9, -0.5, 0], [0.9, 0.5, 0]], { width: 3.0, color: red })
          S.segments([[-1.4, 0, 0], [-0.4, 0, 0]], { width: 3.0, color: blue })
          flat(S, 'MATURITY · EQUILIBRIUM', { pos: [0, R + 0.55, 0], size: 0.25, weight: 700 })
          flat(S, 'LIFE AND DEATH BORN TOGETHER', { pos: [0, -R - 0.55, 0], size: 0.22, weight: 600 })
          arcText(S, 'GENERATION · LIFE CYCLE', { r: R * 0.91, a: -0.25, span: 1.5, under: true, size: 0.2, color: red, weight: 600 })
          arcText(S, 'DEGENERATION · DEATH CYCLE', { r: R * 0.91, a: PI + 0.25, span: 1.5, under: true, size: 0.2, color: blue, weight: 600 })
          flat(S, 'ONE FORCE', { pos: [0, -1.65, 0], size: 0.22, weight: 700 })
        }
      },
      {
        v: '12', t: 'Fig. 12 (0–50 Preponderance wheel)', camera: [1.4, 1.2, 10.6],
        note: 'Two opposing scales run 0 to 50 around the rim in opposite directions: at every angle the pair sums to 50, and opposite ends of any diameter sum to 100%.',
        build (S) {
          const red = S.tone(2); const blue = S.tone(6); const R = 2.65
          S.line(arc(R, 0, TAU, { n: 120 }), { width: 2.4 }); S.line(arc(R * 0.86, 0, TAU, { n: 120 }), { width: 1.2 })
          const ticks = []
          for (let i = 0; i < 100; i++) {
            const a = -PI / 2 + (i / 100) * TAU
            const major = i % 5 === 0
            ticks.push(pol(R * (major ? 0.86 : 0.93), a), pol(R, a))
            if (i % 10 === 0) {
              const vA = i <= 50 ? i : 100 - i
              const vB = 50 - vA
              flat(S, String(vA), { pos: pol(R + 0.28, a, 0.02), size: 0.2, weight: 700, color: red })
              flat(S, String(vB), { pos: pol(R + 0.58, a, 0.02), size: 0.18, weight: 600, color: blue })
            }
          }
          S.segments(ticks, { width: 1.2 })
          arcText(S, 'UNIVERSAL PREPONDERANCE', { r: 1.75, a: PI / 2, span: 2.3, size: 0.28, weight: 700 })
          flat(S, 'RATIOS', { pos: [0, 1.15, 0], size: 0.34, weight: 700 })
          const bar = S.group(); bar.position.z = 0.18
          S.line([[-R * 0.95, 0, 0], [R * 0.95, 0, 0]], { width: 3.4, color: S.tone(4), parent: bar })
          S.solid(new THREE.SphereGeometry(0.11, 12, 10), { color: red, parent: bar }).position.x = R * 0.95
          S.solid(new THREE.SphereGeometry(0.11, 12, 10), { color: blue, parent: bar }).position.x = -R * 0.95
          let tgt = 36 * PI / 180; let cur = tgt
          bar.rotation.z = cur
          return {
            set (k, v) { if (k === 'ang') tgt = (v * PI) / 180 },
            update (t, dt) { cur = S.ease(cur, tgt, dt, 8); bar.rotation.z = cur }
          }
        }
      }
    ]
  },

  // ---- Fig. 13 (p. 39): Mutual Gravitative & Radiative Centers
  'gr-13': {
    look: 'paper',
    camera: [1.4, 1.4, 12.2],
    note: 'Two bodies orbiting around a mutual equilibrium fulcrum between them, linked by an invisible bar magnet. Russell says no mass in the universe is independent of any other.',
    build (S) {
      const red = S.tone(2); const blue = S.tone(6)
      const g = S.group()
      S.line([[-3.6, 0, 0], [3.6, 0, 0]], { width: 1.6, parent: g })
      const m1 = S.globe(0.55, { lines: 7, color: red, parent: g }); m1.position.x = -3.1
      const m2 = S.globe(0.32, { lines: 7, color: blue, parent: g }); m2.position.x = 3.1
      S.box([5.2, 0.24, 0.24], { width: 1.6, color: S.theme.dim, parent: g })
      arrowOn(S, [[0, 1.35, 0], [0, 0.22, 0]], { width: 2.2, head: 0.2, color: S.tone(4), parent: g })
      zero(S, [0, 0, 0.15], { size: 0.42, parent: g })
      text(S, 'EQUILIBRIUM FULCRUM', { pos: [0, 1.75, 0], size: 0.24, weight: 700 })
      text(S, 'PLUS EQUILIBRIUM · MUTUAL GRAVITATIVE CENTER', { pos: [-2.3, -1.15, 0], size: 0.19, color: red })
      text(S, 'MINUS EQUILIBRIUM · MUTUAL RADIATIVE CENTER', { pos: [2.3, -1.15, 0], size: 0.19, color: blue })
      flat(S, 'THE UNIVERSE IS INDISSOLUBLY UNITED', { pos: [0, -2.05, 0], size: 0.24, weight: 700 })
      return (t, dt) => { g.rotation.y = Math.sin(t * 0.45) * 0.35 }
    }
  },

  // ---- Figs. 14–16 (pp. 45–46): Apparent Distortion, Refraction & Light Bending
  'gr-14-16': {
    look: 'paper',
    note: 'Russell’s argument against Einstein’s curved spacetime: apparent bending of light around the sun is an optical reflection in concentric pressure shells, just like a coin appearing raised in a tank of water.',
    figs: [
      {
        v: '14', t: 'Fig. 14 (Stone in water tank)', camera: [1.2, 1.4, 10.6],
        note: 'Left: in an empty tank the stone lies hidden behind the wall. Right: water bends the sight line so the observer sees the stone’s reflected image.',
        build (S) {
          const blue = S.tone(6); const red = S.tone(2)
          for (const [cx, wet] of [[-2.35, false], [2.35, true]]) {
            const g = S.group(); g.position.x = cx
            S.line([[-1.7, 1.1, 0], [-1.7, -1.1, 0], [1.7, -1.1, 0], [1.7, 1.1, 0]], { width: 2.4, parent: g })
            if (wet) {
              S.plane(3.4, 1.85, { color: blue, opacity: 0.12, parent: g }).position.y = -0.18
              S.line([[-1.7, 0.74, 0], [1.7, 0.74, 0]], { width: 1.6, color: blue, parent: g })
            }
            S.solid(new THREE.SphereGeometry(0.14, 12, 10), { color: S.theme.ink, parent: g }).position.set(-0.2, -0.95, 0)
            // Sight lines
            if (!wet) {
              S.line([[1.9, 1.55, 0], [-1.7, -1.1, 0]], { width: 1.5, dashed: true, color: S.theme.dim, parent: g })
              flat(S, 'EMPTY · STONE HIDDEN', { pos: [0, -1.65, 0], size: 0.2, weight: 600, parent: g })
            } else {
              S.line([[1.9, 1.55, 0], [0.55, 0.74, 0], [-0.2, -0.95, 0]], { width: 2.2, color: red, parent: g })
              S.line([[0.55, 0.74, 0], [-0.65, -0.2, 0]], { width: 1.4, dashed: true, color: blue, parent: g })
              S.solid(new THREE.SphereGeometry(0.11, 12, 10), { color: blue, opacity: 0.6, parent: g }).position.set(-0.65, -0.2, 0)
              flat(S, 'WATER · APPARENT IMAGE', { pos: [0, -1.65, 0], size: 0.2, weight: 600, color: red, parent: g })
            }
          }
        }
      },
      {
        v: '15', t: 'Fig. 15 (Symmetry of distortions)', camera: [1.4, 1.4, 10.4],
        note: 'From position E directly overhead the stone appears in its true place; from A–D and F–I on either side, apparent distortions mirror each other symmetrically.',
        build (S) {
          const red = S.tone(2); const blue = S.tone(6)
          S.line([[-3.6, 0.9, 0], [3.6, 0.9, 0]], { width: 1.8, color: blue })
          S.line([[-3.6, -1.5, 0], [3.6, -1.5, 0]], { width: 2.2 })
          S.plane(7.2, 2.4, { color: blue, opacity: 0.08 }).position.y = -0.3
          const obs = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I']
          obs.forEach((lbl, i) => {
            const x = (i - 4) * 0.85
            flat(S, lbl, { pos: [x, 2.15, 0], size: 0.22, weight: 700 })
            const bx = x * 0.55
            S.line([[x, 1.9, 0], [bx, 0.9, 0], [0, -1.45, 0]], { width: i === 4 ? 2.4 : 1.2, color: i === 4 ? red : S.theme.dim })
          })
          S.solid(new THREE.SphereGeometry(0.16, 14, 12), { color: red }).position.set(0, -1.45, 0)
          flat(S, 'TRUE POSITION AT E · MIRRORED APPARENT POSITIONS A–I', { pos: [0, -2.1, 0], size: 0.2, weight: 600 })
        }
      },
      {
        v: '16', t: 'Fig. 16 (Light condensing round a sun)', camera: [1.8, 1.4, 12.8],
        note: 'Light from a distant star radiates into a faint blur across low-pressure space, curves around the dense pressure shells of the sun, and re-condenses into a bright point at the earth.',
        build (S) {
          const red = S.tone(2); const blue = S.tone(6)
          const star = S.sun(0.28); star.position.set(-4.1, 0.35, 0)
          const sun = S.globe(0.95, { lines: 9, color: S.tone(4) }); sun.position.set(0, 0.35, 0)
          for (const r of [1.3, 1.65, 2.0]) S.line(arc(r, 0, TAU, { n: 64, c: [0, 0.35, 0] }), { width: 1.0, dashed: true, color: S.theme.line })
          const earth = S.globe(0.45, { lines: 7, color: blue }); earth.position.set(4.1, 0.35, 0)
          // Curved light envelope passing around the sun from star to earth
          for (const s of [1, -1]) {
            const ray = path(60, (u) => vec(lerp(-4.0, 4.0, u), 0.35 + s * (0.15 + 1.55 * Math.sin(u * PI) ** 1.2), 0))
            S.line(ray, { width: 2.2, color: s > 0 ? red : blue })
          }
          flat(S, 'STAR', { pos: [-4.1, -0.5, 0], size: 0.22, weight: 700 })
          flat(S, 'SUN PRESSURE SHELLS', { pos: [0, 2.75, 0], size: 0.22, weight: 700 })
          flat(S, 'EARTH (CONDENSER)', { pos: [4.1, -0.5, 0], size: 0.22, weight: 700, color: blue })
          flat(S, 'RADIATION → DARKNESS → RE-CONDENSATION', { pos: [0, -2.1, 0], size: 0.22, color: S.theme.dim })
          const fl = S.flow(24, (u, i, o) => { const s = i % 2 ? 1 : -1; o.set(lerp(-4.0, 4.0, u), 0.35 + s * (0.15 + 1.55 * Math.sin(u * PI) ** 1.2), 0) }, { size: 0.11, speed: 0.1, color: S.tone(4) })
          return (t, dt) => { fl.userData.step(dt); sun.rotation.y += dt * 0.2; earth.rotation.y += dt * 0.4 }
        }
      }
    ]
  },

  // ---- p. 52: Polarized Pith Balls — Repulsion & Contact Depolarization
  'gr-52': {
    look: 'paper',
    camera: [1.4, 1.4, 11.2],
    note: [
      'Left: two similarly polarized pith balls keep apart because their parallel flux fields flow in opposing streams between them. Right: reversing or joining them unites both into one continuous N–S field with a dead centre.',
      'Slide Contact to bring the two polarized bodies together.'
    ],
    controls: [{ k: 'join', type: 'range', label: 'Contact', min: 0, max: 100, step: 1, value: 0, unit: '%', ends: ['Separate', 'United N–S'] }],
    build (S) {
      const red = S.tone(2); const blue = S.tone(6)
      const leftG = S.group(); const rightG = S.group()
      for (const [g, s] of [[leftG, -1], [rightG, 1]]) {
        S.globe(0.95, { lines: 9, parent: g })
        for (const r of [1.22, 1.48]) S.line(arc(r, 0, TAU, { n: 64 }), { width: 1.1, dashed: true, color: S.theme.line, parent: g })
        arrowOn(S, [[0, -0.75, 1.02], [0, 0.75, 1.02]], { width: 2.2, head: 0.18, color: red, parent: g })
        flat(S, 'N', { pos: [0, 1.08, 0.2], size: 0.26, weight: 700, color: red, parent: g })
        flat(S, 'S', { pos: [0, -1.08, 0.2], size: 0.26, weight: 700, color: blue, parent: g })
      }
      const env = S.group()
      for (const [rx, ry] of [[2.55, 1.35], [2.95, 1.75]]) S.line(arc(rx, 0, TAU, { ry, n: 80 }), { width: 1.6, color: S.theme.ink, parent: env })
      flat(S, 'DEAD CENTER', { pos: [0, 0, 1.15], size: 0.24, weight: 700, parent: env })
      flat(S, 'PARALLEL FIELDS REPEL ↔ CONTACT DEPOLARIZES INTO ONE FIELD', { pos: [0, -2.45, 0], size: 0.2, weight: 600 })
      let tgt = 0; let cur = 0; let shown = -1
      const apply = (u) => {
        const d = lerp(2.15, 0.98, u)
        leftG.position.x = -d; rightG.position.x = d
        leftG.rotation.z = u * (PI / 2); rightG.rotation.z = u * (PI / 2)
        S.fade(env, u)
      }
      apply(cur); shown = cur
      return {
        set (k, v) { if (k === 'join') tgt = v / 100 },
        update (t, dt) { cur = S.ease(cur, tgt, dt, 6); if (Math.abs(cur - tgt) < 0.002) cur = tgt; if (cur !== shown) { shown = cur; apply(cur) } }
      }
    }
  }
}
