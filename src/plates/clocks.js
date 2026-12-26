// The Universal One: the periodic table, the law of wave pressure, the clocks, the rays of the
// One, locked potentials, the stability cones, the double cone and the universal ratios.
import { TAU, lerp, clamp, vec, THREE, path, arc, textOn, flat, arrowOn, arcText, border, cone, dust, random, UI } from './kit.js'

const PI = Math.PI
const rad = (d) => d * PI / 180
const ink = (S, o = 1) => S.theme.ink
const P3 = (x, y, z = 0) => [x, y, z]

// All short lettering of a figure on one canvas and one mesh.
// items: { s, x, y, z, rot, h (em height in units), maxw, color, weight }
function atlas (S, items, parent) {
  const px = 52; const rowh = Math.round(px * 1.3); const Wd = 2048
  const fnt = (w) => `${w || 600} ${px}px "${UI}", sans-serif`
  const m = document.createElement('canvas').getContext('2d')
  let x = 0; let y = 0
  const put = items.map((it) => {
    m.font = fnt(it.weight)
    const w = Math.ceil(m.measureText(it.s).width) + 10
    if (x + w > Wd) { x = 0; y += rowh }
    const p = { it, x, y, w }; x += w; return p
  })
  const c = document.createElement('canvas'); c.width = Wd; c.height = y + rowh
  const g = c.getContext('2d'); g.textBaseline = 'middle'
  const pos = []; const uv = []; const idx = []
  put.forEach(({ it, x: tx, y: ty, w }, i) => {
    g.font = fnt(it.weight); g.fillStyle = it.color || S.theme.ink
    g.fillText(it.s, tx + 5, ty + rowh / 2 + 2)
    let h = it.h; const tw = ((w - 10) / px) * h
    if (it.maxw && tw > it.maxw) h *= it.maxw / tw
    const hw = ((w / px) * h) / 2; const hh = (rowh / px) * h / 2; const co = Math.cos(it.rot || 0); const si = Math.sin(it.rot || 0)
    for (const [a, b] of [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]]) pos.push(it.x + a * co - b * si, it.y + a * si + b * co, it.z || 0)
    uv.push(tx / Wd, 1 - (ty + rowh) / c.height, (tx + w) / Wd, 1 - (ty + rowh) / c.height, (tx + w) / Wd, 1 - ty / c.height, tx / Wd, 1 - ty / c.height)
    idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3)
  })
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx)
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide }))
  mesh.renderOrder = 8; mesh.frustumCulled = false
  return S.add(mesh, parent)
}

// Flat-topped blocks standing on a floor, in one mesh. list: { x0, x1, y0, y1, z, top (Color) }
function blocks (S, list, floor, parent) {
  const pos = []; const col = []; const idx = []; const ink = new THREE.Color(S.theme.ink)
  const quad = (a, b, c, d, k) => { const n = pos.length / 3; for (const p of [a, b, c, d]) pos.push(...p); for (let i = 0; i < 4; i++) col.push(k.r, k.g, k.b); idx.push(n, n + 1, n + 2, n, n + 2, n + 3) }
  for (const { x0, x1, y0, y1, z, top } of list) {
    quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], top)
    if (z <= floor + 0.001) continue
    const side = top.clone().lerp(ink, 0.4); const dark = top.clone().lerp(ink, 0.55)
    quad([x0, y0, floor], [x1, y0, floor], [x1, y0, z], [x0, y0, z], side)
    quad([x1, y0, floor], [x1, y1, floor], [x1, y1, z], [x1, y0, z], dark)
    quad([x1, y1, floor], [x0, y1, floor], [x0, y1, z], [x1, y1, z], side)
    quad([x0, y1, floor], [x0, y0, floor], [x0, y0, z], [x0, y1, z], dark)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx)
  return S.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })), parent)
}

// A sign made of strokes, so that it can lie in the drawing at any depth, turned by rot. kind: + - ‡ = x
function sign (kind, [cx, cy, cz], s, out, rot = 0) {
  const a = s; const b = s * 0.34; const loc = []
  if (kind === '+') loc.push([-a, 0], [a, 0], [0, -a], [0, a])
  else if (kind === '-') loc.push([-a, 0], [a, 0])
  else if (kind === '=') loc.push([-a, b * 0.7], [a, b * 0.7], [-a, -b * 0.7], [a, -b * 0.7])
  else if (kind === 'II') loc.push([-a * 0.35, -a], [-a * 0.35, a], [a * 0.35, -a], [a * 0.35, a])
  else if (kind === 'x') loc.push([-a, -a], [a, a], [-a, a], [a, -a])
  else if (kind === '‡') loc.push([0, -a * 1.15], [0, a * 1.15], [-a * 0.8, a * 0.45], [a * 0.8, a * 0.45], [-a * 0.8, -a * 0.45], [a * 0.8, -a * 0.45])
  const c = Math.cos(rot); const n = Math.sin(rot)
  for (const [x, y] of loc) out.push([cx + x * c - y * n, cy + x * n + y * c, cz])
}

// An engraved cone: lines of ink whose weight follows the light, as in the plate. rays: lines along the
// sides; rings: lines round the axis; ribs: a few dashed sides, so that a turning cone shows it turns.
function engraved (S, geometry, { rays = 0, rings = 0, ribs = 0, height = 1, sun = [-1, 0.2, 0.3], parent, dark = false } = {}) {
  const m = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { dark: { value: dark ? 1 : 0 }, base: { value: new THREE.Color(dark ? S.theme.ink : S.theme.bg) }, ink: { value: new THREE.Color(dark ? S.theme.bg : S.theme.ink) }, sun: { value: vec(...sun).normalize() }, rays: { value: rays }, rings: { value: rings }, ribs: { value: ribs }, height: { value: height } },
    vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vP = position; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float dark; uniform vec3 base; uniform vec3 ink; uniform vec3 sun; uniform float rays; uniform float rings; uniform float ribs; uniform float height;
      varying vec3 vN; varying vec3 vP;
      float band (float v, float cover) { float f = abs(fract(v) - 0.5) * 2.0; float aa = clamp(fwidth(v) * 2.0, 0.001, 1.0); return mix(smoothstep(1.0 - cover - aa, 1.0 - cover + aa, f), cover, smoothstep(0.5, 1.0, aa)); }
      void main(){
        vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
        float l = clamp(dot(n, normalize(sun)) * 0.62 + 0.42, 0.0, 1.0);
        float cover = clamp((1.0 - l - 0.18) * 1.7, 0.0, 0.98);
        if (dark > 0.5) cover = clamp((l - 0.72) * 1.2, 0.0, 0.4);
        float ang = atan(vP.z, vP.x) / 6.2831853;
        float s = 0.0;
        if (rays > 0.0) s = max(s, band(ang * rays, cover));
        if (rings > 0.0) s = max(s, band(vP.y / height * rings, cover));
        if (ribs > 0.0) { float r = abs(fract(ang * ribs) - 0.5) * 2.0; s = max(s, step(0.93, r) * step(0.5, fract(vP.y / height * 14.0))); }
        gl_FragColor = vec4(mix(base, ink, s), 1.0);
        #include <colorspace_fragment>
      }`
  })
  return S.add(new THREE.Mesh(geometry, m), parent)
}

// A hatched cast shadow on the floor y = 0. update(apex, rim[]) takes world points.
function shadowOf (S, n, d) {
  const g = new THREE.BufferGeometry(); const pos = new Float32Array(n * 2 * 9); g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ink: { value: new THREE.Color(S.theme.ink) } },
    vertexShader: 'varying vec3 vW; void main(){ vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }',
    fragmentShader: `uniform vec3 ink; varying vec3 vW;
      void main(){ float h = abs(fract(vW.x * 5.0 - vW.z * 2.0) - 0.5) * 2.0; float a = mix(0.1, 0.7, smoothstep(0.35, 0.55, h)); gl_FragColor = vec4(ink, a);
        #include <colorspace_fragment>
      }`
  })
  const mesh = S.add(new THREE.Mesh(g, m)); mesh.frustumCulled = false; mesh.renderOrder = 1
  const drop = (p) => { const t = p.y / -d.y; return [p.x + d.x * t, 0.003, p.z + d.z * t] }
  return {
    mesh,
    update (apex, rim) {
      const a = drop(apex); const c = [0, 0, 0]; const q = rim.map(drop); q.forEach((p) => { c[0] += p[0] / n; c[1] += p[1] / n; c[2] += p[2] / n })
      let k = 0
      for (let i = 0; i < n; i++) { const p0 = q[i]; const p1 = q[(i + 1) % n]; for (const t of [a, c]) { pos.set([...t, ...p0, ...p1], k); k += 9 } }
      g.attributes.position.needsUpdate = true
    }
  }
}

// ------------------------------------------------------------------ u1-20 data
// Each cell: 'Name|Symbol-weight|m', m = x (properly placed), o (out of place); '-' a dash; null empty.
const TABLE = [
  [null, null, null, null, null, null, null, null],
  [null, 'Hydrogen|H—1.008|x', null, null, null, null, null, null],
  ['Helium|He—4.0|x', 'Lithium|Li—7.03|x', 'Beryllium|Be—9.1|x', 'Boron|B—11.0|x', 'Carbon|C—12.0|x', 'Nitrogen|N—14.04|x', 'Oxygen|O—16.00|x', 'Fluorine|F—19.0|x'],
  ['Neon|Ne—19.9|x', 'Sodium|Na—23.05|x', 'Magnesium|Mg—24.1|x', 'Aluminium|Al—27.0|x', 'Silicon|Si—28.4|x', 'Phosphorus|P—31.0|x', 'Sulphur|S—32.06|x', 'Chlorine|Cl—35.45|x'],
  ['Argon|Ar—38|x', 'Potassium|K—39.1|x', 'Calcium|Ca—40.1|x', 'Scandium|Sc—44.1|x', 'Titanium|Ti—48.1|o', 'Vanadium|V—51.4|o', 'Chromium|Cr—52.1|o', 'Manganese|Ma—55.0|o'],
  [null, 'Copper|Cu—63.6|o', 'Zinc|Zn—65.4|o', 'Gallium|Ga—70.0|o', 'Germanium|Ge—72.3|o', 'Arsenic|As—75.0|x', 'Selenium|Se—79|x', 'Bromine|Br—79.95|x'],
  ['Krypton|Kr—81.8|x', 'Rubidium|Rb—85.4|x', 'Strontium|Sr—87.6|x', 'Yttrium|Y—89.0|x', 'Zirconium|Zr—90.6|o', 'Niobium|Nb—94.0|o', 'Molybdenum|Mo—96.0|o', '-'],
  [null, 'Silver|Ag—107.9|o', 'Cadmium|Cd—112.4|o', 'Indium|In—114.0|o', 'Tin|Sn—119.0|o', 'Antimony|Sb—120.0|x', 'Tellurium|Te—127|x', 'Iodine|I—127|x'],
  ['Xenon|Xe—128|x', 'Cesium|Cs—132.9|x', 'Barium|Ba—137.4|x', 'Lanthanum|La—139|x', 'Cerium|Ce—140|o', '-', '-', null],
  [null, '-', '-', null, '-', '-', '-', '-'],
  ['-', '-', '-', 'Ytterbium|Yb—173|o', '-', 'Tantalum|Ta—183|o', 'Tungsten|W—184|o', '-'],
  [null, 'Gold|Au—197.2|o', 'Mercury|Hg—200.0|o', 'Thallium|Tl—204.1|o', 'Lead|Pb—206.9|o', 'Bismuth|Bi—208|x', '-', '-'],
  ['-', '-', 'Radium|Rd—224|x', '-', 'Thorium|Th—232|o', '-', 'Uranium|U—239|o', null]
]
// Group VIII: rows 4, 6 and 10 hold three elements each; row 8 holds dashes.
const EIGHT = { 4: ['Iron|Fe—55.9', 'Cobalt|Co—59', 'Nickel|Ni—59'], 6: ['Ruthenium|Ru—101.7', 'Rhodium|Rh—103.0', 'Palladium|Pd—106.5'], 10: ['Osmium|Os—191', 'Iridium|Ir—193', 'Platinum|Pt—194.9'] }
const EIGHT_TAIL = { 4: '(Cu)', 6: '(Ag)', 10: '(Au)', 8: '(—)' }

const PLATES = {
  // ----------------------------------------------------------------------- u1-20
  'u1-20': {
    look: 'paper',
    camera: [1.0, 0.9, 14.7], target: [0, 0.2, 0.2],
    note: ['Russell prints the 1904 Mendeleef table to argue that only atomic weight is in order in it. He marks with an X the elements he holds properly placed, and with a dot those he holds out of place.', 'Here the dotted elements stand raised off the sheet, and the dashes are sunk into it. The slider flattens the table back to the page.'],
    controls: [{ k: 'lift', type: 'range', label: 'Depth', min: 0, max: 100, step: 1, value: 100, unit: '%', ends: ['Flat', 'Raised'] }],
    build (S) {
      const bg = new THREE.Color(S.theme.bg); const red = new THREE.Color(S.tone(2)); const inkC = new THREE.Color(S.theme.ink)
      const G = S.group()
      const CX = 587.5; const K = 0.0105
      const X = (px) => (px - CX) * K
      const colE = [47, 92, 195, 285, 375, 463, 550, 643, 750, 840, 1128].map(X)
      const TOP = 4.25; const HEAD = 0.5; const RH = 0.6
      const rowY = (i) => TOP - HEAD - i * RH // top edge of row i
      const Z = { n: 0, x: 0.1, o: 0.5, d: -0.24 }; const FLOOR = -0.4
      const list = []; const lines = []; const items = []; const strokes = []; const dots = []
      const em = 0.185
      const cell = (x0, x1, yt, yb, kind, z) => {
        const top = kind === 'o' ? bg.clone().lerp(red, 0.13) : kind === 'd' ? bg.clone().lerp(inkC, 0.1) : bg.clone()
        list.push({ x0, x1, y0: yb, y1: yt, z, top })
        lines.push([x0, yb, z + 0.004], [x1, yb, z + 0.004], [x1, yb, z + 0.004], [x1, yt, z + 0.004], [x1, yt, z + 0.004], [x0, yt, z + 0.004], [x0, yt, z + 0.004], [x0, yb, z + 0.004])
      }
      // title band and headings
      const t0 = X(47); const t1 = X(1128)
      list.push({ x0: t0, x1: t1, y0: TOP - 0.0, y1: TOP + 0.7, z: 0, top: bg.clone() })
      lines.push([t0, TOP + 0.7, 0.004], [t1, TOP + 0.7, 0.004], [t1, TOP + 0.7, 0.004], [t1, TOP, 0.004], [t0, TOP, 0.004], [t0, TOP + 0.7, 0.004], [t0, TOP + 0.7, 0.004], [t0, TOP, 0.004])
      items.push({ s: 'Table of the Periodic Law.  (Mendeléef, 1904.)', x: 0, y: TOP + 0.36, z: 0.02, h: 0.46, weight: 700 })
      const heads = ['Series', 'Zero Group', 'Group I', 'Group II', 'Group III', 'Group IV', 'Group V', 'Group VI', 'Group VII']
      heads.forEach((h, c) => { cell(colE[c], colE[c + 1], TOP, TOP - HEAD, 'n', 0); items.push({ s: h, x: (colE[c] + colE[c + 1]) / 2, y: TOP - HEAD / 2, z: 0.02, h: 0.19, maxw: colE[c + 1] - colE[c] - 0.06, weight: 700 }) })
      // the table
      TABLE.forEach((row, r) => {
        const yt = rowY(r); const yb = yt - RH
        cell(colE[0], colE[1], yt, yb, 'n', 0)
        items.push({ s: String(r), x: (colE[0] + colE[1]) / 2, y: yb + 0.16, z: 0.02, h: 0.2, weight: 700 })
        row.forEach((v, c) => {
          const x0 = colE[c + 1]; const x1 = colE[c + 2]; const xm = (x0 + x1) / 2
          const kind = v === null ? 'n' : v === '-' ? 'd' : v.split('|')[2]
          const z = Z[kind]
          cell(x0, x1, yt, yb, kind, z)
          if (v === '-') { items.push({ s: '—', x: xm + (c % 2 ? 0.18 : -0.1), y: yb + 0.16, z: z + 0.012, h: 0.26, weight: 700 }); return }
          if (v === null) return
          const [name, sym] = v.split('|')
          items.push({ s: name, x: xm, y: yt - 0.28, z: z + 0.012, h: em, maxw: x1 - x0 - 0.06, weight: 700 })
          items.push({ s: sym, x: xm, y: yb + 0.13, z: z + 0.012, h: em * 0.95, maxw: x1 - x0 - 0.06, weight: 700 })
          if (kind === 'x') sign('x', [xm, yt - 0.1, z + 0.02], 0.075, strokes)
          else dots.push([xm, yt - 0.1, z + 0.07])
        })
        if (r === 0) { items.push({ s: 'x', x: colE[1] + 0.2, y: yb + 0.22, z: 0.012, h: 0.2, weight: 700 }) }
        if (r === 1) { items.push({ s: 'y', x: colE[2] - 0.12, y: yb + 0.2, z: 0.012, h: 0.2, weight: 700 }) }
      })
      // Group VIII
      const e0 = colE[9]; const e1 = colE[10]
      const bands = [[0, 4, 'n'], [4, 6, 'o'], [6, 8, 'o'], [8, 10, 'd'], [10, 11, 'o'], [11, 12, 'n'], [12, 13, 'n']]
      for (const [a, b, kind] of bands) {
        const yt = rowY(a); const yb = rowY(b); const z = Z[kind]
        cell(e0, e1, yt, yb, kind, z)
        const r = a
        if (EIGHT[r]) {
          EIGHT[r].forEach((v, i) => {
            const [name, sym] = v.split('|'); const xm = X([885, 972, 1058][i])
            items.push({ s: name, x: xm, y: yt - 0.27, z: z + 0.012, h: em, maxw: 0.78, weight: 700 })
            items.push({ s: sym, x: xm, y: yt - 0.27 - 0.22, z: z + 0.012, h: em * 0.95, maxw: 0.78, weight: 700 })
            dots.push([xm - 0.2, yt - 0.11, z + 0.075])
          })
          items.push({ s: EIGHT_TAIL[r], x: X(1113), y: yt - 0.49, maxw: 0.27, z: z + 0.012, h: em * 0.95, weight: 700 })
        }
        if (r === 8) {
          for (const px of [868, 958, 1052]) items.push({ s: '—', x: X(px), y: yt - 0.3, z: z + 0.012, h: 0.28, weight: 700 })
          items.push({ s: EIGHT_TAIL[8], x: X(1106), y: yt - 0.3, z: z + 0.012, h: 0.24, weight: 700 })
        }
      }
      items.push({ s: 'Group VIII', x: (e0 + e1) / 2, y: rowY(2) - 0.05, z: 0.02, h: 0.26, weight: 700 })
      const wave = path(40, (u) => { const x = lerp(e0 + 0.08, e1 - 0.08, u); return [x, rowY(3) + 0.28 + 0.08 * Math.exp(-(((u - 0.5) * 28) ** 2)) + 0.05 * Math.sin(u * PI), 0.012] })
      S.line(wave, { width: 2, parent: G })
      // frame lines and the engraved text
      blocks(S, list, FLOOR, G)
      S.segments(lines, { width: 1.2, color: S.theme.dim, parent: G })
      S.segments(strokes, { width: 2.4, color: S.tone(6), parent: G })
      const dg = new THREE.SphereGeometry(0.07, 14, 10)
      for (const p of dots) { const m = S.solid(dg, { color: S.tone(2), parent: G }); m.position.set(...p); S.line([[p[0], p[1], p[2] - 0.075], [p[0], p[1], FLOOR]], { width: 0.8, color: S.tone(2), opacity: 0.35, parent: G }) }
      atlas(S, items, G)
      // key
      const ky = rowY(13) - 0.5
      const keyS = []; sign('x', [-5.3, ky, 0.02], 0.1, keyS)
      S.segments(keyS, { width: 2.4, color: S.tone(6), parent: G })
      S.solid(dg, { color: S.tone(2), parent: G }).position.set(-2.55, ky, 0.09)
      atlas(S, [{ s: 'properly placed', x: -4.3, y: ky, z: 0.02, h: 0.2 }, { s: 'out of place, raised', x: -1.2, y: ky, z: 0.02, h: 0.2 }, { s: 'missing, sunk', x: 1.3, y: ky, z: 0.02, h: 0.2 }], G)
      let target = 1; let now = 1
      G.scale.z = 1
      return {
        set (k, v) { if (k === 'lift') target = Math.max(0.001, v / 100) },
        update (t, dt) { now = S.ease(now, target, dt, 5); G.scale.z = now }
      }
    }
  },
  // ----------------------------------------------------------------------- u1-46
  'u1-46': {
    look: 'paper',
    camera: [0.2, 1.1, 14.4], target: [0, -0.15, 0.5],
    note: ['The law as Russell states it: in any wave the inductive current runs to the high pressure at the apex of its cone, and the conductive current runs to the low pressure at its base.', 'Each half is drawn as a cone whose apex is a double cross and whose base is the =0= between them. Red dots flow as induction, blue as conduction, and the thin arrows carry the minority current back.'],
    build (S) {
      const X = (px) => (px - 740) / 118; const Y = (py) => (318 - py) / 62
      const zf = (x) => 1.3 * (Math.abs(x) / 5.2) ** 1.8
      const U = (px, py) => { const x = X(px); return [x, Y(py), zf(x)] }
      const cr = (pts) => { const c = new THREE.CatmullRomCurve3(pts.map(([a, b]) => vec(...U(a, b))), false, 'centripetal'); return (u) => c.getPointAt(clamp(u)) }
      const sub = (f, a, b) => (u) => f(lerp(a, b, u))
      const off = (f, d) => (u) => { const p = f(u); const q = f(Math.min(1, u + 0.01)).sub(f(Math.max(0, u - 0.01))); q.z = 0; q.normalize(); return vec(p.x - q.y * d, p.y + q.x * d, p.z) }
      const pts = (f, n = 60) => path(n, f)
      const red = S.tone(2); const blue = S.tone(6)
      border(S, 11.6, 9.0, { pos: [0, -0.1] })
      // the thick curves: induction runs out to the left apex, conduction in from the right apex
      const L = cr([[185, 108], [190, 150], [205, 180], [235, 200], [290, 225], [380, 260], [470, 283], [545, 294]])
      const Rn = cr([[945, 292], [1000, 301], [1080, 335], [1160, 380], [1230, 425], [1275, 458], [1298, 486]])
      const TL = cr([[165, 188], [185, 240], [240, 290], [330, 325], [430, 345], [540, 352], [620, 355], [695, 352]])
      const TR = cr([[930, 268], [1010, 262], [1100, 285], [1190, 325], [1260, 375], [1305, 420], [1330, 468]])
      S.line(pts(sub(L, 0.12, 0.36), 16), { width: 5 })
      S.line([U(545, 294), U(678, 297)], { width: 5 })
      S.line(pts(sub(Rn, 0.9, 1), 12), { width: 8 })
      arrowOn(S, [U(1000, 299), U(930, 299), U(830, 299)], { width: 4, head: 0.34 })
      arrowOn(S, pts(sub(L, 0.12, 0), 10), { width: 5, head: 0.3 })
      arrowOn(S, pts(TL), { width: 1.4, head: 0.26 })
      arrowOn(S, pts(TR), { width: 1.4, head: 0.26 })
      // the words ride the curves
      textOn(S, 'INDUCTION', sub(L, 0.34, 1), { size: 0.62, weight: 600, at: 0.5 })
      textOn(S, 'IN PREPONDERANCE', off(sub(L, 0.38, 0.98), -0.42), { size: 0.2, weight: 600, spacing: 0.1 })
      textOn(S, '- CONDUCTION MINUS -', off(sub(TL, 0.12, 0.92), -0.24), { size: 0.24, weight: 600, spacing: 0.06 })
      textOn(S, 'CONDUCTION', sub(Rn, 0.04, 0.9), { size: 0.62, weight: 600, at: 0.5 })
      textOn(S, 'IN PREPONDERANCE', off(sub(Rn, 0.06, 0.86), -0.5), { size: 0.2, weight: 600, spacing: 0.1 })
      textOn(S, '+ INDUCTION MINUS +', off(sub(TR, 0.1, 0.9), 0.22), { size: 0.24, weight: 600, spacing: 0.06 })
      // double crosses at the apexes
      const dbl = (cx, cy) => { const [x, y, z] = U(cx, cy); S.segments([[x - 0.55, y, z], [x + 0.55, y, z], [x - 0.27, y - 0.34, z], [x - 0.27, y + 0.34, z], [x + 0.27, y - 0.34, z], [x + 0.27, y + 0.34, z]], { width: 5 }) }
      dbl(180, 97); dbl(1298, 510)
      // cones of energy: apex at each double cross, base at the =0=
      cone(S, { apex: U(180, 100), base: U(560, 300), r: 0.9, rays: 14, rings: 1, shade: 0.05, color: red, opacity: 0.55 })
      cone(S, { apex: U(1298, 506), base: U(920, 300), r: 0.9, rays: 14, rings: 1, shade: 0.05, color: blue, opacity: 0.55 })
      // signs and words
      const at = (px, py, z = 0.05) => [X(px), Y(py), z]
      flat(S, 'THE   LAW', { pos: at(790, 80), size: 0.95, weight: 400, spacing: 0.3 })
      flat(S, '=0=', { pos: at(745, 302), size: 0.95, weight: 500 })
      const small = (rows, px, py, size = 0.2, gap = 0.27, w = 600) => rows.forEach((r, i) => flat(S, r, { pos: at(px, py, 0.04).map((v, k) => (k === 1 ? v - i * gap : v)), size, weight: w }))
      small(['INTENSE', 'PRESSURE', 'OF HIGH', 'POTENTIAL'], 185, 372)
      small(['INTENSE', 'PRESSURE', 'OF HIGH', 'POTENTIAL'], 1330, 196)
      small(['RELEASED', 'PRESSURE', 'OF LOW', 'POTENTIAL'], 752, 408)
      S.line([U(751, 548), U(751, 474)], { width: 1.4, dashed: true, dash: 0.07, gap: 0.07 })
      arrowOn(S, [U(751, 392), U(751, 346)], { width: 1.4, head: 0.22, dashed: true, dash: 0.07, gap: 0.07 })
      const pl = []; sign('+', U(535, 418), 0.42, pl); sign('-', U(535, 458), 0.18, pl); S.segments(pl, { width: 4 })
      flat(S, 'POSITIVE', { pos: at(536, 493), size: 0.52, weight: 500 })
      flat(S, 'NEGATIVE', { pos: at(538, 517), size: 0.2, weight: 500, spacing: 0.4 })
      flat(S, 'INDUCTION ATTRACTS INDUCTION', { pos: at(520, 546), size: 0.2, weight: 600 })
      const ng = []; sign('-', U(990, 434), 0.45, ng); sign('+', U(990, 454), 0.15, ng); S.segments(ng, { width: 4 })
      flat(S, 'NEGATIVE', { pos: at(990, 486), size: 0.5, weight: 500 })
      flat(S, 'POSITIVE', { pos: at(990, 512), size: 0.2, weight: 500, spacing: 0.4 })
      small(['CONDUCTION REPELS BOTH', 'CONDUCTION AND INDUCTION'], 985, 534, 0.2, 0.27)
      small(['INDUCTION SEEKS THE APEX OF ITS CONE,', 'CONDUCTION SEEKS THE BASE'], 865, 146, 0.32, 0.46, 500)
      // currents, running above the words
      const La = off(L, 0.42); const Ra = off(Rn, 0.42)
      S.flow(16, (u, i, o) => o.copy(La(1 - u * 0.97)), { color: red, size: 0.14, speed: 0.07 })
      S.flow(14, (u, i, o) => o.copy(Ra(1 - u * 0.96)), { color: blue, size: 0.14, speed: 0.07 })
      S.flow(12, (u, i, o) => o.copy(TL(u)), { color: red, size: 0.1, speed: 0.06 })
      S.flow(12, (u, i, o) => o.copy(TR(u)), { color: blue, size: 0.1, speed: 0.06 })
    }
  },
  // ----------------------------------------------------------------------- u1-53
  'u1-53': {
    look: 'paper',
    camera: [1.0, -1.5, 18.4], target: [0, -0.3, 0.9],
    note: ['The clock of the locked potentials. The numerals 0 1 2 3 4 3 2 1 0 on the beaded rings count one inhalation and exhalation; the outer arcs step from one locked potential to the next, and the inner spiral counts the ten octaves.', 'Here the rings stand at different heights like a movement. The two hands start on the 2s and turn slowly in opposite directions.'],
    build (S) {
      const k = 1 / 92; const ink = S.theme.ink; const bg = S.theme.bg
      const R = (r) => r * k; const A = (d) => rad(d)
      const at = (r, a, z = 0) => [Math.cos(A(a)) * r * k, Math.sin(A(a)) * r * k, z]
      const red = S.tone(2); const blue = S.tone(6)
      const rotOf = (a) => (Math.sin(A(a)) >= -1e-6 ? A(a) - PI / 2 : A(a) + PI / 2)
      const lines = []; const items = []
      const circ = (r, z, o = {}) => S.line(arc(R(r), 0, TAU, { n: 160, c: [0, 0, z] }), { width: 1.4, ...o })
      // a disc standing from z0 to z1, with a lit wall
      const drum = (r, z0, z1, wall = 0.18) => {
        const g = new THREE.CylinderGeometry(R(r), R(r), z1 - z0, 120, 1); g.rotateX(PI / 2)
        const wm = new THREE.MeshStandardMaterial({ color: new THREE.Color(bg).lerp(new THREE.Color(ink), wall), roughness: 0.9 })
        const tm = new THREE.MeshBasicMaterial({ color: bg })
        const m = S.add(new THREE.Mesh(g, [wm, tm, tm])); m.position.z = (z0 + z1) / 2
        return m
      }
      const ringPlate = (r0, r1, z0, z1) => {
        const sh = new THREE.Shape(); sh.absarc(0, 0, R(r1), 0, TAU); const hole = new THREE.Path(); hole.absarc(0, 0, R(r0), 0, TAU, true); sh.holes.push(hole)
        const g = new THREE.ExtrudeGeometry(sh, { depth: z1 - z0, bevelEnabled: false, curveSegments: 120 })
        const m = S.add(new THREE.Mesh(g, [new THREE.MeshBasicMaterial({ color: bg }), new THREE.MeshStandardMaterial({ color: new THREE.Color(bg).lerp(new THREE.Color(ink), 0.22), roughness: 0.9 })]))
        m.position.z = z0
        return m
      }
      // ---- the frame and the four corner signs
      const FX = (px) => (px - 633) * k; const FY = (py) => (605 - py) * k
      border(S, 1100 * k, 1138 * k, { pos: [FX(630), FY(591)], z: 0, width: 2.4 })
      border(S, 1046 * k, 1084 * k, { pos: [FX(631), FY(589)], z: 0, width: 1.2 })
      const cs = []
      sign('+', [FX(205), FY(150), 0], 0.62, cs); sign('-', [FX(205), FY(222), 0], 0.28, cs)
      cs.push([FX(990), FY(172), 0], [FX(1115), FY(172), 0]); sign('+', [FX(1052), FY(216), 0], 0.2, cs)
      cs.push([FX(140), FY(1085), 0], [FX(250), FY(1085), 0]); sign('+', [FX(195), FY(1128), 0], 0.2, cs)
      sign('+', [FX(1043), FY(1085), 0], 0.62, cs); sign('-', [FX(1040), FY(1152), 0], 0.28, cs)
      S.segments(cs, { width: 4 })
      // ---- the outer band: four sets of stepped arcs. Each band is a double line that starts at a cap
      // at one locked potential and ends at the matching cap on the other side of its pole.
      const seg = []; const riser = []; const flow = []
      const span = [22.5, 45, 67.5, 90]
      const rTop = [440, 462, 484, 506]; const rSide = [517, 495, 473, 451]
      for (const [pole, topLike] of [[90, 1], [270, 1], [0, 0], [180, 0]]) {
        span.forEach((s, j) => {
          const r = topLike ? rTop[j] : rSide[j]
          for (const off of [-4, 4]) {
            const n = Math.ceil(s * 2 / 2.5)
            for (let i = 0; i < n; i++) seg.push(at(r + off, pole - s + (2 * s * i) / n), at(r + off, pole - s + (2 * s * (i + 1)) / n))
          }
          for (const sd of [-1, 1]) {
            const a = pole + sd * s
            if (topLike && j < 3) {
              // riser to the neighbouring set, and an arrow from the cap to its numeral on the beaded ring
              const o = rSide[2 - j]; riser.push(at(r - 4, a), at(o + 4, a))
              flow.push([at(Math.max(r, o) + 4, a), at(426, a)])
              const t = sd > 0 ? -1 : 1; flow.push([at(r + 22, a + t * 5), at(r + 22, a + t * 1)])
            }
          }
        })
      }
      S.segments(seg, { width: 1.8 }); S.segments(riser, { width: 1.8 })
      for (const f of flow) arrowOn(S, f, { width: 1.3, head: 0.17 })
      // the four poles: a line out to the rim with an arrow
      for (const [a, s] of [[180, 1], [0, -1]]) arrowOn(S, [at(540, a), at(518, a)], { width: 1.6, head: 0.22 })
      for (const a of [90, 270]) S.line([at(440, a), at(430, a)], { width: 1.6 })
      circ(524, 0, { width: 1 }); circ(530, 0, { width: 1.6 })
      // ---- beaded rings carrying the numerals
      const bead = new THREE.InstancedMesh(new THREE.BoxGeometry(R(15), R(15), 0.14), new THREE.MeshStandardMaterial({ color: ink, roughness: 0.8 }), 190)
      const M4 = new THREE.Matrix4(); let bi = 0
      for (const [r, z, n] of [[418, 0.1, 96], [357, 0.22, 84]]) {
        for (let i = 0; i < n; i++) { const a = (i / n) * 360; const p = at(r, a, z); M4.makeRotationZ(A(a) + PI / 2); M4.setPosition(...p); bead.setMatrixAt(bi++, M4) }
        const ringg = []
        for (const rr of [r - 9, r + 9]) circ(rr, z + 0.07, { width: 1.1 })
        void ringg
      }
      bead.count = bi; S.add(bead)
      const seqN = { 90: 0, 112.5: 1, 135: 2, 157.5: 3, 180: 4, 202.5: 3, 225: 2, 247.5: 1, 270: 0, 292.5: 1, 315: 2, 337.5: 3, 0: 4, 22.5: 3, 45: 2, 67.5: 1 }
      for (const [a, n] of Object.entries(seqN)) items.push({ s: String(n), x: at(388, +a)[0], y: at(388, +a)[1], z: 0.36, rot: rotOf(+a), h: 0.62, weight: 500 })
      // ---- the ring of signs
      ringPlate(265, 336, 0.2, 0.34)
      circ(336, 0.34, { width: 1.4 }); circ(327, 0.34, { width: 2.6 }); circ(270, 0.34, { width: 1.2 })
      const kinds = {}
      for (let a = 0; a < 360; a += 22.5) kinds[a] = a === 0 || a === 180 ? '‡' : a === 90 || a === 270 ? '=' : a < 90 ? '-' : a < 180 ? '+' : a < 270 ? '-' : '+'
      const plus = []; const minus = []; const others = []
      for (const [a, kd] of Object.entries(kinds)) sign(kd, at(300, +a, 0.37), kd === '‡' ? 0.26 : 0.3, kd === '+' ? plus : kd === '-' ? minus : others, rotOf(+a) + (kd === '+' ? PI / 4 * 0 : 0))
      S.segments(plus, { width: 3.4, color: red }); S.segments(minus, { width: 3.4, color: blue }); S.segments(others, { width: 3.4 })
      // ---- the dial
      drum(264, 0.34, 0.9, 0.3)
      circ(264, 0.9, { width: 3 }); circ(256, 0.9, { width: 1 })
      circ(198, 0.91, { width: 1.2 }); circ(212, 0.91, { width: 1 }); circ(233, 0.91, { width: 1 })
      dust(S, 1500, (i, rnd, o) => { const a = rnd() * TAU; const r = R(214 + rnd() * 18); o.set(Math.cos(a) * r, Math.sin(a) * r, 0.92); return 0.9 }, { size: 0.045, seed: 5 })
      S.line([[0, R(262), 0.93], [0, -R(262), 0.93]], { width: 1.2 })
      const cols = ['infra-red', 'violet', 'blue', 'green', 'yellow', 'orange', 'red']; const sol = ['do', 're', 'mi', 'fa', 'sol', 'la', 'ci']
      for (let q = 0; q < 14; q++) {
        const a = 90 - (-13 + q * 25.7) // clockwise from the top
        items.push({ s: cols[q % 7], x: at(244, a)[0], y: at(244, a)[1], z: 0.94, rot: rotOf(a), h: 0.24, weight: 500 })
        items.push({ s: sol[q % 7], x: at(205, a)[0], y: at(205, a)[1], z: 0.94, rot: rotOf(a), h: 0.2, weight: 500 })
      }
      // ---- the inner spiral of octaves, a half turn at a time on the vertical line
      // each octave is a half turn on the vertical line: 1 to the right, 2 to the left, and so on outwards
      drum(196, 0.9, 1.05, 0.12)
      const P = [0]; for (let n = 1; n <= 10; n++) P.push(n % 2 ? -Math.floor((n + 1) / 2) * 35 : (n / 2) * 35)
      const ticks = []
      for (let n = 1; n <= 10; n++) {
        const c = (P[n - 1] + P[n]) / 2; const rr = Math.abs(P[n] - P[n - 1]) / 2; const side = n % 2 ? 1 : -1; const sgn = P[n] < P[n - 1] ? 1 : -1
        const pts = []
        for (let i = 0; i <= 48; i++) {
          const t = PI * i / 48; const nx = side * Math.sin(t); const ny = sgn * Math.cos(t)
          pts.push([nx * rr * k, (c + ny * rr) * k, 1.07])
          if (i % 2 === 1 && n > 2) ticks.push([nx * rr * k, (c + ny * rr) * k, 1.07], [nx * (rr + 7) * k, (c + ny * (rr + 7)) * k, 1.07])
        }
        S.line(pts, { width: 3.4 })
      }
      S.segments(ticks, { width: 1.1 })
      const cd = new THREE.Group(); S.add(cd)
      P.slice(1).forEach((y, i) => {
        const r = (5 + Math.abs(y) / 35 * 1.7)
        const m = S.add(new THREE.Mesh(new THREE.CircleGeometry(R(r), 28), new THREE.MeshBasicMaterial({ color: bg })), cd); m.position.set(0, R(y), 1.1)
        S.line(arc(R(r), 0, TAU, { n: 28, c: [0, R(y), 1.11] }), { width: 1.4, parent: cd })
      })
      const nums = { 10: -175, 8: -135, 6: -100, 4: -62, 2: -22, 1: 4, 3: 31, 5: 66, 7: 105, 9: 143 }
      for (const [n, x] of Object.entries(nums)) items.push({ s: n, x: x * k, y: 4 * k, z: 1.2, rot: 0, h: 0.34, weight: 600 })
      S.segments(Object.values(nums).flatMap((x) => [[(x + 9) * k, 4 * k, 1.12], [(x + 15) * k, 4 * k, 1.12]]), { width: 1.2 })
      atlas(S, items)
      // ---- title under the plate
      flat(S, 'THE FORMULA OF THE LOCKED POTENTIALS', { pos: [0, FY(1205), 0], size: 0.5, weight: 500 })
      // ---- the two hands
      const hub = S.group(); hub.position.z = 1.5
      const make = (feathered) => {
        const g = S.group(hub)
        S.line([[R(14), 0.06, 0], [R(350), 0.06, 0]], { width: 3, parent: g }); S.line([[R(14), -0.06, 0], [R(350), -0.06, 0]], { width: 3, parent: g })
        if (feathered) { const f = []; for (let i = 0; i < 6; i++) { const x = R(300 + i * 9); f.push([x, 0.06, 0], [x + 0.14, 0.3, 0], [x, -0.06, 0], [x + 0.14, -0.3, 0]) } S.segments(f, { width: 1.6, parent: g }); S.segments([[R(354), 0.06, 0], [R(354), -0.06, 0]], { width: 3, parent: g }) } else arrowOn(S, [[R(300), 0, 0], [R(372), 0, 0]], { width: 3, head: 0.62, parent: g })
        S.line([[0, 0, 0], [0, 0, -0.45]], { width: 1, opacity: 0.5, parent: g })
        return g
      }
      const hl = make(true); const hr = make(false)
      const dh = S.add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 20), new THREE.MeshStandardMaterial({ color: ink, roughness: 0.7 })), hub); dh.rotation.x = PI / 2
      const a0 = [A(136), A(43)]
      hl.rotation.z = a0[0]; hr.rotation.z = a0[1]
      return (t) => { hl.rotation.z = a0[0] - t * 0.05; hr.rotation.z = a0[1] + t * 0.05 }
    }
  },
  // ----------------------------------------------------------------------- u1-61
  'u1-61': {
    look: 'paper',
    camera: [0.8, 1.2, 16.4], target: [0, 0, 0],
    note: ['All power is from the One and returns to the One. Russell draws rays that taper, by turns running out to a plus and running in from a minus, and longest along the level line.', 'Here the outgoing rays lean toward you and the incoming ones lean away, so the ONE sits between two fans. Red points travel out and blue points travel in. The slider folds both fans back into the plate.'],
    controls: [{ k: 'depth', type: 'range', label: 'Depth', min: 0, max: 100, step: 1, value: 100, unit: '%', ends: ['Plate', 'Two fans'] }],
    build (S) {
      const k = 0.0068; const red = S.tone(2); const blue = S.tone(6); const G = S.group()
      // half the rays, as measured on the plate: angle, length, 1 out or 0 in, size of the sign.
      // The other half is the same turned half round.
      const half = [[0, 650, 0, 0], [11.6, 439, 1, 0.13], [23, 516, 0, 0.24], [33.7, 270, 1, 0.12], [44.6, 302, 0, 0.21], [55.6, 200, 1, 0.11], [67, 239, 0, 0.17], [76, 187, 1, 0.1], [87.4, 190, 0, 0], [92.6, 185, 1, 0], [102.4, 186, 0, 0.1], [113.7, 229, 1, 0.16], [125.6, 203, 0, 0.11], [135.7, 286, 1, 0.19], [147, 265, 0, 0.12], [158.6, 553, 1, 0.21], [169, 433, 0, 0.14]]
      const rays = [...half, ...half.map(([a, ...r]) => [a + 180, ...r])]
      const pos = []; const plus = []; const minus = []; const ends = []; const heads = []
      for (const [deg, px, out, sz] of rays) {
        const a = rad(deg); const L = px * k; const lean = (out ? 0.34 : -0.34) * Math.sin(Math.min(1, L / 3) * PI / 2)
        const d = vec(Math.cos(a), Math.sin(a), lean); const W = vec(-Math.sin(a), Math.cos(a), 0); const at = (q) => d.clone().multiplyScalar(q)
        const r0 = 0.84; const tip = at(L); const base = at(r0); const fat = 0.035 + 0.011 * L
        // out: thin all the way with a head at the tip. in: a wedge, broad at the far end
        const w0 = 0.012; const w1 = out ? 0.024 : fat
        const q = [base.clone().addScaledVector(W, -w0), base.clone().addScaledVector(W, w0), tip.clone().addScaledVector(W, w1), tip.clone().addScaledVector(W, -w1)]
        pos.push(...[q[0], q[1], q[2], q[0], q[2], q[3]].flatMap((v) => [...v]))
        const n = d.clone().normalize(); heads.push(out ? [tip.clone().addScaledVector(n, 0.1), n] : [base.clone().addScaledVector(n, -0.06), n.clone().negate()])
        if (sz) { const m = at(L + 0.2 + sz * 0.8); if (out) sign('+', [m.x, m.y, m.z], sz, plus, a); else sign('-', [m.x, m.y, m.z], sz, minus, a + PI / 2) }
        ends.push({ base, tip, out })
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
      S.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: S.theme.ink, side: THREE.DoubleSide })), G)
      const hm = new THREE.InstancedMesh(new THREE.ConeGeometry(0.075, 0.3, 12), new THREE.MeshBasicMaterial({ color: S.theme.ink }), heads.length); const M = new THREE.Matrix4(); const q = new THREE.Quaternion()
      heads.forEach(([p, d], i) => { q.setFromUnitVectors(vec(0, 1, 0), d); hm.setMatrixAt(i, M.compose(p.addScaledVector(d, -0.15), q, vec(1, 1, 1))) }); hm.frustumCulled = false; S.add(hm, G)
      for (const sd of [-1, 1]) { sign('‡', [0, sd * 1.55, 0], 0.17, plus); const x = sd * 4.68; minus.push([x - 0.07, -0.17, 0], [x - 0.07, 0.17, 0], [x + 0.07, -0.17, 0], [x + 0.07, 0.17, 0]) }
      S.segments(plus, { width: 3.4, parent: G }); S.segments(minus, { width: 3.4, parent: G })
      // the ONE, with its fringe of fine strokes
      S.solid(new THREE.SphereGeometry(0.62, 40, 28), { color: S.theme.bg })
      const fr = []; for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; fr.push([Math.cos(a) * 0.68, Math.sin(a) * 0.68, 0], [Math.cos(a) * (i % 2 ? 0.8 : 0.75), Math.sin(a) * (i % 2 ? 0.8 : 0.75), 0]) }
      S.segments(fr, { width: 1.4 })
      flat(S, 'ONE', { pos: [0, 0, 0.66], size: 0.5, weight: 600 })
      // currents along the rays
      const tint = [new THREE.Color(blue), new THREE.Color(red)]
      S.flow(ends.length * 2, (u, i, o) => { const e = ends[i % ends.length]; o.copy(e.base).lerp(e.tip, e.out ? u : 1 - u) }, { size: 0.12, speed: 0.06, colorAt: (u, i) => tint[ends[i % ends.length].out], parent: G })
      for (const [x, mid] of [[-6.1, 'IS FROM THE'], [6.1, 'RETURNS TO THE']]) { flat(S, 'ALL POWER', { pos: [x, 0.85, 0], size: 0.36, weight: 500 }); flat(S, mid, { pos: [x, 0.4, 0], size: 0.36, weight: 500 }); flat(S, 'ONE', { pos: [x, -0.3, 0], size: 0.8, weight: 500 }) }
      let target = 1; let now = 1
      return {
        set (key, v) { if (key === 'depth') target = Math.max(0.001, v / 100) },
        update (t, dt) { now = S.ease(now, target, dt, 5); G.scale.z = now }
      }
    }
  },
  // ----------------------------------------------------------------------- u1-73
  'u1-73': {
    look: 'paper',
    camera: [1.0, -1.4, 17.0], target: [0, 0.1, 0.5],
    note: ['The cosmic clock as a sunburst. Two rings carry the colour names, the outer ring from infra-red round to orange twice and the inner ring from ultra-violet round to red twice, then a ring of blank tiles, then the name of the clock.', 'Inside are the numerals 0 1 2 3 4 3 2 1 0 on a heavy ring and a small spiral with two hands. In this version each ring stands a step higher than the one outside it, and the hands turn slowly in opposite directions.'],
    build (S) {
      const k = 0.01; const ink = S.theme.ink; const bg = S.theme.bg
      const R = (r) => r * k; const A = (d) => rad(d)
      const inkC = new THREE.Color(ink); const bgC = new THREE.Color(bg)
      const wall = (f) => new THREE.MeshStandardMaterial({ color: bgC.clone().lerp(inkC, f), roughness: 0.9 })
      const top = () => new THREE.MeshBasicMaterial({ color: bg })
      const drum = (r, z0, z1, f = 0.2) => { const g = new THREE.CylinderGeometry(R(r), R(r), z1 - z0, 128, 1); g.rotateX(PI / 2); const m = S.add(new THREE.Mesh(g, [wall(f), top(), top()])); m.position.z = (z0 + z1) / 2; return m }
      const circ = (r, z, o = {}) => S.line(arc(R(r), 0, TAU, { n: 160, c: [0, 0, z] }), { width: 1.4, ...o })
      const at = (r, a, z = 0) => [Math.cos(A(a)) * R(r), Math.sin(A(a)) * R(r), z]
      // the sunburst: sixteen concave, ridged points standing on the outer disc
      drum(525, 0, 0.18, 0.28); circ(525, 0.19, { width: 2 })
      const N = 10; const half = (u) => 0.34 * (1 - u) ** 2.3; const len = R(105); const verts = []; const lines = []
      for (let i = 0; i < 16; i++) {
        const a = A(i * 22.5); const ca = Math.cos(a); const sa = Math.sin(a)
        const p = (u, w, z) => { const q = R(524) + u * len; return [ca * q - sa * w, sa * q + ca * w, z] }
        for (let j = 0; j < N; j++) {
          const u0 = j / N; const u1 = (j + 1) / N; const h0 = 0.18 + 0.3 * (1 - u0) ** 2; const h1 = 0.18 + 0.3 * (1 - u1) ** 2
          for (const sd of [-1, 1]) {
            const q = [p(u0, sd * half(u0), 0.1), p(u1, sd * half(u1), 0.1), p(u1, 0, h1), p(u0, 0, h0)]
            verts.push(...(sd < 0 ? [q[0], q[1], q[2], q[0], q[2], q[3]] : [q[0], q[2], q[1], q[0], q[3], q[2]]).flat())
            lines.push(p(u0, sd * half(u0), 0.11), p(u1, sd * half(u1), 0.11))
          }
          lines.push(p(u0, 0, h0 + 0.01), p(u1, 0, h1 + 0.01))
        }
        for (const sd of [-1, 1]) lines.push(p(0, sd * 0.3, 0.12), p(0.26, 0, 0.36), p(0, sd * 0.14, 0.32), p(0.26, 0, 0.36))
      }
      const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3)); sg.computeVertexNormals()
      S.add(new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: bgC.clone().lerp(inkC, 0.12), roughness: 0.8, flatShading: true, side: THREE.DoubleSide })))
      S.segments(lines, { width: 1.4 })
      // names band: two tracks of large colour names
      const outer = [['INFRA-RED', 111], ['VIOLET', 63], ['GREEN', 23], ['ORANGE', -20], ['INFRA-RED', -64], ['VIOLET', -111], ['GREEN', -154], ['ORANGE', 157]]
      const inner = [['ULTRA-VIOLET', 88], ['BLUE', 45], ['YELLOW', 2], ['RED', -40], ['ULTRA-VIOLET', -89], ['BLUE', -134], ['YELLOW', 181], ['RED', 138]]
      for (const [s, a] of outer) arcText(S, s, { r: R(468), a: A(a), under: a < -5 && a > -175, size: 0.66, weight: 400, c: [0, 0, 0.2], span: A(80) })
      for (const [s, a] of inner) arcText(S, s, { r: R(393), a: A(a), under: a < -5 && a > -175, size: 0.58, weight: 400, c: [0, 0, 0.2], span: A(80) })
      circ(360, 0.19, { width: 1.6 })
      // ring of blank tiles, standing a step higher
      const tiles = []
      for (let i = 0; i < 16; i++) {
        const a0 = A(i * 22.5 + 1.1); const a1 = A((i + 1) * 22.5 - 1.1); const sh = new THREE.Shape()
        sh.absarc(0, 0, R(356), a0, a1, false); sh.absarc(0, 0, R(292), a1, a0, true); sh.closePath()
        const m = S.add(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: false, curveSegments: 10 }), [top(), wall(0.22)])); m.position.z = 0.18
        tiles.push(m)
        for (const rr of [356, 292]) tiles.push(S.line(path(8, (u) => at(rr, lerp(i * 22.5 + 1.1, (i + 1) * 22.5 - 1.1, u), 0.4)), { width: 1.2 }))
        tiles.push(S.line([at(292, i * 22.5 + 1.1, 0.4), at(356, i * 22.5 + 1.1, 0.4)], { width: 1.2 }))
      }
      // THE . COSMIC . CLOCK on a ring that stands higher still
      drum(280, 0.18, 0.5, 0.25); circ(280, 0.51, { width: 1.6 }); circ(262, 0.51, { width: 1 }); circ(182, 0.51, { width: 1 })
      arcText(S, 'THE', { r: R(222), a: A(175), size: 0.7, weight: 500, c: [0, 0, 0.52], span: A(70), spacing: 0.4 })
      arcText(S, 'COSMIC', { r: R(222), a: A(52), size: 0.7, weight: 500, c: [0, 0, 0.52], span: A(150), spacing: 0.4 })
      arcText(S, 'CLOCK', { r: R(222), a: A(266), under: true, size: 0.7, weight: 500, c: [0, 0, 0.52], span: A(110), spacing: 0.4 })
      const dots = S.group()
      for (const a of [128, -34, 216]) { const m = S.add(new THREE.Mesh(new THREE.TorusGeometry(R(7), 0.012, 6, 16), new THREE.MeshBasicMaterial({ color: ink })), dots); m.position.set(...at(222, a, 0.53)) }
      // heavy rings and the numerals between them
      drum(176, 0.5, 0.8, 0.3)
      const tor = (r, tube, z) => { const m = S.add(new THREE.Mesh(new THREE.TorusGeometry(R(r), tube, 10, 140), new THREE.MeshStandardMaterial({ color: ink, roughness: 0.6 }))); m.position.z = z; return m }
      tor(176, 0.07, 0.82)
      drum(100, 0.8, 1.05, 0.3)
      tor(100, 0.06, 1.07)
      const seq = [0, 1, 2, 3, 4, 3, 2, 1]; const items = []
      for (let i = 0; i < 16; i++) { const a = 90 + i * 22.5; const p = at(138, a); items.push({ s: String(seq[i % 8]), x: p[0], y: p[1], z: 0.84, rot: Math.sin(A(a)) >= -1e-6 ? A(a) - PI / 2 : A(a) + PI / 2, h: 0.38, weight: 600 }) }
      atlas(S, items)
      // the small spiral and the two hands
      for (const r of [86, 72, 59, 46, 34, 23, 13, 5]) circ(r, 1.08, { width: 1.6 })
      S.line([[0, R(86), 1.08], [0, R(30), 1.08]], { width: 1.3 })
      const hub = S.group(); hub.position.z = 1.35
      const make = (feathered) => {
        const g = S.group(hub)
        S.line([[0.04, 0.025, 0], [R(68), 0.025, 0]], { width: 2.2, parent: g }); S.line([[0.04, -0.025, 0], [R(68), -0.025, 0]], { width: 2.2, parent: g })
        if (feathered) { const f = []; for (let i = 0; i < 4; i++) { const x = R(56 + i * 3.4); f.push([x, 0.025, 0], [x + 0.07, 0.13, 0], [x, -0.025, 0], [x + 0.07, -0.13, 0]) } S.segments(f, { width: 1.5, parent: g }) } else arrowOn(S, [[R(48), 0, 0], [R(76), 0, 0]], { width: 2.2, head: 0.26, parent: g })
        S.line([[0, 0, 0], [0, 0, -0.28]], { width: 1, opacity: 0.5, parent: g })
        return g
      }
      const hl = make(true); const hr = make(false)
      hl.rotation.z = A(136); hr.rotation.z = A(43)
      return (t) => { hl.rotation.z = A(136) - t * 0.06; hr.rotation.z = A(43) + t * 0.06 }
    }
  },
  // ----------------------------------------------------------------------- u1-83
  'u1-83': {
    look: 'paper',
    camera: [1.2, 1.5, 16], target: [0, 0, 0.3],
    note: ['Nine positions of the octave, 4 3 2 1 0 1 2 3 4, are locked in pairs of equal potential. Russell joins each plus position to its minus partner: 4 to 4, 3 to 3, 2 to 2, 1 to 1, and the 0 to the 1 on its minus side.', 'The wires stand at stepped heights, the outer pairs highest, and points travel along them in the direction of the arrows: red along the upper wires, blue along the lower.'],
    build (S) {
      const ink = S.theme.ink; const red = S.tone(2); const blue = S.tone(6)
      const gap = 1.1; const r = 0.5; const cx = (i) => (i - 4) * gap
      const lab = [['4', '‡'], ['3', '+-'], ['2', '+-'], ['1', '+-'], ['0', '=0'], ['1', '-+'], ['2', '-+'], ['3', '-+'], ['4', '‡']]
      const strokes = []; const bars = []
      lab.forEach(([n, sg], i) => {
        const x = cx(i)
        S.globe(r, { lines: 9 }).position.set(x, 0, 0)
        flat(S, n, { pos: [x - (sg === '=0' ? 0 : 0.13), 0, r + 0.03], size: 0.4, weight: 700 })
        if (sg === '‡') sign('‡', [x + 0.17, 0, r + 0.05], 0.15, strokes)
        else if (sg === '=0') bars.push([x - 0.14, 0.27, r + 0.05], [x + 0.14, 0.27, r + 0.05], [x - 0.14, -0.27, r + 0.05], [x + 0.14, -0.27, r + 0.05])
        else if (sg === '+-') { sign('+', [x + 0.2, 0.09, r + 0.05], 0.12, strokes); sign('-', [x + 0.2, -0.14, r + 0.05], 0.06, bars) }
        else { sign('-', [x + 0.2, 0.17, r + 0.05], 0.12, bars); sign('+', [x + 0.2, -0.1, r + 0.05], 0.06, strokes) }
      })
      S.segments(strokes, { width: 2.6 }); S.segments(bars, { width: 2.6 })
      // the two frames and the signs in the side boxes
      border(S, 13.2, 7.4, { z: 0, width: 2 }); border(S, 10.1, 6.4, { z: 0.1, width: 1.4 })
      const sb = []; sign('+', [-5.8, 0.35, 0.05], 0.7, sb); sign('-', [-5.8, -0.75, 0.05], 0.2, sb)
      sb.push([5.25, 0.35, 0.05], [6.35, 0.35, 0.05]); sign('+', [5.8, -0.6, 0.05], 0.2, sb)
      S.segments(sb, { width: 3.4 })
      // wires: a leg up from a ball, a run across at its own height and depth, a leg down into the other ball
      const wires = []
      const run = (pts, c, arrowAt) => {
        const g = S.group(); const P = pts.map((p) => vec(...p))
        const mat = new THREE.MeshStandardMaterial({ color: ink, roughness: 0.5, metalness: 0.2 })
        for (let i = 0; i < P.length - 1; i++) {
          const d = P[i + 1].clone().sub(P[i]); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, d.length(), 10), mat)
          m.position.copy(P[i]).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(vec(0, 1, 0), d.normalize()); g.add(m)
        }
        for (const p of P.slice(1, -1)) { const j = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), mat); j.position.copy(p); g.add(j) }
        if (arrowAt) { const d = P[P.length - 1].clone().sub(P[P.length - 2]).normalize(); const h = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 14), mat); h.position.copy(P[P.length - 1]).addScaledVector(d, -0.17); h.quaternion.setFromUnitVectors(vec(0, 1, 0), d); g.add(h) }
        S.add(g)
        const len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + P[i].distanceTo(P[i - 1]))
        wires.push({ P, len, c })
      }
      const yT = [2.6, 2.15, 1.7, 1.25]; const zT = [0.9, 0.72, 0.54, 0.36]
      const topPairs = [[8, 1], [7, 2], [6, 3], [5, 4]]; const botPairs = [[0, 8], [1, 7], [2, 6], [3, 5]]
      topPairs.forEach(([a, b], l) => run([[cx(a), r, 0], [cx(a), yT[l], zT[l]], [cx(b), yT[l], zT[l]], [cx(b), r + 0.02, 0]], red, true))
      botPairs.forEach(([a, b], l) => run([[cx(a), -r, 0], [cx(a), -yT[l], zT[l]], [cx(b), -yT[l], zT[l]], [cx(b), -r - 0.02, 0]], blue, l < 3))
      wires.forEach((w, wi) => S.flow(10, (u, i, o) => { const d = u * w.len[w.len.length - 1]; let j = 1; while (j < w.len.length - 1 && w.len[j] < d) j++; o.copy(w.P[j - 1]).lerp(w.P[j], (d - w.len[j - 1]) / (w.len[j] - w.len[j - 1])) }, { color: w.c, size: 0.24, speed: 0.07, seed: wi * 0.37 }))
    }
  },
  // ----------------------------------------------------------------------- u1-127
  'u1-127': {
    look: 'paper',
    camera: [0.3, 6.4, 16.6], target: [0.2, 1.4, 0],
    note: ['Russell sets a cone at rest on its base beside a cone spinning on its point. The first is stable in inertia. The second looks as stable, but only because it is in motion; it is a reflection of stability.', 'The slider button stops the spin. The cone then wobbles, falls over on its side and casts a different shadow. Its open top carries a swirl and two rings with arrows mark the turning.'],
    controls: [{ k: 'spin', type: 'toggle', label: 'Spin', value: true }],
    build (S) {
      const D = { x: 0.5, y: -1, z: -0.2 }
      // ---- standing cone, at rest on its base
      const R1 = 2.0; const H1 = 4.8; const X1 = -2.6
      const g1 = new THREE.ConeGeometry(R1, H1, 128, 1, true); g1.translate(0, H1 / 2, 0)
      const c1 = engraved(S, g1, { rays: 56, height: H1 }); c1.position.x = X1
      const base1 = new THREE.CircleGeometry(R1, 96); base1.rotateX(-PI / 2)
      S.add(new THREE.Mesh(base1, new THREE.MeshBasicMaterial({ color: S.theme.bg }))).position.set(X1, 0.001, 0)
      S.line(arc(R1, 0, TAU, { n: 120, c: [0, 0, 0] }).map(([x, y]) => [x + X1, 0.004, y]), { width: 2.2 })
      const sh1 = shadowOf(S, 48, D)
      sh1.update(vec(X1, H1, 0), path(47, (u) => vec(X1 + Math.cos(u * TAU * 48 / 47) * R1, 0, Math.sin(u * TAU * 48 / 47) * R1)))
      // ---- the spinning cone, on its point
      const R2 = 2.1; const H2 = 4.6; const X2 = 2.8
      const pivot = S.group(); pivot.position.set(X2, 0, 0)
      const tilt = S.group(pivot); const spin = S.group(tilt)
      const g2 = new THREE.ConeGeometry(R2, H2, 128, 1, true); g2.rotateX(PI); g2.translate(0, H2 / 2, 0)
      engraved(S, g2, { rings: 70, ribs: 16, height: H2, parent: spin })
      // the open top: a lid with a swirl of concentric lines
      const lid = new THREE.CircleGeometry(R2 * 0.995, 96); lid.rotateX(-PI / 2)
      S.add(new THREE.Mesh(lid, new THREE.MeshBasicMaterial({ color: S.theme.bg })), spin).position.y = H2 + 0.002
      S.line(arc(R2, 0, TAU, { n: 120, c: [0, 0, 0] }).map(([x, y]) => [x, H2 + 0.01, y]), { width: 2.4, parent: spin })
      for (let j = 1; j <= 7; j++) { const r = R2 * (j / 7.6); S.line(path(60, (u) => { const a = u * TAU * 0.92 + j * 0.9; return [Math.cos(a) * r * (1 + 0.04 * Math.sin(u * 12)), H2 + 0.012, Math.sin(a) * r] }), { width: 1.1, parent: spin }) }
      const sp = []; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + 0.2; sp.push([Math.cos(a) * R2 * 0.12, H2 + 0.013, Math.sin(a) * R2 * 0.12], [Math.cos(a) * R2 * 0.92, H2 + 0.013, Math.sin(a) * R2 * 0.92]) }
      S.segments(sp, { width: 0.7, opacity: 0.55, parent: spin })
      // two motion rings with arrowheads, wider than the cone where they sit
      const ringAt = (y, r, heads) => {
        const pts = path(100, (u) => [Math.cos(u * TAU) * r, y, Math.sin(u * TAU) * r])
        S.line(pts, { width: 2, parent: spin })
        for (const a of heads) { const tip = vec(Math.cos(a) * r, y, Math.sin(a) * r); const d = vec(Math.sin(a), 0, -Math.cos(a)); const cn = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 14), new THREE.MeshStandardMaterial({ color: S.theme.ink })); cn.position.copy(tip).addScaledVector(d, -0.17); cn.quaternion.setFromUnitVectors(vec(0, 1, 0), d); spin.add(cn) }
      }
      ringAt(H2 * 0.97, R2 * 1.22, [PI * 0.62, PI * 0.12])
      ringAt(H2 * 0.5, R2 * 0.5 * 1.38, [PI * 0.5])
      const sh2 = shadowOf(S, 48, D)
      // ---- lettering
      const T = (s, x, y, size, w = 500, o = {}) => flat(S, s, { pos: [x, y, 0.05], size, weight: w, ...o })
      T('REALITY', -5.8, 3.0, 0.42); T('IN', -5.8, 2.57, 0.19); T('INERTIA', -5.8, 2.17, 0.42)
      T('STABILITY', -2.3, -0.42, 0.52, 500, { spacing: 0.15, pos: [-2.3, -0.42, 2.5] })
      T('REFLECTION', 5.8, 2.9, 0.4); T('IN', 5.8, 2.49, 0.19); T('MOTION', 5.8, 2.1, 0.42, 500, { spacing: 0.1 })
      T('ILLUSION of STABILITY,', 0, 0, 0.42, 500, { pos: [2.5, -0.36, 2.5] }); T('IN MOTION', 0, 0, 0.42, 500, { pos: [2.5, -0.88, 2.5] })
      border(S, 14.0, 7.8, { pos: [0.2, 1.3], z: 0 })
      // ---- spin, topple
      let on = true; let s = 1; let ang = 0
      const q = new THREE.Quaternion(); const rim = Array.from({ length: 48 }, () => vec(0, 0, 0))
      const place = (t) => {
        // stopped, the cone falls toward the viewer, wandering a little as it goes
        const T0 = PI / 2 - Math.atan(R2 / H2) - 0.02; const fall = 1 - s
        const psi = -1.2 + 2.4 * Math.sin(PI * s) * fall
        const amt = T0 * Math.pow(fall, 0.85) + 0.05 * Math.sin(t * 7) * Math.sin(PI * s)
        q.setFromAxisAngle(vec(Math.sin(psi), 0, -Math.cos(psi)), amt)
        tilt.quaternion.copy(q); tilt.updateMatrixWorld(true)
        for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; rim[i].set(Math.cos(a) * R2, H2, Math.sin(a) * R2); tilt.localToWorld(rim[i]) }
        sh2.update(vec(X2, 0, 0), rim)
      }
      place(0)
      return {
        set (k, v) { if (k === 'spin') on = !!v },
        update (t, dt) {
          s = S.ease(s, on ? 1 : 0, dt, 1.4)
          ang += dt * 2.6 * s
          spin.rotation.y = ang
          place(t)
        }
      }
    }
  },
  // ----------------------------------------------------------------------- u1-143
  'u1-143': {
    look: 'paper',
    camera: [1.4, 1.8, 16.8], target: [-0.7, 0, 0],
    note: ['Russell describes the wave as a double cone. Generation, the black line, winds toward the high pressure of a tip. Degeneration, the dotted line, winds back toward the low pressure of the waist, where the two meet and the sex reverses.', 'Points travel along both spirals, the solid ones toward the tips and the dashed ones toward the waist. The cone turns slowly about its axis; the leaders at the left stay fixed on the plate.'],
    build (S) {
      const Rm = 2.35; const Hh = 3.8; const red = S.tone(2); const blue = S.tone(6); const ink = S.theme.ink
      const G = S.group()
      // the shell and its outline
      const shell = new THREE.LatheGeometry([vec(0.001, Hh, 0), vec(Rm, 0, 0), vec(0.001, -Hh, 0)].map((p) => new THREE.Vector2(p.x, p.y)), 72)
      G.add(new THREE.Mesh(shell, new THREE.MeshBasicMaterial({ color: ink, transparent: true, opacity: 0.045, side: THREE.DoubleSide, depthWrite: false })))
      S.line([[0, Hh, 0], [Rm, 0, 0], [0, -Hh, 0], [-Rm, 0, 0]], { closed: true, width: 2.2, parent: G })
      S.line(arc(Rm, 0, TAU, { n: 96 }).map(([x, y]) => [x, 0, y]), { width: 1.4, dashed: true, dash: 0.12, gap: 0.09, parent: G })
      // the spirals: t runs from the top tip, through the waist, to the bottom tip
      const turns = 11
      const at = (t, ph = 0) => { const y = Hh * (1 - 2 * t); const r = Rm * (1 - Math.abs(y) / Hh); const a = t * turns * TAU + ph; return vec(Math.cos(a) * r, y, Math.sin(a) * r) }
      const solid = path(1500, (t) => at(t)); const dash = path(1500, (t) => at(t, PI))
      S.line(solid, { width: 3.4, parent: G }); S.line(dash, { width: 1.5, dashed: true, dash: 0.11, gap: 0.08, color: S.theme.dim, parent: G })
      // arrowheads along both: generation toward the tips, degeneration toward the waist
      const head = (t, ph, dir, color) => {
        const p = at(t, ph); const q = at(t + dir * 0.004, ph); const d = q.clone().sub(p).normalize()
        const m = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.32, 12), new THREE.MeshStandardMaterial({ color, roughness: 0.6 })); m.position.copy(p); m.quaternion.setFromUnitVectors(vec(0, 1, 0), d); G.add(m)
      }
      for (let i = 0; i < 8; i++) {
        const tu = 0.04 + (i + 0.5) / 8 * 0.42; const tl = 0.54 + (i + 0.5) / 8 * 0.42
        head(tu, 0, -1, ink); head(tl, 0, 1, ink)
        head(tu + 0.02, PI, 1, S.theme.dim); head(tl + 0.02, PI, -1, S.theme.dim)
      }
      S.flow(26, (u, i, o) => { const t = i % 2 ? 0.5 + u * 0.5 : 0.5 - u * 0.5; o.copy(at(t)) }, { color: red, size: 0.13, speed: 0.05, parent: G })
      S.flow(26, (u, i, o) => { const t = i % 2 ? 1 - u * 0.5 : u * 0.5; o.copy(at(t, PI)) }, { color: blue, size: 0.13, speed: 0.05, parent: G })
      // lettering: tips, waist, and the five leaders
      const T = (s, x, y, size, w = 500, o = {}) => flat(S, s, { pos: [x, y, 0.05], size, weight: w, ...o })
      T('MAXIMUM', -1.75, 4.35, 0.34); T('PRESSURE', 1.8, 4.35, 0.34); T('MAXIMUM', -1.75, -4.35, 0.34); T('PRESSURE', 1.8, -4.35, 0.34)
      const ds = []; sign('‡', [0, 4.35, 0.05], 0.22, ds); sign('‡', [0, -4.35, 0.05], 0.22, ds); S.segments(ds, { width: 3 })
      T('=0=', 3.5, 0.2, 0.56, 600); T('MINIMUM PRESSURE', 4.5, -0.32, 0.28)
      const say = (rows, y) => rows.forEach((w, i) => T(w, 4.35, y - i * 0.4, 0.29))
      say(['GENERATING MASS', 'SEEKS HIGHER PRESSURE'], 2.7); say(['DEGENERATING MASS', 'SEEKS LOWER PRESSURE'], 1.5); say(['REGENERATION: IMPACT', 'IN INERTIA, WHICH', 'REVERSES SEX'], -1.4)
      const leader = (y, big, small, up, down) => {
        const ex = -Rm * (1 - Math.abs(y) / Hh) + 0.28
        T(big, -6.0, y + (up ? 0.04 : 0), 0.4, 500); if (small) T(small, -6.0, y - 0.36, 0.23, 500)
        if (up) T(up, -6.0, y + 0.42, 0.23, 500); if (down) T(down, -6.0, y - 0.36, 0.23, 500)
        arrowOn(S, [[-4.2, y, 0.05], [ex, y, 0.05]], { width: 1.6, head: 0.2 })
      }
      leader(2.6, 'GENERATION', '(BLACK LINE)'); leader(1.3, 'DEGENERATION', '(DOTTED LINE)')
      leader(0, 'REGENERATION', null, 'UNION OF BOTH', 'INERTIAL PLANE'); leader(-1.3, 'DEGENERATION', '(DOTTED LINE)'); leader(-2.6, 'GENERATION', '(BLACK LINE)')
      border(S, 14.4, 10.2, { pos: [-0.8, 0], z: -0.05 })
      return (t) => { G.rotation.y = t * 0.14 }
    }
  },
  // ----------------------------------------------------------------------- u1-157
  'u1-157': {
    look: 'paper',
    camera: [1.0, 1.8, 16.6], target: [0, 0.2, 0],
    note: ['Russell shows the universal ratios as a shaft that thickens in steps toward the centre, where a sphere holds the zero. Both arrows run to the right: the direct ratio goes to the south with the stream, the inverse ratio to the north against it.', 'The sphere is cut open to show the three coils and the oval zero inside. The red points run along the direct arrow and the blue ones along the inverse arrow.'],
    build (S) {
      const ink = S.theme.ink; const red = S.tone(2); const blue = S.tone(6)
      const Rs = 1.45
      // stepped shafts, each step a cylinder lying along x
      const steps = [[6.17, 5.78, 0.04], [5.78, 4.9, 0.17], [4.9, 3.23, 0.34], [3.23, Rs - 0.05, 0.72]]
      for (const sd of [-1, 1]) {
        const order = sd < 0 ? steps : [[6.03, 5.9, 0.04], [5.9, 4.9, 0.17], [4.9, 3.23, 0.34], [3.23, Rs - 0.05, 0.72]]
        for (const [a, b, r] of order) {
          const len = Math.abs(a - b); const g = new THREE.CylinderGeometry(r, r, len, 48, 1)
          const m = engraved(S, g, { rays: 48, height: 1, sun: [-0.3, 0.9, 0.6], dark: true }); m.rotation.z = PI / 2; m.position.set(sd * (a + b) / 2, 0, 0)
        }
      }
      // the centre: a sphere cut open toward the viewer, with the oval zero and three coils inside
      const g = new THREE.SphereGeometry(1, 64, 48, PI / 2 + 0.95, TAU - 1.9)
      const ball = S.globe(Rs, { lines: 11, geometry: g }); ball.material.side = THREE.DoubleSide
      S.line(arc(Rs, 0, TAU, { n: 100, c: [0, 0, 0] }), { width: 3 })
      S.line(arc(0.42, 0, TAU, { n: 60, c: [0, 0, 0.3], ry: 0.64 }), { width: 4 })
      const hatchBox = (x, w, h) => {
        const b = S.solid(new THREE.BoxGeometry(w, h, 0.5), { color: new THREE.Color(ink).lerp(new THREE.Color(S.theme.bg), 0.1) }); b.position.set(x, 0, 0.1)
        const l = []; for (let i = 1; i < 7; i++) l.push([x - w / 2 + i * w / 7, -h / 2, 0.36], [x - w / 2 + i * w / 7, h / 2, 0.36])
        S.segments(l, { width: 1.1, color: S.theme.bg })
      }
      hatchBox(-0.95, 0.42, 0.9); hatchBox(0, 0.34, 0.82); hatchBox(0.95, 0.42, 0.9)
      const sb = []; sb.push([-0.32, 1.0, 0.3], [0.32, 1.0, 0.3], [-0.32, -1.0, 0.3], [0.32, -1.0, 0.3]); S.segments(sb, { width: 3.4 })
      // the arrows, both to the right
      const T = (s, x, y, size, w = 500, o = {}) => flat(S, s, { pos: [x, y, 0.05], size, weight: w, ...o })
      const sg = []; sign('-', [-5.5, 2.45, 0.05], 0.24, sg); sign('+', [0.62, 2.45, 0.05], 0.22, sg); S.segments(sg, { width: 3.6 })
      arrowOn(S, [[-5.0, 2.45, 0.05], [-0.5, 2.45, 0.05]], { width: 2, head: 0.34 })
      arrowOn(S, [[1.05, 2.45, 0.05], [6.2, 2.45, 0.05]], { width: 2, head: 0.34 })
      T('DIRECT RATIO', -3.0, 2.85, 0.36, 500, { spacing: 0.25 }); T('TO SOUTH WITH STREAM', -2.8, 2.07, 0.28, 500, { spacing: 0.08 })
      T('INVERSE RATIO', 3.6, 2.85, 0.36, 500, { spacing: 0.25 }); T('TO NORTH AGAINST STREAM', 3.7, 2.07, 0.28, 500, { spacing: 0.08 })
      T('S', 0, 2.5, 0.7, 500); T('S', 0, -2.15, 0.7, 500)
      T('N', -6.75, 0.05, 0.85, 500); T('N', 6.75, 0.05, 0.85, 500)
      const ds = []; for (const x of [-6.2, 6.1]) for (const y of [0.9, -0.85]) sign('‡', [x, y, 0.05], 0.2, ds); S.segments(ds, { width: 3 })
      T('UNIVERSAL', -3.35, -1.75, 0.62, 500, { spacing: 0.22 }); T('RATIOS', 3.5, -1.75, 0.66, 500, { spacing: 0.35 })
      // currents along the arrows
      S.flow(14, (u, i, o) => o.set(-5.0 + u * 4.5, 2.45, 0.08), { color: red, size: 0.15, speed: 0.07 })
      S.flow(14, (u, i, o) => o.set(1.05 + u * 5.15, 2.45, 0.08), { color: blue, size: 0.15, speed: 0.07 })
      // a charge current along the shaft itself
      S.flow(28, (u, i, o) => { const x = -6.0 + u * 12; const r = Math.abs(x) > 4.9 ? 0.12 : Math.abs(x) > 3.23 ? 0.24 : 0.52; const a = i * 2.4; o.set(x, Math.cos(a) * (r + 0.03), Math.sin(a) * (r + 0.03)) }, { color: S.theme.bg, size: 0.1, speed: 0.05 })
    }
  },
}

export default PLATES
