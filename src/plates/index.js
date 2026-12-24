import { PAPER, BOARD } from '../data/tones.js'
import { figures } from './kit.js'

const rooms = import.meta.glob(['./*.js', '!./index.js', '!./kit.js', '!./*.shared.js'])

// Load one plate. Definitions with `figs` are wrapped into a build and a control.
export async function loadPlate (p) {
  const def = (await rooms[`./${p.room}.js`]()).default[p.id]
  if (!def) throw new Error(`No drawing for ${p.id}`)
  const theme = (def.look || (p.b === 'U1' || p.b === 'SL' ? 'paper' : 'board')) === 'paper' ? PAPER : BOARD
  // The panel of controls takes some height from the drawing, so those plates were composed for a flatter frame.
  const tall = def.controls?.length || def.figs?.length > 1 ? 1.1 : 1.25
  if (!def.figs) return { controls: [], tall, ...def, theme }
  const pick = { k: 'fig', type: 'choice', label: 'Figure', value: def.figs[0].v, options: def.figs.map((f) => ({ v: f.v, t: f.t })) }
  return { tall, ...def, theme, build: (S) => figures(S, def.figs), controls: def.figs.length > 1 ? [pick, ...(def.controls || [])] : def.controls || [] }
}
