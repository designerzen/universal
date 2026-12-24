import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { Line2 } from 'three/addons/lines/Line2.js'
import { LineGeometry } from 'three/addons/lines/LineGeometry.js'
import { LineMaterial } from 'three/addons/lines/LineMaterial.js'
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js'
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js'
import { POSITIONS } from './data/tones.js'
import { fitLettering } from './lettering.js'

export { THREE }
export const TAU = Math.PI * 2
export const lerp = (a, b, t) => a + (b - a) * t
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }

// ---------------------------------------------------------------- renderer
// One WebGL context draws every exhibit. Each frame the visible stages are
// rendered in turn and copied to their own 2D canvas, so a page with twenty
// scenes never hits the browser's limit on live contexts.
let gl = null
let glFailed = false
let size = { w: 0, h: 0 }
const dpr = Math.min(window.devicePixelRatio || 1, 2)

function renderer (w, h) {
  if (glFailed) return null
  if (!gl) {
    try {
      gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
      gl.setPixelRatio(dpr)
      gl.setClearColor(0x000000, 0)
      gl.setScissorTest(true)
    } catch (e) {
      glFailed = true
      return null
    }
  }
  if (w > size.w || h > size.h) {
    size = { w: Math.max(w, size.w), h: Math.max(h, size.h) }
    gl.setSize(size.w, size.h, false)
  }
  return gl
}

// ---------------------------------------------------------------- motion
export const motion = {
  playing: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  listeners: new Set(),
  set (v) { this.playing = v; this.listeners.forEach((f) => f(v)); stages.forEach((s) => { s.dirty = true }) }
}

const stages = new Set()
let last = performance.now()
function frame (now) {
  requestAnimationFrame(frame)
  const dt = Math.min((now - last) / 1000, 0.05)
  last = now
  for (const s of stages) if (s.visible) s.render(motion.playing ? dt : 0)
}
requestAnimationFrame(frame)

const seen = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const s = e.target.__stage
    if (e.isIntersecting && !s.view) s.start()
    s.visible = e.isIntersecting
    s.dirty = true
  }
}, { rootMargin: '120px 0px' })

const resized = new ResizeObserver((entries) => { for (const e of entries) e.target.__stage.resize() })

// ---------------------------------------------------------------- shaders
// Spheres are hatched with latitude lines whose weight follows the light,
// after the engraved globes in the plates of The Universal One.
const engraveVert = `
varying vec3 vN; varying vec3 vP;
void main(){ vP = position; vN = normalize(mat3(modelMatrix) * normal);
gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`
const engraveFrag = `
uniform vec3 base; uniform vec3 ink; uniform float lines; uniform float light; uniform vec3 sun; uniform float opacity;
varying vec3 vN; varying vec3 vP;
void main(){
  float l = clamp(dot(normalize(vN), normalize(sun)) * 0.62 + 0.42, 0.0, 1.0);
  float lat = asin(clamp(normalize(vP).y, -1.0, 1.0)) * lines;
  float f = abs(fract(lat) - 0.5) * 2.0;
  float cover = mix(pow(l, 1.25), 1.0 - l, light) * 0.96;
  float aa = clamp(fwidth(lat) * 2.0, 0.001, 1.0);
  float s = mix(smoothstep(1.0 - cover - aa, 1.0 - cover + aa, f), cover, smoothstep(0.5, 1.0, aa));
  gl_FragColor = vec4(mix(base, ink, s), opacity);
  #include <colorspace_fragment>
}`

let discTex = null
let glowTex = null
function canvasTexture (n, draw) {
  const c = document.createElement('canvas')
  c.width = c.height = n
  draw(c.getContext('2d'), n)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.userData.shared = true
  return t
}
export const disc = () => (discTex ||= canvasTexture(64, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 28, 0, TAU); g.fill() }))
const halo = () => (glowTex ||= canvasTexture(256, (g) => {
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.16, 'rgba(255,255,255,.62)')
  r.addColorStop(0.42, 'rgba(255,255,255,.16)'); r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r; g.fillRect(0, 0, 256, 256)
}))

export const vec = (x, y, z) => new THREE.Vector3(x, y, z)

// ---------------------------------------------------------------- stage
export class Stage {
  constructor (canvas, { theme, build, camera = [0, 2, 9], target = [0, 0, 0], fov = 38, tall = 1, onPick, onHover, onReady, still }) {
    Object.assign(this, { canvas, theme, build, cam: camera, tgt: target, fov, tall, onPick, onHover, onReady, still })
    this.ctx = canvas.getContext('2d')
    this.time = 0
    this.pending = {}
    this.pickables = []
    this.points = []
    this.labels = []
    this.visible = false
    this.dirty = true
    canvas.__stage = this
    if (still) return
    stages.add(this)
    seen.observe(canvas)
    resized.observe(canvas)
  }

  start () {
    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(this.fov, 1, 0.1, 200)
    this.camera.position.set(...this.cam)
    const c = this.controls = new OrbitControls(this.camera, this.canvas)
    c.target.set(...this.tgt)
    c.enablePan = false
    c.enableZoom = false
    c.enableDamping = true
    c.dampingFactor = 0.08
    c.addEventListener('change', () => { this.dirty = true })
    c.update()
    this.home = { p: this.camera.position.clone(), t: c.target.clone() }
    this.canvas.style.touchAction = 'pan-y'
    this.scene.add(new THREE.AmbientLight(0xffffff, 1.1))
    const key = new THREE.DirectionalLight(0xffffff, 2.2)
    key.position.set(-4, 6, 6)
    this.scene.add(key)
    this.view = this.build(this) || {}
    for (const [k, v] of Object.entries(this.pending)) this.view.set?.(k, v)
    this.bindPointer()
    this.resize()
    this.onReady?.(this)
  }

  set (k, v) {
    this.pending[k] = v
    this.view?.set?.(k, v)
    this.dirty = true
  }

  get paused () { return !motion.playing }

  // Move a towards b. With motion paused the value lands at once, so sliders
  // still work for people who prefer no animation.
  ease (a, b, dt, k = 6) { return this.paused ? b : a + (b - a) * (1 - Math.exp(-k * dt)) }

  resize () {
    const r = this.canvas.getBoundingClientRect()
    if (!r.width || !r.height) return
    this.w = Math.round(r.width); this.h = Math.round(r.height)
    this.canvas.width = Math.round(this.w * dpr)
    this.canvas.height = Math.round(this.h * dpr)
    if (this.camera) {
      this.lens()
      this.fitLabels()
    }
    this.dirty = true
  }

  // Keep the horizontal extent when the frame is narrower than 1.35:1. Plates also set
  // `tall`, the height they were composed for, so that a wide frame does not crop them.
  lens () {
    const a = this.w / this.h; const k = Math.max(this.tall, 1.35 / a)
    this.camera.aspect = a
    this.camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(this.fov) / 2) * k))
    this.camera.updateProjectionMatrix()
  }

  // Move the starting view, for plates whose figures need different angles.
  frame (pos, target = [0, 0, 0]) {
    this.home = { p: vec(...pos), t: vec(...target) }
    this.reset()
  }

  // One picture, then nothing left on the GPU: the thumbnails in the plate room.
  // It is drawn large and scaled down so that line weights stay in proportion.
  snapshot (w = 640, h = 480) {
    this.start()
    this.w = w; this.h = h; this.canvas.__stage = null
    this.lens()
    for (let i = 0; i < 24; i++) { this.time += 0.06; this.view.update?.(this.time, 0.06) }
    this.render(0.02)
    this.dispose()
  }

  dispose () {
    stages.delete(this); seen.unobserve(this.canvas); resized.unobserve(this.canvas)
    this.visible = false
    this.controls?.dispose()
    this.scene?.traverse((o) => {
      o.geometry?.dispose()
      for (const m of [o.material].flat()) { if (!m) continue; if (m.map && !m.map.userData.shared) m.map.dispose(); m.dispose() }
    })
    this.scene = this.view = this.camera = null
  }

  // Lettering grows on small screens; each frame then keeps it from colliding.
  fitLabels () {
    this.grow = clamp(560 / Math.min(this.w, 1.35 * this.h / this.tall), 1, 1.55)
    for (const l of this.labels) { l.on = false; l.s.scale.set(l.w, l.h, 1); l.s.center.set(0.5, 0.5) }
  }

  render (dt) {
    if (!this.view || !this.w) return
    const moved = this.controls.update()
    if (!dt && !this.dirty && !moved) return
    this.dirty = false
    this.time += dt
    this.view.update?.(this.time, dt)
    if (this.grow > 1 && this.labels.length) {
      this.scene.updateMatrixWorld()
      fitLettering(this.labels, this.camera, this.w, this.h, this.grow, dt)
    }
    const r = renderer(this.w, this.h)
    if (!r) { this.canvas.closest('figure')?.classList.add('no-webgl'); return }
    // Three sizes points by the renderer's height, which here belongs to the largest
    // stage, so convert each one back to true scene units.
    const k = (this.h / size.h) / Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2)
    for (const p of this.points) p.material.size = p.userData.size * k
    r.setViewport(0, 0, this.w, this.h)
    r.setScissor(0, 0, this.w, this.h)
    r.clear()
    r.render(this.scene, this.camera)
    const H = r.domElement.height
    const pw = this.canvas.width; const ph = this.canvas.height
    this.ctx.clearRect(0, 0, pw, ph)
    const sw = this.w * dpr; const sh = this.h * dpr
    this.ctx.drawImage(r.domElement, 0, H - sh, sw, sh, 0, 0, pw, ph)
  }

  // ---- viewing
  orbit (dx, dy) {
    const o = this.camera.position.clone().sub(this.controls.target)
    const s = new THREE.Spherical().setFromVector3(o)
    s.theta -= dx; s.phi = clamp(s.phi - dy, 0.05, Math.PI - 0.05)
    this.camera.position.copy(this.controls.target).add(o.setFromSpherical(s))
    this.controls.update(); this.dirty = true
  }

  zoom (k) {
    const o = this.camera.position.clone().sub(this.controls.target)
    const home = this.home.p.distanceTo(this.home.t)
    o.setLength(clamp(o.length() * k, home * 0.3, home * 2.2))
    this.camera.position.copy(this.controls.target).add(o)
    this.controls.update(); this.dirty = true
  }

  reset () {
    this.camera.position.copy(this.home.p); this.controls.target.copy(this.home.t)
    this.controls.update(); this.dirty = true
  }

  bindPointer () {
    const el = this.canvas
    el.addEventListener('keydown', (e) => {
      const k = { ArrowLeft: [-0.14, 0], ArrowRight: [0.14, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key]
      if (k) { this.orbit(...k); e.preventDefault() } else if (e.key === '+' || e.key === '=') this.zoom(0.88)
      else if (e.key === '-') this.zoom(1.14)
      else if (e.key === 'Home') { this.reset(); e.preventDefault() }
    })
    if (!this.onPick && !this.onHover) return
    const ray = new THREE.Raycaster()
    const hit = (e) => {
      const b = el.getBoundingClientRect()
      ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), this.camera)
      return ray.intersectObjects(this.pickables, false)[0]?.object.userData.pick ?? null
    }
    let down = null
    el.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY] })
    el.addEventListener('pointerup', (e) => {
      if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) { const h = hit(e); if (h !== null) this.onPick?.(h) }
      down = null
    })
    el.addEventListener('pointermove', (e) => {
      if (e.buttons || e.pointerType === 'touch') return
      const h = hit(e)
      el.style.cursor = h !== null ? 'pointer' : 'grab'
      this.onHover?.(h, e)
    })
    el.addEventListener('pointerleave', () => this.onHover?.(null))
  }

  // ---- drawing helpers
  tone (i) { return this.theme.light ? POSITIONS[i].deep : POSITIONS[i].hue }

  // Colour at a fractional position along the octave (0-8).
  toneAt (p) {
    const i = clamp(Math.floor(p), 0, 7)
    return new THREE.Color(this.tone(i)).lerp(new THREE.Color(this.tone(i + 1)), clamp(p - i))
  }

  // While a figure is being built, S.root is its own group.
  add (o, parent) { (parent || this.root || this.scene).add(o); return o }
  group (parent) { return this.add(new THREE.Group(), parent) }

  line (pts, { color = this.theme.ink, width = 1.6, opacity = 1, dashed = false, colors, closed = false, parent, dash = 0.14, gap = 0.1 } = {}) {
    const g = new LineGeometry()
    const p = closed ? [...pts, pts[0]] : pts
    g.setPositions(p.flatMap((v) => (v.isVector3 ? [v.x, v.y, v.z] : v)))
    const m = new LineMaterial({ color: colors ? 0xffffff : color, linewidth: width, transparent: true, opacity, dashed, dashSize: dash, gapSize: gap, vertexColors: !!colors, depthWrite: false, side: THREE.DoubleSide })
    if (colors) g.setColors((closed ? [...colors, colors[0]] : colors).flatMap((c) => [c.r, c.g, c.b]))
    const l = new Line2(g, m)
    l.computeLineDistances()
    l.frustumCulled = false
    return this.add(l, parent)
  }

  setLine (l, pts, colors) {
    const g = new LineGeometry()
    g.setPositions(pts.flatMap((v) => (v.isVector3 ? [v.x, v.y, v.z] : v)))
    if (colors) g.setColors(colors.flatMap((c) => [c.r, c.g, c.b]))
    l.geometry.dispose()
    l.geometry = g
    if (l.material.dashed) l.computeLineDistances()
  }

  segments (pairs, { color = this.theme.ink, width = 1, opacity = 1, parent } = {}) {
    const g = new LineSegmentsGeometry()
    g.setPositions(pairs.flatMap((v) => (v.isVector3 ? [v.x, v.y, v.z] : v)))
    const l = new LineSegments2(g, new LineMaterial({ color, linewidth: width, transparent: true, opacity, depthWrite: false }))
    l.frustumCulled = false
    return this.add(l, parent)
  }

  // Circle in the local XZ plane.
  ring (r, { n = 96, ...o } = {}) {
    const pts = []
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU; pts.push([Math.cos(a) * r, 0, Math.sin(a) * r]) }
    return this.line(pts, { closed: true, ...o })
  }

  box (s, o = {}) {
    const [x, y, z] = (Array.isArray(s) ? s : [s, s, s]).map((v) => v / 2)
    const c = [[-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z], [-x, y, -z], [x, y, -z], [x, y, z], [-x, y, z]]
    const e = [0, 1, 1, 2, 2, 3, 3, 0, 4, 5, 5, 6, 6, 7, 7, 4, 0, 4, 1, 5, 2, 6, 3, 7]
    return this.segments(e.map((i) => c[i]), o)
  }

  plane (w, h, { color = this.theme.ink, opacity = 0.1, parent } = {}) {
    return this.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false })), parent)
  }

  annulus (r0, r1, { color = this.theme.ink, opacity = 0.9, parent } = {}) {
    const g = new THREE.RingGeometry(r0, r1, 128)
    g.rotateX(-Math.PI / 2)
    return this.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false })), parent)
  }

  globe (r, { color = this.theme.ink, base, lines = 13, opacity = 1, parent, geometry } = {}) {
    const m = new THREE.ShaderMaterial({
      vertexShader: engraveVert, fragmentShader: engraveFrag, transparent: opacity < 1,
      uniforms: {
        base: { value: new THREE.Color(base || (this.theme.light ? '#fffbe6' : this.theme.bg)) },
        ink: { value: new THREE.Color(color) }, lines: { value: lines },
        light: { value: this.theme.light ? 1 : 0 }, sun: { value: vec(-0.6, 0.7, 0.8) }, opacity: { value: opacity }
      }
    })
    const s = new THREE.Mesh(geometry || new THREE.SphereGeometry(1, 64, 48), m)
    s.scale.setScalar(r)
    return this.add(s, parent)
  }

  solid (geometry, { color = this.theme.ink, opacity = 1, flat = false, parent } = {}) {
    return this.add(new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, transparent: opacity < 1, opacity, flatShading: flat, depthWrite: opacity >= 1 })), parent)
  }

  glow (s, { color = '#fff6cf', opacity = 0.9, parent } = {}) {
    const m = new THREE.SpriteMaterial({ map: halo(), color, transparent: true, opacity, depthWrite: false, blending: this.theme.light ? THREE.NormalBlending : THREE.AdditiveBlending })
    const o = new THREE.Sprite(m)
    o.scale.setScalar(s)
    return this.add(o, parent)
  }

  // A self-luminous sphere with a halo: Russell's "incandescent sun".
  sun (r, { color, parent } = {}) {
    const g = this.group(parent)
    const c = color || (this.theme.light ? '#f0b400' : '#fff3b8')
    const m = this.add(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), new THREE.MeshBasicMaterial({ color: c })), g)
    const h = this.glow(r * 9, { color: this.theme.light ? '#f3b81f' : '#ffe08a', parent: g })
    g.userData = { m, h, r }
    return g
  }

  label (text, { size: units = 0.3, color = this.theme.ink, pos = [0, 0, 0], font = 'Julius Sans One', opacity = 1, depth = false, parent, weight = 400, plate, fixed } = {}) {
    const px = 72
    const size = units * 1.18
    const c = document.createElement('canvas')
    const g = c.getContext('2d')
    const f = `${weight} ${px}px "${font}", sans-serif`
    const rows = String(text).split('\n')
    g.font = f
    const w = Math.max(...rows.map((r) => g.measureText(r).width)) + 28
    const h = px * 1.22 * rows.length + 14
    c.width = Math.ceil(w); c.height = Math.ceil(h)
    if (plate) { g.fillStyle = plate; g.fillRect(0, 0, w, h) }
    g.font = f; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'
    rows.forEach((r, i) => g.fillText(r, w / 2, (i + 0.5) * px * 1.22 + 7))
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 4
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, opacity, depthTest: depth, depthWrite: false }))
    s.scale.set(size * w / (px * 1.22), size * h / (px * 1.22), 1)
    s.position.set(...(pos.isVector3 ? pos.toArray() : pos))
    s.name = String(text)
    s.renderOrder = 10
    // `ink` is the share of the picture that is drawn on: the letters, or a backing plate.
    if (!fixed) this.labels.push({ s, w: s.scale.x, h: s.scale.y, rows: rows.length, ink: plate ? [1, 1] : [(w - 28) / w, (h - 34) / h], on: false, k: 1, dx: 0, dy: 0 })
    return this.add(s, parent)
  }

  arrow (a, b, { color = this.theme.ink, width = 1.6, head = 0.16, parent, opacity = 1 } = {}) {
    const A = vec(...a); const B = vec(...b)
    const g = this.group(parent)
    this.line([A, B], { color, width, parent: g, opacity })
    const m = new THREE.Mesh(new THREE.ConeGeometry(head * 0.38, head, 14), new THREE.MeshBasicMaterial({ color, transparent: true, opacity }))
    m.position.copy(B)
    m.quaternion.setFromUnitVectors(vec(0, 1, 0), B.clone().sub(A).normalize())
    g.add(m)
    return g
  }

  // Points that travel along a path: fn(u, i, out) with u in 0-1.
  flow (n, fn, { color = this.theme.ink, size = 0.09, speed = 0.1, opacity = 1, parent, colorAt, seed = 0 } = {}) {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(n * 3)
    const col = colorAt ? new Float32Array(n * 3) : null
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    if (col) g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    const m = new THREE.PointsMaterial({ map: disc(), color: col ? 0xffffff : color, vertexColors: !!col, size, transparent: true, opacity, depthWrite: false, alphaTest: 0.02 })
    const p = new THREE.Points(g, m)
    p.frustumCulled = false
    const out = vec(0, 0, 0)
    const phase = Array.from({ length: n }, (_, i) => (i + seed) / n)
    let clock = 0
    p.userData.step = (dt, k = 1) => {
      clock += dt * speed * k
      for (let i = 0; i < n; i++) {
        const u = (((phase[i] + clock) % 1) + 1) % 1
        fn(u, i, out)
        pos[i * 3] = out.x; pos[i * 3 + 1] = out.y; pos[i * 3 + 2] = out.z
        if (col) { const c = colorAt(u, i); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b }
      }
      g.attributes.position.needsUpdate = true
      if (col) g.attributes.color.needsUpdate = true
    }
    p.userData.size = size
    this.points.push(p)
    p.userData.step(0)
    return this.add(p, parent)
  }

  fade (o, v) {
    o.visible = v > 0.01
    o.traverse((c) => {
      if (!c.material) return
      c.userData.o0 ??= c.material.uniforms?.opacity && c.material.isShaderMaterial && !c.material.isLineMaterial ? c.material.uniforms.opacity.value : c.material.opacity
      const k = c.userData.o0 * v
      if (c.material.isShaderMaterial && !c.material.isLineMaterial) { c.material.uniforms.opacity.value = k; c.material.transparent = k < 1 } else c.material.opacity = k
    })
  }
}
