import { TAU, lerp, smooth, vec } from '../stage.js'

// Atomic Suicide? Fig. 41 "Nature's ultimate particle", with Figs. 6 and 7.
export function particle (S) {
  const wide = [1.9, 2.18, 2.42, 2.62]
  const tight = [0.62, 0.78, 0.92, 1.04]
  const rings = wide.map((r, k) => {
    const g = S.group()
    const l = S.ring(1, { width: k ? 2.2 : 7, parent: g })
    const beads = S.flow(10 + k * 2, (u, i, o) => o.set(Math.cos(u * TAU), 0, Math.sin(u * TAU)), { size: 0.12, speed: 0.05, parent: g })
    return { g, l, beads }
  })
  const g = S.group()
  g.rotation.x = 0.35
  rings.forEach((r) => g.add(r.g))
  const core = S.sun(1, { parent: g })
  const shaft = S.group(g)
  for (const d of [-1, 1]) S.line([[0, d * 1.15, 0], [0, d * 2.6, 0]], { dashed: true, width: 1.2, color: S.theme.dim, parent: shaft })
  const rest = S.label('REST', { size: 0.52, pos: [0, 0.14, 0] })
  const rest2 = S.label('gravity area', { size: 0.24, pos: [0, -0.36, 0], font: 'Jost Variable', color: S.theme.dim })
  const birth = S.arrow([-3.3, -1.3, 0], [-3.3, 1.3, 0], { color: S.tone(2) })
  const death = S.arrow([3.3, 1.3, 0], [3.3, -1.3, 0], { color: S.tone(6) })
  S.label('BIRTH', { size: 0.34, pos: [-3.3, 1.72, 0], color: S.tone(2) })
  S.label('compression heats', { size: 0.2, pos: [-3.3, -2.3, 0], font: 'Jost Variable', color: S.theme.dim })
  S.label('DEATH', { size: 0.34, pos: [3.3, 1.72, 0], color: S.tone(6) })
  S.label('expansion cools', { size: 0.2, pos: [3.3, -2.3, 0], font: 'Jost Variable', color: S.theme.dim })
  let m = 0; let target = 0
  return {
    set (k, v) { if (k === 'm') target = v / 100 },
    update (t, dt) {
      m = S.ease(m, target, dt, 5)
      rings.forEach((r, k) => {
        const R = lerp(wide[k], tight[k], m)
        r.g.scale.setScalar(R)
        r.beads.userData.step(dt, (2.2 / R) ** 2)
        r.beads.userData.size = 0.1 + 0.05 * m
        r.l.material.color.set(S.theme.ink).lerp(S.toneAt(4), m * 0.9)
      })
      const c = lerp(0.001, 0.52, smooth(0.15, 1, m))
      core.scale.setScalar(c)
      core.userData.h.material.opacity = 0.9 * m
      const o = 1 - smooth(0.1, 0.45, m)
      rest.material.opacity = o; rest2.material.opacity = o
      shaft.scale.y = lerp(1, 0.72, m)
      birth.children[0].material.opacity = 0.35 + 0.65 * m
      death.children[0].material.opacity = 1 - 0.65 * m
    }
  }
}

// Atomic Suicide? Fig. 48 "A mind-centered thought-ring of motion".
export function thoughtRing (S) {
  const words = ['vision', 'love', 'idea', 'still small voice', 'knowledge', 'energy', 'beauty', 'concept', 'balance', 'inspiration', 'instinct', 'intuition', 'rhythm']
  const ring = S.group()
  for (let k = 0; k < 9; k++) S.ring(3 + k * 0.075, { width: k === 4 ? 3 : 1.1, opacity: 0.9 - Math.abs(k - 4) * 0.14, parent: ring })
  const beads = S.flow(150, (u, i, o) => {
    const r = 3 + (i % 9) * 0.075; const a = u * TAU + i * 2.4
    o.set(Math.cos(a) * r, 0, Math.sin(a) * r)
  }, { size: 0.08, speed: 0.06, parent: ring })
  // Loose strokes trailing off the ring, as in the chalk drawing.
  const trails = S.group()
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * TAU; const pts = []
    for (let j = 0; j <= 12; j++) { const u = j / 12; const r = 3.65 + u * u * 0.9; const b = a - u * 0.42; pts.push([Math.cos(b) * r, 0, Math.sin(b) * r]) }
    S.line(pts, { width: 1, opacity: 0.35, parent: trails, color: S.theme.dim })
  }
  words.forEach((w, i) => {
    const a = (i / words.length) * TAU - Math.PI / 2
    const pts = []
    for (let j = 0; j <= 14; j++) { const u = j / 14; const r = 0.42 + u * 2.4; const b = a + u * 0.34; pts.push([Math.cos(b) * r, 0, Math.sin(b) * r]) }
    S.line(pts, { width: 1.1, opacity: 0.42, color: S.theme.dim })
    S.label(w, { size: 0.215, font: 'Jost Variable', pos: [Math.cos(a + 0.24) * 1.98, 0.05, Math.sin(a + 0.24) * 1.98] })
  })
  S.ring(0.46, { width: 2.4 })
  S.glow(2.6, { opacity: 0.22 })
  S.label('MIND', { size: 0.23, font: 'Jost Variable', weight: 500, pos: [0, 0.05, 0] })
  S.label('BODY', { size: 0.34, pos: [0, 0, -4.15] })
  S.label('sensations', { size: 0.24, pos: [0, 0, 4.05], font: 'Jost Variable', color: S.theme.dim })
  let v = 1; let target = 1
  return {
    set (k, x) { if (k === 'still') target = x ? 0 : 1 },
    update (t, dt) {
      v = S.ease(v, target, dt, 2.2)
      beads.userData.step(dt, v)
      S.fade(ring, 0.1 + 0.9 * v)
      S.fade(trails, v)
    }
  }
}

// Atomic Suicide? Figs. 65-66 and A New Concept Figs. 101-102.
export function bridge (S) {
  const L = 2.1
  const at = (x, s = 1) => vec(x, s * 1.35 * Math.cos((x / L) * Math.PI), 0)
  const curve = (s) => { const p = []; for (let i = 0; i <= 220; i++) p.push(at(lerp(-2 * L - 0.6, 2 * L + 0.6, i / 220), s)); return p }
  S.line(curve(1), { width: 2.8 })
  S.line(curve(-1), { width: 1.4, dashed: true, color: S.theme.line })
  S.line([[-5.6, 0, 0], [5.6, 0, 0]], { width: 1, color: S.theme.line })
  S.label('zero', { size: 0.2, pos: [5.2, -0.28, 0], font: 'Jost Variable', color: S.theme.dim })
  const nodes = []
  for (let i = -2; i <= 2; i++) {
    for (const s of [1, -1]) {
      const g = S.sun(0.24); g.position.copy(at(i * L, s))
      const dark = S.ring(0.3, { width: 2, color: S.theme.line }); dark.rotation.x = Math.PI / 2; dark.position.copy(g.position)
      nodes.push({ g, dark, s, i })
    }
  }
  const give = S.flow(70, (u, i, o) => {
    const k = (i % 5) - 2
    const a = at(k * L, 1); const w = Math.sin(u * Math.PI) * 0.5
    o.set(a.x + w * Math.sin(i * 1.7), lerp(a.y, -a.y, u), w * Math.cos(i * 1.7))
  }, { size: 0.075, speed: 0.12, color: S.tone(4) })
  let half = 0; let target = 0; let auto = true; let ph = 0
  return {
    set (k, v) { if (k === 'phase') { target = v / 100; auto = false } if (k === 'auto') auto = v },
    update (t, dt) {
      if (auto) { ph += dt * 0.35; half = 0.5 - 0.5 * Math.cos(ph) } else half = S.ease(half, target, dt, 5)
      for (const n of nodes) {
        const v = n.s === 1 ? 1 - half : half
        n.g.scale.setScalar(0.18 + 0.95 * v)
        n.g.userData.h.material.opacity = 0.9 * v
        n.dark.material.opacity = 1 - v * 0.8
      }
      const dir = auto ? Math.sign(Math.sin(ph)) : (half > 0.5 ? 1 : -1)
      give.userData.step(dt, dir)
      give.material.opacity = 0.25 + 0.75 * Math.sin(half * Math.PI)
    }
  }
}
