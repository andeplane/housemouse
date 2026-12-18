import { tr } from './i18n.ts'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Beat, ChapterFactory, Spawn } from './chapter.ts'
import { entryYaw, start, type Point } from './map.ts'

const tapReach: Point = [2.865, 0.914, -6.48]
const ladleReach: Point = [2.77, 0.914, -6.985]
const tapeReach: Point = [2.863, 0.914, -7.57]
const drawerReach: Point = [3.67, 0.09, -7.47]
const rebound: Point = [3.56, 0.012, -7.18]
const startLine: Point = [2.944, 0.918, -7.57]
const endLine: Point = [3.38, 0.046, -7.94]
const bounceLanding: Point = [3.31, 0, -6.99]
const { clamp, lerp, smoothstep } = T.MathUtils

export const kitchen: ChapterFactory = ({ root, solids, audio }) => {
  const metal = new T.MeshStandardMaterial({ color: 0xc7d7d5, roughness: 0.3, metalness: 0.65 })
  const maple = new T.MeshStandardMaterial({ color: 0xc89058, roughness: 0.57 })
  const dark = new T.MeshStandardMaterial({ color: 0x514043, roughness: 0.57 })
  const enamel = new T.MeshStandardMaterial({ color: 0xe8ded2, roughness: 0.36 })
  const teal = new T.MeshStandardMaterial({ color: 0x3b9e95, roughness: 0.5 })
  const red = new T.MeshStandardMaterial({ color: 0xca5f41, roughness: 0.68 })
  const tape = new T.MeshStandardMaterial({ color: 0xf4bc58, roughness: 0.47, side: T.DoubleSide })
  const rubber = new T.MeshStandardMaterial({ color: 0xc972aa, roughness: 0.72 })
  const water = new T.MeshStandardMaterial({
    color: 0xa1eced,
    emissive: 0x276481,
    emissiveIntensity: 0.36,
    transparent: true,
    opacity: 0.63,
    roughness: 0.17,
    depthWrite: false,
  })
  const part = new T.Object3D()

  function shape(parent: T.Group, geometry: T.BufferGeometry, material: T.Material, at: Point) {
    const mesh = new T.Mesh(geometry, material)
    mesh.position.set(...at)
    parent.add(mesh)
    return mesh
  }
  function block(parent: T.Group, material: T.Material, size: Point, at: Point, radius = 0.002) {
    return shape(parent, new RoundedBoxGeometry(...size, 1, radius), material, at)
  }
  function group(name: string, at: Point) {
    const object = new T.Group()
    object.name = name
    object.position.set(...at)
    root.add(object)
    return object
  }
  function ring(parent: T.Group, material: T.Material, radius: number, thickness: number, at: Point) {
    return shape(parent, new T.TorusGeometry(radius, thickness, 6, 24), material, at)
  }
  function bounds(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
    const solid = { x0, x1, y0, y1, z0, z1 }
    solids.push(solid)
    return solid
  }

  const lever = group('Tap lever', [2.888, 0.929, -6.48])
  block(lever, metal, [0.045, 0.016, 0.053], [0, 0, 0])
  const grip = block(lever, teal, [0.025, 0.028, 0.049], [0.021, 0.021, 0], 0.008)
  const stream = group('Tap water', [2.555, 1.105, -6.6])
  const column = shape(stream, new T.CylinderGeometry(0.008, 0.011, 0.353, 10), water, [0, -0.178, 0])
  const droplets = new T.InstancedMesh(new T.SphereGeometry(1, 6, 4), water, 16)
  droplets.frustumCulled = false
  stream.add(droplets)
  const splashes = [
    ring(stream, water, 0.025, 0.0016, [0, -0.361, 0]),
    ring(stream, water, 0.039, 0.0014, [0, -0.362, 0]),
  ]
  for (const ripple of splashes) ripple.rotation.x = -Math.PI / 2
  stream.visible = false
  let tapOn = false

  const ladle = group('Ladle bridge', [2.69, 0.919, -6.925])
  ladle.rotation.x = -1.3
  block(ladle, maple, [0.081, 0.015, 0.458], [0, 0, 0.227], 0.007)
  const spoon = shape(ladle, new T.SphereGeometry(1, 16, 8), maple, [0, -0.002, 0.515])
  spoon.scale.set(0.071, 0.01, 0.09)
  const hollow = shape(ladle, new T.SphereGeometry(1, 12, 6), dark, [0, 0.003, 0.522])
  hollow.scale.set(0.051, 0.006, 0.062)
  for (const z of [0.062, 0.096, 0.13]) block(ladle, teal, [0.083, 0.018, 0.011], [0, 0, z])
  const bridge = bounds(2.65, 2.73, -1, -1, -6.925, -6.339)
  let bridgeOpen = false
  let bridgeAngle = 0

  const drawer = group('Pull-out drawer', [3.88, 0, -7.47])
  block(drawer, enamel, [0.032, 0.065, 0.305], [0, 0.1455, 0], 0.006)
  block(drawer, metal, [0.027, 0.021, 0.133], [-0.026, 0.159, 0], 0.006)
  block(drawer, maple, [0.305, 0.015, 0.294], [0.146, 0.1575, 0])
  for (const z of [-0.144, 0.144]) block(drawer, enamel, [0.287, 0.045, 0.009], [0.153, 0.182, z])
  const drawerBottom = bounds(3.865, 4.178, 0.15, 0.165, -7.617, -7.323)
  const drawerFront = bounds(3.864, 3.896, 0.113, 0.178, -7.6225, -7.3175)
  const drawerSides = [-0.144, 0.144].map((z) =>
    bounds(3.8895, 4.1765, 0.1595, 0.2045, -7.47 + z - 0.0045, -7.47 + z + 0.0045),
  )
  let drawerOpen = false
  let drawerTravel = 0

  const reel = group('Tape reel', [2.913, 1.017, -7.57])
  ring(reel, tape, 0.048, 0.014, [0, 0, 0])
  ring(reel, enamel, 0.038, 0.005, [0, 0, 0.01])
  block(reel, red, [0.065, 0.009, 0.074], [-0.012, -0.098, 0], 0.004)
  const ribbon = new T.BufferGeometry()
  const offset = 0.102
  ribbon.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        startLine[0],
        startLine[1] + offset,
        startLine[2] - 0.013,
        startLine[0],
        startLine[1] + offset,
        startLine[2] + 0.013,
        endLine[0],
        endLine[1] + offset,
        endLine[2] - 0.013,
        endLine[0],
        endLine[1] + offset,
        endLine[2] + 0.013,
      ],
      3,
    ),
  )
  ribbon.setIndex([0, 1, 2, 1, 3, 2])
  ribbon.computeVertexNormals()
  shape(root, ribbon, tape, [0, 0, 0]).name = 'Tape zip line'
  const slider = group('Zip line handle', [startLine[0], startLine[1] + 0.085, startLine[2]])
  ring(slider, red, 0.017, 0.004, [0, -0.009, 0])
  const holder = shape(root, new T.CylinderGeometry(0.009, 0.012, 0.16, 12), maple, [
    endLine[0],
    0.08,
    endLine[2],
  ])
  holder.rotation.z = -0.08

  const trampoline = group('Rubber band trampoline', rebound)
  for (const s of [-1, 1]) {
    block(trampoline, maple, [0.016, 0.017, 0.139], [s * 0.064, -0.005, 0], 0.004)
    block(trampoline, maple, [0.125, 0.017, 0.017], [0, -0.005, s * 0.065], 0.004)
  }
  const bands = new T.InstancedMesh(new RoundedBoxGeometry(0.123, 0.005, 0.009, 1, 0.002), rubber, 11)
  // Eleven bands read as a woven surface while remaining one draw.
  for (let i = 0; i < bands.count; i++) {
    part.position.set(0, -0.0025, -0.055 + 0.011 * i)
    part.updateMatrix()
    bands.setMatrixAt(i, part.matrix)
  }
  trampoline.add(bands)
  bounds(3.49, 3.63, 0, rebound[1], -7.25, -7.11)

  let ride: { type: 'zip' | 'bounce'; time: number } | undefined

  function animate(dt: number, time: number) {
    stream.visible = tapOn
    grip.rotation.z = tapOn ? -0.55 : 0.21
    if (tapOn) {
      column.scale.x = column.scale.z = 0.95 + Math.sin(time * 43) * 0.09
      for (let i = 0; i < droplets.count; i++) {
        const phase = (time * 2.8 + i / droplets.count) % 1
        const spread = 0.007 + phase * 0.016
        part.position.set(Math.sin(i * 2.4) * spread, -0.354 * phase ** 1.35, Math.cos(i * 2.4) * spread)
        part.scale.set(0.0022, 0.007, 0.0022)
        part.updateMatrix()
        droplets.setMatrixAt(i, part.matrix)
      }
      droplets.instanceMatrix.needsUpdate = true
      for (const [i, splash] of splashes.entries()) splash.scale.setScalar(0.85 + ((time + i * 0.22) % 0.45))
    }

    bridgeAngle = clamp(bridgeAngle + dt * (bridgeOpen ? 2.8 : -2.8), 0, 1)
    ladle.rotation.x = -1.3 * (1 - smoothstep(bridgeAngle, 0, 1))
    bridge.y0 = bridgeAngle === 1 ? 0.91 : -1
    bridge.y1 = bridgeAngle === 1 ? 0.927 : -1

    const previous = drawer.position.x
    drawerTravel = clamp(drawerTravel + dt * (drawerOpen ? 2.8 : -2.8), 0, 1)
    drawer.position.x = 3.88 - 0.225 * smoothstep(drawerTravel, 0, 1)
    const delta = drawer.position.x - previous
    for (const surface of [drawerBottom, drawerFront, ...drawerSides]) {
      surface.x0 += delta
      surface.x1 += delta
    }
  }

  function rideFrame(dt: number): Beat {
    if (!ride) return { hint: '' }
    ride.time += dt
    const zip = ride.type === 'zip'
    const t = Math.min(ride.time / (zip ? 1.3 : 0.72), 1)
    const origin = zip ? startLine : rebound
    const destination = zip ? endLine : bounceLanding
    const progress = zip ? t ** 1.45 : t
    const x = lerp(origin[0], destination[0], progress)
    const z = lerp(origin[2], destination[2], progress)
    const y = lerp(origin[1], destination[1], progress) + (zip ? 0 : Math.sin(Math.PI * t) * 0.35)
    const yaw = Math.atan2(origin[0] - destination[0], origin[2] - destination[2])
    const warp: Spawn = [x, y, z, yaw, -0.32]
    if (zip) slider.position.set(x, y + 0.085, z)
    else bands.scale.y = 1 - Math.max(0, 1 - t * 9) * 0.8
    if (t === 1) {
      ride = undefined
      slider.position.set(startLine[0], startLine[1] + 0.085, startLine[2])
      audio.play('land')
    }
    return { hint: '', warp, lock: t < 1 }
  }

  return {
    steps: 1,
    spawn: () => [...start, entryYaw, -0.018],
    update({ action, player, dt, time }) {
      animate(dt, time)
      if (ride) return rideFrame(dt)
      const near = ([x, y, z]: Point, radius: number) =>
        Math.hypot(player.x - x, player.y - y, player.z - z) < radius
      let prompt: string
      if (near(tapReach, 0.17)) {
        prompt = tapOn ? tr('Steng krana', 'Turn off the faucet') : tr('Åpne krana', 'Turn on the faucet')
        if (action) tapOn = !tapOn
      } else if (near(ladleReach, 0.18) && player.z < -6.91) {
        prompt = bridgeOpen ? tr('Vipp opp øsebrua', 'Raise the ladle bridge') : tr('Legg ut øsebrua', 'Lower the ladle bridge')
        if (action) bridgeOpen = !bridgeOpen
      } else if (near(tapeReach, 0.14)) {
        prompt = tr('Ta teipbanen', 'Ride the tape zip line')
        if (action) ride = { type: 'zip', time: 0 }
      } else if (near(drawerReach, 0.19)) {
        if (drawerOpen && player.y > 0.145) return { hint: '' }
        prompt = drawerOpen ? tr('Lukk skuffen', 'Close the drawer') : tr('Åpne skuffen', 'Open the drawer')
        if (action) drawerOpen = !drawerOpen
      } else if (near(rebound, 0.097) && player.grounded) {
        prompt = tr('Sprett på strikken', 'Bounce on the rubber band')
        if (action) ride = { type: 'bounce', time: 0 }
      } else return { hint: '' }
      if (!action) return { hint: '', prompt }
      audio.play(ride?.type === 'bounce' ? 'jump' : 'click')
      return ride ? { ...rideFrame(0), usedAction: true } : { hint: '', prompt, usedAction: true }
    },
  }
}
