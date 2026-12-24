import { TAU, lerp, clamp, smooth, vec, THREE } from '../stage.js'

const helix = (y0, y1, r, turns, n, out = []) => {
  for (let i = 0; i <= n; i++) { const u = i / n; const y = lerp(y0, y1, u); const a = u * turns * TAU; const R = r(y); out.push([Math.cos(a) * R, y, -Math.sin(a) * R]) }
  return out
}

// The Universal One, scan p. 170 "All vortices turn from west to east".
export function vortex (S) {
  const H = 3.1
  let c = 0; let target = 0.15
  const outer = S.group()
  const strong = S.line(helix(-H, H, (y) => Math.abs(y) / H, 15, 700), { width: 3, color: S.tone(2), parent: outer })
  const weak = S.line(helix(-H, H, (y) => 0.93 * Math.abs(y) / H, -11, 600), { width: 1.2, color: S.tone(6), dashed: true, parent: outer })
  // Inner opposing cones: the resistance the drawing hatches at the centre.
  const inner = S.group()
  for (const s of [1, -1]) {
    const pts = helix(0, s * 1.5, (y) => 0.34 * (1 - Math.abs(y) / 1.5), 12, 360)
    S.line(pts, { width: 1.3, color: S.theme.dim, parent: inner })
  }
  const inflow = S.flow(150, (u, i, o) => {
    const s = i % 2 ? 1 : -1; const y = H * (1 - u) ** 1.35; const a = u * 7 * TAU + i
    o.set(Math.cos(a) * y / H, s * y, -Math.sin(a) * y / H)
  }, { color: S.tone(3), size: 0.09, speed: 0.12, parent: outer })
  const outflow = S.flow(80, (u, i, o) => {
    const s = i % 2 ? 1 : -1; const y = H * u ** 0.8; const a = u * 5 * TAU + i
    o.set(Math.cos(a) * 0.93 * y / H, s * y, -Math.sin(a) * 0.93 * y / H)
  }, { color: S.tone(6), size: 0.07, speed: 0.1, parent: outer })
  const frame = S.box([2, H * 2, 2], { color: S.theme.line, opacity: 0.6, parent: outer })
  const core = S.sun(0.09)
  S.line([[0, -H - 0.3, 0], [0, H + 0.3, 0]], { width: 1, dashed: true, color: S.theme.dim })
  S.label('NORTH', { size: 0.42, pos: [2.6, 0, 0] })
  S.arrow([1.75, 0, 0], [0.75, 0, 0], { width: 1.2 })
  S.label('SOUTH', { size: 0.3, pos: [0, H + 0.62, 0], color: S.theme.dim })
  S.label('SOUTH', { size: 0.3, pos: [0, -H - 0.62, 0], color: S.theme.dim })
  return {
    set (k, v) { if (k === 'c') target = v / 100; if (k === 'flow') { inflow.visible = strong.visible = v !== 'out'; outflow.visible = weak.visible = v !== 'in' } },
    update (t, dt) {
      c = S.ease(c, target, dt, 4)
      const R = lerp(2.3, 0.5, c)
      outer.scale.set(R, 1, R)
      const w = clamp((1.4 / R) ** 1.3, 0.3, 4)
      inflow.userData.step(dt, w); outflow.userData.step(dt, w)
      strong.rotation.y += dt * 0.35 * w; weak.rotation.y -= dt * 0.25 * w
      inner.rotation.y -= dt * 0.8 * w
      core.scale.setScalar(lerp(0.7, 2.4, c))
      frame.material.opacity = 0.5
    }
  }
}

// The Universal One, scan p. 156 "The Tornado Principle".
export const TORNADO = ['Calm day', 'Windy day', 'High wind', 'Danger threatens', 'The crash']
export function tornado (S) {
  // Half-height, base radius and overlap of the two cones at each of the five panels.
  const H = [0.75, 1.9, 2.3, 2.9, 3.4]; const R = [4.2, 1.9, 1.25, 0.72, 0.42]; const O = [0.45, 0.85, 0.5, 0.16, 0]
  const at = (a, s) => { const i = clamp(Math.floor(s), 0, 3); return lerp(a[i], a[i + 1], s - i) }
  const cones = [1, -1].map((s) => {
    const g = S.group()
    const l = S.line(helix(0, 1, (y) => y, 13, 620), { width: 2.4, color: S.tone(s > 0 ? 2 : 3), parent: g })
    const f = S.flow(110, (u, i, o) => { const y = (1 - u) ** 1.3; const a = u * 8 * TAU + i; o.set(Math.cos(a) * y, y, -Math.sin(a) * y) }, { size: 0.09, speed: 0.1, parent: g, color: S.theme.ink })
    return { s, g, l, f }
  })
  const ground = S.group()
  S.annulus(0, 5, { opacity: 0.09, parent: ground })
  for (let r = 1; r <= 5; r++) S.ring(r, { width: 1, color: S.theme.line, opacity: 0.8, parent: ground })
  const town = []
  for (let i = 0; i < 30; i++) {
    const a = i * 2.399; const r = 0.75 + Math.sqrt(i / 30) * 3.4; const h = 0.12 + ((i * 7) % 5) * 0.045
    const b = S.solid(new THREE.BoxGeometry(0.17, h, 0.17), { color: S.theme.ink })
    town.push({ b, a, r, h, k: (i * 13) % 7 })
  }
  S.label('ground level', { size: 0.24, pos: [3.5, 0.45, -3.1], font: 'Jost Variable', color: S.theme.dim })
  const spark = S.glow(3, { color: '#ffd9a0' })
  let s = 1; let target = 1; let spin = 0
  return {
    set (k, v) { if (k === 'stage') target = v },
    update (t, dt) {
      s = S.ease(s, target, dt, 3)
      const h = at(H, s); const r = at(R, s); const o = at(O, s)
      const w = clamp((2 / r) ** 1.15, 0.35, 6)
      for (const c of cones) {
        c.g.scale.set(r, c.s * h, r); c.g.position.y = -c.s * o
        c.g.rotation.y += dt * w * 0.9 * c.s
        c.l.material.linewidth = lerp(2.6, 1.6, s / 4)
        c.f.userData.step(dt, w)
      }
      spin += dt * w
      const lift = smooth(3.4, 4, s)
      for (const n of town) {
        const near = lift * smooth(2.8, 0.7, n.r)
        const a = n.a - spin * near * 0.8
        const rr = lerp(n.r, 0.35 + n.k * 0.09, near)
        n.b.position.set(Math.cos(a) * rr, n.h / 2 + near * (0.4 + n.k * 0.3 + Math.sin(t * 3 + n.k) * 0.12), Math.sin(a) * rr)
        n.b.rotation.set(near * (t * 2 + n.k), a, near * (t + n.k))
      }
      spark.material.opacity = lift * 0.9
      spark.scale.setScalar(1 + lift * 2)
    }
  }
}
