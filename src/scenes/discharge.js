import { TAU, lerp, vec, THREE } from '../stage.js'
import { ELEMENTS } from '../data/elements.js'
import { play } from '../sound.js'

const LIFE = ['H', 'C', 'N', 'O', 'Si']
// The strings his Fig. 5 crosses as "primary killer metals", with the thorium and uranium group.
const KILL = ['Na', 'Mg', 'K', 'Ca', 'Rb', 'Sr', 'Cs', 'Ba', 'Ra', 'Sc', 'Y', 'La', 'Ac', 'Th', 'UX', 'U']

// Atomic Suicide? Fig. 5: "a harp of nine wave strings". In 1957 he counts nine
// octaves, so string n carries what the 1926 chart called octave n + 1.
export function harp (S) {
  const W = 8.6; const gap = 0.74
  const rows = Array.from({ length: 9 }, (_, i) => i + 1)
  const y = (n) => (n - 5) * gap
  const N = 90
  const cols = Array.from({ length: N + 1 }, (_, i) => S.toneAt((i / N) * 8))
  const strings = rows.map((n) => {
    const l = S.line(cols.map((_, i) => [lerp(-W / 2, W / 2, i / N), y(n), 0]), { width: 1.2 + n * 0.18, colors: cols })
    const hit = new THREE.Mesh(new THREE.BoxGeometry(W, gap * 0.95, 0.2), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }))
    hit.position.y = y(n); hit.userData.pick = n; S.scene.add(hit); S.pickables.push(hit)
    S.label(String(n), { size: 0.3, font: 'Jost Variable', color: S.theme.dim, pos: [-W / 2 - 0.45, y(n), 0] })
    return { n, l, a: 0, live: false }
  })
  S.label('RED', { size: 0.34, pos: [-2.2, y(9) + 0.85, 0], color: S.tone(2) })
  S.label('BLUE', { size: 0.34, pos: [2.2, y(9) + 0.85, 0], color: S.tone(6) })
  const marks = ELEMENTS.filter((e) => e.oct >= 5 && e.key !== '0e').map((e) => ({ n: e.oct - 1, f: e.f, sym: e.sym, pos: e.pos, mid: e.mid, lost: e.lost }))
  // Strings 1 to 3 hold the invisible octaves. By 1957 hydrogen sits at 4 on the third.
  for (const n of [1, 2, 3]) for (const [f, pos] of [[0, 0], [0.125, 1], [0.25, 2], [0.375, 3], [0.5, 4], [0.625, 5], [0.75, 6], [0.875, 7]]) marks.push(n === 3 && pos === 4 ? { n, f, sym: 'H', pos } : { n, f, sym: '', pos, lost: true })
  const nodes = marks.map((m) => {
    const g = S.group(); g.position.set(lerp(-W / 2, W / 2, m.f), y(m.n), 0.05)
    const life = LIFE.includes(m.sym) && !m.lost; const kill = KILL.includes(m.sym) && !m.lost
    const b = S.solid(kill ? new THREE.BoxGeometry(0.17, 0.17, 0.17) : new THREE.SphereGeometry(m.mid ? 0.06 : 0.1, 16, 12), { color: S.tone(m.pos), parent: g, opacity: 0.99 })
    const l = life || (kill && !m.mid) ? S.label(m.sym, { size: 0.28, font: 'Jost Variable', weight: 500, parent: g, pos: [0, 0.29, 0.1] }) : null
    return { m, g, b, l, life, kill }
  })
  const spot = (s) => nodes.find((n) => n.life && n.m.sym === s).g.position
  const tri = S.line([spot('H'), spot('O'), spot('Si')], { closed: true, width: 1.8, color: S.tone(4) })
  // Pitches are squeezed into four octaves of C and G so that every string can be heard.
  const HZ = [1046.5, 784, 523.25, 392, 261.63, 196, 130.81, 98, 65.41]
  let show = 'life'
  const pluck = (n, when = 0) => {
    play(HZ[n - 1], when, 2.4, 0.18)
    setTimeout(() => { strings[n - 1].a = 1; S.dirty = true }, when * 1000)
  }
  return {
    set (k, v) {
      if (k === 'pluck') pluck(+v)
      if (k === 'all') rows.forEach((n) => pluck(n, (n - 1) * 0.28))
      if (k === 'show') show = v
    },
    update (t, dt) {
      strings.forEach((s) => {
        s.a *= Math.exp(-dt * 1.5)
        const on = s.a > 0.006 && !S.paused
        if (on || s.live) {
          const q = on ? s.a * 0.24 * Math.sin(t * (46 - s.n * 3)) : 0
          S.setLine(s.l, cols.map((_, i) => { const u = i / N; return [lerp(-W / 2, W / 2, u), y(s.n) + q * Math.sin(u * Math.PI), q * 0.6 * Math.sin(u * TAU)] }), cols)
        }
        s.live = on
        s.l.material.linewidth = 1.2 + s.n * 0.18 + (S.paused ? 0 : s.a * 2.5)
      })
      nodes.forEach((n) => {
        const on = show === 'all' || (show === 'life' && n.life) || (show === 'kill' && n.kill)
        n.b.scale.setScalar(S.ease(n.b.scale.x, on && show !== 'all' ? 1.8 : 1, dt, 8))
        n.b.material.opacity = on ? 1 : 0.32
        if (n.l) n.l.visible = on
      })
      S.fade(tri, show === 'life' ? 1 : 0)
    }
  }
}

// Atomic Suicide? Figs. 58-60: the atom he rejects and the one he proposes.
export function atoms (S) {
  const bohr = S.group(); const rus = S.group(); const cloud = S.group()
  for (let i = 0; i < 17; i++) {
    const h = i / 8.5 - 1; const q = Math.sqrt(1 - h * h)
    const b = S.solid(new THREE.SphereGeometry(0.13, 16, 12), { color: S.tone(i % 2 ? 2 : 0), parent: bohr })
    b.position.set(Math.sin(i * 2.4) * q, h, Math.cos(i * 2.4) * q).multiplyScalar(0.3)
  }
  const loops = [0, 1, 2, 3, 4, 5].map((k) => {
    const g = S.group(bohr); g.rotation.set(0.5 + k * 0.52, k * 1.05, k * 0.6)
    const el = 1.5 * (1 - (k % 3) * 0.12)
    S.line(Array.from({ length: 96 }, (_, i) => [Math.cos((i / 96) * TAU) * 3, 0, Math.sin((i / 96) * TAU) * el]), { closed: true, width: 1.6, parent: g })
    return S.flow(3, (u, i, o) => o.set(Math.cos(u * TAU) * 3, 0, Math.sin(u * TAU) * el), { size: 0.22, speed: 0.16, parent: g })
  })

  rus.rotation.z = Math.PI / 2 - 0.12
  S.line([[0, -4.3, 0], [0, 4.3, 0]], { width: 2, parent: rus })
  const beads = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => {
    const g = S.group(rus); g.position.y = -i * 0.92
    const r = [1.75, 1.55, 1.2, 0.8, 0.5][Math.abs(i)]
    // Red tones stay in one hemisphere and blue in the other, as he insists.
    const tone = i < 0 ? 4 + i : i === 4 ? 0 : 4 + i
    for (let k = 0; k < 3; k++) S.ring(r - k * 0.09, { width: k ? 1.4 : 4, color: S.tone(tone), parent: g })
    return { r, f: S.flow(6, (u, j, o) => o.set(Math.cos(u * TAU) * r, 0, Math.sin(u * TAU) * r), { size: 0.12, speed: 0.1, parent: g }) }
  })
  S.annulus(0.12, 1.75, { color: S.tone(4), opacity: 0.12, parent: rus })
  S.label('equator', { size: 0.28, font: 'Jost Variable', color: S.theme.dim, parent: rus, pos: [2.15, 0, 0] })

  // Carbon's electron density as samples: a 1s core inside four sp3 lobes.
  const tet = [[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]].map((v) => vec(...v).normalize())
  const N = 5200; const pos = new Float32Array(N * 3); const col = new Float32Array(N * 3)
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const dir = (v) => v.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize()
  const v = vec(0, 0, 0)
  for (let i = 0; i < N; i++) {
    const c = new THREE.Color(S.tone(i < 1300 ? 0 : 6)); dir(v)
    if (i < 1300) v.multiplyScalar(-Math.log(rnd() + 1e-6) * 0.16)
    else {
      const d = tet[i % 4]
      for (let q = 0; q < 60 && rnd() > Math.max(0, v.dot(d)) ** 4; q++) dir(v)
      v.multiplyScalar(0.5 - Math.log((rnd() + 1e-6) * (rnd() + 1e-6)) * 0.42)
    }
    pos.set([v.x, v.y, v.z], i * 3); col.set([c.r, c.g, c.b], i * 3)
  }
  const pg = new THREE.BufferGeometry()
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('color', new THREE.BufferAttribute(col, 3))
  const dots = S.add(new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.05, vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false })), cloud)
  dots.userData.size = 0.035; S.points.push(dots)
  S.solid(new THREE.SphereGeometry(0.05, 12, 10), { color: '#ffffff', parent: cloud })

  let mode = 'russell'
  const k = { bohr: 0, russell: 1, modern: 0 }
  return {
    set (n, x) { if (n === 'mode') mode = x },
    update (t, dt) {
      for (const n in k) k[n] = S.ease(k[n], n === mode ? 1 : 0, dt, 5)
      S.fade(bohr, k.bohr); S.fade(rus, k.russell); S.fade(cloud, k.modern)
      loops.forEach((l) => l.userData.step(dt)); beads.forEach((b) => b.f.userData.step(dt, 1.75 / b.r))
      bohr.rotation.y += dt * 0.12; cloud.rotation.y += dt * 0.2
    }
  }
}
