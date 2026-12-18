import { Batch, glass, gold, ivory, model, pine, rose, tau } from './shapes'

// The keyboard, case, orchid and seasonal figures are already in the house.
export const heather = model(() => {
  const b = new Batch()
  b.turn(rose, [[0, 0], [.024, 0], [.036, .007], [.043, .032], [.042, .055], [.036, .061], [0, .061]])
  b.rod(0x544235, [0, .061, 0], [0, .062, 0], .032)
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4, length = .034 + .023 * Math.cos(i * 3.1)
    const x = Math.sin(a) * length, z = Math.cos(a) * length, h = .165 - length
    b.rod(pine, [x * .3, .061, z * .3], [x, h, z], .0026, .001, 5)
    for (let j = 0; j < 5; j++) {
      const f = 1 - j * .075
      b.oval([0xf2c7c5, 0xde8196, 0xffeed4][(i + j) % 3], [x * f, h - .006 * j, z * f],
        [.003, .004, .003], undefined, 6)
    }
  }
  return b.group()
})

export const bowlAndMat = model(() => {
  const b = new Batch(), bowl = new Batch()
  for (let j = 0; j < 10; j++) {
    const a = tau * j / 10
    b.oval(rose, [.046 * Math.sin(a), .002, .046 * Math.cos(a)], [.025, .002, .053], [0, a, 0])
  }
  b.rod(rose, [0, 0, 0], [0, .003, 0], .057, .057, 20)
  bowl.turn(0xc1dce5, [[0, .003], [.045, .003], [.047, .008], [.068, .03],
    [.074, .057], [.072, .087], [.068, .087], [.071, .057], [.065, .03], [.041, .012], [0, .012]])
  b.ring(gold, [0, .086, 0], .071, .0016, 28)
  return b.group().add(bowl.mesh(glass))
})

export const calendar = model(() => {
  const b = new Batch()
  b.box(0xe6bc83, [0, .009, 0], [.313, .018, .044], .004)
  b.box(ivory, [0, .009, .022], [.306, .015, .001])
  for (let i = 0; i < 24; i++) {
    const x = .0127 * (i - 11.5)
    b.rod(0xf1d4a1, [x, .018, -.019], [x, .018, .019], .0062, .0062, 10)
    b.oval(i === 23 ? rose : 0x9c7859, [x, .01, .0228], [.0015, .002, .0005], undefined, 6)
  }
  b.rod(rose, [.146, .022, 0], [.146, .038, 0], .0065, .001)
  b.oval(ivory, [.146, .038, 0], [.002, .002, .002])
  return b.group()
})
