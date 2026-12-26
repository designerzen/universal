import { TAU, lerp, clamp, smooth, vec, THREE } from '../stage.js'
import { POSITIONS, NOTE_HZ } from '../data/tones.js'
import { ELEMENTS, OCTAVES } from '../data/elements.js'
import { play } from '../sound.js'
import { periodicDimensions } from '../periodicRings.js'

// Atomic Suicide? Fig. 42 "Construction of one cycle of an electric current".
export function current (S) {
  const A = 5
  // The gaps halve on the way in, 8 : 4 : 2 : 1, after his table of distances.
  const X = [0, 8, 12, 14, 15].map((v) => -A * (1 - v / 15))
  const slots = POSITIONS.map((p, i) => ({ p, i, x: i <= 4 ? X[i] : -X[8 - i], r: 0.13 + 1.5 * Math.abs(i <= 4 ? X[i] : X[8 - i]) / A }))
  S.line([[-A - 0.7, 0, 0], [A + 0.7, 0, 0]], { width: 1.6 })
  const g = slots.map((s) => {
    const o = S.group(); o.position.x = s.x; o.rotation.z = Math.PI / 2
    if (s.i === 4) { const u = S.sun(0.13, { parent: o }); o.userData.sun = u } else {
      const n = s.i % 8 ? 1 : 4
      for (let k = 0; k < n; k++) S.ring(s.r - k * 0.17, { width: n > 1 ? 2.4 : 5, color: S.tone(s.i), parent: o })
    }
    return o
  })
  for (const s of [-1, 1]) for (let k = 0; k < 10; k++) {
    const a = (k / 10) * TAU
    S.line([[s * A, Math.cos(a) * 1.63, Math.sin(a) * 1.63], [0, 0, 0]], { width: 0.8, color: S.theme.line, opacity: 0.6 })
  }
  // One travelling ring per tone shows compression in and expansion out.
  const run = [-1, 1].map((s) => { const o = S.group(); o.rotation.z = Math.PI / 2; const l = S.ring(1, { width: 2.6, parent: o, color: S.theme.ink }); return { s, o, l } })
  const names = {}
  const NAMES = { element: (p) => p.element, colour: (p, i) => (i % 8 ? p.colour : 'white'), note: (p) => p.note, key: (p) => p.label }
  for (const k of Object.keys(NAMES)) {
    names[k] = S.group()
    slots.forEach((s) => {
      const down = s.i % 2 === 0
      const dy = s.i % 8 ? (s.i === 4 ? 1.95 : [0, 1.35, 1.15, 1.55][Math.min(s.i, 8 - s.i)]) : 2.05
      const y = down ? -dy : dy
      S.label(NAMES[k](s.p, s.i), { size: 0.27, font: 'Jost Variable', pos: [s.x + (s.i === 3 ? -0.35 : s.i === 5 ? 0.35 : 0), y, 0], parent: names[k] })
      if (s.i % 8) S.line([[s.x, down ? -s.r : s.r, 0], [s.x + (s.i === 3 ? -0.35 : s.i === 5 ? 0.35 : 0), y + (down ? 0.2 : -0.2), 0]], { width: 0.8, color: S.theme.line, parent: names[k] })
    })
  }
  let mode = 'element'; let ph = 0; let lit = -1; let litT = 0
  return {
    set (k, v) {
      if (k === 'names') mode = v
      if (k === 'play') slots.forEach((s, i) => { play(NOTE_HZ[s.p.note], i * 0.42, 0.9); setTimeout(() => { lit = i; litT = 1; S.dirty = true }, i * 420) })
    },
    update (t, dt) {
      ph = (ph + dt * 0.16) % 1
      const u = S.paused ? 0.3 : ph < 0.5 ? smooth(0, 0.5, ph) : 1 - smooth(0.5, 1, ph)
      const d = A * 2 ** (-u * 4) * (1 - u ** 6)
      run.forEach((r) => { r.o.position.x = r.s * d; r.o.scale.setScalar(0.05 + 1.58 * d / A); r.l.material.opacity = 0.25 + 0.75 * u })
      litT = Math.max(0, litT - dt * 1.6)
      g.forEach((o, i) => { const k = i === lit ? 1 + 0.35 * litT : 1; o.scale.setScalar(k) })
      const s = g[4].userData.sun; s.scale.setScalar(1 + 1.1 * smooth(0.6, 1, u)); s.userData.h.material.opacity = 0.35 + 0.65 * u
      for (const k in names) names[k].visible = k === mode
    }
  }
}

// Atomic Suicide? Fig. 45 with A New Concept Figs. 103 and 180-182.
export function gyroscope (S) {
  const F = POSITIONS.map((p, i) => ({ p, i, a: Math.PI - (i / 8) * Math.PI }))
  const L = 3.3
  S.plane(8.4, 4.6, { opacity: 0.07 }).rotation.x = Math.PI / 2
  S.line([[-4.2, 0, 2.3], [4.2, 0, 2.3], [4.2, 0, -2.3], [-4.2, 0, -2.3]], { closed: true, width: 1, color: S.theme.line })
  S.line([[0, 0, -2.3], [0, 0, 2.3]], { width: 2.2 })
  const arc = []; for (let i = 0; i <= 90; i++) arc.push([Math.cos(Math.PI * i / 90) * L, Math.sin(Math.PI * i / 90) * L, 0])
  S.line(arc, { width: 2 })
  const petals = F.map((f) => {
    const g = S.group(); g.rotation.z = f.a
    // Each equator is a disc hinged on the fulcrum line, drawn as nested loops.
    const loops = S.group(g)
    for (let k = 1; k <= 4; k++) {
      const pts = []; const a = (L + 0.55) / 2 * (0.55 + 0.15 * k); const b = 0.24 * k
      for (let j = 0; j < 72; j++) { const q = (j / 72) * TAU; pts.push([a + Math.cos(q) * a, 0, Math.sin(q) * b]) }
      S.line(pts, { closed: true, width: k === 4 ? 2 : 1, color: S.tone(f.i), parent: loops, opacity: 0.85 })
    }
    const seat = S.group(g); seat.position.x = L
    const flat = Math.sin((f.i / 8) * Math.PI)
    let body
    if (f.i % 8 === 0) body = S.ring(0.17, { width: 4, color: S.tone(0), parent: seat })
    else if (f.i === 4) body = S.sun(0.3, { parent: seat })
    else { body = S.globe(1, { color: S.tone(f.i), parent: seat, lines: 7 }); const r = 0.3; const y = lerp(0.12, 0.3, flat ** 2); body.scale.set(r * (1.35 - 0.35 * flat), y, r * (1.35 - 0.35 * flat)) }
    if (f.i > 4 && f.i < 8) S.ring(0.52, { width: 1.4, color: S.tone(f.i), parent: seat })
    S.label(f.p.element, { size: 0.27, font: 'Jost Variable', pos: [Math.cos(f.a) * (L + 0.98), Math.sin(f.a) * (L + 0.98) + (f.i % 8 ? 0 : 0.34), 0] })
    S.label(f.p.label, { size: 0.24, font: 'Jost Variable', weight: 500, color: S.tone(f.i), pos: [Math.cos(f.a) * (L + 0.98), Math.sin(f.a) * (L + 0.98) + (f.i % 8 ? 0 : 0.34) - 0.4, 0] })
    return { g, loops, seat, body, v: 0 }
  })
  S.label('fulcrum', { size: 0.24, pos: [0, -0.3, 2.3], font: 'Jost Variable', color: S.theme.dim })
  let sel = 4
  return {
    set (k, v) { if (k === 'pos') sel = +v },
    update (t, dt) {
      petals.forEach((p, i) => {
        p.v = S.ease(p.v, i === sel ? 1 : 0, dt, 6)
        S.fade(p.loops, 0.28 + 0.72 * p.v)
        p.seat.scale.setScalar(1 + 0.55 * p.v)
        p.seat.rotation.y += dt * 1.2
      })
    }
  }
}

// ---------------------------------------------------------------- the elements
// Matches Russell Periodic Chart No. 1 (U1 scan p. 15): odd octaves sweep
// counter-clockwise through the bottom (SW charging -> bottom Carbon -> SE discharging);
// even octaves sweep counter-clockwise through the top (NE charging -> top Silicon -> NW discharging).
const spiralPos = (e, out) => {
  const q = e.oct - 1 + e.f; const a = Math.PI + Math.PI * q; const r = q === 0 ? 0 : 0.48 + q * 0.425
  return out.set(Math.cos(a) * r, Math.sin(a) * r, -1.9 + q * 0.19)
}
const wr = (n) => [0, 0.42, 0.46, 0.5, 0.56, 0.62, 0.68, 0.98, 1.05, 1.6, 1.25][n]
const wy = (n) => { let y = 0; for (let i = 1; i < n; i++) y += 2 * wr(i); return y }
const wavePos = (e, out) => {
  // His own note on the plate: the loops are drawn round but are really
  // ellipsoids, so each one leaves the page as it swings out.
  const r = wr(e.oct); const a = e.f * Math.PI; const s = e.oct % 2 ? 1 : -1
  return out.set(s * Math.sin(a) * r * 1.9, 4.9 - (wy(e.oct) + r - Math.cos(a) * r) * 0.63, Math.sin(a) * r * 0.55 * (e.oct % 4 < 2 ? 1 : -1))
}
const harpPos = (e, out) => out.set((e.f - 0.5) * 11.4, 4.1 - (e.oct - 1) * 0.91, 0)
const LAYOUT = { spiral: spiralPos, wave: wavePos, strings: harpPos }

export function elements (S) {
  let mode = 'spiral'; let filter = 'all'; let dims = 'all'; let selected = null; let k = 1; let hover = null; let linked = ''
  const tone = (e) => S.tone(e.pos)
  const nodes = ELEMENTS.map((e) => {
    const c = document.createElement('canvas'); c.width = c.height = 96
    const g = c.getContext('2d'); const col = tone(e); const known = !e.lost
    g.lineWidth = known ? 6 : 5
    if (!known) g.setLineDash([9, 7])
    g.beginPath(); g.arc(48, 48, 42, 0, TAU); g.fillStyle = known ? (e.pos === 0 ? '#fffdf0' : col) : S.theme.bg; g.fill()
    g.strokeStyle = e.pos === 0 ? S.theme.ink : col; g.stroke()
    g.fillStyle = known && e.pos !== 0 ? '#fffdf0' : S.theme.ink
    g.font = `500 ${(e.sym || '?').length > 2 ? 28 : 38}px "Jost Variable", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'
    g.fillText(e.sym || '?', 48, 51)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, alphaTest: 0.05 }))
    s.userData.pick = e.id
    S.pickables.push(s)
    S.scene.add(s)
    const p = LAYOUT[mode](e, vec(0, 0, 0)); s.position.copy(p)
    return { e, s, from: p.clone(), to: p.clone(), base: e.mid ? (e.many ? 0.28 : 0.36) : 0.46 }
  })
  // One curve per octave, coloured along its length.
  const curves = OCTAVES.map((o) => {
    const n = 40; const pts = Array.from({ length: n + 1 }, () => vec(0, 0, 0))
    const l = S.line(pts, { colors: pts.map((_, i) => S.toneAt((i / n) * 8)), width: 2.4, opacity: 0.75 })
    return { o, n, pts, l, from: pts.map(() => vec(0, 0, 0)), to: pts.map(() => vec(0, 0, 0)) }
  })
  const aim = () => {
    nodes.forEach((n) => { n.from.copy(n.s.position); LAYOUT[mode](n.e, n.to) })
    curves.forEach((c) => c.pts.forEach((p, i) => { c.from[i].copy(p); LAYOUT[mode]({ oct: c.o.n, f: i / c.n }, c.to[i]) }))
    k = 0
  }
  aim(); k = 0.999
  curves.forEach((c) => c.pts.forEach((p, i) => p.copy(c.to[i])))
  const lines = S.group()
  const rings = periodicDimensions(S, { rIn: 4.85, R: 7.75, parent: lines, full: false })
  const axis = S.group()
  S.line([[0, 5.1, 0], [0, -5.6, 0]], { width: 1, color: S.theme.line, dashed: true, parent: axis })
  S.label('INERTIA LINE', { size: 0.24, pos: [0, 5.35, 0], parent: axis, color: S.theme.dim })
  const nums = S.group()
  OCTAVES.forEach((o) => S.label(String(o.n), { size: 0.34, pos: [-6.3, 4.1 - (o.n - 1) * 0.91, 0], parent: nums, color: S.theme.dim }))
  const halo = S.ring(1, { width: 3 }); const haloG = S.group(); haloG.add(halo); halo.rotation.x = Math.PI / 2
  const mateL = S.line([[0, 0, 0], [0, 0.1, 0]], { width: 1.6, dashed: true })
  const FOCUS = {
    all: null,
    tones: ['tones', 'lines', 'spec'],
    energy: ['form', 'volume', 'heat', 'charge'],
    sex: ['sex', 'dom']
  }
  let vis = { spiral: 1, wave: 0, strings: 0 }
  return {
    set (key, v) {
      if (key === 'layout' && v !== mode) { mode = v; aim() }
      if (key === 'filter') filter = v
      if (key === 'dims') dims = v
      if (key === 'select') selected = v
      if (key === 'hover') hover = v
    },
    update (t, dt) {
      if (k < 1) {
        k = S.paused ? 1 : Math.min(1, k + dt / 1.5)
        const q = smooth(0, 1, k)
        nodes.forEach((n) => n.s.position.lerpVectors(n.from, n.to, q))
        curves.forEach((c) => { c.pts.forEach((p, i) => p.lerpVectors(c.from[i], c.to[i], q)); S.setLine(c.l, c.pts, c.pts.map((_, i) => S.toneAt((i / c.n) * 8))) })
      }
      for (const m in vis) vis[m] = S.ease(vis[m], m === mode ? 1 : 0, dt, 6)
      const ringAlpha = dims === 'off' ? 0 : vis.spiral
      S.fade(lines, ringAlpha)
      if (ringAlpha > 0.01) {
        const keep = FOCUS[dims]
        for (const [lk, grp] of Object.entries(rings.layers)) {
          const on = !keep || keep.includes(lk)
          S.fade(grp, ringAlpha * (on ? 1 : 0.14))
        }
      }
      S.fade(axis, vis.wave); S.fade(nums, vis.strings)
      let sel = null; let mate = null
      nodes.forEach((n) => {
        const on = filter === 'all' || (filter === 'known' && !n.e.lost) || (filter === 'lost' && n.e.lost) || (filter === 'inert' && n.e.pos === 0) || (filter === 'crest' && n.e.pos === 4)
        n.s.material.opacity = on ? 1 : 0.13
        if (n.e.id === selected) sel = n
        const big = n.e.id === selected ? 1.6 : n.e.id === hover ? 1.3 : 1
        n.s.scale.setScalar(S.ease(n.s.scale.x || n.base, n.base * big, dt, 12))
      })
      haloG.visible = !!sel
      if (!sel?.e.mate) mateL.visible = false
      if (sel) {
        haloG.position.copy(sel.s.position); haloG.quaternion.copy(S.camera.quaternion); haloG.scale.setScalar(0.42 + 0.03 * Math.sin(t * 3))
        mate = nodes.find((n) => n.e.id === sel.e.mate)
        const key = selected + mode + k
        if (mate && key !== linked) { mateL.visible = true; S.setLine(mateL, [sel.s.position, mate.s.position]) }
        linked = key
      }
    }
  }
}
