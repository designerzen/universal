// The octave formula 0= 1+ 2+ 3+ 4 3- 2- 1- 0= as nine positions (index 0-8).
// Colours follow Russell's own assignment: "Basis of the Atom" (The Universal
// One, scan p. 194) and Fig. 42 of Atomic Suicide? (p. 163).

export const POSITIONS = [
  { key: '0=', label: '0', sign: '', n: 0, hue: '#e9ecf2', deep: '#5d6470', bg: '#101114',
    colour: 'still white light', note: 'do', element: 'Helium', mass: 'No form: the seed and its record',
    crystal: 'None', age: 'Before birth', direction: 'At rest', tilt: 0, potential: 0 },
  { key: '1+', label: '1+', sign: '+', n: 1, hue: '#d8486f', deep: '#a3214a', bg: '#2a1018',
    colour: 'red-violet', note: 're', element: 'Lithium', mass: 'Nebulous plane',
    crystal: 'Amorphous', age: 'Infancy', direction: 'Winding up', tilt: 22.5, potential: 1 },
  { key: '2+', label: '2+', sign: '+', n: 2, hue: '#ec5a3c', deep: '#b5341a', bg: '#2e120e',
    colour: 'red', note: 'mi', element: 'Beryllium', mass: 'Ovoid',
    crystal: 'Octagonal', age: 'Childhood', direction: 'Winding up', tilt: 45, potential: 2 },
  { key: '3+', label: '3+', sign: '+', n: 3, hue: '#f59a3e', deep: '#b0600a', bg: '#2b1a0b',
    colour: 'orange', note: 'fa', element: 'Boron', mass: 'Oblate spheroid',
    crystal: 'Hexagonal', age: 'Youth', direction: 'Winding up', tilt: 67.5, potential: 3 },
  { key: '4', label: '4', sign: '±', n: 4, hue: '#fbe26a', deep: '#94720a', bg: '#fbf4cc',
    colour: 'yellow', note: 'sol', element: 'Carbon', mass: 'True sphere',
    crystal: 'True cube', age: 'Maturity', direction: 'Turning point', tilt: 90, potential: 4 },
  { key: '3-', label: '3−', sign: '−', n: 3, hue: '#6cc98a', deep: '#1f7a43', bg: '#0e2318',
    colour: 'green', note: 'fa', element: 'Nitrogen', mass: 'Oblate spheroid, throwing off rings',
    crystal: 'Hexagonal', age: 'Past the prime', direction: 'Unwinding', tilt: 112.5, potential: 3 },
  { key: '2-', label: '2−', sign: '−', n: 2, hue: '#62a4f2', deep: '#1d5fb0', bg: '#0d1c33',
    colour: 'blue', note: 'mi', element: 'Oxygen', mass: 'Ovoid',
    crystal: 'Octagonal', age: 'Declining years', direction: 'Unwinding', tilt: 135, potential: 2 },
  { key: '1-', label: '1−', sign: '−', n: 1, hue: '#a586ec', deep: '#6440b8', bg: '#1d1434',
    colour: 'violet', note: 're', element: 'Fluorine', mass: 'Nebulous plane',
    crystal: 'Amorphous', age: 'Old age', direction: 'Unwinding', tilt: 157.5, potential: 1 },
  { key: '0=', label: '0', sign: '', n: 0, hue: '#e9ecf2', deep: '#5d6470', bg: '#101114',
    colour: 'still white light', note: 'do', element: 'Helium', mass: 'No form: folded back into the seed',
    crystal: 'None', age: 'Rest before rebirth', direction: 'At rest', tilt: 180, potential: 0 }
]

export const NOTE_HZ = { do: 261.63, re: 293.66, mi: 329.63, fa: 349.23, sol: 392.0 }

export const theme = (i) => {
  const light = i === 4
  return {
    light,
    bg: POSITIONS[i].bg,
    ink: light ? '#2a2210' : '#f3efe2',
    dim: light ? '#5e5230' : '#b9b3a4',
    line: light ? '#8d7f52' : '#7d776b',
    accent: light ? POSITIONS[i].deep : POSITIONS[i].hue
  }
}

// The plate room keeps the look of the originals: ink on paper for the engraved
// plates, chalk on blackboard for the late drawings.
export const PAPER = { light: true, bg: '#f5f0e1', ink: '#1f1a10', dim: '#5f5538', line: '#a3976f', accent: '#94720a' }
export const BOARD = { ...theme(0), bg: '#141416' }
