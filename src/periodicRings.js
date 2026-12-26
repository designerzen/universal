// Shared concentric dimension rings for Russell Periodic Chart No. 1
// ("Periodicity is an absolute characteristic of all phenomena of nature",
// The Universal One, scan p. 15). Used by both the interactive #elements
// exhibit and the dedicated #plate-u1-15 plate.
import { TAU, lerp, vec, arc, arcText, flat, arrowOn, path, THREE } from './plates/kit.js'

const PI = Math.PI
const pol = (r, a, z = 0) => [Math.cos(a) * r, Math.sin(a) * r, z]

// Build all concentric dimension rings scaled to outer radius `R` around an inner
// spiral radius `rIn`. Returns { root, layers } where each layer can be dimmed
// independently or separated in Z when rising into 3D.
export function periodicDimensions (S, { rIn = 4.65, R = 7.9, parent, full = true } = {}) {
  const root = S.group(parent)
  const ink = S.theme.ink
  const dim = S.theme.dim
  const line = S.theme.line
  const red = S.tone(2)
  const blue = S.tone(6)

  // Radii from innermost dimension band to outermost rim
  const bandW = (R - rIn) / 8
  const rAt = (k) => rIn + k * bandW // k = 0..8
  const rMid = (k) => rIn + (k + 0.5) * bandW

  const layers = {
    dom: S.group(root),     // Interior Male/Female & Electric/Magnetic domination + axes
    sex: S.group(root),     // Band 0: Sex preponderance, crystallization hardness, opposition
    charge: S.group(root),  // Band 1: Electric/magnetic charge & gravitational/radiative energy (A-LA / F-FA)
    heat: S.group(root),    // Band 2: Heat concentration & expansion/contraction (B-CI / E-MI)
    volume: S.group(root),  // Band 3: Stability, equilibrium & volume (C-DO / D-RE)
    form: S.group(root),    // Band 4: Formation of atomic/molecular/solar/stellar systems
    spec: S.group(root),    // Band 5: Spectrum colours (Infra-Red .. Ultra-Violet)
    lines: S.group(root),   // Band 6: Element lines (Lithium .. Fluorine, Inert Gases)
    tones: S.group(root)    // Band 7 + rim: Gravitational/Radiational tones, 0..4‡, corner +/-
  }

  // Concentric circular dividers & 16 radial spoke ticks in the outer rings
  const ringSegs = []
  for (let k = 0; k <= 8; k++) {
    const r = rAt(k)
    const w = k === 0 || k === 5 || k === 7 || k === 8 ? 1.9 : 1.1
    const target = k === 0 ? layers.dom : k <= 4 ? layers[['sex', 'charge', 'heat', 'volume', 'form'][k]] : k === 5 ? layers.spec : k === 6 ? layers.lines : layers.tones
    S.line(arc(r, 0, TAU, { n: 160 }), { width: w, color: k === 8 || k === 0 ? ink : line, opacity: k === 8 || k === 0 ? 0.9 : 0.72, parent: target })
  }
  // 16 radial dividers across the tone/line/spectrum rings, plus full cardinal axes
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8
    const cardinal = i % 4 === 0
    const r0 = cardinal ? 0.25 : rAt(5)
    ringSegs.push(pol(r0, a, 0), pol(R, a, 0))
  }
  S.segments(ringSegs, { width: 1.1, color: line, opacity: 0.65, parent: layers.dom })

  // Cardinal axes (Inertia / Inert Gases horizontal, Carbon vertical)
  S.line([[-R * 1.04, 0, 0.01], [R * 1.04, 0, 0.01]], { width: 2.0, color: ink, opacity: 0.85, parent: layers.dom })
  S.line([[0, -R * 1.04, 0.01], [0, R * 1.04, 0.01]], { width: 1.6, color: ink, opacity: 0.8, parent: layers.dom })

  // Subtle coloured quadrant washes on the spectrum band (k = 5..6)
  const specZones = [
    // Charging quadrants (NE: 0..PI/2, SW: PI..3PI/2)
    [0, 0.14, 1], [0.14, 0.48, 2], [0.48, 0.78, 3], [0.78, 1, 4],
    // Discharging quadrants (NW: PI/2..PI, SE: 3PI/2..2PI)
    [1, 1.18, 4], [1.18, 1.44, 5], [1.44, 1.72, 6], [1.72, 2, 7]
  ]
  for (const half of [0, PI]) {
    for (const [u0, u1, toneIdx] of specZones) {
      const a0 = half + u0 * (PI / 2); const a1 = half + u1 * (PI / 2)
      const g = new THREE.RingGeometry(rAt(5) + 0.01, rAt(6) - 0.01, 24, 1, a0, a1 - a0)
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: S.tone(toneIdx), transparent: true, opacity: S.theme.light ? 0.16 : 0.2, side: THREE.DoubleSide, depthWrite: false }))
      m.position.z = -0.02
      S.add(m, layers.spec)
    }
  }

  // Helper to place curved text along a band. `under` flips bottom-half text upright.
  const putArc = (str, k, a, { span = 1.28, size = bandW * 0.42, color = ink, weight = 500, parent: p, rOff = 0 } = {}) => {
    const norm = ((a % TAU) + TAU) % TAU
    const under = norm > PI * 1.02 && norm < PI * 1.98
    arcText(S, str, { r: rMid(k) + rOff, a, span, under, size, color, weight, parent: p })
  }

  // ---- Band 7 + outer rim: Tones & Polarity numbers
  const rimMarks = [
    [0, '0=', 0], [PI / 8, '1+', 1], [PI / 4, '2+', 2], [(3 * PI) / 8, '3+', 3], [PI / 2, '4‡', 4],
    [(5 * PI) / 8, '3−', 5], [(3 * PI) / 4, '2−', 6], [(7 * PI) / 8, '1−', 7], [PI, '0=', 0],
    [(9 * PI) / 8, '1+', 1], [(5 * PI) / 4, '2+', 2], [(11 * PI) / 8, '3+', 3], [(3 * PI) / 2, '4‡', 4],
    [(13 * PI) / 8, '3−', 5], [(7 * PI) / 4, '2−', 6], [(15 * PI) / 8, '1−', 7]
  ]
  for (const [a, lbl, tn] of rimMarks) {
    const col = tn === 0 ? ink : S.tone(tn)
    flat(S, lbl, { pos: pol(R + bandW * 0.62, a, 0.02), size: bandW * 0.72, weight: 600, color: col, parent: layers.tones })
  }

  // Outer tone names (Band 7)
  const toneNames = [
    [PI / 8, 'FIRST GRAVITATIONAL TONE', red],
    [PI / 4, 'SECOND GRAVITATIONAL TONE', red],
    [(3 * PI) / 8, 'THIRD GRAVITATIONAL TONE', red],
    [PI / 2, 'FOURTH BI-SEXUAL TONE', S.tone(4)],
    [(5 * PI) / 8, 'THIRD RADIATIONAL TONE', blue],
    [(3 * PI) / 4, 'SECOND RADIATIONAL TONE', blue],
    [(7 * PI) / 8, 'FIRST RADIATIONAL TONE', blue],
    [0, 'EQUILIBRIUM LINE', ink],
    [PI, 'EQUILIBRIUM LINE', ink]
  ]
  for (const [a, s, col] of toneNames) {
    putArc(s, 7, a, { span: 0.36, size: bandW * 0.36, color: col, weight: 600, parent: layers.tones })
    if (a > 0 && a < PI) putArc(s, 7, a + PI, { span: 0.36, size: bandW * 0.36, color: col, weight: 600, parent: layers.tones })
  }

  // 4 outer corner polarity glyphs (+ over - for charging, - over + for discharging)
  for (const [a, ch] of [[PI / 4, true], [(3 * PI) / 4, false], [(5 * PI) / 4, true], [(7 * PI) / 4, false]]) {
    const rc = R + bandW * 2.15
    const [cx, cy] = pol(rc, a)
    const g = S.group(layers.tones); g.position.set(cx, cy, 0.02)
    const col = ch ? red : blue
    const arm = bandW * 0.72
    if (ch) {
      S.segments([[-arm, arm * 0.25, 0], [arm, arm * 0.25, 0], [0, -arm * 0.75, 0], [0, arm * 1.25, 0]], { width: 3.2, color: col, parent: g })
      S.segments([[-arm * 0.55, -arm * 1.0, 0], [arm * 0.55, -arm * 1.0, 0]], { width: 2.0, color: dim, parent: g })
    } else {
      S.segments([[-arm, arm * 0.55, 0], [arm, arm * 0.55, 0]], { width: 3.2, color: col, parent: g })
      S.segments([[-arm * 0.45, -arm * 0.35, 0], [arm * 0.45, -arm * 0.35, 0], [0, -arm * 0.8, 0], [0, arm * 0.1, 0]], { width: 2.0, color: dim, parent: g })
    }
  }

  // ---- Band 6: Element Lines
  const elLines = [
    [0, 'LINE OF THE INERT GASES'], [PI / 8, 'LITHIUM LINE'], [PI / 4, 'BERYLLIUM LINE'], [(3 * PI) / 8, 'BORON LINE'],
    [PI / 2, 'CARBON LINE'], [(5 * PI) / 8, 'NITROGEN LINE'], [(3 * PI) / 4, 'OXYGEN LINE'], [(7 * PI) / 8, 'FLUORINE LINE']
  ]
  for (const [a, s] of elLines) {
    putArc(s, 6, a, { span: 0.36, size: bandW * 0.48, weight: 600, parent: layers.lines })
    putArc(s, 6, a + PI, { span: 0.36, size: bandW * 0.48, weight: 600, parent: layers.lines })
  }

  // ---- Band 5: Spectrum colours
  const specLabels = [
    [0.09, 'INFRA-RED', 1], [0.36, 'RED', 2], [0.64, 'ORANGE', 3], [0.89, 'YELLOW', 4],
    [1.11, 'YELLOW', 4], [1.32, 'GREEN', 5], [1.56, 'BLUE', 6], [1.74, 'INDIGO', 6], [1.86, 'VIOLET', 7], [1.95, 'ULTRA-VIOLET', 7]
  ]
  for (const half of [0, PI]) {
    for (const [u, s, tn] of specLabels) {
      putArc(s, 5, half + u * (PI / 2), { span: 0.22, size: bandW * 0.38, color: S.tone(tn), weight: 600, parent: layers.spec })
    }
  }

  // ---- Bands 4..0: The 5 concentric directional dimension bands + curved arrows
  const dimBands = [
    {
      k: 4, layer: layers.form,
      ch: full ? 'Formation of atomic, molecular, solar & stellar systems toward the spiral by centripetal electric energy' : 'Formation of systems inward · centripetal electric energy',
      ds: full ? 'Formation of systems away from the spiral toward nebulosity by centrifugal radiative magnetic energy' : 'Systems outward toward nebulosity · centrifugal magnetic energy'
    },
    {
      k: 3, layer: layers.volume, noteC: 'C - DO', noteD: 'D - RE',
      ch: 'Lessening stability or equilibrium and lessening volume by contraction',
      ds: 'Increasing stability or equilibrium and increasing volume by expansion'
    },
    {
      k: 2, layer: layers.heat, noteC: 'B - CI', noteD: 'E - MI',
      ch: 'Increasing heat concentration · Heat expands — contraction heats',
      ds: 'Decreasing heat by radiation & expansion · Expansion cools — cold contracts'
    },
    {
      k: 1, layer: layers.charge, noteC: 'A - LA', noteD: 'F - FA',
      ch: 'Increasing positive electric charge and gravitational energy',
      ds: 'Decreasing negative electric discharge and magnetic energy'
    },
    {
      k: 0, layer: layers.sex,
      ch: 'Increasing male preponderance · hardness in crystallization & electric opposition',
      ds: 'Decreasing female preponderance · hardness & magnetic opposition'
    }
  ]

  for (const b of dimBands) {
    const r = rMid(b.k)
    // Charging quadrants: NE (0 -> PI/2) and SW (PI -> 3PI/2), arrow toward 4‡
    for (const a0 of [0, PI]) {
      putArc(b.ch, b.k, a0 + PI / 4, { span: 1.32, size: bandW * 0.35, color: ink, weight: 500, parent: b.layer })
      const tip = a0 + PI / 2 - 0.06
      arrowOn(S, path(10, (u) => pol(r, lerp(tip - 0.14, tip, u), 0.02)), { width: 1.8, head: bandW * 0.32, color: red, parent: b.layer })
      if (b.noteC) putArc(b.noteC, b.k, a0 + 0.14, { span: 0.22, size: bandW * 0.33, color: red, weight: 700, parent: b.layer, rOff: -bandW * 0.26 })
    }
    // Discharging quadrants: NW (PI/2 -> PI) and SE (3PI/2 -> 2PI), arrow away from 4‡ toward 0
    for (const a0 of [PI / 2, (3 * PI) / 2]) {
      putArc(b.ds, b.k, a0 + PI / 4, { span: 1.32, size: bandW * 0.35, color: ink, weight: 500, parent: b.layer })
      const tip = a0 + PI / 2 - 0.06
      arrowOn(S, path(10, (u) => pol(r, lerp(tip - 0.14, tip, u), 0.02)), { width: 1.8, head: bandW * 0.32, color: blue, parent: b.layer })
      if (b.noteD) putArc(b.noteD, b.k, a0 + 0.14, { span: 0.22, size: bandW * 0.33, color: blue, weight: 700, parent: b.layer, rOff: -bandW * 0.26 })
    }
  }

  // ---- Interior labels: MALE / FEMALE, Electric & Magnetic Domination, Pressure lines
  const rDom = rIn * 0.87
  const rSex = rIn * 0.62
  for (const [a, lbl, col] of [[PI / 4, 'SPHERE OF ELECTRIC DOMINATION', red], [(5 * PI) / 4, 'SPHERE OF ELECTRIC DOMINATION', red], [(3 * PI) / 4, 'SPHERE OF MAGNETIC DOMINATION', blue], [(7 * PI) / 4, 'SPHERE OF MAGNETIC DOMINATION', blue]]) {
    const under = a > PI
    arcText(S, lbl, { r: rDom, a, span: 1.22, under, size: bandW * 0.44, color: col, weight: 600, opacity: 0.85, parent: layers.dom })
  }
  for (const [a, lbl, col] of [[PI / 4, 'MALE', red], [(5 * PI) / 4, 'MALE', red], [(3 * PI) / 4, 'FEMALE', blue], [(7 * PI) / 4, 'FEMALE', blue]]) {
    const under = a > PI
    arcText(S, lbl, { r: rSex, a, span: 0.92, under, size: bandW * 1.15, color: col, weight: 500, opacity: S.theme.light ? 0.22 : 0.26, parent: layers.dom })
  }

  // Cardinal line annotations (top/bottom/left/right inside the chart)
  flat(S, 'G - SOL', { pos: [0.36, rAt(0) + bandW * 0.5, 0.03], size: bandW * 0.3, color: S.tone(4), weight: 700, parent: layers.sex })
  flat(S, 'LINE OF EQUALIZED PRESSURES', { pos: [rIn * 0.72, 0.16, 0.02], size: bandW * 0.27, color: dim, weight: 600, parent: layers.dom })
  flat(S, 'IN MOTION · IN INERTIA', { pos: [rIn * 0.72, -0.16, 0.02], size: bandW * 0.25, color: dim, weight: 500, parent: layers.dom })
  flat(S, 'INERTIA LINE', { pos: [-rIn * 0.78, 0.16, 0.02], size: bandW * 0.28, color: dim, weight: 600, parent: layers.dom })
  flat(S, 'LINE OF MAXIMUM STABILITY', { pos: [-rIn * 0.74, -0.16, 0.02], size: bandW * 0.25, color: dim, weight: 500, parent: layers.dom })
  flat(S, 'LINE OF EQUALIZED PRESSURES', { pos: [-0.22, rIn + bandW * 2.2, 0.02], rot: [0, 0, PI / 2], size: bandW * 0.25, color: dim, weight: 600, parent: layers.dom })
  flat(S, 'MAXIMUM ELECTRIC & MAGNETIC RESISTANCE', { pos: [-0.22, -rIn - bandW * 2.2, 0.02], rot: [0, 0, PI / 2], size: bandW * 0.24, color: dim, weight: 600, parent: layers.dom })

  return { root, layers, rAt, rMid, bandW }
}
