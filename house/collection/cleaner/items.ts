import * as T from 'three'
import type { HouseItem } from '../catalog'
import { Batch, glaze, model, satin, tau } from '../stue/shapes'
import type { XYZ } from '../stue/shapes'

const white = 0xf8fafb,
  shell = 0xe8edef,
  seam = 0xa0adb9,
  grey = 0x63717f
const rubber = 0x262933,
  glass = 0x101925,
  orange = 0xff6132
const { sin, cos, PI } = Math

// Dimensions in millimetres until the final bake. The front sensor faces +Z.
const make = model(() => {
  const casing = new Batch(),
    base = new Batch(),
    lights = new Batch(),
    brush = new Batch()
  const arc = (batch: Batch, color: number, profile: [number, number][], centre: number, span: number) => {
    batch.add(
      new T.LatheGeometry(
        profile.map((p) => new T.Vector2(...p)),
        Math.ceil(span * 19),
        centre - span / 2,
        span,
      ),
      color,
    )
  }
  const polar = (a: number, r: number, y: number): XYZ => [sin(a) * r, y, cos(a) * r]
  base.turn(
    rubber,
    [
      [0, 10],
      [143, 10],
      [160, 14],
      [168, 23],
      [168, 34],
      [0, 34],
    ],
    undefined,
    96,
  )
  casing.turn(
    shell,
    [
      [151, 16],
      [167, 17],
      [173, 21],
      [174, 24],
      [174, 64],
      [173, 68],
      [170, 70],
      [0, 70],
    ],
    undefined,
    112,
  )
  casing.turn(
    white,
    [
      [161, 69],
      [167, 70],
      [165, 72],
      [160, 73],
      [0, 73],
    ],
    undefined,
    112,
  )
  casing.ring(seam, [0, 70, 0], 168, 0.8, 112)

  // Spring bumper, soft lower lip and the two dark infrared windows.
  arc(
    casing,
    white,
    [
      [173, 22],
      [175, 23],
      [176.5, 27],
      [176.5, 65],
      [175, 68],
      [171, 70],
    ],
    0,
    3.34,
  )
  arc(
    base,
    grey,
    [
      [176.5, 28],
      [177, 29],
      [177, 33],
      [176.5, 34],
    ],
    0,
    3.34,
  )
  for (const a of [-1.67, 1.67]) base.box(grey, polar(a, 175, 45), [2, 45, 3], 0.7, [0, a, 0])
  for (const [a, width] of [
    [0, 62],
    [-1.23, 29],
  ]) {
    const mount = polar(a, 175, 49)
    casing.box(seam, mount, [width + 4, 22, 6], 3, [0, a, 0])
    casing.box(glass, polar(a, 176, 49), [width, 19, 6], 3, [0, a, 0])
    casing.box(0x435263, polar(a, 179, 54), [width - 8, 1.4, 1], 0.5, [0, a, 0])
    casing.oval(0x26384f, polar(a, 179, 48), [5, 5, 1], [0, a, 0])
  }
  for (const s of [-1, 1]) {
    // Rear exhaust slots follow the radius rather than lying on a flat decal.
    for (let i = 0; i < 19; i++) {
      const a = s * (1.85 + i * 0.028)
      base.box(grey, polar(a, 174, 49), [2.5, 19, 1.5], 0.75, [0, a, 0])
    }
    base.rod(seam, [s * 161, 73, -18], [s * 41, 73, -18], 0.7)
    base.rod(seam, [s * 41, 73, -18], [s * 31, 73, -25], 0.7)
  }
  base.rod(seam, [-31, 73, -25], [31, 73, -25], 0.7)
  base.box(seam, [0, 73, -147], [48, 1, 8], 0.5)
  casing.box(white, [0, 73.6, -145], [43, 1.4, 6], 0.7)
  arc(
    casing,
    seam,
    [
      [174, 26],
      [175, 28],
      [175, 52],
      [174, 54],
    ],
    PI,
    1.37,
  )
  arc(
    casing,
    0xc0d0da,
    [
      [175, 29],
      [175.5, 50],
    ],
    PI,
    1.32,
  )
  casing.box(orange, [0, 41, -175], [33, 7, 4], 2)

  // Suspended laser cover and recessed orange scanner.
  const axis: XYZ = [0, 0, 21]
  casing.turn(
    white,
    [
      [42, 72],
      [40, 75],
      [38, 78],
      [0, 78],
    ],
    axis,
    64,
  )
  casing.turn(
    orange,
    [
      [0, 78],
      [30, 78],
      [31, 79],
      [31, 89],
      [0, 89],
    ],
    axis,
    56,
  )
  casing.ring(0xa33f20, [0, 81, 21], 31, 0.65, 56)
  for (let i = 0; i < 4; i++) {
    const a = ((i + 0.5) * PI) / 2
    casing.box(shell, [35 * sin(a), 83, 21 + 35 * cos(a)], [8, 13, 6], 1.5, [0, a, 0])
  }
  casing.turn(
    white,
    [
      [0, 88],
      [37, 88],
      [39, 89],
      [39, 93],
      [38, 95],
      [35, 96.5],
      [0, 96.5],
    ],
    axis,
    64,
  )
  casing.ring(seam, [0, 96.1, 21], 32, 0.35, 64)

  // Spot clean, power and dock. Raised white keys have inset symbols.
  for (const x of [-25, 0, 25]) {
    const z = x === 0 ? 96 : 93
    casing.rod(seam, [x, 73, z], [x, 74, z], 11, 11, 32)
    casing.rod(white, [x, 74, z], [x, 75.5, z], 10, 9.5, 32)
    if (x < 0) {
      base.ring(grey, [x, 75.5, z], 4, 0.65)
      base.oval(grey, [x, 75.5, z], [1.6, 0.8, 1.6])
    } else if (x === 0) {
      base.add(new T.TorusGeometry(4.5, 0.8, 6, 24, 5.1).rotateZ(-0.98).rotateX(PI / 2), grey, [x, 75.5, z])
      base.rod(grey, [0, 75.5, z - 1], [0, 75.5, z + 6], 0.85)
    } else {
      const path: XYZ[] = [
        [20, 75.5, 93],
        [25, 75.5, 98],
        [30, 75.5, 93],
        [29, 75.5, 93],
        [29, 75.5, 89],
        [21, 75.5, 89],
        [21, 75.5, 93],
      ]
      for (let i = 1; i < path.length; i++) base.rod(grey, path[i - 1], path[i], 0.75)
    }
  }
  arc(
    base,
    grey,
    [
      [138, 73.2],
      [132, 73.2],
    ],
    0,
    0.68,
  )
  arc(
    lights,
    0x55dcff,
    [
      [133, 73.4],
      [137, 73.4],
    ],
    0,
    0.66,
  )

  // The rear cloth skims the floor. Stitched bands follow its curved hem.
  arc(
    base,
    grey,
    [
      [34, 5],
      [167, 5],
      [172, 7],
      [172, 12],
      [34, 12],
    ],
    PI,
    2.52,
  )
  arc(
    base,
    0x93a9ba,
    [
      [40, 0.2],
      [171, 0.2],
      [173, 2],
      [173, 5],
      [40, 5],
    ],
    PI,
    2.52,
  )
  for (const r of [154, 161, 168])
    arc(
      base,
      0xc7d7df,
      [
        [r, 0],
        [r + 2, 0],
      ],
      PI,
      2.5,
    )
  for (const s of [-1, 1]) {
    base.rod(rubber, [s * 107, 28, -8], [s * 133, 28, -8], 27, 27, 32)
    base.rod(seam, [s * 133, 28, -8], [s * 134, 28, -8], 16, 16, 24)
    for (let i = 0; i < 22; i++) {
      const a = (tau * i) / 22
      base.box(0x40434a, [s * 120, 28 + 27 * cos(a), -8 + 27 * sin(a)], [25, 2, 5], 0.5, [a, 0, 0])
    }
  }
  base.rod(rubber, [-9, 13, 120], [9, 13, 120], 13, 13, 24)
  base.rod(orange, [-78, 11, 29], [78, 11, 29], 10, 10, 24)
  brush.rod(white, [0, 2, 0], [0, 11, 0], 11, 11, 24)
  brush.rod(orange, [0, 1, 0], [0, 3, 0], 6)
  for (let i = 0; i < 5; i++) {
    const a = (tau * i) / 5
    brush.curve(grey, [polar(a, 8, 6), polar(a, 25, 5), polar(a + 0.18, 44, 3)], 2.5)
    for (const d of [-0.05, 0, 0.05]) {
      brush.curve(
        0x424c59,
        [polar(a + 0.18, 43, 3), polar(a + 0.25 + d, 56, 1.5), polar(a + 0.36 + d, 72, 1)],
        0.9,
        6,
      )
    }
  }
  const status = lights.mesh(
    new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: T.DoubleSide }),
  )
  const spinner = brush.mesh(satin)
  spinner.name = 'side-brush'
  spinner.position.set(-0.11, 0, 0.092)
  const root = new T.Group()
  for (const mesh of [casing.mesh(glaze), base.mesh(satin), status, spinner]) {
    mesh.geometry.scale(0.001, 0.001, 0.001)
    root.add(mesh)
  }
  return root
})

export const items: HouseItem[] = [
  {
    id: 'roborock-s7',
    label: 'Roborock S7',
    at: [1.8, 0, -3.27],
    yaw: Math.PI,
    make,
    animate(group, seconds) {
      group.getObjectByName('side-brush')!.rotation.y = -seconds * 14
    },
  },
]
