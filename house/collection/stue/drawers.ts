import { Batch, glass, glaze, gold, ink, ivory, model, rose, steel } from './shapes'

export const tape = model(() => {
  const b = new Batch()
  b.turn(0xf6efd5, [[.014, 0], [.024, 0], [.025, .001], [.025, .018],
    [.024, .019], [.014, .019], [.014, 0]], undefined, 28)
  b.turn(0xc8b895, [[.014, 0], [.014, .019], [.012, .019], [.012, 0], [.014, 0]])
  for (const r of [.017, .020, .023]) b.ring(0xeee3c8, [0, .019, 0], r, .00026)
  b.box(0xfffbdf, [.016, .0096, .024], [.033, .018, .0006], 0, [0, .07, 0])
  return b.group(glaze)
})

export const dispenser = model(() => {
  const shell = new Batch(), b = new Batch()
  shell.oval(0xb6dce4, [-.013, .014, 0], [.032, .014, .027])
  shell.box(0xcae6ea, [.021, .011, 0], [.045, .019, .037], .006)
  b.ring(0x91b8ae, [-.013, .014, 0], .016, .007)
  b.ring(ivory, [-.013, .020, 0], .010, .002)
  b.box(steel, [.043, .018, 0], [.004, .009, .031], .001)
  for (let j = -4; j <= 4; j++) b.rod(steel, [.043, .022, j * .003], [.043, .025, j * .003], .0014, 0, 4)
  return b.group().add(shell.mesh(glass))
})

export const whiteTubes = model(() => {
  const b = new Batch()
  for (const side of [-1, 1]) {
    const r = side < 0 ? .014 : .010, z = .013 * side
    b.rod(ivory, [-.056, r, z], [.038, r, z], r, r, 16)
    b.rod(0xe0dace, [.038, r, z], [.056, r, z], r, r * .96, 16)
    for (let j = 0; j < 7; j++) {
      b.box(0x958e88, [.022 - .004 * j, 2 * r, z], [.0013, .0005, j % 3 ? .011 : .007])
    }
  }
  return b.group()
})

export const packet = model(() => {
  const b = new Batch()
  b.box(ivory, [0, .012, 0], [.123, .024, .098], .002)
  b.box(0xe4c7b3, [-.008, .0245, 0], [.094, .001, .088])
  b.ring(ink, [-.008, .025, 0], .014, .0024)
  b.ring(steel, [-.008, .026, 0], .012, .0011)
  for (let i = 0; i < 3; i++) b.box(0xa08e86, [.045 + .004 * i, .0245, .022], [.001, .0004, .026])
  return b.group()
})

// Long axis follows the depth of the drawer. Caps face its pull.
export function marker(colour: number, body: number) {
  return model(() => {
    const b = new Batch(), r = .0087
    b.rod(body, [-.066, r, 0], [.039, r, 0], .008, .008, 16)
    b.rod(colour, [-.070, r, 0], [-.065, r, 0], .007, .008, 14)
    b.rod(colour, [.036, r, 0], [.070, r, 0], r, .0083, 16)
    b.rod(0x752f3f, [.070, r, 0], [.0706, r, 0], .004, .004)
    b.box(rose, [-.014, .0166, 0], [.064, .001, .006])
    for (let j = 0; j < 8; j++) b.box(ivory, [-.037 + j * .006, .0172, 0], [.0035, .0004, j % 2 ? .003 : .004])
    b.box(colour, [.053, .018, 0], [.029, .002, .0035], .0008)
    return b.group(glaze)
  })
}

export function pen(colour: number, trim = steel) {
  return model(() => {
    const b = new Batch()
    b.rod(colour, [-.057, .005, 0], [.056, .005, 0], .005, .005, 12)
    b.rod(trim, [-.066, .005, 0], [-.057, .005, 0], .0008, .005)
    b.rod(ink, [-.069, .005, 0], [-.066, .005, 0], .0003, .0009)
    b.rod(trim, [.055, .005, 0], [.063, .005, 0], .005, .005)
    b.rod(trim, [.063, .005, 0], [.069, .005, 0], .0027)
    b.curve(trim, [[.058, .008, 0], [.055, .011, 0], [.028, .011, 0], [.026, .009, 0]], .00085, 6)
    if (trim === gold) for (let j = 0; j < 14; j++) {
      b.oval(0x955f3c, [j * .006 - .04, .0097, .0015 * Math.sin(j * 4)], [.0015, .0005, .0009], undefined, 6)
    }
    return b.group()
  })
}

export const pencil = model(() => {
  const b = new Batch()
  b.rod(0xe2b475, [-.069, .0034641, 0], [.079, .0034641, 0], .004, .004, 6)
  b.rod(0xffdeac, [-.079, .0034641, 0], [-.069, .0034641, 0], .001, .004, 6)
  b.rod(ink, [-.082, .0034641, 0], [-.079, .0034641, 0], .0002, .001, 6)
  return b.group()
})
