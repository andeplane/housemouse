import * as T from 'three'
import { Batch, bright, gold, ink, ivory, light, model, pine, rose, tau } from './shapes'

export const chest = model(() => {
  const b = new Batch()
  b.box(0x70432e, [0, .039, 0], [.187, .078, .126], .006)
  b.box(0x8a5533, [0, .094, 0], [.188, .031, .128], .005)
  for (const s of [-1, 1]) {
    for (const h of [.009, .067, .097]) {
      b.box(0xbb8c50, [s * .082, h, .064], [.023, .007, .002], .001)
      b.oval(bright, [s * .079, h, .066], [.002, .002, .001])
    }
    b.rod(gold, [s * .019, .049, .064], [s * .019, .049, .073], .004)
  }
  b.curve(gold, [[-.019, .049, .073], [-.013, .035, .076], [0, .032, .077], [.013, .035, .076], [.019, .049, .073]], .0025)
  b.box(gold, [0, .078, .065], [.016, .03, .004], .002)
  b.oval(ink, [0, .074, .068], [.002, .004, .001])
  return b.group()
})

export const clock = model(() => {
  const b = new Batch()
  b.box(0x865133, [0, .004, 0], [.058, .008, .039], .003)
  b.rod(0x956642, [0, .038, -.016], [0, .038, .016], .036, .036, 26)
  b.rod(ivory, [0, .038, .016], [0, .038, .017], .027, .027, 24)
  for (let j = 0; j < 12; j++) {
    const a = tau * j / 12
    b.oval(gold, [.023 * Math.sin(a), .038 + .023 * Math.cos(a), .017], [.001, .001, .001])
  }
  b.rod(ink, [0, .038, .018], [.015, .046, .018], .001)
  b.rod(ink, [0, .038, .018], [-.009, .048, .018], .0013)
  return b.group()
})

export const bear = model(() => {
  const b = new Batch()
  const fur = 0xe7cda4
  b.oval(0x495883, [0, .049, 0], [.032, .039, .025])
  b.oval(0x92adbe, [0, .037, .006], [.034, .031, .027])
  b.oval(fur, [0, .098, .004], [.034, .031, .029])
  b.oval(ivory, [0, .089, .028], [.019, .013, .010])
  b.oval(ink, [0, .095, .038], [.006, .004, .003])
  for (const s of [-1, 1]) {
    b.oval(fur, [s * .027, .119, .003], [.012, .012, .009])
    b.oval(ink, [s * .013, .103, .030], [.003, .003, .002])
    b.oval(0x98b3c5, [s * .019, .023, .030], [.017, .017, .035])
    b.oval(fur, [s * .019, .018, .058], [.018, .018, .013])
    b.oval(0x374d79, [s * .033, .061, .003], [.013, .022, .013], [0, 0, s * .64])
    b.oval(ivory, [s * .044, .048, .01], [.012, .012, .012])
    b.rod(0x91adbf, [s * .014, .046, .027], [s * .022, .076, .013], .004)
    b.oval(gold, [s * .015, .052, .03], [.003, .003, .002])
  }
  return b.group()
})

export function mouse(dress: number, skirt: boolean) {
  return model(() => {
    const b = new Batch()
    const fur = 0xb3a598
    for (const s of [-1, 1]) {
      b.oval(ink, [s * .010, .005, .004], [.007, .005, .011])
      b.rod(dress, [s * .010, .009, 0], [s * .009, .041, 0], .007)
      b.oval(fur, [s * .015, .080, -.004], [.010, .010, .005])
      b.oval(0xe09d96, [s * .015, .080, 0], [.007, .007, .002])
      b.oval(dress, [s * .019, .043, .002], [.007, .016, .007], [0, 0, s * .9])
      b.oval(rose, [s * .030, .037, .004], [.005, .006, .005])
    }
    b.turn(dress, [[0, .01], [skirt ? .030 : .014, .01], [.014, .035], [.016, .05], [.010, .057], [0, .057]], undefined, 14)
    b.ring(rose, [0, .035, 0], .014, .002)
    if (skirt) b.ring(rose, [0, .012, 0], .029, .0015)
    b.oval(fur, [0, .069, .007], [.016, .015, .023])
    b.oval(ink, [0, .069, .029], [.003, .0025, .0025])
    for (const s of [-1, 1]) {
      b.oval(ink, [s * .008, .073, .025], [.002, .002, .002])
      b.oval(rose, [s * .006, .054, .015], [.006, .004, .003])
    }
    b.rod(rose, [0, .081, 0], [.012, .104, -.008], .013, .002)
    b.oval(ivory, [.012, .104, -.008], [.004, .004, .004])
    b.curve(fur, [[0, .020, -.009], [-.016, .005, -.027], [-.033, .002, -.022]], .0016)
    return b.group()
  })
}

export const arch = model(() => {
  const b = new Batch(), lit = new Batch()
  for (const s of [-1, 1]) {
    b.box(0xd5bb92, [s * .157, .009, 0], [.063, .018, .062], .004)
    b.box(0xd5bb92, [s * .079, .081, 0], [.214, .035, .036], .005, [0, 0, -s * .67])
  }
  for (let j = -3; j <= 3; j++) {
    const x = .052 * j, y = .157 - .041 * Math.abs(j)
    b.rod(gold, [x, y - .012, 0], [x, y + .006, 0], .011, .013)
    b.rod(ivory, [x, y, 0], [x, y + .056, 0], .007)
    lit.oval(0xffedbe, [x, y + .061, 0], [.007, .016, .007])
    if (j % 3 === 0) {
      for (let k = 0; k < 8; k++) {
        const a = k * tau / 8
        b.oval(k % 2 ? pine : rose, [x + .015 * Math.sin(a), y + .012 * Math.cos(a), .021],
          [.006, .017, .004], [0, 0, -a], 8)
      }
      b.oval(gold, [x, y, .024], [.006, .006, .004])
      for (const s of [-1, 1]) b.rod(rose, [x, y, .021], [x + .034 * s, Math.max(.003, y - .064), .05], .002)
    }
  }
  return b.group().add(lit.mesh(light))
})

export const porcelainBottle = model(() => {
  const b = new Batch(), blue = 0x254882
  b.turn(ivory, [[0, 0], [.039, 0], [.042, .008], [.023, .105], [.031, .154],
    [.015, .205], [.019, .219], [0, .220]])
  b.ring(blue, [0, .212, 0], .017, .005)
  b.oval(0x99afc6, [0, .232, 0], [.025, .023, .025])
  for (let i = 0; i < 14; i++) {
    const a = i * tau / 14
    b.add(new T.OctahedronGeometry(.004), blue, [.017 * Math.sin(a), .150 + .027 * Math.cos(a), .026 - .005 * Math.cos(a)])
  }
  return b.group()
})
