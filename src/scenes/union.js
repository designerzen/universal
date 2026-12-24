import { TAU, lerp, clamp, vec, THREE } from '../stage.js'
import { ELEMENTS, byId } from '../data/elements.js'

// Russell's rule: a pair balances when both sit on the same tone of the same octave.
export function imbalance (a, b) {
  const t = +a.key[0] - +b.key[0]
  const o = a.oct - b.oct
  return { signed: t * 2 + o, total: Math.abs(t) * 2 + Math.abs(o), tone: t, octave: o }
}

// The Universal One, scan p. 122 "Six Octave Working Range"; A New Concept Fig. 94.
export function mates (S) {
  const octs = [5, 6, 7, 8, 9]
  const place = (e, out) => {
    const k = e.oct - 5; const s = e.key.endsWith('+') ? 1 : -1
    const w = 2.1 + k * 0.56; const z = -k * 0.3; const lift = k * 0.2
    const n = e.key[0]
    if (e.pos === 4) return out.set(0, 1.1 + w * 0.92, z)
    if (n === '1') return out.set(s * w, -1.5 + lift, z)
    if (n === '2') return out.set(s * w, -0.3 + lift, z)
    if (n === '3') return out.set(s * w, 0.9 + lift, z)
    const u = (n.charCodeAt(0) - 64) / ((e.many ? 13 : 5) + 1)
    const a = lerp(0.1, Math.PI / 2, u)
    return out.set(s * Math.cos(a) * w, 0.9 + lift + Math.sin(a) * (w * 0.92 + 0.2 - lift), z)
  }
  const nodes = ELEMENTS.filter((e) => octs.includes(e.oct) && e.pos !== 0 && !e.lost).map((e) => {
    const p = place(e, vec(0, 0, 0)); const c = S.tone(e.pos)
    const g = S.group(); g.position.copy(p)
    const big = e.mid ? (e.many ? 0.1 : 0.15) : 0.22
    S.solid(new THREE.SphereGeometry(big, 20, 14), { color: c, parent: g })
    if (!e.mid) S.label(e.sym, { size: 0.27, fixed: true, font: 'Jost Variable', weight: 500, parent: g, pos: e.pos === 4 ? [0.42, 0, 0.1] : [0, big + 0.16, 0.1] })
    return { e, g, p }
  })
  for (const o of octs) {
    const pts = nodes.filter((n) => n.e.oct === o).sort((a, b) => a.e.f - b.e.f).map((n) => n.p)
    if (o < 7) {
      // Octaves without mid-tones still follow the arch from 3 up to 4.
      const [b, n] = [pts[2], pts[4]]; const top = pts[3]
      const arc = (q) => Array.from({ length: 13 }, (_, i) => { const a = (i + 1) / 14 * Math.PI / 2; return vec(Math.cos(a) * q.x, q.y + Math.sin(a) * (top.y - q.y), q.z) })
      pts.splice(4, 0, ...arc(n).reverse()); pts.splice(3, 0, ...arc(b))
    }
    S.line(pts, { width: 1, color: S.theme.line, opacity: 0.8 })
  }
  S.label('charging side', { size: 0.27, pos: [4.6, -2.3, 0], font: 'Jost Variable', color: S.tone(2) })
  S.label('discharging side', { size: 0.27, pos: [-4.6, -2.3, 0], font: 'Jost Variable', color: S.tone(6) })

  // The balance: a beam on a fulcrum, with the salt crystal growing over it.
  const beam = S.group(); beam.position.set(0, -2.1, 1.4)
  S.line([[-2, 0, 0], [2, 0, 0]], { width: 3.4, parent: beam })
  const pans = [-1, 1].map((s) => {
    const g = S.group(beam); g.position.x = s * 2
    return S.solid(new THREE.SphereGeometry(0.28, 28, 20), { parent: g })
  })
  const foot = S.solid(new THREE.ConeGeometry(0.28, 0.6, 4), { color: S.theme.dim, flat: true })
  foot.position.set(0, -2.43, 1.4)
  const crystal = S.group(); crystal.position.set(0, -0.35, 1.4)
  const box = S.solid(new THREE.BoxGeometry(1.15, 1.15, 1.15), { color: '#eef3ea', opacity: 0.9, parent: crystal })
  S.box(1.15, { width: 2, parent: crystal })
  const links = [0, 1].map(() => S.line([[0, 0, 0], [0, 0.1, 0]], { width: 2.4 }))
  let pos = '6-1+'; let neg = '6-1-'; let tilt = 0; let skew = 0; let spin = 0.4; let drawn = ''
  const shear = new THREE.Matrix4(); const turn = new THREE.Matrix4()
  return {
    set (k, v) { if (k === 'pos') pos = v; if (k === 'neg') neg = v },
    update (t, dt) {
      const a = byId[pos]; const b = byId[neg]; const d = imbalance(a, b)
      tilt = S.ease(tilt, clamp(-d.signed * 0.09, -0.42, 0.42), dt, 4)
      skew = S.ease(skew, clamp(d.total * 0.15, 0, 0.8), dt, 4)
      beam.rotation.z = tilt; spin += dt * 0.35
      pans[1].material.color.set(S.tone(a.pos)); pans[0].material.color.set(S.tone(b.pos))
      shear.set(1, skew, 0, 0, 0, 1, 0, 0, 0, skew * 0.6, 1, 0, 0, 0, 0, 1).multiply(turn.makeRotationY(spin))
      crystal.children.forEach((c) => { c.matrixAutoUpdate = false; c.matrix.copy(shear) })
      box.material.opacity = 0.92 - skew * 0.6
      nodes.forEach((n) => { const on = n.e.id === pos || n.e.id === neg; n.g.scale.setScalar(S.ease(n.g.scale.x, on ? 1.6 : 1, dt, 8)) })
      if (drawn !== pos + neg) [pos, neg].forEach((id, i) => {
        const n = nodes.find((q) => q.e.id === id)
        S.setLine(links[i], [n.p, crystal.position]); links[i].material.color.set(S.tone(n.e.pos))
      })
      drawn = pos + neg
    }
  }
}

// The Universal One, scan p. 251 "Crystallization Chart No. 1"; Atomic Suicide? Fig. 68.
export function crystals (S) {
  const R = 3.15; const N = 24
  const at = (i, r = R) => vec(Math.sin((i / N) * TAU) * r, Math.cos((i / N) * TAU) * r, 0)
  const web = []
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) web.push(at(i), at(j))
  const mandala = S.group(); mandala.position.z = -1.3
  S.segments(web, { width: 0.8, opacity: 0.32, parent: mandala })
  S.ring(R + 0.12, { width: 1.6, parent: mandala }).rotation.x = Math.PI / 2
  S.ring(R + 0.78, { width: 1, parent: mandala, color: S.theme.dim }).rotation.x = Math.PI / 2
  // 1+ stands at the top of the plate and 4 at the sides, as printed.
  const tags = [['1+', 0, 1], ['2+', 2, 2], ['3+', 4, 3], ['4', 6, 4], ['3−', 8, 5], ['2−', 10, 6], ['1−', 12, 7], ['2−', 14, 6], ['3−', 16, 5], ['4', 18, 4], ['3+', 20, 3], ['2+', 22, 2]]
    .map(([s, i, tone]) => ({ tone, l: S.label(s, { size: 0.34, font: 'Jost Variable', weight: 500, color: S.tone(tone), parent: mandala, pos: at(i, R + 0.45).toArray() }) }))
  const sides = { 1: 24, 2: 8, 3: 6, 4: 4 }
  const figure = S.group(mandala); figure.position.z = 0.04
  const poly = {}
  for (const n of [1, 2, 3, 4]) {
    const g = poly[n] = S.group(figure); const k = sides[n]; const copies = n === 1 ? 1 : n === 4 ? 2 : 24 / k / 2
    for (let q = 0; q < copies; q++) {
      const pts = Array.from({ length: k }, (_, i) => at(i * (24 / k) + q * (n === 4 ? 3 : 1)))
      S.line(pts, { closed: true, width: q ? 1.4 : 3.2, opacity: q ? 0.6 : 1, parent: g })
    }
  }
  const rough = () => {
    const g = new THREE.IcosahedronGeometry(1.1, 3); const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const v = vec(p.getX(i), p.getY(i), p.getZ(i))
      const k = 1 + 0.16 * Math.sin(v.x * 5.1 + v.y * 3.3) + 0.12 * Math.sin(v.z * 6.7 - v.y * 4.1)
      p.setXYZ(i, v.x * k, v.y * k * 0.8, v.z * k)
    }
    g.computeVertexNormals()
    return g
  }
  const shapes = {
    4: new THREE.BoxGeometry(1.7, 1.7, 1.7),
    3: new THREE.CylinderGeometry(0.95, 0.95, 2.1, 6),
    2: new THREE.CylinderGeometry(1, 1, 1.7, 8),
    1: rough()
  }
  const holder = S.group(); holder.position.z = 1.1; holder.rotation.x = 0.42
  const solid = S.solid(shapes[4], { flat: true, parent: holder })
  const wire = new THREE.LineSegments(new THREE.EdgesGeometry(shapes[4], 20), new THREE.LineBasicMaterial({ color: S.theme.ink }))
  holder.add(wire)
  let p = 4; let shown = 4; let pop = 1
  return {
    set (k, v) { if (k === 'pos') p = +v },
    update (t, dt) {
      const n = p <= 4 ? p : 8 - p
      if (shown !== n) {
        shown = n; solid.geometry = shapes[n]; wire.geometry.dispose()
        wire.geometry = new THREE.EdgesGeometry(shapes[n], n === 1 ? 14 : 20); pop = S.paused ? 1 : 0.4
      }
      pop = S.ease(pop, 1, dt, 7)
      solid.material.color.set(S.tone(p))
      holder.scale.setScalar(pop); holder.rotation.y += dt * 0.4
      for (const k in poly) { poly[k].visible = +k === n; poly[k].children.forEach((c) => c.material.color.set(S.tone(p))) }
      tags.forEach((g) => { g.l.material.opacity = g.tone === p ? 1 : 0.5 })
    }
  }
}

// The Universal One, scan pp. 176-180 "Universal Mathematics".
export function ratios (S) {
  const sizes = [8, 4, 2, 1]; const u = 0.42; const pale = '#fffbe8'
  const g = S.group(); g.position.set(0, -3.15, 0)
  let y = 0
  const parts = sizes.map((s, i) => {
    const o = S.group(g); const c = S.tone(i + 1); const w = s * u
    o.position.set(0, y + w / 2, 0); y += w
    const fill = S.solid(new THREE.BoxGeometry(w * 0.996, w * 0.996, w * 0.996), { color: c, parent: o })
    fill.material.transparent = true
    const grid = []; const h = w / 2 * 1.002
    for (let k = 0; k <= s; k++) {
      const q = (k / s - 0.5) * w
      for (const z of [-h, h]) {
        grid.push([q, -h, z], [q, h, z], [-h, q, z], [h, q, z])
        grid.push([z, q, -h], [z, q, h], [z, -h, q], [z, h, q])
        grid.push([q, z, -h], [q, z, h], [-h, z, q], [h, z, q])
      }
    }
    const wire = S.segments(grid, { width: 1, color: pale, opacity: 0.8, parent: o })
    const face = S.plane(w, w, { color: pale, opacity: 0.6, parent: o }); face.position.z = w / 2 + 0.02
    const rod = S.solid(new THREE.BoxGeometry(0.13, w, 0.13), { color: pale, parent: o }); rod.position.set(w / 2 + 0.07, 0, w / 2 + 0.07)
    const ball = S.globe(w / 2, { color: c, parent: o, lines: 5 + s })
    const tags = {}
    for (const [k, v] of [['length', s], ['area', s * s], ['volume', s ** 3]]) tags[k] = S.label(String(v), { size: 0.46, font: 'Jost Variable', weight: 500, parent: o, pos: [-w / 2 - 0.55, 0, w / 2] })
    return { fill, wire, face, rod, ball, tags }
  })
  let mode = 'volume'; let shape = 'cube'
  const v = { rod: 0, face: 0, fill: 1, ball: 0 }
  return {
    set (k, x) { if (k === 'mode') mode = x; if (k === 'shape') shape = x },
    update (t, dt) {
      const cube = shape === 'cube'
      v.rod = S.ease(v.rod, mode === 'length' ? 1 : 0, dt); v.face = S.ease(v.face, mode === 'area' && cube ? 1 : 0, dt)
      v.fill = S.ease(v.fill, cube ? (mode === 'volume' ? 0.94 : 0.18) : 0, dt); v.ball = S.ease(v.ball, cube ? 0 : 1, dt)
      parts.forEach((p) => {
        p.fill.visible = v.fill > 0.02; p.fill.material.opacity = v.fill; p.fill.material.depthWrite = v.fill > 0.5
        S.fade(p.wire, cube ? 1 : 0.15); S.fade(p.face, v.face); S.fade(p.rod, v.rod); S.fade(p.ball, v.ball)
        for (const k in p.tags) p.tags[k].visible = k === mode
      })
    }
  }
}
