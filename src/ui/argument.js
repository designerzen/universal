import { h } from './dom.js'

const ROWS = [
  ['Radiation is the normal death of matter. Radioactivity is the same death speeded up to an explosion.', 'Radioactive decay happens in unstable nuclei at a fixed rate for each isotope. Ordinary light and heat are a different process.'],
  ['Matter is held together by pressure from outside, as a tyre holds air. Cold space seals it.', 'Atoms are bound from within, by electric attraction and, in the nucleus, by the strong force. They stay whole in a vacuum.'],
  ['Heavy metals past the crest are killers when brought to the surface. In the ground their slow burning makes soil.', 'Uranium and radium are hazardous at the surface. Soil comes mainly from weathering and living things. Decay does supply much of the Earth’s inner heat.'],
  ['Oxygen and radioactivity cannot live side by side. Enough of it would change the air until nothing that breathes could survive.', 'Fallout is dangerous because radiation damages cells and DNA. It does not use up atmospheric oxygen in any meaningful amount.'],
  ['These metals should stay buried. A safe and cheap fuel is within reach: free hydrogen, transmuted from the air.', 'Nitrogen or oxygen cannot be turned into hydrogen at any useful cost. Hydrogen can be split from water, but that takes more energy than burning it returns.']
]
export const argument = () => h('section.panel', { id: 'argument', 'aria-labelledby': 'argument-h' },
  h('div.panel-head', h('h3', { id: 'argument-h' }, 'The case the book makes'),
    h('p', 'Atomic Suicide? was written at the height of open-air bomb testing. Its alarm about fallout was reasonable and widely shared. Its reasons were its own.')),
  h('div.versus', h('div.versus-row.versus-head', { 'aria-hidden': 'true' }, h('span', 'What the Russells argued'), h('span', 'What is known')),
    ROWS.map(([a, b]) => h('div.versus-row', h('p', h('span.vh', 'The Russells argued: '), a), h('p', h('span.vh', 'What is known: '), b)))),
  h('p.source', 'Atomic Suicide?, chapters I to III and X, with the fuel proposal from A New Concept of the Universe. The Partial Test Ban Treaty ended most open-air testing in 1963, the year Walter Russell died.'))
