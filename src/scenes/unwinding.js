import { TAU, lerp, clamp, smooth, vec, THREE } from '../stage.js'

// The Universal One, scan p. 225 "Evolution of mass from plane to sphere";
// Atomic Suicide? Figs. 30-31 for the rings thrown off after maturity.
export function massCycle (S) {
  const flat = [0.03, 0.1, 0.34, 0.68, 1, 0.68, 0.34, 0.1, 0.03]
  const rad = [3.3, 2.9, 2.1, 1.65, 1.42, 1.55, 1.75, 2.0, 2.3]
  const at = (a, p) => { const i = clamp(Math.floor(p), 0, 7); return lerp(a[i], a[i + 1], p - i) }
  const body = S.globe(1, { lines: 12 })
  const shine = S.glow(6, { opacity: 0 })
  const cloud = S.flow(900, (u, i, o) => {
    const r = Math.sqrt((i * 0.6180339) % 1); const a = u * TAU + i * 2.399
    o.set(Math.cos(a) * r, (((i * 0.7548) % 1) - 0.5) * 2 * Math.sqrt(1 - r * r), Math.sin(a) * r)
  }, { size: 0.05, speed: 0.03 })
  const rings = [0, 1, 2, 3].map((k) => {
    const g = S.group()
    const l = [S.ring(1, { width: 3.4 - k * 0.4, parent: g }), S.ring(1.035, { width: 1, parent: g })]
    const b = S.flow(4, (u, i, o) => o.set(Math.cos(u * TAU), 0, Math.sin(u * TAU)), { size: 0.13, speed: 0.05, parent: g })
    return { g, b, l }
  })
  S.line([[0, -2.6, 0], [0, 2.6, 0]], { width: 1, dashed: true, color: S.theme.dim })
  const poles = [S.arrow([0, 3, 0], [0, 2.1, 0], { color: S.tone(2) }), S.arrow([0, -3, 0], [0, -2.1, 0], { color: S.tone(2) })]
  const equator = [0, 1, 2, 3, 4, 5].map((k) => {
    const a = (k / 6) * TAU
    return S.arrow([Math.cos(a) * 3.7, 0, Math.sin(a) * 3.7], [Math.cos(a) * 4.5, 0, Math.sin(a) * 4.5], { color: S.tone(6) })
  })
  let p = 1; let target = 4; let auto = false
  return {
    set (k, v) { if (k === 'pos') { target = +v; auto = false } if (k === 'auto') auto = v },
    update (t, dt) {
      if (auto) p = (p + dt * 0.55) % 8; else p = S.ease(p, target, dt, 4)
      const r = at(rad, p); const y = r * at(flat, p); const c = S.toneAt(p)
      body.scale.set(r, y, r); body.rotation.y += dt * 0.5; body.material.uniforms.ink.value.copy(c)
      const neb = 1 - smooth(0.7, 2.2, Math.min(p, 8 - p))
      S.fade(body, 1 - neb * 0.85)
      cloud.scale.set(r * 1.15, y * 1.6 + 0.02, r * 1.15)
      cloud.material.opacity = 0.15 + 0.85 * neb; cloud.material.color.copy(c); cloud.userData.step(dt)
      shine.material.opacity = 0.75 * smooth(3, 4, p) * (1 - smooth(4, 5, p))
      rings.forEach((g, k) => {
        const v = smooth(4.05 + k * 0.75, 5 + k * 0.75, p)
        g.g.scale.setScalar(lerp(r, r + 0.45 + (3 - k) * 0.4, v))
        g.l.forEach((q) => q.material.color.copy(c)); g.b.material.color.copy(c)
        S.fade(g.g, v * (1 - 0.7 * smooth(7.2, 8, p))); g.b.userData.step(dt)
      })
      const wind = 1 - smooth(3.6, 4.4, p)
      poles.forEach((o) => S.fade(o, wind)); equator.forEach((o) => S.fade(o, 1 - wind))
    }
  }
}

// The Universal One, scan p. 206 "The Universal See-Saw".
export function seesaw (S) {
  const L = 3
  const post = S.solid(new THREE.ConeGeometry(0.62, 3.1, 4), { color: S.theme.dim, flat: true })
  post.position.y = -1.6; post.rotation.y = Math.PI / 4
  const floor = S.plane(9, 4, { opacity: 0.07 }); floor.rotation.x = -Math.PI / 2; floor.position.y = -3.16
  const arc = (d) => Array.from({ length: 81 }, (_, i) => { const a = lerp(-1.05, 1.05, i / 80); return [d * Math.cos(a) * (L + 1.05), Math.sin(a) * (L + 1.05), 0] })
  for (const d of [-1, 1]) {
    S.line(arc(d), { width: 1, color: S.theme.line })
    ;['A', 'B', 'C', 'D', 'E'].forEach((s, i) => { const a = lerp(-0.96, 0.96, i / 4); S.label(s, { size: 0.28, font: 'Jost Variable', color: S.theme.dim, pos: [d * Math.cos(a) * (L + 1.4), Math.sin(a) * (L + 1.4), 0] }) })
  }
  const beam = S.group()
  S.solid(new THREE.BoxGeometry(2 * L, 0.09, 0.3), { parent: beam })
  const ends = [-1, 1].map((d) => {
    const g = S.group(beam); g.position.x = d * L
    return { d, m: S.globe(1, { parent: g, color: S.tone(d < 0 ? 2 : 6), lines: 9 }) }
  })
  S.globe(0.16, {}).position.z = 0.2
  let k = 0; let target = 1; let auto = false; let ph = 0
  return {
    set (n, v) { if (n === 'k') { target = +v; auto = false } if (n === 'auto') auto = v },
    update (t, dt) {
      if (auto) { ph += dt * 0.6; k = Math.sin(ph) * 2 } else { k = S.ease(k, target, dt, 4); ph = Math.asin(clamp(k / 2, -1, 1)) }
      // The right-hand mass rises as it expands; the left sinks as it contracts.
      beam.rotation.z = k * 0.48
      ends.forEach((e) => {
        const r = 0.42 * 2 ** (e.d * k * 0.62)
        e.m.scale.setScalar(r); e.m.position.y = r + 0.05; e.m.rotation.y += dt * (e.d < 0 ? 1 : 0.4)
      })
    }
  }
}

// The Universal One, scan p. 245 (cone of revolution) and p. 243 (unwinding).
export function orbits (S) {
  const H = 4.4; const top = 2.7
  const cone = S.group(); const spokes = []
  for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU; spokes.push([0, top, 0], [Math.cos(a) * 4, top - H, Math.sin(a) * 4]) }
  S.segments(spokes, { width: 0.8, opacity: 0.22, parent: cone })
  S.ring(4, { width: 1.6, parent: cone }).position.y = top - H
  S.line([[0, top, 0], [0, top - H - 0.4, 0]], { width: 1, dashed: true, color: S.theme.dim })
  S.label('NORTH', { size: 0.36, pos: [0, top + 0.36, 0] })
  S.label('SOUTH', { size: 0.36, pos: [0, top - H - 0.75, 0] })
  const y0 = 0.1
  const sun = S.sun(0.26); sun.position.y = y0
  const P = ['A', 'B', 'C', 'D', 'E'].map((n, i) => {
    const g = S.group(); const color = S.tone([4, 3, 5, 6, 7][i])
    S.ring(1, { width: 1.8, color, parent: g })
    return { g, i, a: i * 1.7, ball: S.globe(0.1 + i * 0.065, { color, lines: 5 }), tag: S.label(n, { size: 0.3, font: 'Jost Variable', weight: 500 }) }
  })
  let age = 0; let target = 0.1
  const v = vec(0, 0, 0)
  return {
    set (k, x) { if (k === 'age') target = x / 100; if (k === 'cone') cone.visible = x },
    update (t, dt) {
      age = S.ease(age, target, dt, 3)
      P.forEach((p) => {
        const r = lerp(0.62 + p.i * 0.36, 0.85 + p.i * 0.78, age)
        p.g.position.y = y0; p.g.scale.setScalar(r); p.g.rotation.set(age * p.i * 0.23, p.i * 0.9 * age, 0)
        // Equal areas in equal times across the whole system, as he reads Kepler.
        p.a -= dt * 1.15 / (r * r)
        v.set(Math.cos(p.a) * r, 0, Math.sin(p.a) * r).applyEuler(p.g.rotation)
        p.ball.position.set(v.x, v.y + y0, v.z)
        p.tag.position.set(v.x, v.y + y0 + 0.34 + p.i * 0.06, v.z)
        p.ball.rotation.y += dt * 1.4
      })
    }
  }
}
