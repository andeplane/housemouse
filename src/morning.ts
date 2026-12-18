import { tr } from './i18n.ts'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { catalogue, positionItem } from '../house/collection/catalog.ts'
import { figure, outfit, poseFigure } from './figures.ts'
import type { Beat, ChapterFactory, Frame, Spawn } from './chapter.ts'
import type { Point } from './map.ts'

const signSpot: Point = [3.79, 0, -3.41]
const cleanerSpot: Point = [3.6, 0, -3.51]
const breakfastSpot: Point = [2.1, 0, -5.74]
const matSpot: Point = [2.1, 0, -5.466]
const rescueSpot: Point = [2.21, 0, -5.43]
const keepSpot: Point = [1.97, 0, -5.43]
const bathFloor = 2.563
const bathEntry: Point = [3.21, bathFloor, -4.98]
const winchSpot: Point = [3.32, bathFloor, -5.13]
const goodnight: Point = [3.48, bathFloor, -5.13]
const warm = 0xffcf77
const ivory = 0xffedcb
const red = 0xc9403f
const blue = 0x409cae

function rounded(size: Point) {
  return new RoundedBoxGeometry(...size, 1, Math.min(...size) * 0.32)
}

function mesh(group: T.Group, geometry: T.BufferGeometry, colour: number, at: Point, lit = false) {
  const material = lit
    ? new T.MeshBasicMaterial({ color: colour, toneMapped: false })
    : new T.MeshStandardMaterial({ color: colour, roughness: 0.48 })
  const part = new T.Mesh(geometry, material)
  part.position.set(...at)
  group.add(part)
  return part
}

function blocks(group: T.Group, items: [Point, Point][], colour: number) {
  return mesh(
    group,
    mergeGeometries(items.map(([size, at]) => rounded(size).translate(...at))),
    colour,
    [0, 0, 0],
  )
}

const letters: number[][][] = [
  [
    [2, 3],
    [0, 3],
    [0, 1.5],
    [2, 1.5],
    [2, 0],
    [0, 0],
  ],
  [
    [0, 3],
    [2, 3],
    [1, 3],
    [1, 0],
  ],
  [
    [0, 0],
    [0, 3],
    [2, 3],
    [2, 0],
    [0, 0],
  ],
  [
    [0, 0],
    [0, 3],
    [2, 3],
    [2, 1.4],
    [0, 1.4],
  ],
]

function stopSign(root: T.Group) {
  const sign = new T.Group()
  root.add(sign)
  const disc = (r: number, height: number) =>
    new T.CylinderGeometry(r, r, height, 8).rotateY(Math.PI / 8).rotateX(Math.PI / 2)
  mesh(sign, disc(0.042, 0.006), red, [0, 0.061, 0])
  mesh(sign, disc(0.038, 0.0015), ivory, [0, 0.061, 0.004])
  mesh(sign, disc(0.034, 0.0015), red, [0, 0.061, 0.0052])
  mesh(sign, rounded([0.009, 0.052, 0.006]), 0xc1aa87, [0, 0.023, 0])
  const strokes: T.BufferGeometry[] = []
  for (const [index, code] of [0, 1, 2, 3, 3].entries()) {
    const points = letters[code]
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]]
      const dx = (b[0] - a[0]) * 0.0036
      const dy = (b[1] - a[1]) * 0.0036
      strokes.push(
        new T.BoxGeometry(Math.hypot(dx, dy) + 0.0018, 0.0018, 0.001)
          .rotateZ(Math.atan2(dy, dx))
          .translate(
            -0.025 + index * 0.0107 + (a[0] + b[0]) * 0.0018,
            0.056 + (a[1] + b[1]) * 0.0018,
            0.0065,
          ),
      )
    }
  }
  mesh(sign, mergeGeometries(strokes), ivory, [0, 0, 0])
  return sign
}

function breakfast(root: T.Group) {
  const table = new T.Group()
  table.position.set(2.1, 0, -5.858)
  root.add(table)
  blocks(
    table,
    [
      [
        [0.153, 0.007, 0.035],
        [0, 0.033, 0],
      ],
      [
        [0.011, 0.026, 0.027],
        [-0.061, 0.016, 0],
      ],
      [
        [0.011, 0.026, 0.027],
        [0.061, 0.016, 0],
      ],
    ],
    0xa46b43,
  )
  const seats: [Point, Point][] = []
  const plates: T.BufferGeometry[] = []
  const rolls: T.BufferGeometry[] = []
  for (let i = 0; i < 6; i++) {
    const x = ((i % 3) - 1) * 0.051
    const s = i < 3 ? 1 : -1
    seats.push([
      [0.028, 0.012, 0.03],
      [x, 0.006, 0.043 * s],
    ])
    plates.push(new T.CylinderGeometry(0.009, 0.009, 0.003, 12).translate(x, 0.038, 0.009 * s))
    rolls.push(new T.SphereGeometry(0.006, 8, 6).scale(1, 0.54, 0.76).translate(x, 0.043, 0.009 * s))
  }
  blocks(table, seats, blue)
  mesh(table, mergeGeometries(plates), ivory, [0, 0, 0])
  mesh(table, mergeGeometries(rolls), 0xcc8039, [0, 0, 0])
  mesh(table, rounded([0.023, 0.014, 0.022]), 0xc4874f, [-0.099, 0.013, 0.01])
  mesh(table, new T.SphereGeometry(0.009, 9, 6), warm, [-0.099, 0.024, 0.01], true)
  const light = new T.PointLight(0xffd597, 0.007, 0.32)
  light.position.set(-0.044, 0.097, 0.02)
  table.add(light)
  // The back bench faces the table. The front bench turns towards the
  // tunnel entrance so the six faces are visible at mouse height.
  return seats
    .map(([, [x, , z]], i) => ({ x, z, style: { ...outfit(3 + 433 * i), gear: 0, hat: 11 } }))
    .map(({ x, z, style }, i) => {
      const toy = figure(style)
      toy.scale.setScalar(0.49)
      toy.position.set(x, 0.013, z)
      toy.rotation.y = i < 3 ? 0.21 * (1 - i) : 0.18 * (4 - i)
      table.add(toy)
      return toy
    })
}

function letter(root: T.Group) {
  const mat = new T.Group()
  mat.position.set(2.1, 0, -5.53)
  root.add(mat)
  mesh(mat, rounded([0.175, 0.005, 0.072]), 0x6b5049, [0, 0.003, 0])
  const lines = Array.from({ length: 7 }, (_, i): [Point, Point] => [
    [0.003, 0.002, 0.055],
    [-0.07 + i * 0.023, 0.005, 0],
  ])
  blocks(mat, lines, 0xa68052)
  const envelope = new T.Group()
  envelope.position.set(0, 0.018, 0)
  envelope.rotation.set(-0.83, 0, -0.13)
  mat.add(envelope)
  mesh(envelope, rounded([0.081, 0.053, 0.005]), ivory, [0, 0, 0])
  for (const s of [-1, 1]) {
    mesh(envelope, rounded([0.048, 0.002, 0.001]), 0xc1a17d, [s * 0.017, 0.006, 0.003]).rotation.z = s * 0.49
  }
  mesh(envelope, new T.CircleGeometry(0.008, 12), red, [0, -0.004, 0.0038])
  return envelope
}

function duckling(root: T.Group) {
  const duck = new T.Group()
  root.add(duck)
  const egg = new T.SphereGeometry(1, 16, 10)
  const paint = 0xffc53d
  const shapes = [
    egg.clone().scale(0.036, 0.024, 0.027).translate(0, 0.026, 0.003),
    egg.clone().scale(0.02, 0.021, 0.02).translate(0.013, 0.052, 0.012),
    egg.clone().scale(0.019, 0.011, 0.016).rotateZ(-0.48).translate(-0.024, 0.035, 0.003),
  ]
  mesh(duck, mergeGeometries(shapes), paint, [0, 0, 0])
  mesh(duck, egg.clone().scale(0.018, 0.008, 0.012), 0xe27537, [0.029, 0.047, 0.024])
  const eyes = [0.006, 0.027].map((z) => egg.clone().scale(0.0031, 0.0045, 0.0028).translate(0.02, 0.058, z))
  mesh(duck, mergeGeometries(eyes), 0x342f38, [0, 0, 0])
  return duck
}

function bathLift(root: T.Group) {
  const lift = new T.Group()
  lift.position.set(3.6, bathFloor, -5.2)
  root.add(lift)
  const wheel = new T.Group()
  wheel.position.set(-0.156, 0.083, 0.085)
  lift.add(wheel)
  mesh(wheel, new T.TorusGeometry(0.027, 0.0045, 6, 18), warm, [0, 0, 0])
  blocks(
    wheel,
    [
      [
        [0.051, 0.006, 0.006],
        [0, 0, 0],
      ],
      [
        [0.006, 0.051, 0.006],
        [0, 0, 0],
      ],
      [
        [0.011, 0.011, 0.021],
        [0.023, 0, 0.008],
      ],
    ],
    0xa26f3a,
  )
  mesh(lift, rounded([0.051, 0.094, 0.049]), blue, [-0.156, 0.048, 0.062])
  const cable = mesh(lift, new T.CylinderGeometry(0.0022, 0.0022, 1, 6), warm, [0, 1.7, 0])
  const basket = new T.Group()
  lift.add(basket)
  blocks(
    basket,
    [
      [
        [0.138, 0.022, 0.102],
        [0, 0.016, 0],
      ],
      [
        [0.139, 0.033, 0.011],
        [0, 0.036, -0.047],
      ],
      [
        [0.011, 0.034, 0.101],
        [0.064, 0.034, 0],
      ],
      [
        [0.011, 0.034, 0.101],
        [-0.064, 0.034, 0],
      ],
    ],
    0xb27a50,
  )
  mesh(basket, rounded([0.125, 0.007, 0.087]), blue, [0, 0.03, 0])
  mesh(lift, rounded([0.125, 0.019, 0.116]), ivory, [0, 2.32, 0])
  mesh(lift, new T.SphereGeometry(0.013, 10, 6), warm, [0, 2.304, 0.021], true)
  const duck = duckling(lift)
  const motion = T.MathUtils.smoothstep
  return {
    lift,
    render(step: number, time: number, started: number) {
      const drop = step >= 6 ? motion(time - started, 0, 1.45) : 0
      const y = T.MathUtils.lerp(2.08, 0.083, drop)
      cable.scale.y = 2.32 - y
      cable.position.y = (2.32 + y) * 0.5
      basket.position.y = y
      wheel.rotation.z = -drop * Math.PI * 6
      duck.position.set(step < 7 ? 0 : 0.1, step < 7 ? y + 0.039 : 0.088, step < 7 ? 0 : -0.065)
      duck.position.y += Math.sin(time * (step < 7 ? 4 : 7)) * (step < 7 ? 0.006 : 0.019)
      duck.rotation.y = 2.1 + Math.sin(time * 2.5) * 0.24
      return drop >= 1
    },
  }
}

function near({ player }: Frame, p: Point, radius = 0.108) {
  return (
    player.grounded &&
    Math.abs(player.y - p[1]) < 0.035 &&
    Math.hypot(player.x - p[0], player.z - p[2]) < radius
  )
}

function lookAt(from: Point, to: Point, pitch = -0.18): Spawn {
  return [...from, Math.atan2(from[0] - to[0], from[2] - to[2]), pitch]
}

function marker(root: T.Group, spot: Point, colour: number) {
  const disc = mesh(
    root,
    new T.TorusGeometry(0.041, 0.0017, 5, 20),
    colour,
    [spot[0], spot[1] + 0.005, spot[2]],
    true,
  )
  disc.rotation.x = -Math.PI / 2
  return disc
}

export const morning: ChapterFactory = ({ root, audio, borrow }) => {
  const vacuum = positionItem(catalogue.find(({ id }) => id === 'roborock-s7')!)
  borrow(vacuum)
  vacuum.position.set(3.59, 0, -3.3)
  root.add(vacuum)
  const sign = stopSign(root)
  const diners = breakfast(root)
  for (const diner of diners) borrow(diner)
  const envelope = letter(root)
  const { lift, render } = bathLift(root)
  const ring = marker(root, signSpot, warm)
  const fetchDuck = marker(root, rescueSpot, 0x7ce5df)
  const keepGoing = marker(root, keepSpot, warm)
  let dongAt = -10
  let dropAt = -10

  function actionAt(frame: Frame, spot: Point, hint: string, prompt: string, act: () => Partial<Beat>): Beat {
    const close = near(frame, spot)
    return { hint, goal: spot, prompt: close ? prompt : undefined, ...(close && frame.action ? act() : {}) }
  }

  return {
    steps: 8,
    spawn(step) {
      if (step === 0) return lookAt([3.84, 0, -3.56], signSpot)
      if (step === 1) return lookAt(cleanerSpot, [3.59, 0, -3.3])
      if (step === 2) return lookAt(matSpot, breakfastSpot)
      if (step === 3 || step === 4) return lookAt(matSpot, [2.1, 0, -5.53], -0.45)
      return lookAt(step === 7 ? goodnight : bathEntry, [3.6, 2.7, -5.2], 0.13)
    },
    update(frame) {
      const { step, time, player } = frame
      const inLounge = player.y < 0.8 && player.z > -5.3
      const byMousehole =
        player.y < 0.25 && Math.abs(player.x - 2.1) < 0.28 && Math.abs(player.z + 5.74) < 0.67
      vacuum.visible = inLounge
      sign.visible = inLounge
      sign.rotation.set(0, 0, 0)
      if (step === 0) {
        sign.position.set(signSpot[0], 0.009, signSpot[2] + 0.031)
        sign.rotation.x = -Math.PI / 2
      } else if (step === 1) {
        sign.position.set(player.x + 0.057, player.y + 0.03, player.z - 0.065)
        sign.rotation.z = -0.1
      } else {
        sign.position.set(3.59, 0.088, -3.244)
        sign.rotation.z = 0.07
      }
      ring.visible = step < 2 && inLounge
      const marked = step === 0 ? signSpot : cleanerSpot
      ring.position.set(marked[0], 0.005, marked[2])
      ring.scale.setScalar(1 + 0.12 * Math.sin(time * 6))
      const teatime = Math.max(0, 1 - (time - dongAt) * 0.68)
      for (const [i, diner] of diners.entries()) {
        diner.visible = byMousehole
        if (!diner.visible) continue
        poseFigure(diner, time + i * 0.21, 0, 0)
        diner.rotation.x =
          i === 4 ? -0.58 * Math.sin(Math.PI * teatime) : teatime * 0.2 * Math.sin((time - dongAt) * 11)
        diner.position.y = 0.013 + teatime * (i === 4 ? 0.014 : 0.005)
      }
      envelope.visible = step <= 4
      envelope.rotation.x = step >= 4 ? -0.47 : -0.83
      fetchDuck.visible = keepGoing.visible = step === 4
      lift.visible = step >= 5
      if (step === 0)
        return actionAt(
          frame,
          signSpot,
          tr('Milo har våknet. Se etter noe rødt ved sofaen.', 'Milo is awake. Look for something red by the sofa.'),
          tr('Plukk opp stoppskiltet', 'Pick up the stop sign'),
          () => {
            audio.play('pickup')
            return { next: 1, message: tr('Et stoppskilt i musestørrelse.', 'A mouse-sized stop sign.') }
          },
        )
      if (step === 1)
        return actionAt(
          frame,
          cleanerSpot,
          tr('Gå til Roborock ved den røde sofaen.', 'Go to Roborock by the red sofa.'),
          tr('Sett skiltet på Roborock', 'Put the sign on Roborock'),
          () => {
            audio.play('click')
            return { next: 2, message: tr(
              'Milo setter det på Roborock. God morgen, støvsuger.',
              'Milo sets it on Roborock. Good morning, vacuum.',
            ) }
          },
        )
      if (step === 2) {
        const beat = actionAt(
          frame,
          breakfastSpot,
          tr('Gå inn i musegangen og hils på de seks klossefolkene.', 'Go into the mouse passage and greet the six toy figures.'),
          tr('Spis frokost med klossefolkene', 'Have breakfast with the toy figures'),
          () => {
            dongAt = time
            audio.piano(36)
            audio.piano(43, 0.017)
            return { next: 3, message: tr(
              'Han bakerst lener seg godt tilbake. DONG. Alle seks ser opp.',
              'The one at the back leans back. DONG. All six look up.',
            ) }
          },
        )
        if (player.z > -4.39 && player.x > 2.55) beat.goal = [3.325, 0, -4.44]
        else if (player.z > -4.67 && Math.abs(player.x - 2.1) > 0.21) beat.goal = [2.1, 0, -4.44]
        else if (player.z > -5.5 && Math.abs(player.x - 2.1) > 0.06) beat.goal = matSpot
        return beat
      }
      if (step === 3)
        return actionAt(
          frame,
          matSpot,
          tr('Se på dørmatta ved fyrstikkeska.', 'Look at the doormat by the matchbox.'),
          tr('Åpne brevet fra badeanda', 'Open the letter from the rubber duck'),
          () => {
            audio.play('click')
            return { next: 4, message: tr('«Hei. Jeg er fremdeles i taket.»', '“Hi. I’m still up at the ceiling.”') }
          },
        )
      if (step === 4) {
        const rescue = near(frame, rescueSpot, 0.114) || !near(frame, keepSpot, 0.107)
        return actionAt(
          frame,
          rescue ? rescueSpot : keepSpot,
          tr(
            'Turkis ring: hjelp badeanda. Gul ring: legg brevet i lomma og fortsett.',
            'Teal ring: help the rubber duck. Yellow ring: pocket the letter and move on.',
          ),
          rescue ? tr('Gå til badet og hjelp badeanda', 'Go to the bathroom and help the rubber duck') : tr('Legg brevet i lomma', 'Pocket the letter'),
          () =>
            rescue
              ? {
                  next: 5,
                  warp: lookAt(bathEntry, [3.6, 3.7, -5.2], 0.32),
                  message: tr(
                    'Badeanda har fått kurven sin helt opp i taket.',
                    'The rubber duck got his basket all the way up to the ceiling.',
                  ),
                }
              : { done: true },
        )
      }
      const lowered = render(step, time, dropAt)
      if (step === 5)
        return actionAt(
          frame,
          winchSpot,
          tr('Finn sveiva ved badekaret og få kurven ned.', 'Find the crank by the bathtub and lower the basket.'),
          tr('Sveiv ned kurven', 'Lower the basket'),
          () => {
            audio.play('click')
            dropAt = time
            return { next: 6, message: tr('Et lite gult hode titter over kanten.', 'A little yellow head peeks over the edge.') }
          },
        )
      if (step === 6) {
        if (!lowered) return { hint: tr('Hold øye med kurven mens den kommer ned.', 'Watch the basket as it comes down.'), goal: goodnight }
        return actionAt(frame, goodnight, tr('Gå til kurven ved badekaret.', 'Go to the basket by the bathtub.'), tr('Hjelp badeanda ut', 'Help the rubber duck out'), () => {
          audio.piano(76)
          audio.piano(79, 0.13)
          return { next: 7, message: tr(
            '«Takk! I kveld skal jeg bare opp på vasken.»',
            '“Thanks! Tonight I’m only going as high as the sink.”',
          ) }
        })
      }
      return actionAt(frame, goodnight, tr('Si ha det til badeanda.', 'Say goodbye to the rubber duck.'), tr('Vink til badeanda', 'Wave to the rubber duck'), () => ({
        done: true,
      }))
    },
  }
}
