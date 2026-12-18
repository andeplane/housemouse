import * as T from 'three'
import { Batch, glass, glaze, ink, ivory, metal, model, steel, tau, type XYZ } from './shapes'

// A loose coil on the rug. Sample by arc length so alternating links stay
// interlocked even where the coil turns back on itself.
export const chain = model(() => {
  const b = new Batch()
  const knots: T.Vector3[] = []
  for (let i = 0; i <= 80; i++) {
    const t = i / 80, a = t * tau * 3.5, r = .084 - .066 * t
    knots.push(new T.Vector3(r * Math.cos(a) + .006 * Math.sin(a * 3),
      .007 + .017 * t ** 2 + .002 * Math.sin(a * 2), r * 1.23 * Math.sin(a)))
  }
  const path = new T.CatmullRomCurve3(knots)
  const count = Math.round(path.getLength() / .0185)
  for (let i = 0; i <= count; i++) {
    const t = i / count, axis = path.getTangentAt(t)
    const ring = new T.TorusGeometry(.006, .00185, 5, 14)
    const p = ring.getAttribute('position')
    for (let j = 0; j < p.count; j++) p.setX(j, p.getX(j) + Math.sign(p.getX(j)) * .0055)
    ring.rotateX((i % 2) * Math.PI / 2 + .34 * Math.sin(i * .74))
    ring.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), axis))
    b.add(ring, [0x8795a3, steel, 0x7d8995][i % 3], path.getPointAt(t).toArray())
  }
  const mesh = b.mesh(metal)
  mesh.geometry.computeBoundingBox()
  const bounds = mesh.geometry.boundingBox!
  const centre = bounds.getCenter(new T.Vector3())
  mesh.geometry.translate(-centre.x, -bounds.min.y, -centre.z)
  return new T.Group().add(mesh)
})

export function squeezeIce(root: T.Group, amount: number) {
  const soft = root.getObjectByName('soft-ice')
  if (!soft) return
  const h = 1 - .46 * T.MathUtils.clamp(amount, 0, 1)
  soft.scale.set(1 / Math.sqrt(h), h, 1 / Math.sqrt(h))
}

export const iceberg = model(() => {
  const shell = new Batch(), glitter = new Batch()
  const jelly = new T.IcosahedronGeometry(1, 3)
  const p = jelly.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    const f = 1 + .082 * Math.cos(6 * x + 2 * y) + .06 * Math.sin(7 * z - 2 * y)
    p.setXYZ(i, .037 * x * f, Math.max(0, .018 + .026 * y * f + .005 * x), .029 * z * f)
  }
  jelly.computeVertexNormals()
  shell.add(jelly, 0xbaeaf3)
  for (let i = 0; i < 55; i++) {
    const a = i * 2.4, r = .025 * Math.sqrt((i * 23 % 55) / 55)
    glitter.add(new T.OctahedronGeometry(.00065 + .0006 * (i % 3)),
      [0xffe09c, 0xe5d3ff, 0x88c4d4, ivory][i % 4],
      [r * Math.cos(a), .019 + .012 * Math.sin(i * 1.35), .74 * r * Math.sin(a)])
  }
  const soft = glitter.group(glaze).add(shell.mesh(glass))
  soft.name = 'soft-ice'
  return new T.Group().add(soft)
})

// A fitted case covers the existing 97 × 230 mm blank placeholder.
export const consoleCase = model(() => {
  const b = new Batch()
  b.box(0x242531, [0, .0155, 0], [.099, .031, .232], .009)
  b.box(0x101320, [0, .0316, 0], [.093, .002, .144], .001)
  b.box(0x292636, [0, .0327, 0], [.086, .0006, .135])
  for (const side of [-1, 1]) {
    const z = side * .093
    b.box(0x363641, [0, .030, z], [.093, .004, .039], .002)
    const at: XYZ = [side * .021, .033, z]
    b.ring(side > 0 ? 0x4ba4b2 : 0xf58042, at, .011, .0013)
    b.rod(ink, at, [at[0], .038, z], .009)
    b.oval(0x161722, [at[0], .038, z], [.010, .0024, .010])
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2
      b.oval(0x14161e, [-side * .018 + .01 * Math.sin(a), .033, z + .01 * Math.cos(a)], [.0037, .002, .0037])
    }
  }
  return b.group(glaze)
})

export const controllerGrip = model(() => {
  const b = new Batch()
  b.box(0x25232b, [0, .032, 0], [.091, .012, .038], .005)
  for (const side of [-1, 1]) {
    b.oval(0x191823, [.033 * side, .014, .022], [.019, .014, .034], [0, .22 * side, 0])
    b.oval(0x454350, [.032 * side, .038, -.006], [.004, .001, .004])
  }
  return b.group(glaze)
})
