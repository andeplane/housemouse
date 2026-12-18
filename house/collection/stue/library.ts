import { Batch, bright, gold, ink, ivory, model } from './shapes'

export const horse = model(() => {
  const b = new Batch()
  b.oval(0xc29b68, [0, .039, 0], [.032, .015, .014])
  for (const x of [-.019, .019]) for (const s of [-1, 1]) {
    b.rod(0xb78754, [x, .036, .009 * s], [x * 1.18, .003, .010 * s], .005, .003)
    b.oval(ink, [x * 1.18, .003, .010 * s], [.005, .003, .004])
  }
  b.rod(0xc29b68, [-.020, .042, 0], [-.035, .070, 0], .012, .008)
  b.oval(0xe0b778, [-.043, .067, 0], [.017, .009, .009], [0, 0, .45])
  for (const s of [-1, 1]) {
    b.rod(0xc29b68, [-.036, .072, s * .005], [-.038, .083, s * .006], .003, .0004)
    b.oval(ink, [-.044, .071, s * .008], [.0016, .0016, .0016])
  }
  b.curve(0x6e4531, [[.024, .046, 0], [.037, .039, 0], [.039, .022, 0], [.045, .015, 0]], .0035)
  b.curve(0x6e4531, [[-.034, .074, 0], [-.025, .066, 0], [-.012, .051, 0]], .004)
  return b.group()
})

export const stand = model(() => {
  const b = new Batch()
  for (const x of [-.039, .039]) for (const z of [-.025, .025]) {
    b.rod(ink, [x, .000765, z], [x * .8, .046, z * .8], .004, .003)
    b.oval(gold, [x, .005, z], [.005, .004, .005])
  }
  b.box(ink, [0, .045, 0], [.092, .009, .061], .004)
  b.box(0x735540, [0, .050, 0], [.079, .003, .050], .001)
  b.ring(bright, [0, .052, 0], .019, .0012)
  return b.group()
})

export const sail = model(() => {
  const b = new Batch()
  b.oval(0xdac6a7, [0, .011, 0], [.072, .011, .026])
  b.rod(gold, [0, .018, 0], [0, .139, 0], .002)
  for (let j = 0; j < 14; j++) {
    const f = j / 14
    const w = .054 * (1 - f ** 1.7)
    b.oval(ivory, [-w / 2, .027 + .008 * j, .006 * Math.sin(f * Math.PI)], [w / 2, .008, .005])
  }
  return b.group()
})
