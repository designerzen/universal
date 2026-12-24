import { particle, thoughtRing, bridge } from './rest.js'
import { pendulum, spirals } from './motion.js'
import { vortex, tornado } from './vortex.js'
import { mirrors, whirlpool, corners } from './field.js'
import { current, gyroscope, elements } from './matter.js'
import { mates, crystals, ratios } from './union.js'
import { massCycle, seesaw, orbits } from './unwinding.js'
import { harp, atoms } from './discharge.js'

export const SCENES = {
  hero: { build: (S) => whirlpool(S, { hero: true }), camera: [5, 2.7, 8.3], fov: 40 },
  particle: { build: particle, camera: [0, 2.4, 9.4] },
  thought: { build: thoughtRing, camera: [0, 11.2, 6] },
  bridge: { build: bridge, camera: [1.5, 1.8, 11.2], fov: 40 },
  pendulum: { build: pendulum, camera: [0, 0.6, 12.6], target: [0, 0.1, 0] },
  spirals: { build: spirals, camera: [0, 7.4, 8.2], fov: 40 },
  vortex: { build: vortex, camera: [1.2, 2.2, 12] },
  tornado: { build: tornado, camera: [0, 2.6, 10.8] },
  mirrors: { build: mirrors, camera: [4.9, 3.7, 8.6] },
  whirlpool: { build: whirlpool, camera: [4.2, 2.8, 8.6], fov: 40 },
  corners: { build: corners, camera: [5.2, 3.6, 8.6] },
  current: { build: current, camera: [2.6, 1.9, 11.8] },
  gyroscope: { build: gyroscope, camera: [5, 4.6, 11.2], target: [0, 1.7, 0] },
  elements: { build: elements, camera: [0, -0.5, 15.4], target: [0, -0.1, 0] },
  mates: { build: mates, camera: [0.8, 1.6, 13.4], target: [0, 0.75, 0] },
  crystals: { build: crystals, camera: [1.4, 0.8, 12.6] },
  ratios: { build: ratios, camera: [5, 2.6, 11.4] },
  mass: { build: massCycle, camera: [0, 3, 11.8] },
  seesaw: { build: seesaw, camera: [0.6, 0.8, 13.4], target: [0, 0.1, 0] },
  orbits: { build: orbits, camera: [0, 3.4, 12.6], target: [0, 0.3, 0] },
  harp: { build: harp, camera: [1.4, 0.8, 12.6], target: [0, 0.2, 0] },
  atoms: { build: atoms, camera: [1.2, 1.4, 11] }
}
