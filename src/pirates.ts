import { tr } from './i18n.ts'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Beat, ChapterFactory, Frame, Spawn } from './chapter.ts'
import { glider, places } from './exploration.ts'
import { figure, outfit, poseFigure } from './figures.ts'
import type { Point } from './map.ts'
import { animateRobot, robot } from './toys.ts'

const entrance: Spawn = [2.63, 2.56, -8.16, 0, 0]
const deck: Spawn = [places[1][1], places[1][2], places[1][3], places[1][4], -0.15]
const desk: Spawn = [2.94, 3.3025, places[9][3] + 0.046, -0.55, -0.09]
const baskets: Spawn = [4.103, 3.543, -10.385, -Math.PI / 2, -0.14]
const floor: Spawn = [3.9, 2.56, -9.96, -0.4, -0.12]
const lookout: Spawn = [2.56, 4.4615, -9.108, 2.79, -0.18]
const chuteStart: Point = [2.626, 4.4615, -9.108]
const chuteLanding: Point = [2.89, 2.56, -9.04]
const mast: Point = [2.481, 4.2155, -9.105]
const captainCall: Point = [2.427, 4.2155, -9.207]
const practice: Point = [3.2, 2.56, -9.37]
const threshold: Point = [2.22, 2.57, -4.97]
const paths: Point[] = [[2.75, 2.56, -8.12], [1.8, 2.56, -8.12], [1.8, 2.56, -4.97], threshold]
const pantsMask = 15
const briefed = 16
const spotted = 32
const wonPractice = 64
const stations: { ground: Spawn; landing: Spawn; down: Point; label: string; name: string }[] = [
  {
    ground: [2.78, 2.56, -8.93, Math.PI, -0.06],
    landing: deck,
    down: [2.489, 4.2155, -9.214],
    label: tr('Vinsj deg om bord', 'Winch yourself aboard'),
    name: tr('skuta', 'the ship'),
  },
  {
    ground: [2.94, 2.56, -10.17, -Math.PI / 2, -0.06],
    landing: desk,
    down: [2.99, 3.3025, -10.33],
    label: tr('Vinsj deg opp på skrivebordet', 'Winch yourself up to the desk'),
    name: tr('skrivebordet', 'the desk'),
  },
  {
    ground: [3.72, 2.56, -10.22, -0.6, -0.06],
    landing: baskets,
    down: [4.071, 3.543, -10.341],
    label: tr('Vinsj deg opp til lekekassene', 'Winch yourself up to the toy bins'),
    name: tr('lekekassene', 'the toy bins'),
  },
]
const searches = [
  {
    check: deck,
    at: [2.416, 4.2155, -9.145] as Point,
    yaw: 1.4,
    tint: 0xcb3044,
    name: tr('de røde dekkbuksene', 'the red deck pants'),
    message: tr(
      'En kjeks formet som en gullmynt. Den har tannmerker på begge sider.',
      'A cookie shaped like a gold coin. It has teeth marks on both sides.',
    ),
  },
  {
    check: desk,
    at: [2.99, 3.3025, -10.505] as Point,
    yaw: -0.5,
    tint: 0x6073e9,
    name: tr('de blå skrivebuksene', 'the blue desk pants'),
    message: tr(
      'Du fant lekesabelen! Prøv den på den hengende korken ved matrosen.',
      'You found the toy sword! Try it on the hanging cork by the sailor.',
    ),
  },
  {
    check: baskets,
    at: [4.154, 3.543, -10.412] as Point,
    yaw: -1.65,
    tint: 0xf09b31,
    name: tr('de gule kassebuksene', 'the yellow toy-bin pants'),
    message: tr(
      'En gummiand så liten at selv kapteinen kaller den lille venn.',
      'A rubber duck so tiny that even the captain calls it Little Friend.',
    ),
  },
  {
    check: floor,
    at: [3.933, 2.56, -10.035] as Point,
    yaw: -0.19,
    tint: 0x38ac90,
    name: tr('de grønne landbuksene', 'the green shore pants'),
    message: tr(
      'En knapp med hull i. Kapteinen har skrevet «nødsmultring» på den.',
      'A button with a hole. The captain wrote “emergency doughnut” on it.',
    ),
  },
]
const point = (p: Spawn): Point => [p[0], p[1], p[2]]
const distance = (frame: Frame, p: readonly number[]) =>
  Math.hypot(frame.player.x - p[0], frame.player.y - p[1], frame.player.z - p[2])

export const pirates: ChapterFactory = (stage) => {
  const { root, audio } = stage
  const enamel = (color: number, roughness = 0.48, metalness = 0.04) =>
    new T.MeshStandardMaterial({ color, roughness, metalness })
  const ink = enamel(0x222338),
    cream = enamel(0xffe6b3),
    brass = enamel(0xf4ae3b, 0.34, 0.26)
  const teal = enamel(0x267a83),
    coral = enamel(0xd94c44),
    cork = enamel(0xa96c4f, 0.8)
  const silver = enamel(0xd9ebf3, 0.26, 0.18)
  const amber = new T.MeshBasicMaterial({ color: 0xffd064 })
  const sphere = new T.SphereGeometry(1, 10, 8)
  const cylinder = new T.CylinderGeometry(1, 1, 1, 14)
  const torus = new T.TorusGeometry(1, 0.18, 6, 18)
  function piece(parent: T.Object3D, geometry: T.BufferGeometry, material: T.Material, at: Point) {
    const mesh = new T.Mesh(geometry, material)
    mesh.position.set(...at)
    parent.add(mesh)
    return mesh
  }
  function rounded(parent: T.Object3D, size: Point, edge: number, material: T.Material, at: Point) {
    return piece(parent, new RoundedBoxGeometry(...size, 1, edge), material, at)
  }
  function group(at: Point, parent: T.Object3D = root) {
    const model = new T.Group()
    model.position.set(...at)
    parent.add(model)
    return model
  }
  function landing(at: Point, width: number, depth: number) {
    const [x, y, z] = at
    rounded(root, [width, 0.014, depth], 0.003, teal, [x, y - 0.007, z])
    rounded(root, [width - 0.009, 0.002, 0.009], 0.001, brass, [x, y + 0.0005, z + depth * 0.39])
    stage.solids.push({
      x0: x - width / 2,
      x1: x + width / 2,
      y0: y - 0.014,
      y1: y,
      z0: z - depth / 2,
      z1: z + depth / 2,
    })
  }
  // Removable play ledges attach directly to the existing crow's nest and toy basket.
  landing([2.553, lookout[1], lookout[2]], 0.187, 0.078)
  landing([4.111, baskets[1], baskets[2]], 0.17, 0.146)

  const pantModels = searches.map(({ at, yaw, tint }, i) => {
    const stand = group(at)
    stand.rotation.y = yaw
    const fabric = enamel(tint, 0.82)
    const seam = enamel(new T.Color(tint).lerp(new T.Color(0xffffff), 0.34).getHex(), 0.81)
    const width = i === 0 ? 0.047 : 0.067
    const pants = group([0, 0.01, 0], stand)
    rounded(stand, [width + 0.018, 0.012, 0.033], 0.004, ink, [0, 0.006, 0])
    rounded(pants, [width, 0.039, 0.024], 0.006, fabric, [0, 0.054, 0])
    rounded(pants, [width + 0.002, 0.009, 0.025], 0.003, seam, [0, 0.073, 0])
    for (const side of [-1, 1]) {
      const leg = group([side * width * 0.26, 0.026, 0], pants)
      leg.rotation.z = side * 0.14
      rounded(leg, [width * 0.43, 0.048, 0.021], 0.006, fabric, [0, 0, 0])
      rounded(leg, [width * 0.43 + 0.002, 0.007, 0.023], 0.002, seam, [0, -0.019, 0])
    }
    rounded(pants, [0.018, 0.014, 0.003], 0.002, seam, [width * 0.2, 0.052, 0.013])
    piece(pants, sphere, brass, [0, 0.071, 0.013]).scale.setScalar(0.004)
    const mark = rounded(pants, [0.011, 0.011, 0.011], 0.004, amber, [0, 0.1, 0])
    const treasure = group([0.015, 0.097, 0.018], stand)
    if (i === 0) {
      const cookie = piece(treasure, cylinder, cork, [0, 0, 0])
      cookie.scale.set(0.018, 0.008, 0.018)
      cookie.rotation.x = Math.PI / 2
      for (const [x, y] of [
        [-0.007, 0.008],
        [0.006, 0.008],
        [0.002, -0.009],
        [-0.01, -0.002],
      ])
        piece(treasure, sphere, ink, [x, y, 0.004]).scale.setScalar(0.0025)
    } else if (i === 1) {
      rounded(treasure, [0.007, 0.033, 0.004], 0.0018, silver, [0.001, 0.009, 0])
      rounded(treasure, [0.018, 0.005, 0.008], 0.0015, brass, [0, -0.01, 0])
      rounded(treasure, [0.007, 0.012, 0.007], 0.002, teal, [0, -0.017, 0])
    } else if (i === 2) {
      piece(treasure, sphere, brass, [0, -0.007, 0]).scale.set(0.018, 0.012, 0.015)
      piece(treasure, sphere, brass, [0.009, 0.008, 0]).scale.setScalar(0.01)
      piece(treasure, sphere, coral, [0.018, 0.006, 0]).scale.set(0.009, 0.004, 0.006)
      piece(treasure, sphere, ink, [0.011, 0.01, 0.008]).scale.setScalar(0.0018)
    } else {
      piece(treasure, torus, coral, [0, 0, 0]).scale.setScalar(0.014)
      for (const x of [-0.006, 0.006]) piece(treasure, sphere, brass, [x, 0, 0]).scale.setScalar(0.004)
    }
    treasure.visible = false
    return { pants, mark, treasure }
  })

  const wheels = stations.map(({ ground, down }, i) => {
    const stand = group(point(ground))
    const handle = piece(root, torus, brass, [down[0], down[1] + 0.037, down[2] + 0.004])
    handle.scale.setScalar(0.017)
    rounded(root, [0.027, 0.038, 0.018], 0.004, teal, [down[0], down[1] + 0.019, down[2] - 0.006])
    rounded(stand, [0.079, 0.014, 0.055], 0.004, ink, [0, 0.007, 0])
    rounded(stand, [0.052, 0.048, 0.031], 0.008, teal, [0, 0.036, 0])
    const wheel = group([0, 0.041, 0.018], stand)
    const reel = piece(wheel, cylinder, brass, [0, 0, 0])
    reel.scale.set(0.024, 0.012, 0.024)
    reel.rotation.x = Math.PI / 2
    rounded(wheel, [0.008, 0.034, 0.009], 0.003, ink, [0, 0.008, 0.009])
    piece(wheel, sphere, cream, [0, 0.025, 0.012]).scale.setScalar(0.008)
    const flag = group([0.033, 0.014, 0], stand)
    rounded(flag, [0.007, 0.143, 0.007], 0.002, ink, [0, 0.071, 0])
    rounded(flag, [0.064, 0.038, 0.009], 0.004, i === 0 ? coral : teal, [0.03, 0.118, 0])
    for (let mark = 0; mark <= i; mark++)
      rounded(flag, [0.007, 0.015, 0.01], 0.002, cream, [0.015 + 0.013 * mark, 0.117, 0])
    return { wheel, flag }
  })

  const sailors = [
    { at: [2.411, 4.2155, -9.217] as Point, style: { ...outfit(35), face: 3, hat: 1, gear: 2 } },
    { at: [3.28, 2.56, -9.4] as Point, style: { ...outfit(74), face: 6, hat: 0, gear: 4 } },
    { at: [3.078, 3.3025, -10.48] as Point, style: { ...outfit(81), face: 11, hat: 0, gear: 5 } },
  ].map(({ at, style }) => {
    const model = stage.borrow(figure(style))
    model.position.set(...at)
    root.add(model)
    return model
  })
  const guard = stage.borrow(robot())
  guard.visible = false
  root.add(guard)
  const corkStand = group([3.2, 2.56, -9.47])
  rounded(corkStand, [0.104, 0.01, 0.061], 0.004, ink, [0, 0.005, 0])
  rounded(corkStand, [0.011, 0.15, 0.011], 0.003, teal, [0.044, 0.075, 0])
  rounded(corkStand, [0.088, 0.01, 0.012], 0.003, teal, [0, 0.15, 0])
  const pendulum = group([0, 0.145, 0], corkStand)
  rounded(pendulum, [0.004, 0.082, 0.004], 0.001, cream, [0, -0.04, 0])
  const target = piece(pendulum, cylinder, cork, [0, -0.082, 0])
  target.rotation.x = Math.PI / 2
  target.scale.set(0.027, 0.019, 0.027)
  const targetRing = piece(pendulum, torus, amber, [0, -0.082, 0.01])
  targetRing.scale.setScalar(0.013)
  const sabre = group(point(desk))
  rounded(sabre, [0.012, 0.025, 0.014], 0.004, teal, [0, 0.015, 0])
  rounded(sabre, [0.029, 0.007, 0.013], 0.003, brass, [0, 0.031, 0])
  rounded(sabre, [0.012, 0.06, 0.006], 0.003, silver, [0.003, 0.064, 0]).rotation.z = -0.09
  rounded(sabre, [0.011, 0.022, 0.006], 0.003, silver, [0.009, 0.098, 0]).rotation.z = -0.34
  sabre.visible = false

  const fold = glider()
  fold.scale.setScalar(0.42)
  root.add(fold)
  fold.visible = false
  const rope = piece(root, cylinder, cream, [0, 0, 0])
  rope.scale.set(0.003, 0, 0.003)
  rope.visible = false
  const hand = group([0, 0, 0])
  rounded(hand, [0.026, 0.019, 0.023], 0.006, teal, [0, 0, 0])
  rounded(hand, [0.049, 0.019, 0.038], 0.008, brass, [0, 0.016, 0])
  const fingers = [-1, 0, 1].map((i) => {
    const knuckle = group([i * 0.016, 0.022, -0.009], hand)
    rounded(knuckle, [0.011, 0.026, 0.012], 0.004, coral, [0, 0.011, 0])
    return knuckle
  })
  rounded(hand, [0.013, 0.027, 0.013], 0.005, coral, [-0.027, 0.017, 0.002]).rotation.z = 0.52
  hand.visible = false
  rounded(root, [0.048, 0.021, 0.043], 0.009, coral, [
    chuteStart[0],
    chuteStart[1] + 0.011,
    chuteStart[2] - 0.029,
  ])
  rounded(root, [0.05, 0.006, 0.011], 0.002, cream, [
    chuteStart[0],
    chuteStart[1] + 0.02,
    chuteStart[2] - 0.029,
  ])
  const canopy = group(chuteStart)
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4
    const panel = new T.SphereGeometry(1, 4, 6, angle, Math.PI / 4, 0, 1.44)
    piece(canopy, panel, i % 2 ? cream : coral, [0, 0.2, 0]).scale.set(0.16, 0.067, 0.139)
    const apex = new T.Vector3(-0.152 * Math.cos(angle), 0.207, 0.133 * Math.sin(angle))
    const harness = new T.Vector3(0, 0.055, 0)
    const midpoint = harness.clone().lerp(apex, 0.5)
    const line = piece(canopy, cylinder, cream, [midpoint.x, midpoint.y, midpoint.z])
    apex.sub(harness)
    line.scale.set(0.0012, apex.length(), 0.0012)
    line.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), apex.normalize())
  }
  canopy.visible = false
  const tracks: T.Matrix4[] = []
  const print = new T.Object3D()
  print.scale.set(0.008, 0.0015, 0.014)
  for (const [a, b] of paths.slice(0, -1).map((p, i) => [p, paths[i + 1]])) {
    const count = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.29)
    const yaw = Math.atan2(b[0] - a[0], b[2] - a[2])
    print.rotation.y = yaw
    for (let n = 0; n < count; n++) {
      const t = (n + 0.4) / count
      const x = T.MathUtils.lerp(a[0], b[0], t),
        z = T.MathUtils.lerp(a[2], b[2], t)
      for (const sign of [-1, 1]) {
        print.position.set(
          x + sign * (0.011 * Math.cos(yaw) + 0.012 * Math.sin(yaw)),
          2.564,
          z + sign * (0.012 * Math.cos(yaw) - 0.011 * Math.sin(yaw)),
        )
        print.updateMatrix()
        tracks.push(print.matrix.clone())
      }
    }
  }
  const route = new T.InstancedMesh(sphere, amber, tracks.length)
  tracks.forEach((matrix, i) => route.setMatrixAt(i, matrix))
  root.add(route)
  route.visible = false

  let ride: { from: T.Vector3; to: Spawn; start: number; upward: boolean } | undefined
  let reveal: { at: Spawn; time: number } | undefined
  let descent: { from: Point; start: number; drift: number } | undefined
  let swing = -Infinity
  let sighting = -Infinity
  const end = new T.Vector3(),
    position = new T.Vector3(),
    up = new T.Vector3(0, 1, 0)
  const segment = new T.Vector3()
  const easing = (n: number) => n * n * (3 - 2 * n)
  function move(frame: Frame, to: Spawn) {
    const from = new T.Vector3(frame.player.x, frame.player.y, frame.player.z)
    ride = { from, to, start: frame.time, upward: to[1] > from.y }
    audio.play('pickup')
  }
  function exitGoal(frame: Frame): Point {
    const { x, y, z } = frame.player
    if (x > 3.55 && y < 2.72 && z > -10.11 && z < -9.7) return [3.76, 2.56, -10.19]
    if (x > 3.55 && y < 2.72 && z <= -10.11) return [3.42, 2.56, -10.18]
    if (x > 2.29) return z < -8.3 || z > -7.92 ? paths[0] : paths[1]
    return Math.abs(z - threshold[2]) > 0.18 ? paths[2] : threshold
  }
  return {
    steps: 128,
    spawn(step) {
      const found = step & pantsMask
      if (found === pantsMask) return step & spotted ? lookout : entrance
      if (found & 8) return floor
      if (found & 4) return baskets
      if (found & 2) return desk
      if (step & spotted) return lookout
      return found || step & briefed ? deck : entrance
    },
    update(frame) {
      const { player, step, time, action } = frame
      const found = step & pantsMask
      const missing = searches.map((search, i) => ({ ...search, i })).filter(({ i }) => !(found & (1 << i)))
      const complete = found === pantsMask
      const hint = complete
        ? player.y >= lookout[1] - 0.05
          ? frame.touch
            ? tr('Hopp fra planken og hold Fly for å sveve.', 'Jump from the plank and hold Fly to glide.')
            : tr('Hopp fra planken og hold F for å sveve.', 'Jump from the plank and hold F to glide.')
          : tr(
            'Følg gullsporene til badet. Du kan også lette fra masta.',
            'Follow the golden trail to the bathroom. You can also glide from the mast.',
          )
        : tr(
          `Let i alle fire buksene (${4 - missing.length} av 4). Vinsjene løfter deg opp.`,
          `Search all four pairs of pants (${4 - missing.length} of 4). Use the winches to reach them.`,
        )
      const candidates = missing
        .map(({ check, i }) => {
          const station = stations[i]
          return {
            goal: station && player.y < station.landing[1] - 0.17 ? point(station.ground) : point(check),
          }
        })
        .sort((a, b) => distance(frame, a.goal) - distance(frame, b.goal))
      const goal = complete ? exitGoal(frame) : candidates[0]?.goal

      route.visible = complete
      pantModels.forEach(({ pants, mark, treasure }, i) => {
        pants.rotation.z = 0.055 * Math.sin(time * 2.7 + i)
        mark.rotation.set(time * 2, time * 2.5 + i, 0.34)
        mark.position.y = 0.102 + 0.008 * Math.sin(time * 4 + i)
        mark.visible = !(found & (1 << i))
        treasure.visible = !mark.visible
        if (treasure.visible) {
          treasure.position.y = 0.101 + 0.005 * Math.sin(time * 4 + i)
          treasure.rotation.y = time * 1.6
        }
      })
      sailors.forEach((model, i) => {
        const d = distance(frame, model.position.toArray())
        model.visible = d < 2.9
        if (model.visible) {
          if (d < 0.56) {
            const turn =
              Math.atan2(player.x - model.position.x, player.z - model.position.z) - model.rotation.y
            model.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, frame.dt * 8)
          }
          poseFigure(model, time + i * 0.7, 0, 0)
        }
      })
      for (const [i, { wheel, flag }] of wheels.entries()) {
        flag.rotation.y = 0.18 * Math.sin(time * 3 + i)
        if (ride && ride.to === stations[i].landing) wheel.rotation.z -= frame.dt * 15
        if (ride && ride.to === stations[i].ground) wheel.rotation.z += frame.dt * 15
      }
      const glimpse = (time - sighting) / 2.4
      guard.visible = glimpse >= 0 && glimpse < 1
      if (guard.visible) {
        guard.position.set(
          T.MathUtils.lerp(3.02, 1.94, glimpse),
          2.56,
          T.MathUtils.lerp(-8.45, -8.17, glimpse),
        )
        guard.rotation.y = -1.32
        animateRobot(guard, time, true)
      }

      const age = time - (reveal?.time ?? -Infinity)
      fold.visible = !!reveal && age < 4
      if (fold.visible && reveal) {
        const [x, y, z] = reveal.at
        fold.position.set(x, y + 0.113 + 0.01 * Math.sin(age * 4), z - 0.046)
        fold.rotation.set(0.2, time * 2.4, 0.18 * Math.sin(age * 3))
      }

      const phase = Math.sin(time * 2.7)
      const hasMedal = !!(step & wonPractice)
      const inReach = hasMedal || Math.abs(phase) < 0.58
      pendulum.rotation.z = hasMedal ? 0.18 : phase * 0.76
      const pop = Math.max(0, 1 - (time - swing) / 0.5)
      pendulum.rotation.x = hasMedal ? -0.16 - pop * 1.35 : 0
      targetRing.visible = inReach
      sabre.visible = pop > 0
      if (sabre.visible) {
        sabre.position.set(
          player.x + 0.018,
          player.y + 0.014 + 0.034 * pop,
          player.z - 0.032 - 0.026 * (1 - pop),
        )
        sabre.rotation.set(-0.7 + pop * 0.9, 0.25, 1.6 - 2.25 * pop)
      }
      if (descent) {
        const progress = Math.min(1, (time - descent.start) / 3.4)
        descent.drift = T.MathUtils.clamp(descent.drift - frame.right * frame.dt * 0.12, -0.08, 0.08)
        const x = T.MathUtils.lerp(descent.from[0], chuteLanding[0], easing(Math.min(progress * 4, 1)))
        const z = T.MathUtils.lerp(descent.from[2], chuteLanding[2], progress) + descent.drift
        const y = T.MathUtils.lerp(descent.from[1], chuteLanding[1], Math.max(0, (progress - 0.13) / 0.87))
        canopy.visible = progress < 1
        canopy.position.set(x + 0.072, y, z)
        canopy.rotation.z = 0.11 * Math.sin(time * 4) + frame.right * 0.18
        canopy.scale.setScalar(T.MathUtils.lerp(0.3, 1, easing(Math.min(progress * 8, 1))))
        if (progress === 1) {
          descent = undefined
          audio.play('land')
        }
        const pitch = T.MathUtils.lerp(0.76, -0.18, easing(Math.min(progress * 3, 1)))
        return {
          hint: tr('Styr fallskjermen mot høyre eller venstre.', 'Steer the parachute left or right.'),
          warp: [x, y, z, -Math.PI / 2, pitch],
          lock: progress < 1,
          hideHands: progress < 1,
        }
      }

      if (ride) {
        const progress = T.MathUtils.clamp((time - ride.start) / 1.2, 0, 1)
        if (progress === 1) {
          const { to } = ride
          ride = undefined
          rope.visible = false
          hand.visible = false
          if (to === lookout) {
            sighting = time
            audio.play('collect')
            return {
              hint,
              goal,
              warp: to,
              next: step | spotted,
              message: tr('Der er blikkvakta! Den smetter inn på badet.', 'There’s the tin guard! It slips into the bathroom.'),
            }
          }
          audio.play('land')
          return { hint, goal, warp: to }
        }
        const { from, to, upward } = ride
        const [slideStart, slideEnd] = upward ? [0.64, 0.88] : [0.12, 0.38]
        const high = Math.max(from.y, to[1]) + 0.064
        const lateral = easing(T.MathUtils.clamp((progress - slideStart) / (slideEnd - slideStart), 0, 1))
        const height =
          progress <= slideStart
            ? T.MathUtils.lerp(from.y, high, easing(progress / slideStart))
            : T.MathUtils.lerp(
                high,
                to[1],
                easing(T.MathUtils.clamp((progress - slideEnd) / (1 - slideEnd), 0, 1)),
              )
        position.set(
          T.MathUtils.lerp(from.x, to[0], lateral),
          height,
          T.MathUtils.lerp(from.z, to[2], lateral),
        )
        end.set(upward ? to[0] : from.x, Math.max(from.y, to[1]) + 0.22, upward ? to[2] : from.z)
        hand.visible = true
        hand.position.copy(end)
        if (upward) hand.position.lerp(from, Math.max(0, 1 - progress * 14))
        hand.rotation.z = 0.15 * Math.sin(progress * Math.PI)
        for (const [i, finger] of fingers.entries())
          finger.rotation.x = -1.22 * Math.min(1, progress * 12) + i * 0.06
        end.copy(hand.position)
        rope.position.copy(position).lerp(end, 0.5).y += 0.027
        end.sub(position).y -= 0.054
        rope.quaternion.setFromUnitVectors(up, segment.copy(end).normalize())
        rope.scale.y = end.length()
        rope.visible = true
        return { hint, goal, lock: true, warp: [position.x, position.y, position.z, to[3], to[4]] }
      }

      const available: {
        point: readonly number[]
        radius: number
        prompt: string
        use: () => Partial<Beat>
      }[] = []
      for (const { check, i, name, message } of missing) {
        available.push({
          point: check,
          radius: i === 0 ? 0.092 : 0.14,
          prompt: tr('Let i ', 'Search ') + name,
          use: () => {
            const next = step | (1 << i)
            const last = (next & pantsMask) === pantsMask
            audio.play(last ? 'win' : 'collect')
            if (last) reveal = { at: check, time }
            return {
              next,
              message: last
                ? (i === 1 ? tr('En lekesabel og et brettet kart!', 'A toy sword and a folded map!') : tr('Et kart, brettet som et papirfly!', 'A map folded into a paper plane!')) +
                  tr(' Blikkvakta gikk mot badet.', ' The tin guard headed toward the bathroom.')
                : message,
            }
          },
        })
      }
      for (const { ground, landing: to, down, label, name } of stations) {
        available.push({
          point: ground,
          radius: 0.16,
          prompt: label,
          use: () => {
            move(frame, to)
            return { message: tr(`På vei til ${name}!`, `Heading to ${name}!`), lock: true }
          },
        })
        available.push({
          point: down,
          radius: 0.078,
          prompt: tr('Vinsj deg ned på gulvet', 'Winch yourself down to the floor'),
          use: () => {
            move(frame, ground)
            return { lock: true }
          },
        })
      }
      available.push({
        point: captainCall,
        radius: 0.076,
        prompt: tr('Snakk med kapteinen', 'Talk to the captain'),
        use: () => {
          audio.play('click')
          return step & briefed
            ? { message: tr(
              '«Hvis noen finner smultringen min, må dere si fra!»',
              '“If anyone finds my doughnut, let me know!”',
            ) }
            : {
                next: step | briefed,
                message:
                  tr(
                    '«Jeg så blikkvakta! Jeg tegnet et kart, men det ligger i en av de fire buksene mine.»',
                    '“I saw the tin guard! I drew a map, but it’s in one of my four pairs of pants.”',
                  ),
              }
        },
      })
      available.push({
        point: mast,
        radius: 0.077,
        prompt: tr('Klatre til utkikkstønna', 'Climb to the crow’s nest'),
        use: () => {
          move(frame, lookout)
          return { lock: true }
        },
      })
      available.push({
        point: lookout,
        radius: 0.083,
        prompt: tr('Klatre ned fra masta', 'Climb down the mast'),
        use: () => {
          move(frame, deck)
          return { lock: true }
        },
      })
      available.push({
        point: chuteStart,
        radius: 0.066,
        prompt: tr('Hopp med fallskjermen', 'Jump with the parachute'),
        use: () => {
          descent = { from: [player.x, player.y, player.z], start: time, drift: 0 }
          audio.play('jump')
          return { lock: true, message: tr('Fallskjermen folder seg ut. Styr med høyre og venstre.', 'The parachute opens. Steer left and right.') }
        },
      })
      if (step & 2) {
        const prompt = hasMedal
          ? tr('Ring i korken igjen', 'Strike the cork again')
          : inReach
            ? tr('Sving lekesabelen!', 'Swing the toy sword!')
            : tr('Vent på gullringen, så sving', 'Wait for the gold ring, then swing')
        available.push({
          point: practice,
          radius: 0.19,
          prompt,
          use: () => {
            swing = time
            audio.play(hasMedal ? 'click' : inReach ? 'collect' : 'fire')
            if (hasMedal) return { message: tr('Ding! Matrosen bukker for korkmesteren.', 'Ding! The sailor bows to the cork champion.') }
            if (!inReach) return { message: tr('Nesten! Sving når gullringen lyser.', 'Almost! Swing when the gold ring lights up.') }
            return {
              next: step | wonPractice,
              message: tr(
                'Ding! Matrosen kårer deg til verdensmester i korkfekting.',
                'Ding! The sailor names you world champion in cork fencing.',
              ),
            }
          },
        })
      } else {
        available.push({
          point: practice,
          radius: 0.19,
          prompt: tr('Spør matrosen om hjelp', 'Ask the sailor for help'),
          use: () => {
            audio.play('click')
            return {
              message: tr(
                '«Jeg så blå bukser på skrivebordet. Kanskje sabelen fortsatt ligger i lomma?»',
                '“I saw blue pants on the desk. Maybe the sword is still in the pocket?”',
              ),
            }
          },
        })
      }
      if (complete)
        available.push({
          point: threshold,
          radius: 0.15,
          prompt: tr('Følg blikkvakta inn på badet', 'Follow the tin guard into the bathroom'),
          use: () => ({ done: true }),
        })

      const encounter = available
        .filter(({ point, radius }) => distance(frame, point) < radius)
        .sort((a, b) => distance(frame, a.point) - distance(frame, b.point))[0]
      if (!encounter) return { hint, goal }
      return {
        hint,
        goal,
        prompt: encounter.prompt,
        ...(action ? { usedAction: true, ...encounter.use() } : {}),
      }
    },
  }
}
