import { tr } from './i18n.ts'
import * as T from 'three'
import { catalogue, positionItem } from '../house/collection/catalog.ts'
import { deckHeight, downstairs, upstairs, Sweep, VacuumDeck } from './sweep.ts'
import type { Sound } from './sound.ts'
import type { Box, Motor } from './movement.ts'

function piece(group: T.Group, shape: T.BufferGeometry, color: number, x: number, y: number, z: number) {
  const mesh = new T.Mesh(shape, new T.MeshStandardMaterial({ color, roughness: 0.7 }))
  mesh.position.set(x, y, z)
  group.add(mesh)
  return mesh
}

function stopSignWorker() {
  const model = new T.Group()
  model.name = 'stop-sign-worker'
  const body = new T.Group()
  model.add(body)
  const orange = 0xf18122
  const yellow = 0xffd332
  const navy = 0x304259
  const cream = 0xffd8a7
  piece(body, new T.BoxGeometry(0.034, 0.035, 0.024), orange, 0, 0.0175, 0)
  piece(body, new T.BoxGeometry(0.035, 0.006, 0.025), 0xf9efbb, 0, 0.011, 0)
  piece(body, new T.SphereGeometry(0.019, 12, 8), cream, 0, 0.051, 0)
  piece(
    body,
    new T.SphereGeometry(0.022, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    yellow,
    0,
    0.055,
    0,
  ).scale.y = 0.8
  piece(body, new T.CylinderGeometry(0.024, 0.024, 0.004, 16), yellow, 0, 0.055, 0.002)
  const leg = new T.BoxGeometry(0.013, 0.025, 0.013)
  const boot = new T.BoxGeometry(0.015, 0.009, 0.019)
  const eye = new T.SphereGeometry(0.0017, 6, 4)
  const legs = [-1, 1].map((side) => {
    piece(body, eye, navy, side * 0.006, 0.049, 0.018)
    const joint = new T.Group()
    joint.position.x = side * 0.009
    piece(joint, leg, navy, 0, -0.012, 0)
    piece(joint, boot, navy, 0, -0.023, 0.004)
    body.add(joint)
    return joint
  })
  piece(body, new T.BoxGeometry(0.034, 0.012, 0.012), orange, 0.021, 0.022, 0.011)
  piece(body, new T.BoxGeometry(0.012, 0.024, 0.012), orange, -0.019, 0.012, 0)
  piece(body, new T.SphereGeometry(0.006, 8, 6), cream, 0.039, 0.022, 0.011)
  piece(body, new T.CylinderGeometry(0.0025, 0.0025, 0.072, 8), navy, 0.041, 0.042, 0.011)
  for (const [radius, color, z] of [
    [0.024, 0xfff4e3, 0.011],
    [0.0215, 0xbf292d, 0.013],
  ] as const) {
    const disc = new T.CylinderGeometry(radius, radius, 0.003, 8)
    disc.rotateY(Math.PI / 8).rotateX(Math.PI / 2)
    piece(body, disc, color, 0.041, 0.078, z)
  }
  piece(body, new T.BoxGeometry(0.025, 0.006, 0.001), 0xfff4e3, 0.041, 0.078, 0.015)
  return {
    model,
    sit(seated: boolean) {
      body.position.y = seated ? 0.008 : 0.027
      for (const joint of legs) joint.rotation.x = seated ? -Math.PI / 2 : 0
    },
  }
}

function crumbsOnPlate() {
  const plate = new T.Group()
  plate.name = 'vacuum-crumbs'
  piece(plate, new T.CylinderGeometry(0.035, 0.027, 0.007, 16), 0x4aa9b5, 0, 0.0035, 0)
  const crumbs = new T.DodecahedronGeometry(0.008, 0)
  for (const [x, z, scale] of [
    [-0.018, 0.004, 0.8],
    [0, -0.009, 1.1],
    [0.017, 0.006, 0.9],
  ]) {
    const crumb = piece(plate, crumbs, 0xefbc67, x, 0.012, z)
    crumb.scale.set(scale, 0.7, 1)
  }
  return plate
}

function sockModel() {
  const sock = new T.Group()
  sock.name = 'vacuum-sock'
  piece(sock, new T.CapsuleGeometry(0.013, 0.027, 4, 10), 0x8255bd, 0, 0.012, 0).rotation.x = Math.PI / 2
  piece(sock, new T.CapsuleGeometry(0.014, 0.037, 4, 10), 0x8255bd, 0.019, 0.01, -0.021).rotation.z =
    Math.PI / 2
  piece(sock, new T.BoxGeometry(0.03, 0.012, 0.008), 0xf2a8d7, 0, 0.019, 0.017)
  return sock
}

// Keep the route progress for each floor, reusing the same rendering and
// audio resources. The S7 never crosses the stairs or hits through a floor.
export function storyVacuum(scene: T.Scene, sound: Sound, texture: T.Texture, solids: Box[]) {
  const item = catalogue.find((i) => i.id === 'roborock-s7')!
  const robot = positionItem(item)
  const shadow = new T.Mesh(
    new T.PlaneGeometry(0.46, 0.46),
    new T.MeshBasicMaterial({
      color: 0x251209,
      transparent: true,
      map: texture,
      depthWrite: false,
      opacity: 0.9,
    }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.001
  robot.add(shadow)
  const lamp = new T.PointLight(0xff5235, 0.032, 0.42)
  lamp.position.set(0, 0.081, 0.177)
  robot.add(lamp)
  const deck = new VacuumDeck(solids)
  const worker = stopSignWorker()
  const crumbs = crumbsOnPlate()
  const sock = sockModel()
  scene.add(robot, worker.model, crumbs, sock)
  let living: Sweep, bedroom: Sweep
  let route: Sweep
  const downstairsStation = [3.57, 0, -4.42] as const
  const upstairsStation = [0.91, 2.56, -8.4] as const
  let station: readonly [number, number, number] = downstairsStation
  const boarding = new Map<Sweep, number>()
  let warning = false
  let active = false
  let riding = false
  let prompt = ''
  let brushTime = 0

  function suspend() {
    deck.hide()
    active = riding = warning = robot.visible = worker.model.visible = crumbs.visible = sock.visible = false
    prompt = ''
    sound.stopVacuum()
  }

  function dressRoute(dt: number, player: Motor) {
    const { x, y, z, age, angle } = route
    robot.visible = true
    robot.position.set(x, y, z)
    robot.rotation.y = angle
    if (active && !route.sockStuck) brushTime += dt
    item.animate?.(robot.children[0] as T.Group, brushTime)

    const [workerX, workerY, workerZ] = station
    const workerOffsetX = 0.09 * Math.cos(angle) - 0.056 * Math.sin(angle)
    const workerOffsetZ = -0.09 * Math.sin(angle) - 0.056 * Math.cos(angle)
    const seatY = y + deckHeight
    const clear = deck.clear(x + workerOffsetX, seatY, z + workerOffsetZ, 0.11, 0.057)
    if (active && clear && !boarding.has(route) && Math.hypot(x - workerX, z - workerZ) < 0.34)
      boarding.set(route, age)
    const started = boarding.get(route)
    if (started === undefined) {
      worker.model.position.set(workerX, workerY, workerZ)
      worker.model.rotation.y = Math.atan2(player.x - workerX, player.z - workerZ)
      worker.model.visible = true
      worker.sit(false)
    } else {
      const board = Math.min(1, (age - started) / 0.33)
      worker.model.position.set(
        T.MathUtils.lerp(workerX, x + workerOffsetX, board),
        T.MathUtils.lerp(workerY, seatY, board) + Math.sin(board * Math.PI) * 0.11,
        T.MathUtils.lerp(workerZ, z + workerOffsetZ, board),
      )
      worker.model.rotation.y = angle
      worker.model.visible = clear
      worker.sit(board > 0.55)
    }

    const bait = route.bait
    const floor = route === bedroom ? 2.56 : 0
    const [cx, cz] = bait.crumbSide
    crumbs.position.set(cx, floor, cz)
    crumbs.visible = active && (route.canOfferCrumbs || route.crumbsPlaced)
    const [sx, sz] = route.sockPlaced ? bait.sockRoute : bait.sockSide
    sock.position.set(sx, floor, sz)
    sock.rotation.y = Math.PI / 4
    if (route.sockStuck) {
      sock.position.set(x + Math.sin(angle) * 0.165, y + 0.013, z + Math.cos(angle) * 0.165)
      sock.rotation.y = angle
    }
    sock.visible = active
  }

  function nearby(player: Motor, position: T.Vector3) {
    const dx = player.x - position.x
    const dz = player.z - position.z
    return Math.abs(player.y - position.y) < 0.038 && Math.hypot(dx, dz) < 0.145
  }

  return {
    get warning() {
      return warning
    },
    get riding() {
      return riding
    },
    get prompt() {
      return prompt
    },
    suspend,
    reset() {
      living = new Sweep(downstairs, 0)
      bedroom = new Sweep(upstairs, 2.56)
      route = living
      boarding.clear()
      brushTime = 0
      suspend()
    },
    prepare(dt: number, player: Motor, keys: number) {
      const upper = player.y >= 2.38
      const next = upper ? bedroom : living
      if (next !== route) deck.hide()
      route = next
      station = upper ? upstairsStation : downstairsStation
      // The first key wakes the vacuum downstairs. Going upstairs also
      // works before finding a key, for players exploring out of order.
      active = upper || keys > 0
      deck.move(route, dt, player, active)
      dressRoute(dt, player)
    },
    update(player: Motor, yaw: number, action: boolean) {
      const { x, y, z, age } = route
      const dx = x - player.x,
        dz = z - player.z
      const distance = Math.hypot(dx, dz, y - player.y)
      const pan = (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / Math.max(distance, 0.001)
      if (active && !route.sockStuck) sound.vacuum(distance, pan)
      else sound.stopVacuum()
      const wasRiding = riding
      riding = deck.riding(player)
      const hazardous = active && !riding && !deck.exiting && !route.sockStuck && !route.eating
      warning = hazardous && !route.retreating && distance < 0.74 && player.y < y + 0.1
      lamp.intensity = warning ? 0.08 + 0.04 * Math.sin(15 * age) : active ? 0.015 : 0
      const contact = hazardous && route.bump(player)
      let message = riding && !wasRiding ? tr('Skyss med Roborock! Gå eller hopp av når du vil.', 'Catch a ride on Roborock! Walk or jump off whenever you like.') : undefined
      let usedAction = false
      prompt = ''
      if (active && route.canOfferCrumbs && nearby(player, crumbs.position)) {
        prompt = tr('Lok Roborock med smuler', 'Lure Roborock with crumbs')
        if (action && route.offerCrumbs()) {
          message = tr(
            'Smulene er klare. Roborock svinger innom på neste runde.',
            'The crumbs are ready. Roborock will stop by on its next round.',
          )
          usedAction = true
        }
      } else if (active && route.canOfferSock && nearby(player, sock.position)) {
        prompt = tr('Mat Roborock med sokken', 'Feed the sock to Roborock')
        if (action && route.offerSock()) {
          message = tr(
            'Sokken ligger klar. Den får Roborock til å stoppe litt.',
            'The sock is ready. It’ll make Roborock stop for a bit.',
          )
          usedAction = true
        }
      }
      if (usedAction) prompt = ''
      return { contact, usedAction, message }
    },
  }
}
