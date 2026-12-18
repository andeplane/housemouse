import * as T from 'three'
import { Batch, bright, glass, glaze, gold, ink, ivory, light, model, tau } from './shapes'

const sage = 0xb4b69a
const amber = glass.clone()
amber.opacity = .30

/** No dynamic light or animation loop. Switching one model never changes another. */
export function setLampOn(root: T.Group, on: boolean) {
  const glow = root.getObjectByName('filament-glow')
  const dial = root.getObjectByName('lamp-dial')
  if (glow) glow.visible = on
  if (dial) dial.rotation.z = on ? -1.12 : .4
}

export const lamp = model(() => {
  const body = new Batch(), chimney = new Batch(), glow = new Batch(), dial = new Batch()
  body.turn(ink, [[0, 0], [.050, 0], [.052, .005], [0, .005]])
  body.turn(sage, [[0, .002], [.049, .002], [.056, .004], [.063, .014], [.064, .017],
    [.064, .046], [.063, .050], [.059, .054], [.031, .073], [.028, .078],
    [.028, .086], [.026, .088], [0, .088]], undefined, 32)
  body.ring(0xd4d6b9, [0, .016, 0], .063, .001)
  body.ring(ink, [0, .087, 0], .027, .002)
  body.ring(gold, [0, .090, 0], .026, .0015)
  body.rod(0x867856, [0, .031, .063], [0, .031, .075], .008, .007)
  dial.rod(sage, [0, 0, -.006], [0, 0, .006], .011, .011, 18)
  dial.box(ivory, [0, .007, .006], [.0015, .005, .001])
  body.rod(ink, [0, .031, -.061], [0, .031, -.066], .009)
  body.curve(ink, [[0, .034, -.066], [-.004, .047, -.068], [0, .051, -.067], [.004, .046, -.068], [0, .03, -.066]], .0013)
  chimney.turn(0xffcf8a, [[.024, .089], [.032, .093], [.044, .106], [.051, .121], [.052, .139],
    [.049, .154], [.043, .165], [.032, .176], [.029, .183], [.029, .233],
    [.027, .239], [.022, .242], [.014, .243], [0, .243]], undefined, 32)
  chimney.ring(0xfff2cc, [0, .239, 0], .025, .0012)
  // Painted specular streaks keep the glass legible without an environment map.
  for (const a of [.7, 3.8]) {
    const s = Math.sin(a), c = Math.cos(a)
    chimney.rod(0xfffdf0, [.029 * s, .187, .029 * c], [.029 * s, .231, .029 * c], .0013, .0022)
    chimney.curve(0xfffdf0, [[.048 * s, .113, .048 * c], [.052 * s, .133, .052 * c],
      [.048 * s, .154, .048 * c], [.040 * s, .168, .040 * c]], .0018)
  }
  body.rod(0x835928, [0, .088, 0], [0, .099, 0], .017, .012)
  for (let j = 0; j < 4; j++) {
    const a = j * tau / 4, x = .009 * Math.sin(a), z = .009 * Math.cos(a)
    body.rod(bright, [x, .098, z], [x * .37, .162, z * .37], .0019)
    glow.rod(ivory, [x, .098, z], [x * .37, .162, z * .37], .0026)
  }
  glow.oval(0xffda79, [0, .129, 0], [.009, .029, .009])
  const knob = dial.mesh(glaze)
  knob.name = 'lamp-dial'
  knob.position.set(0, .031, .076)
  const bulb = glow.mesh(light)
  bulb.name = 'filament-glow'
  const root = body.group(glaze).add(knob, bulb, chimney.mesh(amber))
  setLampOn(root, true)
  return root
})
