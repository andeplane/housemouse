import { Batch, bright, gold, ink, metal, model, steel, tau, type XYZ } from './shapes'

// The centre sword can be picked up separately.
function sword(b: Batch, angle: number, centre: boolean) {
  const s = Math.sin(angle), c = Math.cos(angle)
  const lean = centre ? 0 : .32
  const axis = Math.cos(lean), slope = Math.sin(lean)
  const p = (h: number, side = 0, depth = 0): XYZ => {
    const r = (centre ? 0 : .010) + h * slope + depth * axis
    return [c * side + s * r, h * axis - slope * depth + (centre ? 0 : .012), c * r - s * side]
  }
  const length = centre ? .107 : .089
  b.rod(steel, p(0), p(length), .00025, .0022, 4)
  b.rod(0x877049, p(length - .002), p(length + .001), .005, .003, 9)
  b.curve(gold, [p(length - .003, -.011), p(length, -.007), p(length), p(length, .007), p(length + .002, .011)], .0011, 8)
  b.rod(centre ? ink : 0x895529, p(length), p(length + .021), .0026, .0017)
  for (let j = 0; j < 5; j++) {
    const h = length + .002 + j * .0035
    b.rod(bright, p(h), p(h + .0012), .0028 - .00019 * j, .0028 - .00019 * j, 7)
  }
  b.curve(gold, [p(length, .007), p(length + .008, .010), p(length + .016, .007), p(length + .020)], .0008, 8)
  b.oval(gold, p(length + .022), [.0033, .0037, .0033], undefined, 8)
  b.oval(bright, p(length + .025), [.0016, .0018, .0016], undefined, 6)
}

export const smallSword = model(() => {
  const b = new Batch()
  sword(b, 0, true)
  return b.group(metal)
})

export const swordStand = model(() => {
  const b = new Batch()
  b.turn(gold, [[0, 0], [.022, 0], [.024, .002], [.019, .005], [.008, .007],
    [.006, .011], [.015, .012], [.016, .014], [.004, .016], [.0035, .078],
    [.011, .080], [.039, .081], [.041, .083], [.036, .084], [.003, .084], [.0027, .015], [0, .015]])
  b.ring(bright, [0, .083, 0], .040, .00085)
  b.ring(0x987340, [0, .084, 0], .030, .0007)
  for (let j = 0; j < 10; j++) {
    const a = tau * j / 10, s = Math.sin(a), c = Math.cos(a)
    sword(b, a, false)
    b.oval(bright, [.018 * s, .003, .018 * c], [.005, .0017, .007], [0, a, 0], 6)
    b.oval(gold, [.038 * s, .082, .038 * c], [.007, .0015, .007], undefined, 8)
    b.ring(bright, [.0335 * s, .0845, .0335 * c], .003, .00065, 8)
  }
  return b.group(metal)
})
