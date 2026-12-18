import { tr } from './i18n.ts'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Beat, ChapterFactory, Frame, Spawn } from './chapter.ts'
import type { Point } from './map.ts'
import { animateRobot, robot } from './toys.ts'

// Upper.Bath.Badekar in the house model, with the 2.56 m upstairs offset.
const floor = 2.563
const bottom = 2.712
const overflow = 3.05
const center: Point = [4.132, bottom, -5.33]
const drain: Point = [4.133, bottom, -4.858]
const tap: Point = [4.026, bottom, -5.823]
const spout: Point = [4.13, 3.326, -5.912]
const launch: Point = [4.218, overflow, -5.744]
const berth: Point = [4.024, overflow, -4.774]
const soap: Point = [4.224, overflow, -4.989]
const ledges: Point[] = [
  [4.287, 3.178, -5.087],
  [4.296, 3.312, -5.205],
  [4.283, 3.446, -5.323],
]
const liftOff: Point = [4.118, 3.422, -5.325]
const lookout: Point = [4.118, 4.65, -5.325]
const dryLand: Point = [3.53, floor, -4.967]
const exit: Point = [2.452, floor, -4.967]
const ropeBase: Point = [3.69, floor, -4.905]
const ropeTop: Point = [3.85, 3.175, -4.905]
const parkedBubbleY = -2
const corks: Point[] = [
  [4.209, overflow, -5.24],
  [4.036, overflow, -5.02],
]
const { clamp, lerp, smoothstep } = T.MathUtils

function distance(player: Pick<Frame['player'], 'x' | 'z'>, [x, , z]: Point) {
  return Math.hypot(player.x - x, player.z - z)
}

function tubDepth(y: number) {
  return smoothstep(y, bottom, overflow)
}

function bathDrain(root: T.Group) {
  const drainDetail = new T.Group()
  drainDetail.name = 'Drain and perforated strainer'
  drainDetail.position.set(...drain)
  root.add(drainDetail)
  const lathe = (profile: [number, number][], segments: number) =>
    new T.LatheGeometry(
      profile.map(([radius, height]) => new T.Vector2(radius / 1000, height / 1000)),
      segments,
    )
  const chrome = new T.MeshStandardMaterial({
    color: 0xd7dde0,
    metalness: 0.59,
    roughness: 0.21,
    emissive: 0x6e7b83,
    emissiveIntensity: 0.14,
  })
  const brushedSteel = new T.MeshStandardMaterial({ color: 0xc0d0d3, metalness: 0.42, roughness: 0.34 })
  const shadowedSteel = new T.MeshStandardMaterial({ color: 0x3a4a51, metalness: 0.26, roughness: 0.64 })
  const rim = lathe(
    [
      [29, 0.4],
      [31.2, 0.65],
      [32.45, 1.25],
      [33, 2.1],
      [32.94, 2.9],
      [32.48, 3.7],
      [31.57, 4.4],
      [30.3, 4.94],
      [28.75, 5.17],
      [27.2, 5.08],
      [26.2, 4.82],
      [25.63, 4.36],
      [25.43, 3.9],
    ],
    56,
  )
  drainDetail.add(new T.Mesh(rim, chrome))
  const recess = new T.Mesh(new T.CircleGeometry(0.031, 40).rotateX(-Math.PI / 2), shadowedSteel)
  recess.position.y = 0.00324 // Cover the packed fixture inside the new lip.
  drainDetail.add(recess)

  const plate = new T.Shape()
  plate.absarc(0, 0, 0.0261, 0, 2 * Math.PI, false)
  const holes = Array.from({ length: 8 }, (_, i) => {
    const angle = ((i + 0.5) * Math.PI) / 4
    const x = 0.0168 * Math.cos(angle)
    const z = 0.0168 * Math.sin(angle)
    const hole = new T.Path()
    hole.absarc(x, -z, 0.0039, 0, 2 * Math.PI, true)
    plate.holes.push(hole)
    return { x, z }
  })
  const strainer = new T.Mesh(new T.ShapeGeometry(plate, 12).rotateX(-Math.PI / 2), brushedSteel)
  strainer.position.y = 0.00438
  drainDetail.add(strainer)
  const bevels = new T.InstancedMesh(
    lathe(
      [
        [4.08, 4.49],
        [3.76, 4.5],
        [3.32, 4.29],
        [2.89, 3.65],
      ],
      16,
    ),
    chrome,
    holes.length,
  )
  const translation = new T.Matrix4()
  holes.forEach(({ x, z }, i) => bevels.setMatrixAt(i, translation.makeTranslation(x, 0, z)))
  drainDetail.add(bevels)
  const screw = lathe(
    [
      [0, 4.39],
      [3.1, 4.39],
      [3.64, 4.61],
      [3.48, 5],
      [2.8, 5.24],
      [0, 5.24],
    ],
    24,
  )
  drainDetail.add(new T.Mesh(screw, chrome))
  const slot = new T.Mesh(new RoundedBoxGeometry(0.0049, 0.00045, 0.0008, 1, 0.00021), shadowedSteel)
  slot.position.y = 0.00524
  slot.rotation.y = 0.48
  drainDetail.add(slot)

  const plug = new T.Group()
  plug.name = 'Molded rubber plug'
  const rubber = new T.MeshStandardMaterial({ color: 0x23434b, metalness: 0.03, roughness: 0.43 })
  const molded = lathe(
    [
      [0, -0.4],
      [21.4, -0.4],
      [24.7, 0],
      [26.7, 1.25],
      [27.14, 2.8],
      [29.9, 3.45],
      [33.4, 3.85],
      [35.1, 4.8],
      [35.8, 6.1],
      [35.6, 7.65],
      [34.7, 9.05],
      [33.05, 10.18],
      [30.36, 11.36],
      [26.8, 12.55],
      [22.2, 13.58],
      [17.4, 14.28],
      [11, 14.7],
      [0, 14.7],
    ],
    56,
  )
  plug.add(new T.Mesh(molded, rubber))
  const shoulder = new T.Mesh(
    new T.TorusGeometry(0.0285, 0.00054, 6, 48),
    new T.MeshStandardMaterial({ color: 0x2e535b, roughness: 0.44 }),
  )
  shoulder.rotation.x = -Math.PI / 2
  shoulder.position.y = 0.01194
  plug.add(shoulder)
  const eyelet = lathe(
    [
      [0, 14.6],
      [7.9, 14.6],
      [7.9, 15.7],
      [6.8, 16.9],
      [5.1, 17.38],
      [0, 17.38],
    ],
    32,
  )
  plug.add(new T.Mesh(eyelet, brushedSteel))
  const loop = new T.Mesh(new T.TorusGeometry(0.0141, 0.00265, 10, 44), chrome)
  loop.position.y = 0.0312
  loop.rotation.y = -0.29
  plug.add(loop)
  root.add(plug)

  const shadowSize = 32
  const shadowPixels = new Uint8Array(shadowSize * shadowSize * 4)
  for (let y = 0; y < shadowSize; y++) {
    for (let x = 0; x < shadowSize; x++) {
      const radius = Math.hypot((2 * (x + 0.5)) / shadowSize - 1, (2 * (y + 0.5)) / shadowSize - 1)
      shadowPixels.set([255, 255, 255, 255 * (1 - smoothstep(radius, 0.28, 1))], (y * shadowSize + x) * 4)
    }
  }
  const shadowMap = new T.DataTexture(shadowPixels, shadowSize, shadowSize)
  shadowMap.magFilter = shadowMap.minFilter = T.LinearFilter
  shadowMap.needsUpdate = true
  const contact = new T.PlaneGeometry(0.086, 0.086).rotateX(-Math.PI / 2)
  const drainShade = new T.Mesh(
    contact,
    new T.MeshBasicMaterial({
      color: 0x35424a,
      map: shadowMap,
      transparent: true,
      opacity: 0.39,
      depthWrite: false,
    }),
  )
  drainShade.position.set(drain[0], bottom + 0.0006, drain[2])
  root.add(drainShade)
  const plugShade = new T.Mesh(contact, drainShade.material.clone())
  plugShade.position.y = bottom + 0.00085
  root.add(plugShade)

  const beads = new T.InstancedMesh(
    new T.SphereGeometry(1, 16, 10),
    new T.MeshPhysicalMaterial({
      color: 0xc8e5e4,
      metalness: 0.08,
      roughness: 0.17,
      opacity: 0.64,
      transparent: true,
      clearcoat: 0.7,
      clearcoatRoughness: 0.14,
      depthWrite: false,
    }),
    4,
  )
  for (const [i, [x, z, radius]] of [
    [-0.047, 0.021, 0.0043],
    [-0.052, 0.032, 0.0024],
    [-0.037, 0.034, 0.0018],
    [0.042, -0.034, 0.0032],
  ].entries()) {
    translation.makeScale(radius, radius * 0.55, radius * 0.86)
    translation.setPosition(drain[0] + x, bottom + radius * 0.38, drain[2] + z)
    beads.setMatrixAt(i, translation)
  }
  root.add(beads)
  return { plug, plugShade, beads }
}

function waterSurface() {
  const vertices = [0, 0, 0]
  const indices: number[] = []
  const segments = 48
  for (let i = 0; i < segments; i++) {
    const a = (i * 2 * Math.PI) / segments
    const x = Math.cos(a)
    const z = Math.sin(a)
    vertices.push(Math.sign(x) * Math.abs(x) ** 0.34, 0, Math.sign(z) * Math.abs(z) ** 0.34)
    indices.push(0, ((i + 1) % segments) + 1, i + 1)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(indices)
  return new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { time: { value: 0 }, flow: { value: 0 } },
      vertexShader: `
      varying vec2 surface;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.);
        surface = world.xz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
      fragmentShader: `
      varying vec2 surface;
      uniform float time;
      uniform float flow;
      void main() {
        vec2 p = surface - vec2(4.13, -5.91);
        float wave = pow(.5 + .5 * sin(length(p) * 65. - time * 10.), 9.);
        float caustic = pow(abs(sin(p.x * 77. + sin(p.y * 16. - time)) *
          cos(p.y * 47. + sin(p.x * 20. + time))), 7.);
        vec3 blue = vec3(.12, .58, .7);
        gl_FragColor = vec4(mix(blue, vec3(.79, .99, 1.), .24 * caustic +
          .32 * wave * flow / (1. + 2. * length(p))), .64);
      }`,
    }),
  )
}

export const bath: ChapterFactory = (stage) => {
  const { root, audio } = stage
  const solids = stage.solids
  const ovalGeometry = new T.SphereGeometry(1, 12, 8)
  const pigment = (color: number, roughness = 0.42) => new T.MeshStandardMaterial({ color, roughness })
  const gold = pigment(0xffce32)
  const orange = pigment(0xf49137)
  const pink = pigment(0xf38fa8)
  const cream = pigment(0xffefd4)
  const teal = pigment(0x449c98)
  const steel = pigment(0x7794a2)
  const dark = pigment(0x18263c)
  const cork = pigment(0xb47b4a, 0.85)
  const white = pigment(0xf4faf7)
  const ribbon = pigment(0x7693f9)
  const glow = new T.MeshBasicMaterial({ color: 0xffda79 })
  const bubbleFilm = new T.MeshPhongMaterial({
    color: 0xd4ffff,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    shininess: 95,
  })
  const streamFilm = new T.MeshBasicMaterial({
    color: 0x9aebff,
    transparent: true,
    opacity: 0.54,
    depthWrite: false,
  })
  const sight = new T.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0.82 })
  const rodGeometry = new T.CylinderGeometry(1, 1, 1, 8)
  const brass = pigment(0xe0ba65)
  const up = new T.Vector3(0, 1, 0)
  const delta = new T.Vector3()
  const tape = new T.Vector3()
  function oval(group: T.Group, material: T.Material, at: Point, radii: Point) {
    const mesh = new T.Mesh(ovalGeometry, material)
    mesh.position.set(...at)
    mesh.scale.set(...radii)
    group.add(mesh)
    return mesh
  }
  function rounded(group: T.Group, material: T.Material, at: Point, size: Point, radius: number) {
    const mesh = new T.Mesh(new RoundedBoxGeometry(...size, 2, radius), material)
    mesh.position.set(...at)
    group.add(mesh)
    return mesh
  }
  function placeLine(mesh: T.Mesh, a: Point, b: Point, radius: number) {
    delta.set(...b).sub(tape.set(...a))
    const length = delta.length()
    mesh.position.copy(tape).addScaledVector(delta, 0.5)
    mesh.quaternion.setFromUnitVectors(up, delta.normalize())
    mesh.scale.set(radius, length, radius)
  }
  function line(group: T.Group, material: T.Material, a: Point, b: Point, radius: number) {
    const mesh = new T.Mesh(rodGeometry, material)
    placeLine(mesh, a, b, radius)
    group.add(mesh)
    return mesh
  }
  function ring(group: T.Group, material: T.Material, at: Point, radius: number, wire: number) {
    const mesh = new T.Mesh(new T.TorusGeometry(radius, wire, 6, 20), material)
    mesh.position.set(...at)
    group.add(mesh)
    return mesh
  }
  const ropeX = 3.754
  const rungSpacing = 0.072
  const rungRadius = 0.006
  for (const z of [-4.98, -4.83]) line(root, brass, [ropeX, floor, z], [ropeX, 3.175, z], 0.004)
  for (let i = 1; i <= 8; i++) {
    const y = floor + rungSpacing * i
    line(root, brass, [ropeX, y, -4.98], [ropeX, y, -4.83], rungRadius)
  }
  stage.ladders.push({
    x0: 3.71,
    x1: 3.778,
    z0: -4.98,
    z1: -4.83,
    y0: floor,
    y1: ropeTop[1],
    climbX: ropeX,
    exitX: ropeTop[0],
    rungs: { x: ropeX, z: ropeTop[2], firstY: floor + rungSpacing, spacing: rungSpacing, radius: rungRadius },
  })

  const { plug, plugShade, beads } = bathDrain(root)
  const pull = ring(root, orange, [tap[0], bottom + 0.089, tap[2]], 0.029, 0.006)
  const tapAnchor: Point = [4.018, 3.351, -6.05]
  const pullEnd: Point = [tap[0], bottom + 0.114, tap[2]]
  const pullCord = line(root, brass, tapAnchor, pullEnd, 0.004)
  const tapBadge = oval(root, sight, [4.018, 3.351, -6.025], [0.012, 0.012, 0.008])

  const water = waterSurface()
  root.add(water)
  const stream = oval(root, streamFilm, spout, [0.012, 0.12, 0.012])
  const splash = new T.InstancedMesh(ovalGeometry, streamFilm, 18)
  const foam = new T.InstancedMesh(ovalGeometry, bubbleFilm, 30)
  splash.frustumCulled = foam.frustumCulled = false
  splash.instanceMatrix.setUsage(T.DynamicDrawUsage)
  foam.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(splash, foam)
  const spot = new T.Object3D()
  const ripple = ring(root, streamFilm, [spout[0], bottom, spout[2]], 0.067, 0.002)
  ripple.rotation.x = -Math.PI / 2

  const duck = new T.Group()
  const duckBody = oval(duck, gold, [0, 0.021, 0], [0.086, 0.051, 0.113])
  oval(duck, gold, [0, 0.086, 0.064], [0.054, 0.055, 0.058])
  oval(duck, orange, [0, 0.073, 0.111], [0.042, 0.013, 0.023])
  oval(duck, gold, [0, 0.043, -0.088], [0.057, 0.032, 0.043]).rotation.x = -0.38
  for (const s of [-1, 1]) {
    oval(duck, orange, [s * 0.061, 0.024, -0.009], [0.031, 0.027, 0.062]).rotation.y = s * 0.2
    oval(duck, dark, [s * 0.034, 0.102, 0.096], [0.009, 0.011, 0.008])
    oval(duck, white, [s * 0.035, 0.106, 0.101], [0.003, 0.003, 0.003])
  }
  root.add(duck)

  const boat = new T.Group()
  rounded(boat, pink, [0, 0.007, 0], [0.155, 0.053, 0.208], 0.026)
  rounded(boat, cream, [0, 0.032, 0], [0.145, 0.018, 0.196], 0.009)
  rounded(boat, teal, [0, 0.042, 0], [0.108, 0.009, 0.146], 0.004)
  line(boat, brass, [0.052, 0.032, -0.064], [0.052, 0.145, -0.064], 0.003)
  const flag = rounded(boat, teal, [0.034, 0.127, -0.064], [0.034, 0.033, 0.006], 0.003)
  const guard = stage.borrow(robot())
  guard.position.set(0, 0.044, 0.017)
  boat.add(guard)
  root.add(boat)

  const bundle = new T.Group()
  oval(bundle, glow, [0, 0, 0], [0.024, 0.019, 0.022])
  rounded(bundle, ribbon, [0, 0, 0], [0.011, 0.044, 0.048], 0.005)
  oval(bundle, cream, [-0.009, 0.023, 0], [0.013, 0.009, 0.005]).rotation.z = -0.5
  oval(bundle, cream, [0.009, 0.023, 0], [0.013, 0.009, 0.005]).rotation.z = 0.5
  root.add(bundle)

  const bird = new T.Group()
  oval(bird, dark, [0, 0, 0], [0.057, 0.053, 0.101])
  oval(bird, white, [0, -0.032, 0.018], [0.048, 0.032, 0.071])
  oval(bird, dark, [0, 0.04, 0.08], [0.043, 0.044, 0.045])
  oval(bird, steel, [0, 0.023, 0.124], [0.015, 0.013, 0.04])
  oval(bird, dark, [0, 0.008, -0.123], [0.036, 0.017, 0.105]).rotation.x = -0.16
  const wings = [-1, 1].map((s) => {
    const wing = new T.Group()
    wing.position.set(s * 0.045, 0.009, 0.009)
    oval(wing, dark, [s * 0.082, 0, -0.018], [0.116, 0.02, 0.06]).rotation.y = s * 0.21
    oval(wing, white, [s * 0.061, -0.001, 0.002], [0.052, 0.022, 0.035]).rotation.y = s * 0.27
    oval(bird, sight, [s * 0.031, 0.047, 0.109], [0.006, 0.006, 0.006])
    bird.add(wing)
    return wing
  })
  root.add(bird)
  const flightPath = new T.CatmullRomCurve3(
    [
      [2.192, 3.35, -4.976],
      [3.26, 3.56, -4.973],
      [3.85, 3.54, -4.947],
      [berth[0], overflow + 0.099, berth[2] + 0.052],
      [3.87, 3.55, -4.931],
      [3.22, 3.41, -4.925],
      [2.192, 3.102, -4.966],
    ].map(([x, y, z]) => new T.Vector3(x, y, z)),
    false,
    'centripetal',
  )
  const flightBearing = new T.Vector3()

  const dispenser = new T.Group()
  rounded(dispenser, teal, [0, 0, 0], [0.124, 0.022, 0.099], 0.01)
  const soapBar = rounded(dispenser, pink, [0, 0.026, 0], [0.094, 0.035, 0.073], 0.016)
  root.add(dispenser)

  const platforms = ledges.map(([x, y, z], i) => {
    // Each broad, slightly flattened bubble can be hopped onto from the previous one.
    const bounds = {
      x0: x - 0.041,
      x1: x + 0.041,
      z0: z - 0.047,
      z1: z + 0.047,
      y0: parkedBubbleY - 0.012,
      y1: parkedBubbleY,
    }
    solids.push(bounds)
    const platform = new T.Group()
    const radius = 0.062 + i * 0.002
    oval(platform, bubbleFilm, [0, -0.039, 0], [radius, 0.04, radius])
    oval(platform, sight, [-0.028, -0.025, 0.026], [0.013, 0.005, 0.014])
    platform.position.set(x, y, z)
    platform.visible = false
    root.add(platform)
    return { platform, bounds, height: y }
  })
  let platformsRaised = false
  function raisePlatforms(raised: boolean) {
    if (platformsRaised === raised) return
    platformsRaised = raised
    // Stage keeps these box references for cleanup. Park them below the house
    // while the bubbles are absent, using the same state for both surfaces.
    for (const { platform, bounds, height } of platforms) {
      platform.visible = raised
      bounds.y1 = raised ? height : parkedBubbleY
      bounds.y0 = bounds.y1 - 0.012
    }
  }
  const liftBubbles = [-1, 0, 1].map((s) =>
    oval(root, bubbleFilm, [0, 0, 0], [0.074 + s * 0.01, 0.09, 0.082]),
  )

  const buoys = corks.map(([x, , z]) => {
    const group = new T.Group()
    rounded(group, cork, [0, 0, 0], [0.084, 0.046, 0.057], 0.019)
    rounded(group, orange, [0, 0.014, 0], [0.021, 0.019, 0.058], 0.006)
    group.position.set(x, bottom, z)
    root.add(group)
    return group
  })
  const jet = oval(root, streamFilm, [0, 0, 0], [0.017, 0.018, 0.14])
  const follower = stage.borrow(robot())
  root.add(follower)

  let previous = -1
  let level = bottom
  let running = false
  let plugAge = 0
  let boardingX = launch[0]
  let boardingZ = launch[2]
  let forwardSpeed = 0
  let sideSpeed = 0
  let guardZ = -5.509
  let spray = 0
  let bump = 0
  let swoop = 0
  let lift = 0
  let landing = 0
  let pop = 0
  let bouncing = -1
  let wasJumping = false

  function restore(step: number) {
    level = step >= 2 ? overflow : bottom
    running = step === 2 || step === 3
    plugAge = step ? 1 : 0
    boardingX = step >= 4 ? 4.173 : launch[0]
    boardingZ = step >= 4 ? -4.878 : launch[2]
    guardZ = step >= 4 ? berth[2] : -5.509
    forwardSpeed = sideSpeed = spray = bump = swoop = lift = landing = pop = 0
    bouncing = -1
    wasJumping = false
  }

  function spawn(step: number): Spawn {
    raisePlatforms(step >= 6)
    switch (step) {
      case 0:
        return [4.133, bottom, -4.99, Math.PI, -0.48]
      case 1:
        return [4.13, bottom, -5.66, 0, -0.18]
      case 2:
        return [4.13, overflow, -5.66, 0, -0.28]
      case 3:
        return [launch[0], overflow + 0.071, launch[2] - 0.014, Math.PI, -0.17]
      case 4:
        return [4.173, overflow + 0.071, -4.892, 2.46, -0.16]
      case 5:
        return [4.153, overflow, -4.958, 0, -0.25]
      case 6:
        return [soap[0], overflow, -4.972, -0.25, -0.23]
      case 7:
        return [...ledges[2], Math.PI / 2, -0.18]
      default:
        return [lookout[0], lookout[1] + 0.072, lookout[2] - 0.015, 1.72, -0.27]
    }
  }

  function draw(frame: Frame) {
    const { time, step } = frame
    const depth = tubDepth(level)
    const drift = Math.sin(time * 3.8)
    const sealing = smoothstep(plugAge, 0, 0.28)
    plug.position.set(
      lerp(drain[0] + 0.056, drain[0], sealing),
      bottom + lerp(0.02, 0.002, sealing),
      drain[2] + 0.01 * (1 - sealing),
    )
    plug.rotation.z = 0.72 * (1 - sealing)
    plugShade.position.x = plug.position.x + lerp(-0.009, 0, sealing)
    plugShade.position.z = plug.position.z
    plugShade.scale.x = lerp(0.76, 1, sealing)
    plugShade.material.opacity = lerp(0.46, 0.18, sealing)
    beads.visible = level < bottom + 0.004
    pull.rotation.x = running ? 0.31 + drift * 0.075 : 0
    pull.position.y = level + 0.089
    pullEnd[1] = pull.position.y + 0.025
    placeLine(pullCord, tapAnchor, pullEnd, 0.004)
    tapBadge.material = running ? teal : sight

    water.visible = level > bottom + 0.005
    water.position.set(center[0], level, center[2])
    water.scale.set(lerp(0.168, 0.272, depth), 1, lerp(0.543, 0.716, depth))
    water.material.uniforms.time.value = time
    water.material.uniforms.flow.value = running ? 1 : 0
    stream.visible = splash.visible = ripple.visible = running
    if (running) {
      const impact = Math.max(2.8, level)
      stream.position.set(spout[0] + 0.0025 * drift, (spout[1] + impact) / 2, spout[2])
      stream.scale.set(0.011, (spout[1] - impact) / 2, 0.011)
      ripple.position.y = impact + 0.003
      ripple.scale.setScalar(0.4 + ((time * 2.2) % 1))
      for (let i = 0; i < splash.count; i++) {
        const age = (time * 2.55 + i * 0.322) % 1
        const angle = i * 2.399
        const radius = age * (0.035 + 0.008 * (i % 6))
        spot.position.set(
          spout[0] + radius * Math.cos(angle),
          impact + 0.014 + 0.053 * Math.sin(age * Math.PI),
          spout[2] + radius * Math.sin(angle),
        )
        spot.scale.setScalar((0.005 + 0.001 * (i % 3)) * (1 - age))
        spot.updateMatrix()
        splash.setMatrixAt(i, spot.matrix)
      }
      splash.instanceMatrix.needsUpdate = true
    }
    foam.visible = step >= 6
    if (foam.visible) {
      for (let i = 0; i < foam.count; i++) {
        const age = (time * (0.45 + (i % 4) * 0.055) + i * 0.317) % 1
        const x = 4.117 + 0.16 * Math.sin(i * 2.61 + age * 1.4)
        const z = -5.37 + 0.46 * Math.cos(i * 1.312 + age * 1.2)
        spot.position.set(x, overflow + age * (step < 7 ? 0.22 : 1.36), z)
        spot.scale.setScalar((0.009 + 0.006 * (i % 7)) * (1 - smoothstep(age, 0.77, 1)))
        spot.updateMatrix()
        foam.setMatrixAt(i, spot.matrix)
      }
      foam.instanceMatrix.needsUpdate = true
    }

    const docked = step === 4 || step === 5
    const goUp = smoothstep(lift, 0, 2.6)
    const goSide = smoothstep(landing, 0, 1.35)
    const goDown = smoothstep(landing, 1.1, 3.25)
    if (step < 6) {
      duck.position.set(boardingX, Math.max(bottom + 0.023, level + 0.003 * drift), boardingZ)
    } else if (step < 8) {
      duck.position.set(
        liftOff[0],
        lerp(liftOff[1], lookout[1], step === 6 ? 0 : goUp) + 0.005 * drift,
        liftOff[2],
      )
    } else {
      duck.position.set(
        lerp(lookout[0], dryLand[0], goSide),
        lerp(lookout[1], floor + 0.025, goDown),
        lerp(lookout[2], dryLand[2], goSide),
      )
    }
    duck.rotation.set(0.05 * drift + spray * 0.25, -sideSpeed, (1 - depth) * -0.65 + sideSpeed * 0.7)
    duckBody.scale.y = 0.051 + Math.sin(time * 13) * pop * 0.02
    for (let i = 0; i < liftBubbles.length; i++) {
      const bubble = liftBubbles[i]
      bubble.visible = step >= 6 && landing <= 2.7
      bubble.position.set(duck.position.x + (i - 1) * 0.07, duck.position.y - 0.068, duck.position.z + 0.015)
      bubble.scale.y = 0.087 + drift * 0.007 * (i - 1)
    }
    boat.visible = step <= 6
    boat.position.set(berth[0], Math.max(bottom + 0.015, level + 0.004 * Math.sin(time * 3.3)), guardZ)
    boat.rotation.set(0.04 * drift, 0.14 * drift + (docked ? 1.37 : 0), -0.065 * drift)
    flag.rotation.y = 0.35 * Math.sin(time * 8.6)
    guard.rotation.y = docked ? -0.16 : 0
    animateRobot(guard, time, false)

    bird.visible = step === 4 && swoop > 0
    bundle.visible = step <= 4
    if (bird.visible) {
      const t = clamp(swoop / 2.12, 0, 1)
      flightPath.getPoint(t, bird.position)
      flightPath.getTangent(t, flightBearing)
      bird.rotation.set(
        -0.26 * flightBearing.y,
        Math.atan2(flightBearing.x, flightBearing.z),
        0.23 * Math.sin(t * 2 * Math.PI),
        'YXZ',
      )
      wings.forEach((wing, i) => {
        wing.rotation.z = (2 * i - 1) * (0.2 + 0.86 * Math.sin(swoop * 26))
      })
      if (t >= 0.5) {
        bundle.position.copy(bird.position).addScaledVector(flightBearing, 0.13)
        bundle.position.y -= 0.014
      }
    }
    if (!bird.visible || swoop < 1.06) {
      const reach = 0.024 * smoothstep(swoop, 0, 0.65)
      bundle.position.set(boat.position.x + reach, boat.position.y + 0.102 + reach, guardZ + 0.027)
    }
    bundle.rotation.y = time * 2

    dispenser.visible = step >= 5 && step <= 7
    dispenser.position.set(soap[0], level + 0.005 * drift, soap[2])
    dispenser.rotation.z = 0.08 * drift
    soapBar.rotation.x = pop * 4
    platforms.forEach(({ platform }, i) => {
      platform.children[0].rotation.z = 0.2 * Math.sin(time * 4 + i)
      const compression = i === bouncing ? 0.32 * pop * Math.sin(pop * 17) : 0
      platform.scale.set(1 + compression, 1 - compression, 1 + compression)
    })
    buoys.forEach((buoy, i) => {
      buoy.visible = step >= 2 && step <= 4 && water.visible
      buoy.position.y = level + 0.003 * Math.sin(time * 4 + i)
      buoy.rotation.set(0.15 * drift, -0.4 + 0.35 * i, 0.2 * Math.sin(time * 2 + i))
    })
    jet.visible = step === 3 && spray > 0
    jet.position.set(boardingX, duck.position.y + 0.018, boardingZ - 0.17 - (0.42 - spray) * 0.23)
    jet.scale.z = 0.035 + 0.21 * spray
    follower.visible = step === 8 && landing >= 3.25
    follower.position.set(exit[0] - 0.033, floor, exit[2] - 0.024)
    follower.rotation.y = -Math.PI / 2
    if (follower.visible) animateRobot(follower, time, false)
  }

  function update(frame: Frame): Beat {
    const { step, dt, player, action, jump, touch } = frame
    if (previous !== step) {
      restore(step)
      previous = step
    }
    let beat: Beat = { hint: '' }
    const at = (p: Point, radius: number, y = 0.13) =>
      distance(player, p) <= radius && Math.abs(player.y - p[1]) <= y
    const between = player.x >= 3.9 && player.x <= 4.371 && player.z >= -6.025 && player.z <= -4.641
    const rideActive = step === 3 || step === 4 || (step === 7 && lift > 0) || (step === 8 && landing < 3.25)
    if (running) level = Math.min(overflow, level + 0.156 * dt)
    if (between && !rideActive && step >= 2 && level > bottom + 0.012 && player.y <= level + 0.001) {
      // Gentle buoyancy keeps a missed jump in play. The motor still owns horizontal movement.
      if (player.y < level) player.reset(player.x, level, player.z)
      player.grounded = true
    }
    const dock = () => {
      player.reset(duck.position.x, duck.position.y + 0.071, duck.position.z - 0.014)
      beat.lock = true
    }
    if (step >= 1) plugAge = Math.min(1, plugAge + dt)
    spray = Math.max(0, spray - dt)
    bump = Math.max(0, bump - dt)
    pop = Math.max(0, pop - dt)
    const hopped = jump && !wasJumping
    wasJumping = jump

    switch (step) {
      case 0: {
        beat = { hint: tr('Vakta har gjemt seg i såpekoppen. Sett proppen i sluket!', 'The guard is hiding in the soap dish. Put the plug in the drain!'), goal: drain }
        if (at(drain, 0.185)) {
          beat.prompt = tr('Sett i proppen', 'Put in the plug')
          if (action) {
            audio.play('land')
            beat.next = 1
            beat.message = tr('Plopp! Nå holder karet tett.', 'Pop! The tub will hold water now.')
          }
        }
        break
      }
      case 1: {
        beat = { hint: tr('Finn snora ved den andre enden av karet.', 'Find the pull cord at the other end of the tub.'), goal: tap }
        if (at(tap, 0.16, 0.21)) {
          beat.prompt = tr('Dra i snora til krana', 'Pull the faucet cord')
          if (action) {
            running = true
            audio.play('click')
            beat.next = 2
            beat.message = tr('Der kom fossen! Se etter den gule anda.', 'Here comes the water! Look for the yellow duck.')
          }
        }
        break
      }
      case 2: {
        const afloat = level >= 3.016
        const seat: Point = [boardingX, level, boardingZ]
        const handle: Point = [tap[0], level, tap[2]]
        const nearSeat = afloat && at(seat, 0.178, 0.16)
        const nearTap = at(handle, 0.16) && (!nearSeat || distance(player, handle) < distance(player, seat))
        beat = {
          hint: afloat
            ? tr('Gå bort til den gule anda og hopp om bord.', 'Go to the yellow duck and jump aboard.')
            : running
              ? tr('Vannet stiger. Det løfter snart den gule anda.', 'The water is rising. The yellow duck will float soon.')
              : tr('Åpne krana igjen for å løfte anda.', 'Turn the faucet back on to lift the duck.'),
          goal: afloat ? seat : running ? undefined : handle,
        }
        if (nearTap) {
          beat.prompt = running ? tr('Steng krana', 'Turn off the faucet') : tr('Åpne krana', 'Turn on the faucet')
          if (action) {
            running = !running
            audio.play('click')
          }
        } else if (nearSeat) {
          beat.prompt = tr('Hopp om bord på anda', 'Jump aboard the duck')
          if (action) {
            audio.play('jump')
            beat.next = 3
            beat.warp = [boardingX, level + 0.071, boardingZ - 0.014, Math.PI, -0.17]
            beat.lock = true
          }
        }
        break
      }
      case 3: {
        const throttle = running ? 0.189 : 0.099
        const close =
          guardZ === berth[2] &&
          Math.abs(boardingZ - guardZ) < 0.167 &&
          Math.abs(boardingX - berth[0]) < 0.217
        beat = {
          hint: close
            ? tr('Såpekoppen er innen rekkevidde!', 'The soap dish is within reach!')
            : bump > 0
              ? tr('Bøy av rundt korkene. Anda tåler en liten dult!', 'Steer around the corks. The duck can take a bump!')
              : touch
                ? tr('Styr med spaken. Sprut vann for å ta igjen såpekoppen!', 'Steer with the stick and squirt water to catch the soap dish!')
                : tr('Styr med A og D. Sprut vann for å ta igjen såpekoppen!', 'Steer with A and D and squirt water to catch the soap dish!'),
          goal: [berth[0], level + 0.047, guardZ],
          prompt: close ? tr('Grip såpekoppen', 'Grab the soap dish') : tr('Sprut vann', 'Squirt water'),
        }
        if (action && close) {
          running = false
          beat.next = 4
          audio.play('pickup')
          beat.message = tr('Vakta løfter fram noe som lyser.', 'The guard holds up something glowing.')
        } else {
          if (action) {
            spray = 0.42
            forwardSpeed = Math.max(forwardSpeed, 0.67)
            audio.play('fire')
          }
          sideSpeed = lerp(sideSpeed, -frame.right * 0.37, Math.min(1, dt * 8))
          forwardSpeed = lerp(forwardSpeed, throttle + frame.forward * 0.165, Math.min(1, dt * 3))
          boardingX = clamp(boardingX + sideSpeed * dt, 3.985, 4.291)
          const nextZ = clamp(boardingZ + forwardSpeed * dt, -5.825, -4.815)
          const obstruction =
            forwardSpeed > 0 &&
            corks.find(
              ([x, , z]) => Math.abs(boardingX - x) < 0.048 && boardingZ < z - 0.045 && nextZ >= z - 0.045,
            )
          if (obstruction) {
            forwardSpeed = -0.135
            sideSpeed = obstruction[0] > center[0] ? -0.53 : 0.53
            if (bump === 0) audio.play('land')
            bump = 0.85
          } else {
            boardingZ = nextZ
          }
          guardZ = Math.min(berth[2], guardZ + 0.201 * dt)
        }
        break
      }
      case 4: {
        beat = {
          hint: tr('Blikkvakta rekker deg det lysende byltet.', 'The tin guard holds the glowing bundle out to you.'),
          goal: [berth[0], level + 0.105, guardZ],
        }
        if (swoop === 0) {
          beat.prompt = tr('Ta imot byltet', 'Take the bundle')
          if (action) {
            swoop = Math.max(dt, 0.001)
            audio.play('pickup')
          }
        } else {
          const before = swoop
          swoop += dt
          if (before < 1.06 && swoop >= 1.06) audio.play('stun')
          if (swoop >= 2.12) {
            beat.next = 5
            beat.message = tr('Skjæra tok byltet! «Mer såpe,» sier vakta. «Vi må se hvor den flyr.»', 'The magpie took the bundle! “More soap,” says the guard. “We need to see where it goes.”')
          }
        }
        break
      }
      case 5: {
        const tray: Point = [soap[0], level, soap[2]]
        beat = { hint: tr('Finn det rosa såpestykket på flåten.', 'Find the pink bar of soap on the raft.'), goal: tray }
        if (at(tray, 0.14, 0.13)) {
          beat.prompt = tr('Vipp såpa i vannet', 'Tip the soap into the water')
          if (action) {
            pop = 0.7
            audio.play('jump')
            beat.next = 6
            beat.message = tr('Boblene bærer! Hopp fra boble til boble.', 'The bubbles can hold you! Jump from one to the next.')
          }
        }
        break
      }
      case 6: {
        const top = ledges[2]
        const target =
          player.y < ledges[0][1] - 0.013 ? ledges[0] : player.y < ledges[1][1] - 0.013 ? ledges[1] : top
        const underBubble = player.y + player.eyeHeight < target[1] && distance(player, target) < 0.067
        beat = {
          hint: underBubble
            ? tr('Ta et lite steg tilbake og hopp opp på bobla fra siden.', 'Step back a little and jump onto the bubble from the side.')
            : tr('Hopp opp de tre store boblene.', 'Jump up the three big bubbles.'),
          goal: target,
        }
        if (at(top, 0.069, 0.027) && player.y >= top[1] - 0.01) {
          beat.prompt = tr('Rist ut resten av såpa', 'Shake out the rest of the soap')
          if (action) {
            pop = 0.9
            audio.play('collect')
            beat.next = 7
            beat.message = tr('Pip! Nå kan anda lette.', 'Squeak! The duck can take off now.')
          }
        } else if (hopped) {
          bouncing = ledges.findIndex((ledge) => at(ledge, 0.09, 0.055))
          if (bouncing !== -1) {
            pop = 0.43
            audio.play('click')
          }
        }
        break
      }
      case 7: {
        beat = { hint: tr('Bli med anda opp og se hvor skjæra ble av.', 'Ride the duck up to see where the magpie went.'), goal: liftOff }
        if (lift > 0) {
          lift += dt
          if (lift >= 2.6) {
            beat.next = 8
            beat.message = tr('«Skjæra fløy mot treet i hagen!» roper vakta.', '“The magpie flew toward the tree in the garden!” shouts the guard.')
            audio.play('collect')
          }
        } else if (at(liftOff, 0.209, 0.17)) {
          beat.prompt = tr('Fly opp med anda', 'Fly up with the duck')
          if (action) {
            lift = Math.max(dt, 0.001)
            audio.play('jump')
          }
        }
        break
      }
      case 8: {
        beat = {
          hint: landing >= 3.25 ? tr('Møt blikkvakta ved baderomsdøra.', 'Meet the tin guard at the bathroom door.') : tr('Skjæra er på vei mot hagen.', 'The magpie is heading toward the garden.'),
          goal: landing >= 3.25 ? exit : undefined,
        }
        if (landing === 0) {
          beat.prompt = tr('La anda dale ned', 'Bring the duck down')
          if (action) {
            landing = Math.max(dt, 0.001)
            audio.play('click')
          }
        } else if (landing < 3.25) {
          landing += dt
          if (landing >= 3.25) audio.play('land')
        } else if (at(exit, 0.24, 0.16)) {
          beat.prompt = tr('Følg skjæra til hagen', 'Follow the magpie to the garden')
          if (action) {
            beat.done = true
            audio.play('pickup')
          }
        }
        break
      }
    }

    if (step < 8 && !rideActive && player.x < 3.789 && player.y < 3.16 && !player.climbing) {
      beat.hint = tr('Klatre opp taustigen på siden av badekaret.', 'Climb the rope ladder on the side of the bathtub.')
      beat.goal = distance(player, ropeBase) < 0.1 ? ropeTop : ropeBase
    }
    const nextStep = beat.next ?? step
    raisePlatforms(nextStep >= 6)
    draw(frame)
    if (step === 3 || step === 4 || (step === 7 && lift > 0) || (step === 8 && landing < 3.25)) {
      dock()
    } else if (step === 8 && rideActive) {
      player.reset(...dryLand)
    }
    previous = nextStep
    if (action && beat.prompt) beat.usedAction = true
    return beat
  }

  return { steps: 9, spawn, update }
}
