import * as THREE from 'three'
import { cloth, model, Parts, tau, type XYZ } from './mesh'

const stemName = 'dancing-stem'

/** Cross sections in the plane of the toy, decorated with offset rows of yarn flecks. */
function knit(p: Parts, sections: XYZ[], sides: number, green: number) {
  function point(i: number, a: number, extra = 0): XYZ {
    const [x, y, radius] = sections[i]
    const [x0, y0] = sections[Math.max(0, i - 1)]
    const [x1, y1] = sections[Math.min(sections.length - 1, i + 1)]
    const r = radius + extra
    const u = r * Math.cos(a) / Math.hypot(x1 - x0, y1 - y0)
    return [x + (y1 - y0) * u, y - (x1 - x0) * u, r * Math.sin(a)]
  }
  p.rings(green, sections.length, sides, point)
  for (let i = 1; i < sections.length - 1; i++) {
    const count = Math.round(sections[i][2] * tau / .014)
    for (let j = 0; j < count; ++j) {
      const a = tau * (j + (i % 2) * .5) / count
      p.bead((i + j) % 3 === 0 ? 0xeae8c1 : 0xb5d1a0, point(i, a, -.00038), .00165)
    }
  }
}

export const cactus = model(() => {
  const pot = new Parts()
  pot.turn(0xb27542, [[0, .0001], [0, .036], [.002, .04], [.007, .042],
    [.034, .043], [.073, .046], [.088, .044], [.096, .042]])
  pot.turn(0x71462c, [[.002, .039], [.003, .042], [.005, .0424], [.006, .041]])
  pot.turn(0x845236, [[.089, .042], [.09, .0465], [.094, .048], [.105, .047],
    [.108, .044], [.107, .039], [.101, .038]])
  pot.oval(0xa16c40, [0, .101, 0], [.042, .010, .042], 18)
  for (const side of [-1, 1]) {
    const x = side * .0135
    pot.oval(0xc34732, [x, .03, .0415], [.0078, .0078, .0026], 12, [0, side * .31, 0])
    if (side < 0) {
      pot.oval(0xffdfac, [x - .001, .028, .044], [.0021, .0016, .0007], 8)
      pot.cord(0xffdfac, [[x, .028, .044], [x, .033, .044], [x + .003, .032, .045]], .0007, 5)
    } else {
      pot.cord(0xffdfac, [[x - .002, .027, .0446], [x + .003, .03, .0434],
        [x - .002, .033, .0446], [x - .002, .027, .0446]], .0007, 8)
    }
  }

  const p = new Parts()
  knit(p, [
    [0, -.008, .015], [0, .006, .015], [.001, .018, .014], [.002, .03, .0136],
    [.003, .042, .013], [.003, .054, .0133], [.002, .066, .0135],
    [0, .078, .0143], [-.001, .09, .0148], [-.002, .102, .015],
    [-.003, .114, .0155], [-.004, .126, .0164], [-.005, .138, .018],
    [-.006, .149, .0225], [-.006, .16, .0267], [-.006, .171, .0276],
    [-.006, .181, .0252], [-.006, .189, .0198], [-.006, .195, .012],
    [-.006, .197, .006], [-.006, .1976, .0001],
  ], 16, 0x488358)
  knit(p, [[-.007, .094, .012], [-.017, .089, .014], [-.027, .086, .0154],
    [-.037, .085, .016], [-.047, .087, .0168], [-.056, .091, .0164],
    [-.063, .095, .012], [-.067, .098, .007], [-.069, .1, .0001]], 12, 0x478052)
  knit(p, [[.006, .094, .011], [.016, .091, .0125], [.026, .092, .014],
    [.034, .097, .0147], [.04, .105, .0145], [.045, .115, .0136],
    [.048, .124, .0105], [.049, .129, .007], [.05, .132, .0001]], 12, 0x56915e)
  for (const side of [-1, 1]) {
    const x = -.006 + side * .0125
    p.oval(0xfff9ed, [x, .175, .023], [.0096, .0099, .007], 12)
    p.oval(0x261827, [x + .001, .1777, .0295], [.0034, .0039, .0017], 10)
    p.oval(0xfffffa, [x + .002, .179, .031], [.0012, .0012, .0005], 8)
  }
  p.cord(0xb02729, [[-.015, .159, .025], [-.012, .155, .0253],
    [-.006, .153, .0248], [0, .155, .0253], [.003, .159, .025]], .00145, 12)
  const body = p.mesh(cloth)
  body.name = stemName
  body.position.y = .108
  return pot.group(cloth).add(body)
})

export function dance(group: THREE.Group, seconds: number) {
  const body = group.getObjectByName(stemName)
  if (!body) return
  // Gentle figure eight, with a double bounce on each beat. Pivot stays in the soil.
  const beat = seconds * tau * .78
  body.rotation.set(.095 * Math.sin(beat * 2), .27 * Math.cos(beat), .245 * Math.sin(beat))
  body.scale.y = 1 - .032 * Math.sin(beat) ** 2
}
