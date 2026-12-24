// Lettering on small screens. Labels are enlarged to stay readable, then fitted on the
// screen: neighbours that collide are moved apart a little, whatever still collides is
// made smaller, and nothing that belongs in the frame runs over its edge.

const EDGE = 3 // free space at the frame, in pixels
const GAP = 1.5 // free space around each label
const REACH = 1.3 // how far a label may move, in line heights
const LEAST = 0.8 // the smallest a crowded label may get
const clamp = (v, a, b) => (a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v)))
const shown = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true }

// Where each label sits on the screen at its natural size.
function boxes (labels, camera, W, H) {
  const list = []
  const view = camera.matrixWorldInverse.elements
  const f = H / 2 / Math.tan(camera.fov * Math.PI / 360)
  for (const l of labels) {
    const m = l.s.matrixWorld.elements
    const at = (r) => view[r] * m[12] + view[r + 4] * m[13] + view[r + 8] * m[14] + view[r + 12]
    const z = -at(2)
    if (z <= camera.near || l.s.material.opacity < 0.05 || !shown(l.s)) { l.on = false; continue }
    const px = f / z
    const w = l.w * px * Math.hypot(m[0], m[1], m[2]) / l.s.scale.x
    const h = l.h * px * Math.hypot(m[4], m[5], m[6]) / l.s.scale.y
    const x = W / 2 + at(0) * px; const y = H / 2 - at(1) * px
    if (!w || !h || x + w < 0 || x - w > W || y + h < 0 || y - h > H) { l.on = false; continue }
    list.push({ l, x, y, w, h, hw: w * l.ink[0] / 2, hh: h * l.ink[1] / 2, line: h * l.ink[1] / l.rows, dx: 0, dy: 0, k: 1, inside: x > 0 && x < W && y > 0 && y < H })
  }
  return list
}

// How far two labels overlap on each axis; negative when they are clear of each other.
const over = (a, b) => [
  a.hw * a.k + b.hw * b.k + GAP * 2 - Math.abs(a.x + a.dx - b.x - b.dx),
  a.hh * a.k + b.hh * b.k + GAP - Math.abs(a.y + a.dy - b.y - b.dy)
]

function settle (list, pairs, W, H) {
  const hold = (b) => {
    const r = b.line * b.k * REACH
    b.dx = clamp(b.dx, -r, r); b.dy = clamp(b.dy, -r, r)
    if (!b.inside) return
    b.dx = clamp(b.x + b.dx, EDGE + b.hw * b.k, W - EDGE - b.hw * b.k) - b.x
    b.dy = clamp(b.y + b.dy, EDGE + b.hh * b.k, H - EDGE - b.hh * b.k) - b.y
  }
  list.forEach(hold)
  for (let i = 0; i < 12; i++) {
    let moved = false
    for (const [a, b] of pairs) {
      const [ox, oy] = over(a, b)
      if (ox <= 0.1 || oy <= 0.1) continue
      moved = true
      const axis = ox < oy ? 'x' : 'y'; const d = Math.min(ox, oy) / 2
      const side = Math.sign(a[axis] - b[axis]) || -1
      a['d' + axis] += d * side; b['d' + axis] -= d * side
      hold(a); hold(b)
    }
    if (!moved) return
  }
}

export function fitLettering (labels, camera, W, H, grow, dt) {
  const list = boxes(labels, camera, W, H)
  for (const b of list) b.k = Math.max(LEAST, Math.min(grow, (W - 2 * EDGE) / (2 * b.hw)))
  const pairs = []
  list.forEach((a, i) => {
    for (const b of list.slice(i + 1)) {
      const reach = (a.line * a.k + b.line * b.k) * REACH + Math.max(0, a.hw * a.k - W / 2) + 2 * GAP
      const [ox, oy] = over(a, b)
      if (ox > -reach - a.hw && oy > -reach) pairs.push([a, b])
    }
  })
  for (let round = 0; round < 6; round++) {
    settle(list, pairs, W, H)
    let tight = false
    for (const [a, b] of pairs) {
      const [ox, oy] = over(a, b)
      if (ox <= 0.5 || oy <= 0.5) continue
      tight = true
      a.k = Math.max(LEAST, a.k * 0.9); b.k = Math.max(LEAST, b.k * 0.9)
    }
    if (!tight) break
  }
  // Glide to the new place, so that lettering does not jump while a drawing turns.
  const t = dt ? 1 - Math.exp(-9 * dt) : 1
  for (const { l, k, dx, dy, w, h } of list) {
    const u = l.on ? t : 1
    l.on = true
    l.k += (k - l.k) * u; l.dx += (dx - l.dx) * u; l.dy += (dy - l.dy) * u
    l.s.scale.set(l.w * l.k, l.h * l.k, 1)
    l.s.center.set(0.5 - l.dx / (w * l.k), 0.5 + l.dy / (h * l.k))
  }
}
