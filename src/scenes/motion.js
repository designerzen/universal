import { TAU, lerp, clamp, vec, THREE } from '../stage.js'
import { POSITIONS } from '../data/tones.js'

// The Universal One, scan p. 26 "The Cosmic Pendulum" with the clock of p. 53.
export function pendulum (S) {
  const pivot = [0, 3.3, 0]
  const len = 5.5; const max = 0.9
  // The swing runs 4+ 3+ 2+ 1+ 0 1- 2- 3- 4-: contraction left, expansion right.
  const stops = ['4+', '3+', '2+', '1+', '0', '1−', '2−', '3−', '4−']
  const tone = [4, 3, 2, 1, 0, 7, 6, 5, 4]
  const ang = (i) => lerp(-max, max, i / 8)
  const at = (a, r = len) => vec(Math.sin(a) * r, pivot[1] - Math.cos(a) * r, 0)
  // Clock face: a ten-turn spiral, one ring for each octave.
  const clock = S.group(); clock.position.set(0, 0.55, -0.9)
  const face = []; const cols = []
  for (let i = 0; i <= 900; i++) {
    const u = i / 900; const a = u * TAU * 5 - Math.PI / 2; const r = 0.1 + u * 1.75
    face.push([Math.cos(a) * r, Math.sin(a) * r, 0])
    cols.push(S.toneAt(((u * 10) % 1) * 8))
  }
  S.line(face, { colors: cols, width: 2.4, parent: clock })
  for (let k = 1; k <= 10; k++) S.label(String(k), { size: 0.17, fixed: true, font: 'Jost Variable', color: S.theme.dim, parent: clock, pos: [(k % 2 ? 1 : -1) * (0.1 + (k - 0.5) * 0.175), 0, 0.02] })
  const rim = S.ring(2.05, { width: 1.2, color: S.theme.dim, parent: clock }); rim.rotation.x = Math.PI / 2
  const arc = []
  for (let i = 0; i <= 80; i++) arc.push(at(lerp(-max, max, i / 80), len + 0.62))
  S.line(arc, { width: 1.2, color: S.theme.line })
  const marks = stops.map((s, i) => {
    const p = at(ang(i)); const c = S.tone(tone[i])
    const r = S.ring(0.36, { width: 1.6, color: c }); r.rotation.x = Math.PI / 2; r.position.copy(p)
    S.label(s, { size: 0.3, color: c, pos: at(ang(i), len + 0.98), font: 'Jost Variable', weight: 500 })
    return r
  })
  S.label('INHALATION', { size: 0.33, pos: [-4.4, 2.5, 0], color: S.tone(2) })
  S.label('contraction, winding up', { size: 0.21, pos: [-4.4, 2.05, 0], font: 'Jost Variable', color: S.theme.dim })
  S.label('EXHALATION', { size: 0.33, pos: [4.4, 2.5, 0], color: S.tone(6) })
  S.label('expansion, running down', { size: 0.21, pos: [4.4, 2.05, 0], font: 'Jost Variable', color: S.theme.dim })
  const top = S.ring(0.3, { width: 2.4 }); top.position.set(...pivot); top.rotation.x = Math.PI / 2
  const rod = S.line([[0, 0, 0], [0, -len, 0]], { width: 1.8 }); rod.position.set(...pivot)
  const bob = S.globe(0.3, { color: S.tone(4) })
  const shine = S.glow(2)
  let a = 0; let target = 4; let free = true; let ph = 0
  return {
    set (k, v) { if (k === 'free') free = v; if (k === 'pos') { target = v; free = false } },
    update (t, dt) {
      if (free) { ph += dt * 0.85; a = Math.sin(ph) * max } else { a = S.ease(a, ang(target), dt, 5); ph = Math.asin(clamp(a / max, -1, 1)) }
      rod.rotation.z = a
      const p = at(a); bob.position.copy(p); shine.position.copy(p)
      const f = clamp((a / max + 1) * 4, 0, 8); const i = Math.round(f)
      const j = Math.floor(f); const c = new THREE.Color(S.tone(tone[j])).lerp(new THREE.Color(S.tone(tone[Math.min(8, j + 1)])), f - j)
      bob.material.uniforms.ink.value.copy(c); shine.material.color.copy(c)
      const pot = Math.abs(f - 4) / 4
      bob.scale.setScalar(lerp(0.36, 0.24, pot)); shine.material.opacity = 0.1 + 0.85 * pot
      clock.rotation.z = -a * 1.2
      marks.forEach((m, k) => { m.material.linewidth = k === i ? 4 : 1.4 })
      this.position = stops[i]
    }
  }
}

// The Universal One, scan p. 31 "All direction is curved, all motion is spiral".
export function spirals (S) {
  const R = 2.45
  const centres = [vec(-R, 0, 0), vec(R, 0, 0)]
  let turns = 5; let mode = 'both'
  const path = (u, which, arm, out) => {
    // u: 0 at the shared inertial plane, 1 at the centre.
    const r = R * (1 - u) ** 1.15
    const a = (which ? Math.PI : 0) + arm * Math.PI + u * turns * TAU
    const c = centres[which]
    // The wells cup in opposite directions, so the plane becomes two vortices.
    return out.set(c.x + Math.cos(a) * r, (which ? 1 : -1) * 1.5 * (1 - r / R), Math.sin(a) * r)
  }
  const arms = []
  for (const w of [0, 1]) for (const arm of [0, 1]) {
    arms.push({ w, arm, l: S.line([[0, 0, 0], [0, 0, 1]], { width: arm ? 1.4 : 2.8, dashed: !!arm, color: arm ? S.tone(6) : S.tone(2) }) })
  }
  const redraw = () => arms.forEach((o) => {
    const pts = []
    for (let i = 0; i <= 520; i++) pts.push(path(i / 520, o.w, o.arm, vec(0, 0, 0)))
    S.setLine(o.l, pts)
  })
  redraw()
  const inn = S.flow(64, (u, i, o) => path(u * u * (3 - 2 * u) * 0.985, i % 2, 0, o), { color: S.tone(3), size: 0.12, speed: 0.07 })
  const out = S.flow(64, (u, i, o) => path(1 - u * 0.985, i % 2, 1, o), { color: S.tone(6), size: 0.09, speed: 0.07 })
  centres.forEach((c, k) => { const s = S.sun(0.1); s.position.set(c.x, (k ? 1 : -1) * 1.5, 0) })
  const pl = S.plane(3.2, 5.2, { opacity: 0.09 }); pl.rotation.y = Math.PI / 2
  S.line([[0, 0, -2.6], [0, 0, 2.6]], { width: 1, color: S.theme.dim, dashed: true })
  S.label('inertial plane', { size: 0.24, pos: [0, 1.85, 0], font: 'Jost Variable', color: S.theme.dim })
  return {
    set (k, v) { if (k === 'turns') { turns = v; redraw() } if (k === 'mode') mode = v },
    update (t, dt) {
      const i = mode !== 'out'; const o = mode !== 'in'
      arms.forEach((a) => { a.l.visible = a.arm ? o : i })
      inn.visible = i; out.visible = o
      inn.userData.step(dt); out.userData.step(dt)
    }
  }
}
