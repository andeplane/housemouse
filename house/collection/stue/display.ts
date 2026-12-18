import * as T from 'three'
import { Batch, bright, glass, glaze, gold, ivory, metal, model, pine, steel, tau } from './shapes'

const cobalt = 0x304880
export const jade = model(() => {
  const b = new Batch()
  b.turn(0xe4e1d4, [[0, 0], [.022, 0], [.028, .004], [.034, .019], [.033, .034], [.029, .04], [0, .04]])
  b.rod(0x584434, [0, .040, 0], [0, .041, 0], .026)
  for (let i = 0; i < 4; i++) {
    const a = i * 2.4, r = .01 * (i % 3), h = .104 - i * .011
    const x = r * Math.sin(a), z = r * Math.cos(a)
    b.rod(pine, [0, .04, 0], [x, h, z], .0025, .0015, 6)
    for (let j = 0; j < 4; j++) {
      const t = a + j * 1.9
      b.oval([0x527e4b, 0x7c954e, 0x34634a][j % 3],
        [x + .012 * Math.sin(t), h - .009 * j, z + .012 * Math.cos(t)],
        [.009, .0045, .017], [-.31 * Math.cos(t), t, .31 * Math.sin(t)])
    }
  }
  return b.group()
})

export const succulents = model(() => {
  const b = new Batch()
  for (const x of [-.037, .037]) {
    b.turn(0xf5f0df, [[0, 0], [.019, 0], [.027, .004], [.030, .018], [.026, .034], [0, .034]], [x, 0, 0], 14)
    for (let j = 0; j < 14; j++) {
      const a = j * 2.4, r = .019 - .0011 * j
      const tall = x > 0
      b.oval([pine, 0x89a947, 0x4e7f4a][j % 3], [x + r * Math.sin(a), .040 + .0014 * j, r * Math.cos(a)],
        [.005, tall ? .026 : .013, .006], [Math.cos(a) * r * 57, 0, -Math.sin(a) * r * 57], 8)
    }
  }
  return b.group()
})

export const ribbedCarafe = model(() => {
  const body = new Batch(), edges = new Batch()
  body.turn(0xb0d9df, [[0, 0], [.041, 0], [.046, .005], [.047, .012], [.047, .178],
    [.045, .189], [.033, .209], [.032, .222], [.039, .237], [.036, .237],
    [.029, .222], [.030, .209], [.043, .182], [.043, .009], [0, .009]], undefined, 28)
  for (let j = 0; j < 24; j++) {
    const t = j * tau / 24, x = .0465 * Math.cos(t), z = .0465 * Math.sin(t)
    body.rod(0xd8f4f4, [x, .012, z], [x, .180, z], .0014, .001, 5)
  }
  edges.ring(0xa5c6ca, [0, .005, 0], .044, .002)
  edges.ring(0xd3eff0, [0, .237, 0], .038, .0015)
  return edges.group(glaze).add(body.mesh(glass))
})

export const flutes = model(() => {
  const b = new Batch()
  for (const x of [-.038, .038]) {
    b.turn(0xe5f5ff, [[0, 0], [.033, 0], [.034, .002], [.004, .007], [.003, .086],
      [.010, .098], [.023, .114], [.029, .14], [.023, .224], [.021, .224], [.026, .14],
      [.020, .116], [0, .10]], [x, 0, x * .35], 16)
    b.ring(0xffffff, [x, .224, x * .35], .022, .0014, 16)
  }
  return b.group(glass)
})

// Dimpled copper skin. The repeating hammered pattern is in the surface
// itself, so the highlights move with the camera without a texture map.
export const copper = model(() => {
  const b = new Batch()
  for (let row = 0; row < 2; row++) {
    const y = row * .099
    const profile: [number, number][] = [[0, 0], [.034, 0]]
    for (let i = 0; i <= 24; i++) {
      const f = i / 24
      profile.push([.038 + .010 * Math.sin(f * 2.2), .004 + .091 * f])
    }
    profile.push([.047, .098], [.044, .099], [.042, .096], [.033, .007], [0, .007])
    const skin = new T.LatheGeometry(profile.map(q => new T.Vector2(...q)), 48)
    const p = skin.getAttribute('position')
    for (let i = 0; i < p.count; i++) {
      const j = i % profile.length - 2, k = Math.floor(i / profile.length)
      if (j < 1 || j >= 24 || j % 2 === 0 || (k + (j >> 1)) % 2) continue
      p.setXYZ(i, .954 * p.getX(i), p.getY(i), .954 * p.getZ(i))
    }
    skin.computeVertexNormals()
    b.add(skin, 0xd08b61, [0, y, 0])
    b.ring(0xfac598, [0, y + .098, 0], .046, .002, 32)
    b.ring(0xa8623e, [0, y + .003, 0], .037, .002)
  }
  return b.group(metal)
})

export const smallPot = model(() => {
  const b = new Batch()
  b.turn(ivory, [[0, 0], [.024, 0], [.034, .008], [.038, .041], [.036, .063],
    [.026, .070], [.027, .074], [0, .074]])
  b.turn(0xfffaee, [[0, .075], [.029, .075], [.029, .078], [.012, .084], [0, .084]])
  b.ring(gold, [0, .076, 0], .028, .0012)
  b.oval(bright, [0, .088, 0], [.006, .008, .006])
  for (const s of [-1, 1]) {
    b.curve(ivory, [[s * .033, .057, 0], [s * .049, .062, 0], [s * .051, .047, 0], [s * .036, .031, 0]], .003)
    for (let i = 0; i < 6; i++) {
      const a = tau * i / 6
      b.oval(0x585168, [.010 * Math.sin(a), .038 + .01 * Math.cos(a), s * .036],
        [.003, .008, .002], [0, 0, -a], 6)
    }
    b.oval(gold, [0, .038, s * .038], [.004, .004, .001])
  }
  return b.group(glaze)
})

export const blueBowl = model(() => {
  const b = new Batch()
  const rim = new T.LatheGeometry([[0, 0], [.03, 0], [.033, .004], [.044, .017],
    [.067, .033], [.073, .037], [.072, .041], [.066, .041], [.04, .023], [.02, .012], [0, .012]]
    .map(([x, y]) => new T.Vector2(x, y)), 32)
  const p = rim.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), angle = Math.atan2(z, x)
    p.setXYZ(i, x * 1.1, p.getY(i) + Math.sin(3 * angle) * Math.max(0, x * x + z * z - .0012) * 2.25, z * .73)
  }
  rim.computeVertexNormals()
  b.add(rim, 0x3346a4)
  b.ring(0x192655, [0, .004, 0], .03, .0024)
  return b.group(glaze)
})

export const floralDish = model(() => {
  const b = new Batch()
  b.turn(ivory, [[0, 0], [.039, 0], [.041, .004], [.073, .020], [.075, .025],
    [.071, .026], [.045, .013], [.03, .009], [0, .009]], undefined, 28)
  b.ring(gold, [0, .025, 0], .073, .0017, 28)
  b.ring(cobalt, [0, .011, 0], .039, .001)
  for (let j = 0; j < 16; j++) {
    const a = tau * j / 16
    b.oval(cobalt, [.056 * Math.sin(a), .0188, .056 * Math.cos(a)], [.004, .002, .009], [0, a, 0], 6)
  }
  return b.group(glaze)
})

export const cutGlass = model(() => {
  const b = new Batch()
  b.turn(0xf1faff, [[0, 0], [.033, 0], [.035, .006], [.018, .012], [.016, .029],
    [.044, .040], [.061, .062], [.062, .084], [.058, .084], [.056, .064], [.038, .047], [0, .037]], undefined, 16)
  for (let j = 0; j < 12; j++) {
    const a = j * tau / 12
    for (const offset of [-.28, .28]) {
      b.rod(0xffffff, [.044 * Math.sin(a), .042, .044 * Math.cos(a)],
        [.062 * Math.sin(a + offset), .081, .062 * Math.cos(a + offset)], .0019, .001, 5)
    }
  }
  b.ring(steel, [0, .084, 0], .060, .0019)
  return b.group(glass)
})

export const extraShelf = model(() => {
  const b = new Batch(), sheet = new Batch()
  sheet.box(0xb6d5d3, [0, .003, 0], [.558, .006, .280], .002)
  b.box(0x8fb4b7, [0, .003, .140], [.553, .003, .001])
  return b.group(glaze).add(sheet.mesh(glass))
})

export const vial = model(() => {
  const b = new Batch()
  b.turn(ivory, [[0, 0], [.014, 0], [.021, .012], [.018, .023], [.009, .035], [0, .036]])
  b.rod(cobalt, [0, .035, 0], [0, .047, 0], .007, .009)
  b.ring(cobalt, [0, .009, 0], .019, .0014)
  return b.group(glaze)
})
