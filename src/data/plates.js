// Every plate and numbered figure catalogued across five books.
// "d" entries map to one of the 21 main exhibits; "r" entries open in the
// 3D plate room (loaded from src/plates/<room>.js).
//
// Duplicate reprints across books and multiple book references to the same
// main exhibit are folded into one canonical entry with an `also` list, so the
// Plate Room shows every unique drawing once while preserving every book and
// page citation for filtering, search and the viewer.
//
// Pages: U1 = Internet Archive scan page; GR = printed page; SL = page number in
// the scan's footer; NCU and AS = printed page. A run of figures gives the page of the first.
const U1 = [
  [15, 'Russell Periodic Chart No. 1 (with all dimensions)', 'elements', 'r'],
  [20, 'Mendeleef Table of the Elements (1904), annotated by Russell', 'elements', 'r'],
  [24, 'The One divides into the many: “Matter”', 'spirals', 'r'],
  [26, 'The Cosmic Pendulum', 'pendulum', 'd'], [31, 'All direction is curved, all motion is spiral', 'spirals', 'd'],
  [33, 'The appearance and disappearance of matter', 'bridge', 'r'],
  [46, 'The Law: induction and conduction', 'vortex', 'r'],
  [53, 'The Cosmic Clock', 'pendulum', 'r'],
  [55, 'Locked potential points and tones', 'pendulum', 'r'], [56, 'Chart No. 2: ten octaves of integrating light', 'elements', 'r'],
  [61, 'All power is from the One and returns to the One', 'pendulum', 'r'],
  [73, 'The Cosmic Clock (sunburst spectrum dial)', 'pendulum', 'r'],
  [74, 'Gravitation and radiation: “Complexity”', 'spirals', 'r'],
  [83, 'Locked-potential wave pairing', 'current', 'r'],
  [100, 'Emanation orbits of the locked potentials', 'pendulum', 'r'],
  [103, 'Nebulae', 'mass', 'r'], [105, 'The ten-octave spiral cycle', 'elements', 'r'],
  [107, 'Octave wheel: first to fourth octaves', 'elements', 'r'], [109, 'Octave wheel: fourth, fifth and sixth octaves', 'elements', 'r'],
  [111, 'Octave wheel: seventh and eighth octaves', 'elements', 'r'], [113, 'Octave wheel: ninth octave', 'elements', 'r'],
  [115, 'Octave wheel: tenth octave', 'elements', 'r'], [117, 'The atom as a cone of motion', 'vortex', 'r'],
  [120, 'The structure of the atom, from cone to disc', 'gyroscope', 'r'], [122, 'The six-octave working range', 'mates', 'd'],
  [124, 'The stability of tonal mates', 'mates', 'r'], [126, 'Examples of instability', 'mates', 'r'],
  [127, 'Stability in inertia vs illusion of stability in motion', 'vortex', 'r'],
  [128, 'Mismating with hydrogen', 'mates', 'r'], [130, 'The order of hardness', 'crystals', 'r'],
  [142, 'Pressure walls', 'whirlpool', 'r'],
  [143, 'Generation, degeneration and regeneration', 'vortex', 'r'],
  [156, 'The Tornado Principle', 'tornado', 'd'],
  [157, 'Universal ratios: direct and inverse streams', 'ratios', 'r'],
  [168, 'Cones of energy in inertia', 'vortex', 'r'], [170, 'All vortices turn from west to east', 'vortex', 'd'],
  [172, 'The Cubes of Motion', 'mirrors', 'd'], [174, 'Systems at the corners of the cubes', 'corners', 'd'],
  [176, 'Dimension chart 1: distance, area and volume', 'ratios', 'd'], [178, 'Dimension chart 2: ratios as circles', 'ratios', 'r'],
  [180, 'Dimension chart 3: ratios as nested spheres', 'ratios', 'r'], [182, 'Dimension chart 4', 'ratios', 'r'],
  [184, 'Dimension chart 5', 'ratios', 'r'], [186, 'Dimension chart 6', 'ratios', 'r'], [188, 'Dimension chart 7', 'ratios', 'r'],
  [190, 'Dimension chart 8: potential ratios', 'orbits', 'r'], [192, 'The oblate Earth and its poles', 'mass', 'r'],
  [194, 'The Basis of the Atom', 'whirlpool', 'r'],
  [195, 'Nature’s method of storing energy in mass', 'mass', 'r'],
  [196, 'The true wave, crest to trough', 'whirlpool', 'r'],
  [198, 'Wave growth from the impact of a stone', 'whirlpool', 'r'], [200, 'Pressure zones of the wave', 'whirlpool', 'r'],
  [206, 'The Universal See-Saw', 'seesaw', 'd'], [214, 'The breathing of the sun', 'mass', 'r'],
  [216, 'The corona', 'mass', 'r'],
  [218, 'Temperature: the eighth dimension', 'ratios', 'r'],
  [225, 'Evolution of mass from plane to sphere', 'mass', 'd'],
  [227, 'Mass and plane in opposition: Saturn', 'mass', 'r'],
  [229, 'Generation and degeneration of mass', 'mass', 'r'], [235, 'Direct and retrograde rotation', 'orbits', 'r'],
  [237, 'The spiral of rotation', 'spirals', 'r'], [239, 'Early life history of a planet', 'orbits', 'r'],
  [241, 'Planets charge from solar discharge', 'orbits', 'r'], [243, 'The un-winding of the cosmic clock', 'orbits', 'd'],
  [245, 'Acceleration and deceleration of revolution', 'orbits', 'd'], [249, 'Eccentricity of orbits', 'orbits', 'r'],
  [250, 'The Universal Compass', 'orbits', 'r'],
  [251, 'Crystallization Chart No. 1', 'crystals', 'd'], [257, 'Explaining ionization: the tonal arch', 'mates', 'r'], [259, 'Percentage of ionization', 'mates', 'r'],
  [265, 'Tone: the seventeenth dimension (octave keyboard)', 'current', 'r'],
  [269, 'The creating universe appears from and disappears into the One', 'bridge', 'r'],
  [270, 'The mystery of gravitation and radiation', 'spirals', 'r']
].map(([p, t, ex, how]) => ({ b: 'U1', p, ref: 'Plate', t, ex, how }))

const rows = (b, list) => list.map(([ref, p, t, ex, how, id]) => ({ b, p, ref, t, ex, how, ...(id ? { id } : {}) }))

const GR = rows('GR', [
  ['Figs. 1–2', 5, 'The solar gravitational experiment', 'orbits', 'r'],
  ['Figs. 3–4', 8, 'Electro-gravitational convergence and magnetic divergence', 'spirals', 'r'],
  ['Fig. 5', 10, 'The solenoid room: 1,000 cubic feet compressed to one', 'ratios', 'r'],
  ['Figs. 6–8', 15, 'Deflection of force into waves and spiral pressure gradients', 'spirals', 'r'],
  ['Fig. 9', 16, 'Nature’s method of exchanging time for power', 'mass', 'r'],
  ['Fig. 10', 21, 'Earth, Moon and the spatial bar magnet', 'orbits', 'r'],
  ['Figs. 11–12', 38, 'Life-death cycle and the 0–50 universal preponderance wheel', 'pendulum', 'r'],
  ['Fig. 13', 39, 'Mutual gravitative and radiative centres', 'seesaw', 'r'],
  ['Figs. 14–16', 45, 'Apparent distortion, refraction and light bending round a sun', 'orbits', 'r'],
  ['p. 48', 48, 'Two tanks: dead when equal, alive when polarized', 'bridge', 'r', 'gr-48'],
  ['p. 52', 52, 'Polarized pith balls: repulsion and contact depolarization', 'vortex', 'r', 'gr-52']
])

const SL = rows('SL', [
  ['Plate', 110, 'The Cosmic Clock', 'pendulum', 'r', 'sl-110'],
  ['Figs. 1–3', 114, 'The wave of love, the axes, and the radial universe', 'mirrors', 'r'], ['Fig. 4', 114, 'Three mirror planes of zero curvature', 'mirrors', 'd'],
  ['Figs. 5–6', 115, 'The birth of wave-fields', 'mirrors', 'r'], ['Figs. 7–8', 115, 'Outward explosion and its repetition everywhere', 'corners', 'r'],
  ['Figs. 9–12', 115, 'Spheres pressed into cubes, and the eight directions', 'corners', 'r'], ['Figs. 13–14', 116, 'The sphere and the cube', 'corners', 'r'],
  ['Fig. 15', 117, 'Crystals as sections of the cube', 'crystals', 'r'], ['Fig. 16', 118, 'Gravity and radiation as one spiral', 'spirals', 'r'],
  ['Figs. 17–20', 119, 'Credit and debit: plus zero, minus zero and the battery', 'bridge', 'r'], ['Figs. 21–24', 121, 'Static and dynamic equators', 'vortex', 'r'],
  ['Figs. 25–28', 122, 'The cone magnet, and the Earth between two poles', 'vortex', 'r'], ['Figs. 29–31', 123, 'East and west as spheres of equal potential', 'orbits', 'r'],
  ['Figs. 32–35', 124, 'North and south, and the birth of suns', 'vortex', 'r'], ['Figs. 36–38', 125, 'The four-armed spiral of the wave-field', 'spirals', 'r'],
  ['Figs. 39–45', 126, 'Wave-fields as lenses round a sphere of light', 'corners', 'r'], ['Figs. 50–58', 128, 'Electric systems forming, and the wave as a shaft', 'whirlpool', 'r'],
  ['Figs. 59–60', 129, 'Inside-out and outside-in turning', 'mass', 'r'], ['Figs. 61–63', 130, 'Ring nebulae and the rings of Saturn', 'mass', 'd'],
  ['Figs. 64–65', 130, 'Moons unwinding from their mother shaft', 'orbits', 'r'], ['Fig. 66', 131, 'The tornado principle', 'tornado', 'd'],
  ['Figs. 67–68', 131, 'The universal octave from zero, through zero, to zero', 'pendulum', 'r'], ['Figs. 69–70', 133, 'Both 1926 periodic charts', 'elements', 'd'],
  ['Fig. 71', 134, 'Nine lesser cycles in the one', 'mass', 'r'], ['Figs. 72–76', 135, 'Tones of the elements, the spectrum and the cube of nine', 'mirrors', 'r'],
  ['Figs. 77–78', 143, 'The voiding principle: every element and its mate', 'bridge', 'r']
])

const NCU = rows('NCU', [
  ['Figs. 176–177', 'xvi', 'Both periodic charts of the elements', 'elements', 'd'],
  ['Plate', 140, 'The Cosmic Clock (sunburst spectrum dial)', 'pendulum', 'r', 'ncu-140'],
  ['Fig. 16', 148, 'North is inward, south is outward', 'vortex', 'r'], ['Fig. 71', 149, 'Two-way reversal between poles', 'bridge', 'r'],
  ['Figs. 75–77', 150, 'Love divided and united', 'thought', 'r'], ['Figs. 78–83', 151, 'The father-mother principle', 'bridge', 'r'],
  ['Fig. 85', 152, 'The octave light wave at sea', 'whirlpool', 'r'], ['Fig. 86', 153, 'Gyroscopic cross-section of the octave wave', 'gyroscope', 'd'],
  ['Fig. 87', 154, 'The octave as zeros', 'pendulum', 'r'], ['Fig. 88', 154, 'One of the nine octaves of matter', 'current', 'r'],
  ['Fig. 94', 155, 'The fulcrum and lever pairs', 'mates', 'd'], ['Figs. 101–102', 156, 'Each force creates its opposite', 'bridge', 'd'],
  ['Fig. 103', 157, 'Planets on the plane of their sun’s equator', 'gyroscope', 'd'], ['Figs. 105–108', 158, 'From one zero to three axes', 'mirrors', 'd'],
  ['Figs. 109–111', 158, 'The three projection mirrors', 'mirrors', 'd'], ['Figs. 112–113', 158, 'Six outer mirrors, then all nine', 'mirrors', 'd'],
  ['Fig. 114', 159, 'The cube of 27 zeros', 'mirrors', 'd'], ['Fig. 115', 160, 'A sphere where three planes cross', 'corners', 'd'],
  ['Fig. 124', 161, 'The wave-shaft whirlpool', 'whirlpool', 'd'], ['Fig. 125', 161, 'The wave through a row of cubes', 'whirlpool', 'd'],
  ['Figs. 126–130', 162, 'Loops of force in a current', 'vortex', 'r'], ['Figs. 131–133', 163, 'Coma Berenices and two spiral nebulae', 'spirals', 'r'],
  ['Figs. 134–139', 164, 'Nebulae unwinding by the equator', 'mass', 'r'], ['Figs. 140–145', 165, 'Nebulae winding up by the poles', 'mass', 'r'],
  ['Figs. 146–147', 166, 'Two nebulae past middle age', 'spirals', 'r'], ['Figs. 148–149', 167, 'Death by expansion, birth by contraction', 'mass', 'r'],
  ['Figs. 158–161', 168, 'All of nature’s magnets are cones', 'vortex', 'r'], ['Figs. 162–169', 169, 'Lenses that divide and lenses that unite', 'spirals', 'r'],
  ['Figs. 170–172', 170, 'Zero curvature, and coronas becoming rings', 'mass', 'r'], ['Fig. 173', 171, 'Unity divided into pairs and multiplied again', 'bridge', 'r'],
  ['Fig. 174', 172, 'Nature’s two curvature systems', 'spirals', 'r'], ['Figs. 180–182', 173, 'Gyroscopic equators of an octave', 'gyroscope', 'd']
])

const AS = rows('AS', [
  ['Figs. 3–4', 10, 'Jupiter, Mars and Saturn', 'mass', 'r'], ['Fig. 5', 27, 'The nine-stringed harp of matter', 'harp', 'd'],
  ['Figs. 6–7', 84, 'Cause, the still universe; effect, the moving one', 'particle', 'd'], ['Figs. 8–10', 87, 'Sex division and sex unity', 'bridge', 'r'],
  ['Figs. 11–16', 90, 'Polarity: cathode, anode and equator', 'vortex', 'r'], ['Figs. 17–18', 92, 'Bar magnets and lines of force', 'vortex', 'r'],
  ['Fig. 19', 108, 'The divine trinity', 'thought', 'r'], ['Fig. 28', 113, 'The cube of nine', 'mirrors', 'd'],
  ['Figs. 20–22', 111, 'From one zero to three axes', 'mirrors', 'd'], ['Fig. 29', 120, 'How matter is born', 'vortex', 'r'], ['Figs. 30–32', 122, 'The death principle: spheres unwind as rings', 'mass', 'd'], ['Figs. 33–34', 126, 'Gyroscopic equators', 'gyroscope', 'd'],
  ['Fig. 35', 127, 'Polar rings collide as anodes', 'current', 'r'],
  ['Fig. 35 (p. 134)', 134, 'Meson theory: spinning bare nucleon and rotating meson cloud', 'atoms', 'r', 'as-35b'],
  ['Figs. 36–40', 136, 'Spiral nebulae', 'spirals', 'r'],
  ['Fig. 41', 144, 'Nature’s ultimate particle', 'particle', 'd'], ['Fig. 42', 163, 'One cycle of an electric current', 'current', 'd'],
  ['Figs. 43–44', 165, 'The life and death cycle in current and heavens', 'vortex', 'r'], ['Fig. 45', 167, 'The octave of carbon rings', 'gyroscope', 'd'],
  ['Fig. 46', 172, 'Orbit, top, wheel and see-saw', 'seesaw', 'r'], ['Fig. 47', 183, 'Pairs must meet as opposites', 'mates', 'r'],
  ['Fig. 48', 194, 'A mind-centered thought-ring', 'thought', 'd'], ['Figs. 49–50', 195, 'The building of a body from thought-rings', 'gyroscope', 'r'],
  ['Fig. 51', 196, 'The polarizing principle', 'tornado', 'r'], ['Fig. 52', 197, 'The electric compression cyclone', 'tornado', 'd'], ['Figs. 53–55', 198, 'Compression and its reversal', 'tornado', 'r'],
  ['Figs. 56–57', 199, 'Polarity', 'vortex', 'r'],
  ['Plate', 212, 'Red blood corpuscles: circular vs sickle thought-rings', 'thought', 'r', 'as-212'],
  ['Fig. 58', 218, 'The Rutherford–Bohr atom', 'atoms', 'd'],
  ['Fig. 59', 219, 'The radial universe', 'atoms', 'r'], ['Fig. 60', 220, 'Light rings in a vacuum tube', 'atoms', 'd'],
  ['Fig. 62', 253, 'Eight corner projectors', 'corners', 'r'], ['Fig. 63', 254, 'Eight corner receivers', 'corners', 'd'],
  ['Fig. 64', 255, 'Matter and its counter-image in the cube', 'whirlpool', 'd'], ['Fig. 65', 257, 'Suns and their dark counterparts', 'bridge', 'd'],
  ['Fig. 66', 258, 'Matter and anti-matter reborn into each other', 'bridge', 'd'], ['Fig. 67', 259, 'Projection of paired tones', 'current', 'r'],
  ['Fig. 68', 260, 'From plane to cube and back', 'crystals', 'd'], ['Figs. 69–70', 272, 'How man winds coils and how nature does', 'vortex', 'r'],
  ['Figs. 71–76', 278, 'One direction of motion, two effects (reply to Lee and Yang)', 'spirals', 'r'], ['Figs. 77–79', 290, 'Spheres that expand into cubes', 'corners', 'r'],
  ['Figs. 80–81', 296, 'Pressure mirrors and the sense of spin', 'mirrors', 'r']
])

const ROOM = {
  charts: 'u1-15 u1-56 u1-105',
  clocks: 'u1-20 u1-46 u1-53 u1-61 u1-73 u1-83 u1-127 u1-143 u1-157',
  forces: 'u1-195 u1-218 u1-227 u1-250 u1-265 u1-269 u1-270 as-35b as-212',
  grc: 'gr-1-2 gr-3-4 gr-5 gr-6-8 gr-9 gr-10 gr-11-12 gr-13 gr-14-16 gr-48 gr-52',
  wheels: 'u1-24 u1-33 u1-55 u1-74 u1-100 u1-103',
  octaves: 'u1-107 u1-109 u1-111 u1-113 u1-115',
  arch: 'u1-124 u1-126 u1-128 u1-130 u1-257 u1-259 sl-77-78 sl-67-68 ncu-87 as-8-10 as-19 as-47',
  measure: 'u1-142 u1-168 u1-178 u1-180 u1-182 u1-184 u1-186 u1-188 u1-190 ncu-88 sl-72-76',
  waves: 'u1-117 u1-120 u1-192 u1-194 u1-196 u1-198 u1-200 u1-214 u1-216 u1-229',
  planets: 'u1-235 u1-237 u1-239 u1-241 u1-249 sl-16 sl-36-38 sl-50-58 sl-59-60 sl-64-65 sl-71',
  light: 'sl-1-3 sl-5-6 sl-7-8 sl-9-12 sl-13-14 sl-15 sl-17-20',
  poles: 'sl-21-24 sl-25-28 sl-29-31 sl-32-35 sl-39-45',
  chalk: 'ncu-16 ncu-71 ncu-75-77 ncu-85 ncu-126-130 ncu-158-161 ncu-162-169 ncu-170-172 ncu-173 ncu-174',
  heavens: 'ncu-131-133 ncu-134-139 ncu-140-145 ncu-146-147 ncu-148-149 as-3-4 as-29 as-36-40 as-51',
  polarity: 'ncu-78-83 as-11-16 as-17-18 as-35 as-46 as-49-50 as-56-57',
  cubes: 'as-59 as-62 as-67 as-69-70 as-71-76 as-77-79 as-80-81'
}
const HOME = Object.fromEntries(Object.entries(ROOM).flatMap(([k, v]) => v.split(' ').map((id) => [id, k])))

// Cross-book reprints folded into their canonical plate. Each alias still resolves
// if opened directly by URL hash.
export const ALIASES = {
  'sl-110': 'u1-53',
  'ncu-140': 'u1-73',
  'as-43-44': 'ncu-126-130',
  'as-53-55': 'ncu-131-133',
  'sl-69-70': 'u1-15',
  'ncu-176-177': 'u1-15'
}

const RAW = [...U1, ...GR, ...SL, ...NCU, ...AS].map(({ how, ...p }) => {
  const id = (p.id || `${p.b}-${p.b === 'U1' ? p.p : p.ref.replace(/^Figs?. /, '').replace('–', '-')}`).toLowerCase()
  return { id, ...p, how, room: how === 'r' ? HOME[id] : null }
})

export const TOTAL_CITATIONS = RAW.length

// Deduplicate: cross-book reprints merge via ALIASES, and multiple "d" entries
// pointing to the same main exhibit merge onto the first canonical card for that exhibit.
const byId = new Map()
const byExhibit = new Map()
const unique = []

for (const item of RAW) {
  const targetId = ALIASES[item.id]
  if (targetId) {
    const host = byId.get(targetId)
    if (host) {
      host.also.push({ b: item.b, p: item.p, ref: item.ref, t: item.t })
      // Both periodic charts (SL 69-70, NCU 176-177) also reprint Chart No. 2 (u1-56).
      if (targetId === 'u1-15') byId.get('u1-56')?.also.push({ b: item.b, p: item.p, ref: item.ref, t: item.t })
      continue
    }
  }
  if (!item.room) {
    const host = byExhibit.get(item.ex)
    if (host) {
      host.also.push({ b: item.b, p: item.p, ref: item.ref, t: item.t })
      continue
    }
  }
  const { how, ...clean } = item
  const entry = { ...clean, also: [] }
  unique.push(entry)
  byId.set(entry.id, entry)
  if (!entry.room) byExhibit.set(entry.ex, entry)
}

export const PLATES = unique
