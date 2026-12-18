import { tr } from './i18n.ts'
import * as T from 'three'
import type { ChapterFactory, Frame, Spawn } from './chapter.ts'

type Point = [number, number, number]

const lawn = -0.09
const streamWidth = 0.19
const deck = 1.735
const entrance: Spawn = [1.98, 0, -0.36, Math.PI, 0]
const sabreAt: Point = [1.94, lawn, 6.17]
const sunlightAt: Point = [2.87, lawn, 6.88]
const springAt: Point = [3.56, lawn, 7.31]
const firstRung: Point = [3.26, lawn, 8.105]
const nestEntry: Spawn = [2.39, deck, 8.12, -Math.PI / 2, -0.15]
const spoonAt: Point = [2.56, deck, 8.03]
const cradleAt: Point = [2.75, deck, 8.31]
const tau = Math.PI * 2
const clamp = (u: number) => T.MathUtils.clamp(u, 0, 1)
const smooth = (u: number) => {
  const t = clamp(u)
  return t * t * (3 - 2 * t)
}
const streamZ = (x: number) => 5.53 + 0.13 * Math.sin((x - 1) * 2.1) + 0.075 * (x - 1)
const aim = (dx: number, dz: number) => Math.atan2(-dx, -dz)

export const garden: ChapterFactory = ({ root, solids, ladders, audio }) => {
  const material = (color: number, roughness = 0.74, metalness = 0) =>
    new T.MeshStandardMaterial({ color, roughness, metalness })
  const plumage = material(0x17222f, 0.46)
  const dark = material(0x18171d)
  const ivory = material(0xfff3db)
  const iris = material(0x925342)
  const blue = material(0x134e65, 0.36, 0.22)
  const green = material(0x28614b, 0.35, 0.25)
  const lime = material(0x8da952)
  const leafGreen = material(0x537638)
  const bark = material(0x694332)
  const twine = material(0xb58c5c)
  const bronze = material(0xbe7540, 0.37, 0.45)
  const silver = material(0xc9e5f3, 0.29, 0.36)
  const ruby = material(0xa52738, 0.46)
  const cloth = material(0x506f9f)
  const gold = material(0xffc764, 0.42, 0.2)
  const moss = material(0x656c3c)
  const glow = new T.MeshBasicMaterial({ color: 0xffdc8c })
  const unitBall = new T.SphereGeometry(1, 12, 8)
  const unitTwig = new T.CylinderGeometry(0.63, 1, 1, 7)
  const unitBox = new T.BoxGeometry()
  const cone = new T.ConeGeometry(1, 1, 8)
  const axis = new T.Vector3(0, 1, 0)
  const pose = new T.Object3D()
  const tangent = new T.Vector3()
  let entropy = 29015
  const random = () => (entropy = (Math.imul(entropy, 1664525) + 1013904223) >>> 0) / 4294967296

  function group(parent: T.Group, at: Point = [0, 0, 0]) {
    const child = new T.Group()
    child.position.set(...at)
    parent.add(child)
    return child
  }

  function shape(parent: T.Group, geometry: T.BufferGeometry, finish: T.Material, at: Point, size: Point) {
    const mesh = new T.Mesh(geometry, finish)
    mesh.position.set(...at)
    mesh.scale.set(...size)
    parent.add(mesh)
    return mesh
  }

  function oval(parent: T.Group, finish: T.Material, at: Point, size: Point) {
    return shape(parent, unitBall, finish, at, size)
  }

  function align(object: T.Object3D, from: Point, to: Point, width: number, depth = width) {
    tangent.set(to[0] - from[0], to[1] - from[1], to[2] - from[2])
    object.position.set((to[0] + from[0]) / 2, (to[1] + from[1]) / 2, (to[2] + from[2]) / 2)
    object.scale.set(width, tangent.length(), depth)
    object.quaternion.setFromUnitVectors(axis, tangent.normalize())
  }

  function twig(parent: T.Group, finish: T.Material, from: Point, to: Point, radius: number) {
    const mesh = new T.Mesh(unitTwig, finish)
    align(mesh, from, to, radius)
    parent.add(mesh)
    return mesh
  }

  function torus(parent: T.Group, finish: T.Material, radius: number, width: number, at: Point) {
    return shape(parent, new T.TorusGeometry(radius, width, 6, 24), finish, at, [1, 1, 1])
  }

  function collidable(x: number, y: number, z: number, w: number, h: number, d: number) {
    solids.push({ x0: x - w / 2, x1: x + w / 2, y0: y - h, y1: y, z0: z - d / 2, z1: z + d / 2 })
  }

  const stars = new T.Shape()
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    const r = i % 2 ? 0.18 : 1
    if (i === 0) stars.moveTo(r, 0)
    else stars.lineTo(r * Math.cos(a), r * Math.sin(a))
  }
  const star = new T.ShapeGeometry(stars)
  const sabreSpark = shape(root, star, glow, sabreAt, [0.02, 0.026, 1])
  const noteSpark = shape(root, star, glow, cradleAt, [0.01, 0.012, 1])

  // Narrow the stream before it touches the terraces. Its surface stays just
  // above the lawn so the motor can wade and land on the stones normally.
  const shore = { lo: 0.61, hi: 4.055 }
  const waterHeight = lawn + 0.003
  const water = new T.BufferGeometry()
  const positions: number[] = []
  const colors: number[] = []
  const indices: number[] = []
  const wetEdge = new T.Color(0x507939)
  const shallows = new T.Color(0x318d86)
  const deep = new T.Color(0x276285)
  for (let i = 0; i <= 40; i++) {
    const u = i / 40
    const x = T.MathUtils.lerp(shore.lo, shore.hi, u)
    const taper = 0.23 + 0.77 * Math.sin(Math.PI * u) ** 0.37
    for (let j = 0; j <= 4; j++) {
      positions.push(x, waterHeight + (j % 2) * 0.0006, streamZ(x) + ((j - 2) / 2) * streamWidth * taper)
      const color = j === 2 ? deep : j % 2 ? shallows : wetEdge
      colors.push(color.r, color.g, color.b)
      if (i > 0 && j > 0) {
        const k = 5 * i + j
        indices.push(k - 6, k - 1, k - 5, k - 1, k, k - 5)
      }
    }
  }
  water.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  water.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  water.setIndex(indices)
  water.computeVertexNormals()
  root.add(
    new T.Mesh(
      water,
      new T.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.29,
        metalness: 0.08,
        side: T.DoubleSide,
      }),
    ),
  )

  const foam = new T.InstancedMesh(unitBall, new T.MeshBasicMaterial({ color: 0xa7dace }), 45)
  foam.instanceMatrix.setUsage(T.DynamicDrawUsage)
  foam.frustumCulled = false
  root.add(foam)
  const eddies = Array.from({ length: foam.count }, () => ({
    start: random(),
    side: random() - 0.5,
    length: 0.009 + 0.041 * random(),
  }))
  const stones = [
    [1.98, streamZ(1.98) - 0.14, 0.085, 0.066],
    [2.02, streamZ(2.02) + 0.007, 0.073, 0.062],
    [1.96, streamZ(1.96) + 0.15, 0.078, 0.064],
    [2.21, streamZ(2.21) + 0.06, 0.061, 0.057],
  ]
  const stone = material(0x9b9c87)
  for (const [x, z, w, d] of stones) {
    oval(root, stone, [x, lawn, z], [w, 0.033, d]).rotation.y = x
    oval(root, lime, [x + w * 0.23, lawn + 0.021, z - d * 0.3], [w * 0.36, 0.012, d * 0.43])
    collidable(x, lawn + 0.031, z, w * 1.3, 0.038, d * 1.3)
  }

  const grassGeometry = new T.BufferGeometry()
  grassGeometry.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        -0.45, 0, 0, 0.45, 0, 0, 0.21, 0.55, 0.11, -0.45, 0, 0, 0.21, 0.55, 0.11, -0.24, 0.61, 0.19, -0.24,
        0.61, 0.19, 0.21, 0.55, 0.11, 0.1, 1, 0.49,
      ],
      3,
    ),
  )
  grassGeometry.computeVertexNormals()
  const grass = new T.InstancedMesh(
    grassGeometry,
    new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 1 }),
    210,
  )
  grass.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const blades = Array.from({ length: grass.count }, (_, i) => {
    const x = 0.67 + 3.27 * random()
    const z = streamZ(x) + (i % 2 ? -1 : 1) * (streamWidth + 0.077 + 0.39 * random())
    const height = Math.abs(x - 1.98) < 0.18 ? 0.025 + random() * 0.048 : 0.045 + random() ** 2 * 0.18
    grass.setColorAt(i, new T.Color([0x4e832e, 0x6e942e, 0x85aa42, 0x3d6d2f][i % 4]))
    return { x, z, height, yaw: tau * random(), width: 0.007 + 0.013 * random() }
  })
  grass.frustumCulled = false
  root.add(grass)

  // Fallen leaves start inside the sill and follow the visible oak treads.
  // The folded surface catches light on its raised centre and gold tip.
  const fallenLeaf = new T.BufferGeometry()
  fallenLeaf.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        0, 0, -1, -0.35, -0.035, -0.62, -0.56, -0.014, -0.16, -0.45, -0.017, 0.36, 0, 0.17, 1, 0.44, 0.015,
        0.46, 0.6, -0.014, -0.15, 0.34, -0.025, -0.59, 0.03, 0.19, -0.05,
      ],
      3,
    ),
  )
  fallenLeaf.setAttribute(
    'color',
    new T.Float32BufferAttribute(
      [0xae6740, 0xc27c39, 0xdb913b, 0xebad41, 0xffdc78, 0xe6ac4c, 0xc5843f, 0xbd773b, 0xffc55b].flatMap(
        (hex) => new T.Color(hex).toArray(),
      ),
      3,
    ),
  )
  fallenLeaf.setIndex(Array.from({ length: 8 }, (_, i) => [8, i, (i + 1) % 8]).flat())
  fallenLeaf.computeVertexNormals()
  const routeZ = [
    -0.12,
    0.046,
    0.159,
    0.232,
    0.34,
    0.45,
    0.562,
    ...Array.from({ length: 26 }, (_, i) => 0.725 + i * 0.175),
  ]
  const route = new T.InstancedMesh(
    fallenLeaf,
    new T.MeshStandardMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      roughness: 0.81,
      emissive: 0x96511c,
      emissiveIntensity: 0.52,
    }),
    routeZ.length,
  )
  for (let i = 0; i < route.count; i++) {
    const z = routeZ[i]
    const tread = z <= 0.202 ? 0 : Math.max(lawn, -0.01 * (Math.floor((z - 0.202) / 0.055) + 1))
    const size = (i >= 3 && i <= 6 ? 0.033 : 0.055) + 0.006 * Math.sin(i * 7.16)
    pose.position.set(1.98 + 0.086 * Math.sin(i * 1.87), tread + 0.0035, z)
    pose.scale.set(size, 0.031, size * 1.25)
    pose.rotation.set(0, 0.45 * Math.sin(i * 3.7), 0)
    pose.updateMatrix()
    route.setMatrixAt(i, pose.matrix)
  }
  root.add(route)

  // The paper lantern already hangs on this branch in the house model.
  const paper = new T.MeshStandardMaterial({
    color: 0xffdaad,
    emissive: 0xe9a650,
    emissiveIntensity: 0.62,
    roughness: 0.9,
  })
  oval(root, paper, [1.617, 2.077, 8.176], [0.17, 0.169, 0.17])

  // Rounded clusters fill the higher boughs, with an open lower silhouette
  // around the nest and a clear corridor for the magpie and the catapult.
  const boughs: Point[] = [
    [0.52, 2.71, 7.8],
    [0.85, 2.93, 8.63],
    [1.12, 3.19, 8.31],
    [1.52, 3.51, 8.75],
    [1.83, 3.23, 8.98],
    [2.13, 3.1, 8.47],
    [2.4, 3.04, 7.91],
    [3.06, 3.0, 8.01],
    [3.4, 2.79, 7.86],
  ]
  const foliageShape = new T.SphereGeometry(1, 7, 5)
  const leavesPerBough = 17
  const canopy = new T.InstancedMesh(foliageShape, material(0xffffff), boughs.length * leavesPerBough)
  const apples = new T.InstancedMesh(unitBall, material(0xd98e59, 0.58), boughs.length)
  const leafPalette = [0x63894d, 0x7f9c61, 0x89a48b, 0x557960, 0x9ba75e]
  for (const [bough, [x, y, z]] of boughs.entries()) {
    for (let i = 0; i < leavesPerBough; i++) {
      const a = i * 2.4 + bough
      const radius = Math.sqrt(i / leavesPerBough)
      const size = 0.1 + 0.048 * Math.sin(i * 3.4 + bough * 0.7) ** 2
      pose.position.set(
        x + 0.3 * Math.cos(a) * radius,
        y + 0.113 * Math.sin(i * 1.49),
        z + 0.27 * Math.sin(a) * radius,
      )
      pose.scale.set(size, size * 0.52, size * 0.8)
      pose.rotation.set(0.23 * Math.cos(a), a, 0.45 * Math.sin(a))
      pose.updateMatrix()
      const index = bough * leavesPerBough + i
      canopy.setMatrixAt(index, pose.matrix)
      canopy.setColorAt(index, new T.Color(leafPalette[(i + bough * 3) % leafPalette.length]))
    }
    pose.position.set(x + 0.188 * Math.sin(bough * 4), y - 0.12, z - 0.11)
    pose.scale.set(0.036, 0.035, 0.037)
    pose.rotation.set(0, bough, 0.22)
    pose.updateMatrix()
    apples.setMatrixAt(bough, pose.matrix)
  }
  root.add(canopy, apples)

  // Real small bodies and a single shared soft halo stay inexpensive on a
  // phone. Most hover off the path, away from the mouse's eye height.
  const fireflies: Point[] = [
    [1.79, 0.137, 0.81],
    [2.19, 0.19, 1.21],
    [1.78, 0.12, 1.66],
    [2.17, 0.146, 2.05],
    [1.82, 0.173, 2.46],
    [2.18, 0.17, 2.99],
    [1.71, 0.13, 3.41],
    [2.24, 0.16, 3.84],
    [1.48, 0.04, 4.33],
    [2.57, 0.15, 4.52],
    [1.32, 0.11, 5.07],
    [2.44, 0.17, 5.21],
    [2.92, 0.04, 5.43],
    [3.26, 0.14, 5.88],
    [1.49, 0.16, 5.9],
    [1.71, 0.21, 6.12],
    [2.77, 0.11, 6.36],
    [1.31, 0.24, 7.0],
    [0.91, 0.36, 7.37],
    [2.21, 0.44, 7.59],
    [1.53, 1.99, 8.16],
    [1.85, 2.25, 8.21],
    [2.39, 2.15, 8.24],
  ]
  const mote = new T.InstancedMesh(unitBall, new T.MeshBasicMaterial({ color: 0xffdf91 }), fireflies.length)
  const haloPixels = new Uint8Array(32 * 32 * 4)
  for (let i = 0; i < haloPixels.length; i += 4) {
    const x = (((i / 4) % 32) - 15.5) / 16
    const y = (Math.floor(i / 128) - 15.5) / 16
    haloPixels.set([255, 255, 255, 114 * Math.max(0, 1 - Math.hypot(x, y)) ** 2.4], i)
  }
  const haloTexture = new T.DataTexture(haloPixels, 32, 32)
  haloTexture.magFilter = T.LinearFilter
  haloTexture.needsUpdate = true
  const halo = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({
      map: haloTexture,
      color: 0xffb84a,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    fireflies.length,
  )
  for (const instances of [mote, halo]) {
    instances.frustumCulled = false
    instances.instanceMatrix.setUsage(T.DynamicDrawUsage)
    root.add(instances)
  }

  function flicker({ camera, time }: Frame) {
    for (const [i, [x, y, z]] of fireflies.entries()) {
      const t = time * (0.55 + (i % 5) * 0.07) + i * 1.956
      const pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(3.8 * t)) ** 2
      pose.position.set(x + 0.04 * Math.sin(t), y + 0.021 * Math.cos(t * 1.4), z + 0.055 * Math.cos(t))
      pose.quaternion.identity()
      pose.scale.setScalar((i < 8 ? 0.008 : 0.011) * pulse)
      pose.updateMatrix()
      mote.setMatrixAt(i, pose.matrix)
      pose.quaternion.copy(camera.quaternion)
      pose.scale.setScalar(0.052 + 0.079 * pulse)
      pose.updateMatrix()
      halo.setMatrixAt(i, pose.matrix)
    }
    mote.instanceMatrix.needsUpdate = halo.instanceMatrix.needsUpdate = true
  }

  const bendAt = group(root, [1.815, lawn, 6.22])
  const lupin = material(0xc569a6)
  oval(bendAt, leafGreen, [0, 0.078, 0], [0.007, 0.084, 0.007]).rotation.z = -0.14
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4
    oval(
      bendAt,
      lupin,
      [Math.sin(a) * 0.016 + 0.018, 0.132 + i * 0.014, Math.cos(a) * 0.016],
      [0.025 - i * 0.0016, 0.013, 0.026 - i * 0.0016],
    )
  }
  for (const yaw of [-2.3, 0.7, 2.1]) {
    const leaf = oval(bendAt, leafGreen, [0, 0.061, 0], [0.022, 0.007, 0.085])
    leaf.position.x = Math.sin(yaw) * 0.06
    leaf.position.z = Math.cos(yaw) * 0.06
    leaf.rotation.set(-0.38, yaw, 0, 'YXZ')
  }

  const sabre = group(root)
  oval(sabre, silver, [0, 0.068, 0], [0.01, 0.066, 0.0035]).rotation.z = -0.12
  oval(sabre, ivory, [0.006, 0.082, 0.0025], [0.0023, 0.045, 0.0014]).rotation.z = -0.12
  oval(sabre, gold, [0, 0.009, 0], [0.029, 0.006, 0.007])
  oval(sabre, ruby, [0, -0.01, 0], [0.007, 0.02, 0.007])
  oval(sabre, bronze, [0, -0.03, 0], [0.009, 0.007, 0.008])
  const sunPatch = oval(
    root,
    new T.MeshBasicMaterial({ color: 0xbebe55, transparent: true, opacity: 0.29, depthWrite: false }),
    [sunlightAt[0], lawn + 0.004, sunlightAt[2]],
    [0.265, 0.002, 0.232],
  )
  const sunRing = torus(root, gold, 0.186, 0.003, [sunlightAt[0], lawn + 0.01, sunlightAt[2]])
  sunRing.rotation.x = -Math.PI / 2

  const ladybird = group(root)
  const ladybirdAt: Point = [1.73, lawn, 5.24]
  oval(ladybird, dark, [0, 0.006, 0], [0.013, 0.007, 0.018])
  oval(ladybird, ruby, [0, 0.013, 0.004], [0.014, 0.01, 0.017])
  oval(ladybird, dark, [0, 0.007, -0.016], [0.008, 0.007, 0.008])
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const z = -0.005 + 0.0085 * i
      oval(ladybird, dark, [side * (0.004 + i * 0.0018), 0.02 - 0.0014 * i, z], [0.0028, 0.0015, 0.0029])
      twig(ladybird, dark, [side * 0.005, 0.005, z], [side * 0.017, 0.001, z - 0.005], 0.0009)
    }
  }

  // The built house already has an apple tree branch running under the nest.
  // Collision follows the accessible portion of the bowl in three strips.
  const nest = group(root, [2.65, deck, 8.16])
  collidable(2.65, deck, 8.16, 0.67, 0.085, 0.33)
  collidable(2.65, deck, 7.933, 0.49, 0.085, 0.13)
  collidable(2.65, deck, 8.387, 0.49, 0.085, 0.13)
  oval(nest, bark, [0, -0.083, 0], [0.39, 0.104, 0.325])
  oval(nest, moss, [0, -0.021, 0], [0.328, 0.023, 0.273])

  // Broad branch rests and three short rope ladders make the climb a second
  // way into the nest. Each climb line clears the board it leads onto.
  const rests = [
    { x: 3.05, y: 0.49, z: 8.144, w: 0.22, d: 0.31, line: 3.2, lower: lawn, grip: 8.105 },
    { x: 2.759, y: 1.075, z: 8.39, w: 0.184, d: 0.37, line: 2.9, lower: 0.49, grip: 8.247 },
    { x: 2.738, y: deck, z: 8.485, w: 0.236, d: 0.145, line: 2.91, lower: 1.075, grip: 8.473 },
  ]
  const rungWood = material(0xd0a16a)
  const rungSpacing = 0.056
  const rungs = new T.InstancedMesh(
    unitTwig,
    rungWood,
    rests.reduce((count, rest) => count + Math.ceil((rest.y - rest.lower) / rungSpacing), 0),
  )
  let rungIndex = 0
  for (const { x, y, z, w, d, line, lower, grip } of rests) {
    collidable(x, y, z, w, 0.057, d)
    oval(root, bark, [x, y - 0.034, z], [w * 0.59, 0.034, d * 0.56])
    oval(root, moss, [x, y - 0.01, z], [w * 0.49, 0.012, d * 0.48])
    twig(root, bark, [x - 0.53, y - 0.2, z + 0.073], [x + w * 0.3, y - 0.059, z], 0.033)
    const ropeX = line - 0.019
    const firstRung = lower + 0.045
    const rungRadius = 0.006
    ladders.push({
      x0: line - 0.095,
      x1: line + 0.13,
      y0: lower,
      y1: y,
      z0: grip - 0.07,
      z1: grip + 0.07,
      climbX: line,
      climbZ: grip,
      exitX: x + w * 0.12,
      rungs: { x: ropeX, z: grip, firstY: firstRung, spacing: rungSpacing, radius: rungRadius },
    })
    for (const side of [-1, 1]) {
      const ropeZ = grip + side * 0.074
      twig(root, twine, [ropeX, lower + 0.009, ropeZ], [ropeX, y + 0.024, ropeZ], 0.004)
      twig(root, twine, [ropeX, y + 0.024, ropeZ], [x + 0.03, y + 0.013, ropeZ], 0.004)
    }
    for (let height = firstRung; height < y - 0.011; height += rungSpacing) {
      align(pose, [ropeX, height, grip - 0.079], [ropeX, height, grip + 0.079], rungRadius)
      pose.updateMatrix()
      rungs.setMatrixAt(rungIndex++, pose.matrix)
    }
  }
  rungs.count = rungIndex
  root.add(rungs)

  const launcher = group(root, springAt)
  const launcherYaw = aim(nestEntry[0] - springAt[0], nestEntry[2] - springAt[2])
  launcher.rotation.y = launcherYaw
  oval(launcher, bark, [0, 0.014, 0], [0.141, 0.021, 0.187])
  for (const side of [-1, 1]) {
    twig(launcher, twine, [side * 0.1, 0.007, -0.155], [side * 0.11, 0.027, 0.16], 0.016)
    twig(launcher, bronze, [side * 0.079, 0.022, 0.052], [side * 0.027, 0.124, 0.01], 0.009)
  }
  const arm = group(launcher, [0, 0.085, 0.023])
  oval(arm, twine, [0, 0, 0.043], [0.078, 0.009, 0.149])
  oval(arm, bronze, [0, 0.014, 0.131], [0.072, 0.022, 0.068])
  oval(arm, ruby, [0, 0.024, 0.133], [0.062, 0.018, 0.059])
  const pivot = torus(launcher, silver, 0.023, 0.006, [0.049, 0.082, 0.023])
  pivot.rotation.y = Math.PI / 2
  const springWire = new T.CatmullRomCurve3(
    Array.from({ length: 64 }, (_, i) => {
      const t = i / 63
      return new T.Vector3(0.034 * Math.cos(5 * tau * t), t, 0.034 * Math.sin(5 * tau * t))
    }),
  )
  const coil = shape(
    launcher,
    new T.TubeGeometry(springWire, 64, 0.004, 5),
    silver,
    [0, 0.029, 0.118],
    [1, 0.089, 1],
  )
  const weave = new T.InstancedMesh(unitTwig, bark, 140)
  for (let i = 0; i < weave.count; i++) {
    const a = (i / weave.count) * tau * 5
    const radius = 0.96 + 0.07 * Math.sin(i * 2)
    const end = a + 0.35 + random() * 0.25
    const y = -0.092 + 0.034 * Math.sin(0.08 * i) + random() * 0.095
    align(
      pose,
      [0.369 * radius * Math.cos(a), y, 0.32 * radius * Math.sin(a)],
      [0.38 * radius * Math.cos(end), y + (random() - 0.28) * 0.092, 0.322 * radius * Math.sin(end)],
      0.004 + random() * 0.006,
    )
    pose.updateMatrix()
    weave.setMatrixAt(i, pose.matrix)
    weave.setColorAt(i, new T.Color([0xc28954, 0xf9ca92, 0xffdc9e, 0x999146][i % 4]))
  }
  nest.add(weave)

  const spoon = group(root, [spoonAt[0], deck + 0.014, spoonAt[2]])
  spoon.rotation.y = -0.77
  oval(spoon, silver, [0, 0, -0.004], [0.014, 0.005, 0.078])
  oval(spoon, silver, [0, 0.001, 0.095], [0.034, 0.009, 0.051])
  oval(spoon, material(0x7493a3, 0.23, 0.43), [0, 0.008, 0.1], [0.027, 0.003, 0.041])
  oval(spoon, ivory, [-0.019, 0.01, 0.109], [0.003, 0.0013, 0.023]).rotation.y = -0.27

  const coin = torus(nest, bronze, 0.03, 0.005, [0.197, 0.008, -0.106])
  coin.rotation.x = Math.PI / 2
  oval(nest, gold, [0.197, 0.005, -0.106], [0.028, 0.004, 0.028])
  const latch = torus(nest, silver, 0.027, 0.006, [0.256, 0.027, 0.019])
  latch.rotation.set(-1.05, 0.12, 0.45)
  oval(nest, material(0x5588ac, 0.23, 0.13), [0.178, 0.025, 0.004], [0.025, 0.025, 0.025])
  oval(nest, ivory, [0.168, 0.04, -0.009], [0.006, 0.004, 0.004])
  const button = oval(nest, ruby, [-0.052, 0.005, 0.191], [0.036, 0.008, 0.034])
  for (const x of [-0.063, -0.041]) oval(nest, bark, [x, 0.011, 0.19], [0.004, 0.002, 0.004])

  const cradle = group(root, [cradleAt[0], deck, cradleAt[2]])
  cradle.rotation.y = 0.35
  for (const x of [-0.051, 0.051]) {
    const runner = oval(cradle, bronze, [x, 0.014, 0], [0.012, 0.015, 0.074])
    runner.rotation.z = -0.14
    oval(cradle, twine, [x, 0.044, 0], [0.011, 0.03, 0.059])
  }
  oval(cradle, gold, [0, 0.043, 0], [0.062, 0.027, 0.066])
  oval(cradle, cloth, [0, 0.062, 0.004], [0.049, 0.016, 0.057])
  const infant = group(cradle, [0, 0.066, 0])
  oval(infant, cloth, [0.001, 0.005, 0.017], [0.026, 0.015, 0.035])
  oval(infant, silver, [0, 0.014, -0.023], [0.021, 0.018, 0.021])
  oval(infant, bronze, [0, 0.017, -0.024], [0.018, 0.008, 0.018])
  for (const x of [-0.007, 0.007]) oval(infant, dark, [x, 0.029, -0.021], [0.0035, 0.001, 0.0019])
  oval(infant, ruby, [-0.018, 0.018, 0.008], [0.011, 0.003, 0.014])

  const note = group(root)
  oval(note, glow, [0, 0, 0], [0.013, 0.009, 0.006]).rotation.z = 0.3
  twig(note, glow, [0.009, 0, 0], [0.009, 0.044, 0], 0.0026)
  const flag = oval(note, glow, [0.021, 0.036, 0], [0.014, 0.005, 0.0035])
  flag.rotation.z = -0.45

  const bird = group(root)
  const shadow = shape(
    root,
    new T.CircleGeometry(1, 24),
    new T.MeshBasicMaterial({ color: 0x182219, opacity: 0.13, transparent: true, depthWrite: false }),
    [0, lawn + 0.008, 0],
    [0.162, 0.118, 1],
  )
  const mantle = group(bird)
  oval(mantle, plumage, [0, 0.012, 0.014], [0.07, 0.077, 0.109]).rotation.x = -0.16
  oval(mantle, ivory, [0, -0.031, 0.02], [0.064, 0.046, 0.08])
  const head = group(mantle, [0, 0.055, -0.073])
  oval(head, plumage, [0, -0.012, 0.002], [0.052, 0.057, 0.052])
  const beak = shape(head, cone, dark, [0, 0, -0.064], [0.017, 0.064, 0.012])
  beak.rotation.x = -Math.PI / 2
  for (const side of [-1, 1]) {
    oval(head, iris, [side * 0.046, 0.007, -0.017], [0.008, 0.0105, 0.012])
    oval(head, dark, [side * 0.052, 0.008, -0.019], [0.005, 0.0068, 0.0072])
    oval(head, ivory, [side * 0.055, 0.011, -0.022], [0.002, 0.0028, 0.0028])
  }
  const tail = group(mantle, [0, 0.025, 0.082])
  for (let i = -2; i <= 2; i++) {
    const feather = oval(
      tail,
      i % 2 ? blue : green,
      [i * 0.011, -0.01, 0.11],
      [0.012, 0.005, 0.163 - 0.016 * Math.abs(i)],
    )
    feather.rotation.y = i * 0.09
  }
  const wings = [-1, 1].map((side) => {
    const shoulder = group(mantle, [side * 0.047, 0.027, -0.005])
    oval(shoulder, ivory, [side * 0.042, 0, 0], [0.058, 0.026, 0.062]).rotation.y = -side * 0.3
    const tips = group(shoulder, [side * 0.066, 0, 0.012])
    oval(tips, blue, [side * 0.055, 0, 0.023], [0.089, 0.013, 0.056]).rotation.y = -side * 0.31
    for (let i = 0; i < 5; i++) {
      const feather = oval(
        tips,
        i % 2 ? plumage : green,
        [side * (0.092 + 0.011 * i), -0.008, 0.056 - i * 0.02],
        [0.085 - 0.004 * i, 0.0055, 0.011],
      )
      feather.rotation.y = side * (0.084 - 0.13 * i)
      if (i > 0)
        oval(
          tips,
          ivory,
          [side * (0.066 + 0.011 * i), 0, 0.054 - i * 0.019],
          [0.031, 0.0066, 0.008],
        ).rotation.y = feather.rotation.y
    }
    return { shoulder, tips, side }
  })
  const feet = [-1, 1].map((side) => {
    const foot = group(mantle, [side * 0.028, -0.053, 0.024])
    twig(foot, dark, [0, 0, 0], [0, -0.048, -0.002], 0.005)
    for (const x of [-0.011, 0, 0.011]) twig(foot, dark, [0, -0.048, -0.002], [x, -0.054, -0.027], 0.0034)
    return foot
  })
  const perch: Point = [2.979, deck + 0.145, 8.36]
  twig(root, bark, [2.898, deck - 0.092, 8.448], [3.071, deck + 0.017, 8.333], 0.034)

  const yawDifference = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b))
  const distance = (frame: Frame, point: Point) =>
    Math.hypot(frame.player.x - point[0], frame.player.z - point[2])
  const reachable = (frame: Frame, point: Point, radius: number) =>
    distance(frame, point) <= radius && Math.abs(frame.player.y - point[1]) < 0.087
  const trail: Point = [1.98, lawn, 4.08]
  const crossing: Point = [1.98, lawn, 5.19]
  const poseAt = (frame: Frame, p: T.Vector3, yaw: number, pitch: number): Spawn => [
    p.x,
    p.y,
    p.z,
    frame.camera.rotation.y + yawDifference(yaw, frame.camera.rotation.y) * 0.065,
    pitch,
  ]
  const approachTime = 1.42
  const rideTime = 3.44
  const springFlightTime = 1.67
  const seat = new T.Vector3(springAt[0], lawn + 0.053, springAt[2])
  const carry = new T.Vector3()
  const forward = new T.Vector3()
  const oldPosition = new T.Vector3()
  let swoop:
    { start: number; approach: T.CatmullRomCurve3; lift: T.CatmullRomCurve3; lastFlap: number } | undefined
  let catapult: { loaded: number; released?: number } | undefined
  let ladybirdStart: number | undefined
  let lastSplash = -Infinity

  function birdAt(x: number, y: number, z: number, yaw: number, time: number, effort: number, turn = 0) {
    bird.position.set(x, y, z)
    bird.rotation.set(0, yaw, turn, 'YXZ')
    shadow.position.set(x, lawn + 0.008, z)
    shadow.rotation.set(-Math.PI / 2, 0, yaw, 'YXZ')
    shadow.material.opacity = 0.16 / (1 + Math.max(0, y - lawn) * 0.9)
    head.rotation.x = Math.sin(time * 5.7) * (0.14 - 0.11 * effort)
    head.rotation.y = Math.sin(time * 2.46) * (1 - effort) * 0.27
    tail.rotation.x = -0.17 + effort * 0.37 + Math.sin(time * 11.2) * effort * 0.075
    for (const { shoulder, tips, side } of wings) {
      shoulder.rotation.z = side * ((Math.sin(time * 26) * 0.57 + 0.07) * effort - 1.24 * (1 - effort))
      shoulder.rotation.y = side * (0.2 + 0.92 * (1 - effort))
      tips.rotation.z = -side * Math.cos(time * 26 - 0.8) * 0.36 * effort
    }
    for (const foot of feet) foot.rotation.x = effort * 1.35
  }

  function launch(frame: Frame) {
    const x = frame.player.x,
      y = frame.player.y,
      z = frame.player.z
    const vector = (point: Point) => new T.Vector3(...point)
    const lift = new T.CatmullRomCurve3(
      (
        [
          [x, y, z],
          [x - 0.08, y + 0.22, z - 0.27],
          [x + 0.34, y + 0.44, z - 0.18],
          [3.53, 0.86, 7.62],
          [3.6, 1.58, 8.18],
          [3.07, 1.959, 8.58],
          [2.63, 1.914, 8.41],
          [nestEntry[0], deck, nestEntry[2]],
        ] satisfies Point[]
      ).map(vector),
    )
    lift.getTangentAt(0, forward)
    const atBeak = new T.Vector3(x - forward.x * 0.151, y + 0.193, z - forward.z * 0.151)
    swoop = {
      start: frame.time,
      lastFlap: -1,
      approach: new T.CatmullRomCurve3([
        bird.position.clone(),
        vector([3.45, 0.92, z + 1.02]),
        atBeak.clone().sub(forward.clone().multiplyScalar(0.33)),
        atBeak,
      ]),
      lift,
    }
    audio.piano(84)
    audio.piano(91, 0.14)
  }

  function moveStream(frame: Frame) {
    const { player, time } = frame
    const streamX = shore.hi - shore.lo
    for (let i = 0; i < eddies.length; i++) {
      const { start, side, length } = eddies[i]
      const u = (start + time * (0.13 + (i % 3) * 0.028)) % 1
      const x = shore.lo + streamX * u
      pose.position.set(x, waterHeight + 0.0011, streamZ(x) + side * 0.25 * Math.sin(Math.PI * u))
      pose.rotation.set(0, -0.15 - Math.cos((x - 1) * 2.1) * 0.2, 0)
      pose.scale.set(length, 0.0007, 0.0015 + length * 0.12)
      pose.updateMatrix()
      foam.setMatrixAt(i, pose.matrix)
    }
    foam.instanceMatrix.needsUpdate = true
    for (let i = 0; i < blades.length; i++) {
      const { x, z, height, yaw, width } = blades[i]
      const dx = player.x - x,
        dz = player.z - z
      const bend = (1 - clamp(Math.hypot(dx, dz) / 0.18)) * (Math.abs(player.y - lawn) < 0.1 ? 0.95 : 0)
      pose.position.set(x, lawn, z)
      pose.rotation.set(
        0.055 * Math.sin(time * 2.58 + 4 * x) - bend,
        bend > 0 ? Math.atan2(-dx, -dz) : yaw,
        0,
        'YXZ',
      )
      pose.scale.set(width, height, height * 0.34)
      pose.updateMatrix()
      grass.setMatrixAt(i, pose.matrix)
    }
    grass.instanceMatrix.needsUpdate = true

    const offset =
      streamWidth * (0.23 + 0.77 * Math.sin(Math.PI * clamp((player.x - shore.lo) / streamX)) ** 0.37)
    if (
      player.grounded &&
      player.y < waterHeight &&
      player.x > shore.lo &&
      player.x < shore.hi &&
      Math.abs(player.z - streamZ(player.x)) < offset - 0.03
    ) {
      if (!frame.jump) {
        player.step(frame.dt * 0.54, -Math.PI / 2, {
          forward: 1,
          right: 0,
          jump: false,
          sprint: false,
          crouch: player.crouched,
        })
      }
      if (time - lastSplash > 0.59) {
        audio.play('climb')
        lastSplash = time
      }
    }
  }

  return {
    steps: 4,
    spawn: (step) => {
      if (step >= 2) return nestEntry
      if (step === 1) return [sabreAt[0], lawn, sabreAt[2], aim(0.93, 0.71), 0]
      return entrance
    },
    update(frame) {
      const { player, step, time } = frame
      flicker(frame)
      moveStream(frame)
      const beetleTravel = ladybirdStart === undefined ? 0 : smooth((time - ladybirdStart) / 2.05)
      const beetleZ = ladybirdAt[2] + beetleTravel * 0.82
      ladybird.position.set(
        ladybirdAt[0] + 0.056 * Math.sin(beetleTravel * tau),
        lawn + 0.007 * Math.sin(beetleTravel * tau * 7) ** 2,
        beetleZ,
      )
      ladybird.rotation.y = Math.PI + 0.4 * Math.sin(beetleTravel * tau) + 0.07 * Math.sin(time * 5)
      spoon.rotation.z = Math.sin(time * 3.4) * 0.13 * Number(step === 2)
      button.rotation.y = Math.sin(time * 1.7) * 0.12
      cradle.rotation.z = Math.sin(time * 2.7) * 0.065
      infant.scale.y = 1 + 0.055 * Math.sin(time * 3.2)
      note.position.set(cradleAt[0] + 0.01, deck + 0.164 + 0.01 * Math.sin(time * 3), cradleAt[2])
      note.rotation.y = 0.6 * Math.sin(time * 1.6)
      noteSpark.position.copy(note.position).addScalar(0.03)
      noteSpark.quaternion.copy(frame.camera.quaternion)
      noteSpark.scale.setScalar(0.007 + 0.006 * Math.sin(time * 4) ** 2)
      sunRing.visible = sunPatch.visible = step === 1 && !swoop
      sabre.visible = step === 0 || (!!swoop && time - swoop.start < approachTime)
      sabreSpark.visible = sabre.visible
      if (sabre.visible) {
        if (swoop) {
          swoop.lift.getPoint(0, carry)
          sabre.position.set(carry.x + 0.024, carry.y + 0.092, carry.z + 0.035)
          sabre.rotation.set(0.15, 0, -0.18)
        } else {
          sabre.position.set(sabreAt[0], lawn + 0.026, sabreAt[2])
          sabre.rotation.set(-1.29, -0.48, 0.49)
        }
        sabreSpark.position.copy(sabre.position)
        sabreSpark.position.y += swoop ? 0.112 : 0.025
        sabreSpark.position.z += swoop ? 0.023 : -0.07
        sabreSpark.quaternion.copy(frame.camera.quaternion)
        sabreSpark.scale.setScalar(0.01 + (swoop ? 0.038 : 0.018) * Math.sin(time * 4.8) ** 6)
      }

      if (step >= 2) {
        swoop = undefined
        catapult = undefined
        birdAt(...perch, 1.18, time, 0)
        if (player.y < deck - 0.42) {
          return { hint: tr('Skjæra hjelper deg opp igjen.', 'The magpie helps you back up.'), warp: nestEntry }
        }
        const spoonStep = step === 2
        const goal = spoonStep ? spoonAt : cradleAt
        const hint = spoonStep ? tr('Se hva skjæra har samlet i reiret.', 'See what the magpie has collected in the nest.') : tr('Finn vugga under den gylne tonen.', 'Find the cradle beneath the golden note.')
        const prompt = reachable(frame, goal, spoonStep ? 0.12 : 0.15)
          ? spoonStep
            ? tr('Undersøk teskjea', 'Examine the teaspoon')
            : tr('Løft vugga forsiktig', 'Lift the cradle gently')
          : undefined
        if (prompt && frame.action) {
          if (spoonStep) {
            audio.play('pickup')
            return {
              hint,
              goal,
              next: 3,
              usedAction: true,
              message: tr(
                'En helt vanlig teskje. Piratene ville kalt den en spade.',
                'An ordinary teaspoon. The pirates would call it a shovel.',
              ),
            }
          }
          audio.piano(79)
          audio.piano(84, 0.16)
          return {
            hint,
            goal,
            done: true,
            usedAction: true,
            message: tr(
              'En bitteliten blikkvakt sover. Over vugga svever den siste tonen.',
              'A tiny tin guard is asleep. The final note floats above the cradle.',
            ),
          }
        }
        return { hint, goal, prompt }
      }

      if (step === 1 && swoop) {
        const age = time - swoop.start
        const beat = Math.floor(age * 4.2)
        if (beat > swoop.lastFlap && age > 0.68) {
          audio.play('climb')
          swoop.lastFlap = beat
        }
        if (age < approachTime) {
          const u = clamp(age / approachTime)
          swoop.approach.getPoint(u, carry)
          swoop.approach.getTangent(u, forward)
          birdAt(carry.x, carry.y, carry.z, aim(forward.x, forward.z), time, 0.42 + 0.58 * u, -u * 0.16)
          swoop.lift.getPoint(0, oldPosition)
          return {
            hint: tr('Der kommer skjæra!', 'Here comes the magpie!'),
            lock: true,
            hideHands: true,
            warp: poseAt(frame, oldPosition, Math.PI, T.MathUtils.lerp(frame.camera.rotation.x, 0.22, 0.065)),
          }
        }
        const u = clamp((age - approachTime) / rideTime)
        const t = T.MathUtils.lerp(u, smooth(u), 0.6)
        swoop.lift.getPointAt(t, carry)
        swoop.lift.getTangentAt(t, forward)
        const yaw = aim(forward.x, forward.z)
        birdAt(
          carry.x - forward.x * 0.151,
          carry.y + 0.193,
          carry.z - forward.z * 0.151,
          yaw,
          time,
          0.66 + 0.34 * Math.sin(u * Math.PI),
          -0.3 * Math.sin(u * tau),
        )
        if (u === 1) {
          swoop = undefined
          audio.play('land')
          return { hint: tr('Trygt i reiret.', 'Safe in the nest.'), next: 2, warp: nestEntry }
        }
        return {
          hint: tr('Hold godt fast! Skjæra flyr mot epletreet.', 'Hold tight! The magpie is flying to the apple tree.'),
          lock: true,
          hideHands: true,
          warp: poseAt(frame, carry, yaw, T.MathUtils.lerp(frame.camera.rotation.x, -0.13, 0.035)),
        }
      }

      const orbit = time * 0.68
      birdAt(
        2.89 + 0.86 * Math.cos(orbit),
        1.54 + 0.365 * Math.sin(orbit * 1.4),
        7.43 + 0.81 * Math.sin(orbit),
        aim(-0.86 * Math.sin(orbit), 0.81 * Math.cos(orbit)),
        time,
        0.47 + Math.max(0, Math.sin(orbit + 0.9)) * 0.53,
        0.28,
      )

      if (catapult) {
        if (catapult.released === undefined) {
          const load = smooth((time - catapult.loaded) / 0.49)
          arm.rotation.x = -0.2 + 0.49 * load
          coil.scale.y = 0.089 - 0.045 * load
          const prompt = load === 1 ? tr('Slipp strikken', 'Release the rubber band') : undefined
          if (prompt && frame.action) {
            catapult.released = time
            audio.play('fire')
          }
          return {
            hint: tr(
              'Strikken spennes. Katapulten peker mot reiret.',
              'The rubber band pulls taut. The catapult aims at the nest.',
            ),
            prompt,
            lock: true,
            hideHands: true,
            usedAction: !!prompt && frame.action,
            warp: poseAt(frame, seat, launcherYaw, T.MathUtils.lerp(frame.camera.rotation.x, 0.33, 0.07)),
          }
        }
        const t = clamp((time - catapult.released) / springFlightTime)
        const rebound = Math.cos(t * 26) * Math.exp(-t * 12)
        arm.rotation.x = -0.24 + 0.53 * rebound
        coil.scale.y = 0.089 - 0.045 * rebound
        carry.set(
          T.MathUtils.lerp(seat.x, nestEntry[0], t),
          T.MathUtils.lerp(seat.y, deck, t) + 5.65 * t * (1 - t),
          T.MathUtils.lerp(seat.z, nestEntry[2], t),
        )
        if (t === 1) {
          catapult = undefined
          audio.play('land')
          return { hint: tr(
            'Katapulten traff! Du er i reiret.',
            'The catapult hit its mark! You’re in the nest.',
          ), next: 2, warp: nestEntry }
        }
        return {
          hint: tr('Over greinene og rett i reiret.', 'Over the branches and straight into the nest.'),
          lock: true,
          hideHands: true,
          warp: poseAt(frame, carry, launcherYaw, T.MathUtils.lerp(frame.camera.rotation.x, -0.15, 0.038)),
        }
      }
      if (player.y >= deck - 0.01 && player.grounded && Math.hypot(player.x - 2.65, player.z - 8.16) < 0.51) {
        audio.play('collect')
        return { hint: tr('Helt opp på egen labb!', 'You made it up on your own!'), next: 2 }
      }
      if (player.y > 0.27 && player.z > 7.83) {
        const goal: Point = player.y < 0.51 ? [2.96, 0.49, 8.247] : [2.84, 1.075, 8.473]
        return { hint: tr('Følg taustigene fra grein til grein.', 'Follow the rope ladders from branch to branch.'), goal }
      }
      const nearSpring = distance(frame, springAt) < 0.47
      const nearLadder = distance(frame, firstRung) < 0.58
      if (reachable(frame, springAt, 0.195)) {
        if (frame.action) {
          catapult = { loaded: time }
          audio.play('click')
          return { hint: tr(
            'Du setter deg i katapulten.',
            'You climb into the catapult.',
          ), lock: true, hideHands: true, usedAction: true }
        }
        return { hint: tr('Katapulten peker mot reiret.', 'The catapult points toward the nest.'), goal: springAt, prompt: tr('Sett deg i strikkatapulten', 'Climb into the catapult') }
      }
      if (nearLadder) {
        return { hint: tr(
          'Gå mot taustigen og klatre fra grein til grein.',
          'Go to the rope ladder and climb from branch to branch.',
        ), goal: firstRung }
      }
      if (step === 1) {
        const hint = tr(
          'Prøv solflekken, strikkatapulten eller taustigene ved epletreet.',
          'Try the sunny patch, the catapult, or the rope ladders by the apple tree.',
        )
        const goal = nearSpring ? springAt : sunlightAt
        const prompt = reachable(frame, sunlightAt, 0.23) ? tr('Hold sabelen opp mot sola', 'Hold the sword up to the sun') : undefined
        if (prompt && frame.action) {
          launch(frame)
          return {
            hint,
            lock: true,
            hideHands: true,
            usedAction: true,
            message: tr(
              'Sabelen blinker. Vingeslagene kommer nærmere!',
              'The sword flashes. The beating wings are getting closer!',
            ),
          }
        }
        return { hint, goal, prompt }
      }

      swoop = undefined
      const goal = player.z < 3.89 ? trail : player.z < 5.12 ? crossing : nearSpring ? springAt : sabreAt
      const hint =
        player.z < 3.89
          ? tr('Følg bladene gjennom terrassedøra og ut på plenen.', 'Follow the leaves through the patio door onto the lawn.')
          : nearSpring
            ? tr('Katapulten kan skyte deg opp til reiret.', 'The catapult can launch you up to the nest.')
            : tr(
              'Hopp over bekken på steinene. Det blinker ved blomsten på den andre siden.',
              'Jump across the stream on the stones. Something glints by the flower on the other side.',
            )
      if (ladybirdStart === undefined && reachable(frame, ladybirdAt, 0.148)) {
        if (frame.action) {
          ladybirdStart = time
          audio.piano(91)
          return { hint, goal, usedAction: true, message: tr('Marihøna viser veien over bekken.', 'The ladybug shows you the way across the stream.') }
        }
        return { hint, goal, prompt: tr('Følg marihøna', 'Follow the ladybug') }
      }
      const prompt = reachable(frame, sabreAt, 0.155) ? tr('Plukk opp sabelen', 'Pick up the sword') : undefined
      if (prompt && frame.action) {
        audio.play('pickup')
        return {
          hint,
          goal,
          next: 1,
          usedAction: true,
          message: tr(
            'En blank lekesabel! Kanskje skjæra legger merke til den.',
            'A shiny toy sword! Maybe the magpie will notice it.',
          ),
        }
      }
      return { hint, goal, prompt }
    },
  }
}
