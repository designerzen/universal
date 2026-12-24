// Russell's ten-octave table as printed in The Universal One (1926): the tables
// that follow "The Ten Octave Cycle" and the two periodic charts (scan pp. 15,
// 56 and 105-115). Masses and melting points (deg C) are the values he printed.
// "*" marks an element he placed but nobody had observed.
//
// Row format: key | name | symbol | mass | melting point
const RAW = {
  1: '0|Alphanon*||;1+|Irenon*|Io|;2+|Vijaon*|Vj|;3+|Marvaon*|Mv|;4|Tomion*|Tn|;3-|Alberton*|At|;2-|Blackton*|Bn|;1-|Boston*|Bt|',
  2: '0|Betanon*|Bo|;1+|Jamearnon*|Jn|;2+|Erneston*|En|;3+|Eykaon*|Ek|;4|Athenon*|Ae|;3-|Barnardon*|Bd|;2-|Delphanon*|Dn|;1-|Romanon*|Rn|',
  3: '0|Gammanon*|Gn|;1+|Marconium*|Mc|;2+|Penrynium*|Pn|;3+|Vinton*|Vn|;4|Quentin*|Qn|;3-|Tracion*|Tc|;2-|Buzzeon*|Bz|;1-|Helenon*|Hl|',
  4: '0|Hydron*|Hy|;1+|Hydrogen|H|1.008|-259;2+|Ethlogen*|Eg|;3+|Bebegen*|Bb|;4|Carbogen*|Cb|;3-|Luminon*|Ln|;2-|Halanon*|Ha|;1-|Helionon*|Hi|',
  5: '0|Helium|He|4.0|-271;1+|Lithium|Li|7.03|186;2+|Beryllium|Be|9.1|1280;3+|Boron|B|11.0|2350;4|Carbon|C|12.0|3600;3-|Nitrogen|N|14.04|-210;2-|Oxygen|O|16.00|-218;1-|Fluorine|F|19.0|-223',
  6: '0|Neon|Ne|19.9|-253;1+|Sodium|Na|23.05|98;2+|Magnesium|Mg|24.1|651;3+|Aluminum|Al|27.0|659;4|Silicon|Si|28.4|1420;3-|Phosphorus|P|31.4|725;2-|Sulphur|S|32.06|119;1-|Chlorine|Cl|35.45|-102',
  7: '0|Argon|Ar|39.09|-188;1+|Potassium|K|39.10|62.3;2+|Calcium|Ca|40.1|810;3+|Scandium|Sc|44.1|;A+|Titanium|Ti|48.1|1800;B+|Vanadium|V|51.4|1720;C+|Chromium|Cr|52.0|1615;D+|Manganese|Mn|55.0|1230;E+|Iron|Fe|55.9|1530;4|Cobalt|Co|58.97|1480;E-|Nickel|Ni|59|1452;D-|Copper|Cu|63.57|1083;C-|Zinc|Zn|65.37|419;B-|Gallium|Ga|70.1|30;A-|Germanium|Ge|72.5|958;3-|Arsenic|As|74.96|850;2-|Selenium|Se|79.2|217;1-|Bromine|Br|79.92|-7.3',
  8: '0|Krypton|Kr|82.92|-169;1+|Rubidium|Rb|85.45|38;2+|Strontium|Sr|87.65|830;3+|Yttrium|Y|89.33|1490;A+|Zirconium|Zr|90.6|1700;B+|Niobium|Nb|94.0|;C+|Molybdenum|Mo|96.0|2550;D+|Unknown*||;E+|Ruthenium|Ru|101.7|2450;4|Rhodium|Rh|103.0|1950;E-|Palladium|Pd|106.5|1549;D-|Silver|Ag|107.88|961;C-|Cadmium|Cd|112.40|321;B-|Indium|In|114.8|155;A-|Tin|Sn|118.7|232;3-|Antimony|Sb|120.2|630;2-|Tellurium|Te|127.5|446;1-|Iodine|I|126.92|114',
  9: '0|Xenon|Xe|130.2|-140;1+|Caesium|Cs|132.81|26;2+|Barium|Ba|137.37|850;3+|Lanthanum|La|139|810;A+|Cerium|Ce|140.25|640;B+|Praseodymium|Pr|140.9|940;C+|Neodymium|Nd|144.3|840;D+|Unknown*||;E+|Samarium|Sm|150.4|1350;F+|Europium|Eu|152.0|;G+|Gadolinium|Gd|157.3|;H+|Terbium|Tb|159.2|;I+|Dysprosium|Dy|162.5|;J+|Holmium|Ho|163.5|;K+|Erbium|Er|167.7|;L+|Thulium|Tm|168.5|;M+|Ytterbium|Yb|173.5|;4|Lutecium|Lu|175.0|;M-|Unknown*||;L-|Unknown*||;K-|Tantalum|Ta|181.5|2900;J-|Tungsten|W|184.0|3400;I-|Unknown*||;H-|Osmium|Os|190.9|2700;G-|Iridium|Ir|193.1|2250;F-|Platinum|Pt|195.2|1755;E-|Unknown*||;D-|Gold|Au|197.2|1063;C-|Mercury|Hg|200.6|-39;B-|Thallium|Tl|204.0|302;A-|Lead|Pb|207.2|327;3-|Bismuth|Bi|208.0|271;2-|Polonium|Po||;1-|Unknown*||',
  10: '0|Niton|Nt|222.4|;1+|Unknown*||;2+|Radium|Ra|226.0|700;3+|Actinium|Ac||;A+|Thorium|Th|232.15|1700;B+|Uranium XII|UX||;C+|Uranium|U|238.2|1850;D+|Uridium*|Um|;E+|Urium*|Uu|;4|Tomium*|Tn|;E-|Whitnion*|Wn|;D-|Alphonson*|Ap|;C-|Georgeon*|Gg|;B-|Victoron*|V|;A-|Lipton*|Ln|;3-|Alberton*|At|;2-|Blackton*|Bn|;1-|Boston*|Bt|;0e|Omeganon*||'
}

// What later chemistry found, for the places where it matters.
const NOTES = {
  '1-0': 'Alphanon closes the circle: Russell makes the last gas, Omeganon, and this first one the same thing. No such element has been found.',
  '4-1+': 'Russell needed hydrogen to have seven octave companions, so he supplied them. Hydrogen has one proton, helium has two, and nothing can sit between. By 1957 he had moved hydrogen to the carbon position of its octave.',
  '4-0': 'Predicted as the inert gas before hydrogen. Nuclear charge starts at 1, so there is no room for it.',
  '5-0': 'The seed gas of the carbon octave.',
  '5-4': 'The centre of the whole scheme: the crest of the wave, the true sphere and the true cube.',
  '6-4': 'Russell calls silicon carbon grown one octave older. Chemistry agrees that they are family: both sit in group 14.',
  '7-4': 'He puts cobalt on the carbon line. Chemistry puts it in group 9, with very different bonding.',
  '8-4': 'Rhodium shares group 9 with cobalt, one of the places where his crest and the modern table line up.',
  '8-D+': 'The gap is real. It is technetium, element 43, first made in 1937.',
  '9-D+': 'The gap is real. It is promethium, element 61, identified in 1945.',
  '9-M-': 'Hafnium had been announced in 1923, before the book appeared. Russell still lists the place as unknown.',
  '9-L-': 'There is no second element between lutetium and tantalum. Only hafnium fits there.',
  '9-I-': 'Rhenium, announced in 1925, belongs here.',
  '9-E-': 'No element fits between platinum and gold.',
  '9-1-': 'Astatine, element 85, first made in 1940.',
  '9-4': 'Now spelled lutetium.',
  '10-0': 'Now called radon.',
  '10-1+': 'Francium, element 87, found in 1939.',
  '10-B+': 'An old label for an isotope in the uranium decay chain. Element 91 is protactinium.',
  '10-D+': 'Some later readers match this with neptunium. That element exists, but its properties do not follow from the chart.',
  '10-E+': 'Some later readers match this with plutonium. That element exists, but its properties do not follow from the chart.'
}

const TONE = { 0: 0, '0e': 8, '1+': 1, '2+': 2, '3+': 3, 4: 4, '3-': 5, '2-': 6, '1-': 7 }
const mirror = (k) => (k.endsWith('+') ? k.replace('+', '-') : k.endsWith('-') ? k.replace('-', '+') : null)

export const ELEMENTS = []
export const OCTAVES = []
for (const [o, raw] of Object.entries(RAW)) {
  const oct = +o
  const rows = raw.split(';').map((r) => r.split('|'))
  const mids = rows.filter((r) => /^[A-Z]/.test(r[0])).length / 2
  // Main tones give way a little where an octave has mid-tones to fit in.
  const third = mids > 6 ? 0.2 : mids ? 0.27 : 0.375
  const place = (k) => {
    if (k === '0') return 0
    if (k === '0e') return 1
    if (k === '4') return 0.5
    const c = k[0]
    const f = /\d/.test(c) ? (+c / 3) * third : third + ((c.charCodeAt(0) - 64) / (mids + 1)) * (0.5 - third)
    return k.endsWith('+') ? f : 1 - f
  }
  for (const [key, name, sym, mass, melt] of rows) {
    const mid = /^[A-Z]/.test(key)
    ELEMENTS.push({
      id: `${oct}-${key}`, oct, key, name: name.replace('*', ''), sym,
      mass: mass ? +mass : null, melt: melt ? +melt : null, lost: name.endsWith('*'), mid,
      pos: mid ? (key.endsWith('+') ? 3 : 5) : TONE[key] % 8, f: place(key), many: mids > 6,
      label: key === '0e' ? '0' : key.replace('-', '−'),
      mate: mirror(key) ? `${oct}-${mirror(key)}` : null, note: NOTES[`${oct}-${key}`] || ''
    })
  }
  OCTAVES.push({ n: oct, seed: rows[0][1].replace('*', ''), crest: rows.find((r) => r[0] === '4')[1].replace('*', ''), tones: rows.length })
}
export const byId = Object.fromEntries(ELEMENTS.map((e) => [e.id, e]))
