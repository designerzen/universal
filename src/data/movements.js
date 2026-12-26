// The site follows the octave formula. Each movement is one position on the wave
// and holds the exhibits that belong there. `cites` point at the originals:
//   U1  The Universal One, page of the Internet Archive scan
//   SL  The Secret of Light, page number in the footer of the scan
//   NCU A New Concept of the Universe, printed page
//   AS  Atomic Suicide?, printed page
import { POSITIONS } from './tones.js'

export const MOVEMENTS = [
  {
    id: 'rest', pos: 0, title: 'Everything begins in stillness',
    lead: 'Walter Russell held that there is one substance, that it is the still light of a universal Mind, and that matter is that light set in motion. Motion starts from rest, reaches a crest, and goes back to rest. Everything he drew is a picture of that round trip.',
    exhibits: [
      {
        id: 'particle', scene: 'particle', plate: 'Nature’s ultimate particle',
        caption: 'The beginning and the end of matter: four rings around a hole, open and at rest, then closed and burning.',
        title: 'A ring around a hole',
        body: [
          'By 1957 Russell had given up on particles. His smallest unit is a set of four concentric rings around an empty centre. He calls the centre the gravity area, and he says all the energy is there, in the part that does not move.',
          'Press the rings inward and the hole shrinks to a point, the rings spin faster, and the thing heats until it shines. The open rings are his inert gases. The closed ones are his suns.'
        ],
        controls: [{ k: 'm', type: 'range', label: 'Compression', min: 0, max: 100, value: 0, unit: '%', ends: ['Rest', 'Maturity'] }],
        cites: [['AS', 144, 'Fig. 41, the ring at rest and at maturity'], ['AS', 84, 'Figs. 6 and 7, cause and effect'], ['U1', 33, 'How matter appears and disappears']],
        physics: 'Atoms do have a dense centre. Rutherford’s scattering experiments of 1909 to 1911 found it, and it carries over 99.9% of the mass. Compressing a gas does heat it, but the heat comes from the work done, not from a still point inside.'
      }
    ]
  },
  {
    id: 'pulse', pos: 1, title: 'One pulse, two directions',
    lead: 'Rest cannot be seen, so it divides. Russell’s two forces are the two halves of one breath: a winding inward that he calls gravitation, generation and charge, and an unwinding outward that he calls radiation and discharge.',
    exhibits: [
      {
        id: 'pendulum', scene: 'pendulum', plate: 'The cosmic pendulum',
        caption: 'Creation as a swing from inertia, through energy, and back to inertia.',
        title: 'The swing that keeps count',
        body: [
          'This plate carries the formula behind the whole system. The pendulum hangs at zero. Swinging one way it locks at 1, 2, 3 and 4 as pressure builds. Swinging the other way it passes the same four stations as pressure is released.',
          'The disc behind it is his cosmic clock, a spiral of ten rings. Each ring is an octave of matter with the full spectrum laid along it.'
        ],
        controls: [
          { k: 'free', type: 'toggle', label: 'Let it swing', value: true },
          { k: 'pos', type: 'range', label: 'Hold it at', min: 0, max: 8, value: 4, frees: 'free', names: ['4+', '3+', '2+', '1+', '0', '1−', '2−', '3−', '4−'] }
        ],
        cites: [['U1', 26, 'The Cosmic Pendulum'], ['U1', 53, 'The Cosmic Clock and the formula of the locked potentials'], ['U1', 55, 'Locked potentials and their octave numbers'], ['U1', 100, 'Emanation orbits']],
        physics: 'Physics has no universal four-step cycle. The pendulum is a fair picture of any oscillator, where energy passes back and forth between two forms and the total stays fixed.'
      },
      {
        id: 'spirals', scene: 'spirals', plate: 'All direction is curved, all motion is spiral',
        caption: 'Solid arms carry charge inward. Dashed arms carry it out again at 180 degrees.',
        title: 'Two spirals share one line',
        body: [
          'Two masses sit either side of a plane of equal pressure. Each one gathers matter along a closing spiral and sheds it along an opening spiral, so what one loses the other gains.',
          'Russell drew this flat. Lift the two centres and you can see why he kept coming back to it: every spiral is a cone seen from above.'
        ],
        controls: [
          { k: 'mode', type: 'choice', label: 'Show', value: 'both', options: [{ v: 'in', t: 'Charging' }, { v: 'both', t: 'Both' }, { v: 'out', t: 'Discharging' }] },
          { k: 'turns', type: 'range', label: 'Turns', min: 2, max: 8, value: 5 }
        ],
        cites: [['U1', 31, 'All direction is curved, all motion is spiral'], ['U1', 24, 'The One divides into the many'], ['U1', 74, 'Gravitation and radiation'], ['U1', 237, 'The spiral of rotation'], ['SL', 126, 'Figs. 36 to 38, the curved electric universe']],
        physics: 'Spirals are common in nature, from hurricanes to galaxies, but each has its own cause. A freely moving body goes straight unless something acts on it, or follows the curvature of spacetime near a mass.'
      }
    ],
    after: 'formula'
  },
  {
    id: 'cones', pos: 2, title: 'Energy is wound up in cones',
    lead: 'A spiral that closes as it advances is a cone. Russell builds everything from pairs of them, set point to point. Their shared tip is what he means by north, and south is simply the wide open base.',
    exhibits: [
      {
        id: 'vortex', scene: 'vortex', plate: 'All vortices turn from west to east',
        caption: 'Their apices point to north. Mass gathers where two opposing cones meet.',
        title: 'North is a point between two cones',
        body: [
          'The heavy line is the electric direction, winding in toward the tip. The dashed line is the magnetic direction, unwinding toward the base. A smaller pair of cones pushes back from the inside, which is why the mass does not vanish into the point.',
          'Contract the cones and the same energy has to run round a smaller circle, so it runs faster.'
        ],
        controls: [
          { k: 'c', type: 'range', label: 'Contraction', min: 0, max: 100, value: 15, unit: '%', ends: ['Open', 'Closed'] },
          { k: 'flow', type: 'choice', label: 'Show', value: 'both', options: [{ v: 'in', t: 'Electric' }, { v: 'both', t: 'Both' }, { v: 'out', t: 'Magnetic' }] }
        ],
        cites: [['U1', 170, 'All vortices turn from west to east and their apices point to north'], ['U1', 168, 'Cones of energy in inertia'], ['U1', 117, 'The atom as a cone'], ['AS', 165, 'Figs. 43 and 44, the life and death loop'], ['NCU', 162, 'Figs. 126 to 130, loops of force']],
        physics: 'Faster rotation in a tighter circle is real. It is conservation of angular momentum, and skaters use it. Electric and magnetic fields are not inward and outward halves of one flow, and a small vortex, such as a draining bath, can turn either way.'
      },
      {
        id: 'tornado', scene: 'tornado', plate: 'The tornado principle',
        caption: 'Five stages, from a calm day to the crash.',
        title: 'A tornado is the same cone in a hurry',
        body: [
          'This is his best teaching plate. On a calm day the two cones are so flat that the ground cuts them near the base and nobody notices. As they contract, the tips draw together. Damage begins when tip meets tip at ground level.',
          'Thirty years later, in Atomic Suicide?, he uses the same funnel to explain electricity, density and radioactivity.'
        ],
        controls: [{ k: 'stage', type: 'range', label: 'Stage', min: 0, max: 4, value: 1, step: 0.01, names: ['Calm day', 'Windy day', 'High wind', 'Danger threatens', 'The crash'] }],
        cites: [['U1', 156, 'The Tornado Principle'], ['SL', 131, 'Fig. 66, power increases by contraction of the orbit'], ['AS', 197, 'Fig. 52, electric compression']],
        physics: 'The contraction is right: a tornado spins up as rotating air is stretched and drawn inward. The second cone below the ground is not there, and the energy comes from warm moist air rising through colder air.'
      }
    ]
  },
  {
    id: 'field', pos: 3, title: 'Space is built from cubes and mirrors',
    lead: 'Motion needs a stage. Russell’s is a cube of still planes that act as mirrors. Nothing crosses them. Each action is reflected, reversed and repeated in the next cube along, so space is filled without a gap.',
    exhibits: [
      {
        id: 'mirrors', scene: 'mirrors', plate: 'The cube of nine equators',
        caption: 'Three still mirrors inside, six around the outside, and a zero wherever they cross.',
        title: 'Count to nine, four ways',
        body: [
          'He builds the field one step at a time, from a point to three axes, three mirrors, six faces and then the full cube with 27 zeros.',
          'He liked that so many things in it add up to nine. You can check each of his counts here, and they are all correct.'
        ],
        controls: [
          { k: 'step', type: 'range', label: 'Build', min: 0, max: 5, value: 5, clears: 'count', names: ['One zero', 'Three axes', 'Three mirrors', 'Six faces', 'Nine equators', 'All 27 zeros'] },
          { k: 'count', type: 'choice', label: 'Count nine', value: 'none', fills: 'step', options: [{ v: 'none', t: 'All' }, { v: 'corners', t: '8 corners + centre' }, { v: 'cells', t: '8 cells + centre' }, { v: 'plane', t: '8 zeros + centre on one equator' }] }
        ],
        cites: [['NCU', 158, 'Figs. 105 to 113, from a point to the cube'], ['NCU', 159, 'Fig. 114, the cube of 27 zeros'], ['AS', 113, 'Fig. 28, the same cube and its four nines'], ['U1', 172, 'The Cubes of Motion'], ['SL', 114, 'Figs. 4 to 6, the birth of wave-fields']],
        physics: 'The geometry holds. As physics it does not: experiments that would reveal a preferred cubic grid in space have found none, and light crosses the universe without meeting walls.'
      },
      {
        id: 'whirlpool', scene: 'whirlpool', plate: 'The wave-shaft',
        caption: 'The still centre of a whirlpool of motion, corner to corner through one field.',
        title: 'What a wave looks like from inside',
        body: [
          'Follow the white line. It starts at a bright corner, passes through the middle of the cube, and ends at the opposite corner. That line is the wave as we usually draw it. Russell says it is only the still axis, and that the motion is the whirlpool wound around it.',
          'The winding is wide and slow at the centre, position 0. It is tight and incandescent at the corners, position 4. Colours follow his spectrum.'
        ],
        controls: [
          { k: 'row', type: 'choice', label: 'View', value: 'one', options: [{ v: 'one', t: 'One field' }, { v: 'row', t: 'A row of fields' }] },
          { k: 'marks', type: 'toggle', label: 'Octave numbers', value: true }
        ],
        cites: [['NCU', 161, 'Figs. 124 and 125, the wave-shaft and the row of cubes'], ['AS', 255, 'Fig. 64, the wave in its cube'], ['U1', 172, 'The position of the wave in the cube'], ['U1', 194, 'The Basis of the Atom'], ['U1', 196, 'True wave from crest to trough'], ['U1', 200, 'Pressure zones of the wave']],
        physics: 'Light waves are oscillating electric and magnetic fields and need no medium or cube. Circularly polarised light does trace a corkscrew, which is the nearest real relative of this figure.'
      },
      {
        id: 'corners', scene: 'corners', plate: 'Where eight fields meet',
        caption: 'A sphere completes itself only where the diagonals of eight wave-fields come together.',
        title: 'Spheres belong to corners',
        body: [
          'No single cube can hold a sun. Each one supplies an eighth of it, a section driven along its own diagonal. Bring all eight to the shared corner and a sphere closes.',
          'The eight pieces are his four pairs of tones, facing each other through the centre. That is how an octave comes to be inside every sphere.'
        ],
        controls: [{ k: 'c', type: 'range', label: 'Compression', min: 0, max: 100, value: 55, unit: '%', ends: ['Apart', 'One sphere'] }],
        cites: [['NCU', 160, 'Fig. 115, the sphere at the junction of three planes'], ['U1', 174, 'Systems at the corners of the cubes of motion'], ['AS', 253, 'Figs. 62 and 63, projector and receiver'], ['SL', 115, 'Figs. 9 to 14, spheres pressed into cubes']],
        physics: 'Stars and planets are round because gravity pulls equally from every side. Eighths of spheres at cube corners do occur in crystallography, where atoms on a lattice corner are shared by eight cells.'
      }
    ]
  },
  {
    id: 'crest', pos: 4, title: 'At the crest, matter',
    lead: 'The wave has reached full pressure. Here Russell sets out his chemistry: the elements are not different substances. They are the tones of one instrument, and carbon is the note everything else is tuned to.',
    exhibits: [
      {
        id: 'current', scene: 'current', plate: 'One cycle of an electric current',
        caption: 'Four rings leave each cathode, meet as a sun, and open out again.',
        title: 'An octave in every pulse',
        body: [
          'The rings at the ends are helium, wide open. They close in on the centre along one axis, and each stop on the way is an element, a colour and a note. In the middle all four pairs collide as carbon.',
          'The spacing follows his ratio of distances, 8, 4, 2, 1. Play it and you hear his scale: do re mi fa sol fa mi re do, with sol at the top and never a la.'
        ],
        controls: [
          { k: 'names', type: 'choice', label: 'Name the rings by', value: 'element', options: [{ v: 'element', t: 'Element' }, { v: 'colour', t: 'Colour' }, { v: 'note', t: 'Note' }, { v: 'key', t: 'Position' }] },
          { k: 'play', type: 'button', label: 'Play the octave' }
        ],
        cites: [['AS', 163, 'Fig. 42, construction of one cycle of an electric current'], ['AS', 220, 'Fig. 60, rings in a vacuum tube'], ['NCU', 154, 'Figs. 87 and 88, the octave wave of the elements']],
        physics: 'The banded glow in a discharge tube is real, and Russell took it as evidence. The bands show where electrons have gained enough energy to excite the gas. A current in a wire is a drift of electrons, and no elements form in it.'
      },
      {
        id: 'elements', scene: 'elements', wide: true, plate: 'The Russell periodic chart',
        caption: 'Ten octaves of integrating light wrapped in Russell’s concentric bands of dimensions. Select any element to read his figures for it.',
        title: 'One table, drawn three times',
        body: [
          'Russell published his table as a spiral encircled by concentric dimension rings (Chart No. 1), as a serpentine of growing waves (Chart No. 2), and at last as the strings of a harp. They hold the same elements in the same order. Switch between them and watch each one travel.',
          'The outer bands of the spiral chart map his other periodicities onto the same circle: gravitational and radiational tones, spectrum colours, musical notes, system formation, volume, heat, electric and magnetic charge, sex preponderance and crystallization hardness. Dashed discs are elements he predicted.'
        ],
        controls: [
          { k: 'layout', type: 'choice', label: 'Draw it as', value: 'spiral', options: [{ v: 'spiral', t: 'Spiral' }, { v: 'wave', t: 'Wave' }, { v: 'strings', t: 'Strings' }] },
          { k: 'dims', type: 'choice', label: 'Dimension rings', value: 'all', options: [{ v: 'all', t: 'All rings' }, { v: 'tones', t: 'Spectrum & tones' }, { v: 'energy', t: 'Energy, heat & volume' }, { v: 'sex', t: 'Sex & domination' }, { v: 'off', t: 'Spiral only' }] },
          { k: 'filter', type: 'choice', label: 'Highlight', value: 'all', options: [{ v: 'all', t: 'Everything' }, { v: 'known', t: 'Known in 1926' }, { v: 'lost', t: 'Placed by Russell only' }, { v: 'inert', t: 'Inert gases' }, { v: 'crest', t: 'Carbon line' }] }
        ],
        cites: [['U1', 15, 'Russell Periodic Chart No. 1'], ['U1', 56, 'Chart No. 2, ten octaves of integrating light'], ['U1', 105, 'The ten-octave cycle'], ['U1', 113, 'The octave wheels, scan pp. 107 to 115'], ['U1', 110, 'Tables of the elements, scan pp. 110 to 118'], ['SL', 133, 'Figs. 69 and 70, both charts reprinted'], ['AS', 27, 'Fig. 5, the elements on nine strings']],
        physics: 'The modern table is ordered by the number of protons, a whole number that can be measured from X-ray spectra (Moseley, 1913). That is why nothing can come before hydrogen or between neighbours. The repeating pattern he heard as octaves is real, and comes from the way electron shells fill.'
      },
      {
        id: 'gyroscope', scene: 'gyroscope', plate: 'The octave of carbon rings',
        caption: 'Each tone turns on its own equator, tipped a step further from the plane of the inert gas.',
        title: 'Four efforts to stand upright',
        body: [
          'Helium lies flat in the plane of rest. Lithium lifts its equator part of the way, beryllium further, boron nearly upright. Carbon stands at 90 degrees, and there the red and blue halves share one equator and close into a true sphere.',
          'After carbon the wheel leans over the other side. Nitrogen, oxygen and fluorine give up their height in the same steps, shedding rings as they go.'
        ],
        controls: [{ k: 'pos', type: 'range', label: 'Tone', min: 0, max: 8, value: 4, names: POSITIONS.map((p) => p.element) }],
        cites: [['AS', 167, 'Fig. 45, the complete octave of carbon rings'], ['NCU', 157, 'Fig. 103, planets on the plane of their sun’s equator'], ['NCU', 173, 'Figs. 180 to 182, gyroscopic equators'], ['U1', 120, 'The structure of the atom, from cone to disc'], ['SL', 133, 'Nine octaves and two equators']],
        physics: 'Atoms have no equators that tilt from one element to the next. Boron, carbon and nitrogen differ because they have 5, 6 and 7 protons, and as many electrons to share.'
      }
    ],
    after: 'melting'
  },
  {
    id: 'union', pos: 5, title: 'Each tone looks for its mate',
    lead: 'Past the crest, every tone on the way down answers one on the way up. Russell’s chemistry is a theory of marriage: opposites at the same height join and come to rest, and mismatched pairs strain until they part.',
    exhibits: [
      {
        id: 'mates', scene: 'mates', plate: 'The six-octave working range',
        caption: 'Charging tones rise on the right, discharging tones fall on the left, and carbon’s line is the keystone.',
        title: 'Test a marriage',
        body: [
          'Pick one element from each side. If both sit on the same number in the same octave, the beam is level and the crystal is a cube. Sodium and chlorine are his favourite couple.',
          'Change octave or number and the beam tips. He thought the lean could be read off the chart before anyone tried the reaction.'
        ],
        controls: [
          { k: 'pos', type: 'select', label: 'Charging', value: '6-1+', source: 'plus' },
          { k: 'neg', type: 'select', label: 'Discharging', value: '6-1-', source: 'minus' }
        ],
        readout: 'mates',
        cites: [['U1', 122, 'Six-octave working chart'], ['U1', 124, 'Stability of tonal mates'], ['U1', 126, 'Examples of instability'], ['U1', 128, 'Mismating with hydrogen'], ['NCU', 155, 'Fig. 94, the fulcrum and lever pairs']],
        physics: 'Valence explains the good matches: sodium has one electron to give and chlorine has room for one. Size decides the crystal more than octave does. Sodium iodide, which he calls distorted, forms cubes as true as table salt.'
      },
      {
        id: 'crystals', scene: 'crystals', plate: 'Crystallization chart No. 1',
        caption: 'Twenty-four points, every one joined to every other. The cube falls at 4, the shapeless solids at 1.',
        title: 'Shape is a frozen note',
        body: [
          'The rim repeats his formula round a circle. At the sides, where it reads 4, four points make the square of a true cube. A step away the figure is a hexagon, then an octagon, and at the top and bottom it has so many sides that he calls it amorphous.',
          'Crystals, he says, are the record that motion leaves when it cools.'
        ],
        controls: [{ k: 'pos', type: 'range', label: 'Position', min: 1, max: 7, value: 4, names: POSITIONS.slice(1, 8).map((p) => p.label) }],
        cites: [['U1', 251, 'Crystallization Chart No. 1'], ['U1', 130, 'The order of hardness'], ['AS', 260, 'Fig. 68, from plane to cube and back'], ['SL', 117, 'Fig. 15, crystals as sections of the cube']],
        physics: 'Crystals fall into seven systems, and repeating lattices never have eightfold symmetry. Carbon does form cubes as diamond. Lithium, his amorphous 1+, also has a cubic lattice.'
      },
      {
        id: 'ratios', scene: 'ratios', plate: 'Universal mathematics',
        caption: 'One quantity measured as length, as surface and as bulk through four pressure zones.',
        title: 'Eight, four, two, one',
        body: [
          'Each step toward the centre halves the distance. Halve a length and the area falls to a quarter and the volume to an eighth. Russell reads this both ways: as volume falls to an eighth, pressure and density rise by eight.',
          'He applied the ladder to everything, from the spacing of tones to the heat inside a star.'
        ],
        controls: [
          { k: 'mode', type: 'choice', label: 'Measure', value: 'volume', options: [{ v: 'length', t: 'Distance' }, { v: 'area', t: 'Area' }, { v: 'volume', t: 'Volume' }] },
          { k: 'shape', type: 'choice', label: 'As', value: 'cube', options: [{ v: 'cube', t: 'Cubes' }, { v: 'ball', t: 'Spheres' }] }
        ],
        readout: 'ratios',
        cites: [['U1', 176, 'Distance, area and volume ratios'], ['U1', 178, 'The ratios as circles'], ['U1', 180, 'The ratios as nested spheres'], ['U1', 190, 'Potential ratios'], ['U1', 182, 'Dimension charts 4 to 7, scan pp. 182 to 188']],
        physics: 'The square and cube laws are plain geometry and correct. He also cites the inverse square law. In Atomic Suicide? he describes the pressure steps as cubing, but his own figures multiply by eight.'
      }
    ]
  },
  {
    id: 'unwind', pos: 6, title: 'Suns open into rings',
    lead: 'Compression is only half the story. Once a sphere is complete it starts to come apart from the equator, giving back what it gathered. Russell saw Saturn as a planet caught in the act.',
    exhibits: [
      {
        id: 'mass', scene: 'mass', plate: 'Evolution of mass from plane to sphere',
        caption: 'Matter arrives by way of the poles and leaves by way of the equator.',
        title: 'From a disc to a ball and back',
        body: [
          'Drag through the whole life of a sun. A flat nebula draws in along its poles, thickens to an egg, then to a slightly squashed globe, and at 4 it is a perfect sphere.',
          'From then on the push is outward at the equator. Rings detach one after another. Some wind up again into planets and moons, and the parent flattens and fades.'
        ],
        controls: [
          { k: 'pos', type: 'range', label: 'Age', min: 0, max: 8, value: 4, step: 0.01, names: POSITIONS.map((p) => p.label + ' ' + p.age.toLowerCase()) },
          { k: 'auto', type: 'toggle', label: 'Run the cycle', value: false }
        ],
        cites: [['U1', 225, 'Evolution of mass from plane to sphere'], ['U1', 229, 'Generation and degeneration of mass'], ['U1', 214, 'The breathing of the sun, with scan p. 216'], ['AS', 122, 'Figs. 30 to 32, the death principle in matter'], ['AS', 136, 'Figs. 36 to 40, spiral nebulae'], ['SL', 129, 'Figs. 59 to 63, rings and new suns']],
        physics: 'Discs do collapse into stars and planets. The second half differs. Saturn’s rings are ice and rock, probably from a broken moon or from leftover material, and old stars swell or explode. The Ring Nebula is gas blown off by a dying star.'
      },
      {
        id: 'seesaw', scene: 'seesaw', plate: 'The universal see-saw',
        caption: 'Two equal masses. One grows and rises, the other shrinks and sinks.',
        title: 'Same mass, different size',
        body: [
          'Every sphere on this plate weighs the same. A mass that swells to eight times the volume has an eighth of the density, so it floats up. Its twin does the opposite.',
          'For Russell this replaces falling. Things are not pulled down. Each one moves to the place where its pressure matches its surroundings.'
        ],
        controls: [
          { k: 'k', type: 'range', label: 'Exchange', min: -2, max: 2, value: 1, step: 0.01, format: 'seesaw' },
          { k: 'auto', type: 'toggle', label: 'Let it rock', value: false }
        ],
        cites: [['U1', 206, 'The Universal See-Saw'], ['AS', 172, 'Fig. 46, orbit, top, wheel and see-saw'], ['NCU', 71, 'Postulate 25, how a balanced universe can move']],
        physics: 'This is buoyancy, and it does make a balloon rise through air. It needs gravity to work, though, and in a vacuum a feather and a hammer fall together, as Apollo 15 showed on the Moon.'
      },
      {
        id: 'orbits', scene: 'orbits', plate: 'Acceleration and deceleration of revolution',
        caption: 'Five equal masses at five heights of potential, and the slow unwinding of their orbits.',
        title: 'Planets drift from north to south',
        body: [
          'A is small, dense and quick. E holds the same mass spread thin, and crawls. Russell places them on a cone, with the sun near the tip.',
          'Age the system and the orbits widen and tip out of the sun’s plane. He believed planets are born at the equator of their sun and wander outward until they dissolve.'
        ],
        controls: [
          { k: 'age', type: 'range', label: 'Age of the system', min: 0, max: 100, value: 10, unit: '%', ends: ['Young', 'Old'] },
          { k: 'cone', type: 'toggle', label: 'Show the cone', value: true }
        ],
        cites: [['U1', 245, 'Acceleration and deceleration of revolution'], ['U1', 243, 'The un-winding of the cosmic clock'], ['U1', 239, 'Early life history of a planet'], ['U1', 241, 'Planets charge from solar discharge'], ['U1', 249, 'Eccentricity of orbits'], ['SL', 130, 'Figs. 64 and 65, moons unwinding']],
        physics: 'Kepler’s equal areas hold for one orbit at a time, not between planets as this plate assumes. The Moon does recede, by about 3.8 cm a year, because of tides. The size of a planet’s orbit says nothing about its density.'
      }
    ]
  },
  {
    id: 'discharge', pos: 7, title: 'Atomic Suicide?',
    lead: 'In 1957 Walter and Lao Russell turned the wave into a warning. Matter past the crest wants to fly apart. Dig its most violent forms out of the ground, they argued, and the slow death that belongs in rock will take place in the air.',
    exhibits: [
      {
        id: 'harp', scene: 'harp', plate: 'The universe is a nine-stringed harp',
        caption: 'Each string is an octave of matter. Low strings gather, high strings give out.',
        title: 'Play the elements',
        body: [
          'Select a string to pluck it. The lower half of the harp is the living half. Hydrogen, carbon, nitrogen, oxygen and silicon sit together there, and Russell notes that they make up nearly all of any living body.',
          'The top strings carry the metals he calls killers. Their place, he says, is underground, where they break down rock into soil.'
        ],
        controls: [
          { k: 'show', type: 'choice', label: 'Highlight', value: 'life', options: [{ v: 'life', t: 'The five of life' }, { v: 'kill', t: 'The killers' }, { v: 'all', t: 'Everything' }] },
          { k: 'pluck', type: 'strings', label: 'Pluck string' },
          { k: 'all', type: 'button', label: 'Sweep all nine' }
        ],
        cites: [['AS', 27, 'Fig. 5, the nine octaves of matter'], ['U1', 257, 'Tonal arch of ionization']],
        physics: 'Oxygen, carbon, hydrogen and nitrogen make up about 96% of the human body by mass. Silicon is a trace, and calcium and phosphorus, which he leaves out, are next. Sodium, potassium, calcium and magnesium, shown among the killers, are essential to life.'
      },
      {
        id: 'atoms', scene: 'atoms', plate: 'Three atoms',
        caption: 'The model he crossed out, the model he proposed, and the one in use now.',
        title: 'The argument with Bohr',
        body: [
          'Russell objected to electrons looping round a nucleus on crossing paths. Nothing in nature, he wrote, reaches over to a centre that is not its own.',
          'His alternative is a stack of rings on a shaft. Red tones keep to one hemisphere, blue tones to the other, and each ring turns round its own still centre.'
        ],
        controls: [{ k: 'mode', type: 'choice', label: 'Show', value: 'russell', options: [{ v: 'bohr', t: 'Rutherford–Bohr' }, { v: 'russell', t: 'Russell' }, { v: 'modern', t: 'Today' }] }],
        cites: [['AS', 218, 'Fig. 58, the atom he rejects'], ['AS', 219, 'Fig. 59, the radial universe'], ['AS', 220, 'Fig. 60, matter built from light rings']],
        physics: 'He was right that the looping orbits are wrong. Physicists had dropped them by 1926. The replacement keeps the nucleus and describes electrons by clouds of probability. The cloud here is sampled from a sketch of carbon’s bonding orbitals.'
      }
    ],
    after: 'argument'
  },
  {
    id: 'return', pos: 8, title: 'And back to stillness',
    lead: 'The last station is the first one. Whatever unfolds is folded up again, its pattern kept in the seed, and the seed is at rest. Russell’s ethics come from the same drawing: give in the measure you expect to be given.',
    exhibits: [
      {
        id: 'bridge', scene: 'bridge', plate: 'Life and death trade places',
        caption: 'A sun at each crest, its dark counterpart waiting in the trough.',
        title: 'What fades here is lit there',
        body: [
          'Each bright body has a dark twin on the opposite side of the axis. One pours into the other until their roles are swapped, and then it runs back. He calls the dark twin anti-matter, a word that was in the news as he wrote.',
          'This is also how he pictures reincarnation. A body is a repeated performance, and the score is kept in the rings of the inert gas.'
        ],
        controls: [
          { k: 'auto', type: 'toggle', label: 'Let it breathe', value: true },
          { k: 'phase', type: 'range', label: 'Hold it at', min: 0, max: 100, value: 0, unit: '%', frees: 'auto', ends: ['Crest lit', 'Trough lit'] }
        ],
        cites: [['AS', 257, 'Fig. 65, suns and their dark counterparts'], ['AS', 258, 'Fig. 66, matter and anti-matter reborn into each other'], ['AS', 259, 'Fig. 67, projection of paired tones'], ['NCU', 156, 'Figs. 101 and 102, each force creates its opposite'], ['U1', 33, 'Appearance and disappearance']],
        physics: 'Antimatter is ordinary stuff with opposite charge. When it meets matter both turn into radiation. It does not wait in space as a shadow for each body, and very little of it is found in nature.'
      },
      {
        id: 'thought', scene: 'thought', plate: 'A mind-centred thought-ring',
        caption: 'The body is the turning rim. The words inside are not moving.',
        title: 'The still part of you',
        body: [
          'Russell said this single ring was a cell of the body, magnified many millions of times. Sensation belongs to the rim. Knowledge, love, rhythm and inspiration are in the centre and reach the rim only when it is quiet enough to hear.',
          'Quiet the ring and see what is left. It is the picture behind his advice on work, prayer and genius in the Home Study Course.'
        ],
        controls: [{ k: 'still', type: 'toggle', label: 'Quiet the ring', value: false }],
        cites: [['AS', 194, 'Fig. 48, a mind-centered thought-ring of motion'], ['AS', 108, 'Fig. 19, the divine trinity'], ['NCU', 150, 'Figs. 75 to 77, love divided and united']],
        physics: 'This is a religious claim, and measurement can neither support nor refute it. Cells do not contain rings like this one.'
      }
    ],
    after: 'laws'
  }
]

export const EXHIBITS = Object.fromEntries(MOVEMENTS.flatMap((m) => m.exhibits.map((e) => [e.id, { ...e, movement: m }])))
