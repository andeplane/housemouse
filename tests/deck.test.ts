import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import {
  deckHeight,
  deckVisit,
  shipAt,
  shipBoardingRoute,
  shipBoxes,
} from '../house/collection/reference/ship-layout.ts'
import { buildMap } from '../src/map.ts'
import {
  MINI_WALK_SPEED,
  Motor,
  MOUSE_WALK_SPEED,
  type Box,
  type Ladder,
  type Motion,
} from '../src/movement.ts'

const [shipX, shelfY, shipZ] = shipAt
const deckY = shelfY + deckHeight / 1000
const shelf: Box = {
  x0: shipX - 0.1235,
  x1: shipX + 0.1235,
  y0: shelfY - 0.021,
  y1: shelfY,
  z0: shipZ - 0.3935,
  z1: shipZ + 0.3935,
}
const hull = shipBoxes.map(([x0, x1, y0, y1, z0, z1]) => ({
  x0: shipX - z1,
  x1: shipX - z0,
  y0: shelfY + y0,
  y1: shelfY + y1,
  z0: shipZ + x0,
  z1: shipZ + x1,
}))
const walk: Motion = { forward: 1, right: 0, crouch: false, jump: false, sprint: false }

const furnishedFile = process.env.HOUSEMOUSE_LAYOUT
const furnished: { extras: Box[]; ladders: Ladder[] } | undefined = furnishedFile
  ? JSON.parse(readFileSync(furnishedFile, 'utf8'))
  : undefined
const solids = [shelf, ...hull]
if (furnished) {
  const house = JSON.parse(readFileSync(new URL('../public/house.json', import.meta.url), 'utf8'))
  solids.splice(0, solids.length, ...buildMap(house.boxes).solids, ...furnished.extras)
}
const ladders = furnished?.ladders ?? [shipBoardingRoute]

function makeMotor(mini = true) {
  const motor = new Motor(solids, ladders)
  motor.mini = mini
  return motor
}

function near(actual: number, expected: number, tolerance = 0.00001) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} should be near ${expected}`)
}

function walkTo(motor: Motor, x: number, z: number, y: number) {
  const pace = motor.mini ? MINI_WALK_SPEED : MOUSE_WALK_SPEED
  const distance = () => Math.hypot(motor.x - x, motor.z - z)
  const frames = Math.ceil((distance() / pace + 0.15) * 60)
  for (let i = 0; i < frames && distance() > 0.004; i++) {
    const angle = Math.atan2(motor.x - x, motor.z - z)
    motor.step(1 / 60, angle, walk)
    assert.ok(motor.grounded && !motor.crouched)
    near(motor.y, y)
  }
  near(distance(), 0, 0.004)
}

function deckWalk(motor: Motor, length: number, across: number) {
  walkTo(motor, shipX - across, shipZ + length, deckY)
}

test('a miniature player can walk to the helm, pass the dinghy, and reach the bow', () => {
  const motor = makeMotor()
  motor.reset(...deckVisit)
  assert.ok(motor.grounded && !motor.crouched)
  near(motor.eyeHeight, 0.033)
  deckWalk(motor, -0.187, -0.049)
  deckWalk(motor, 0.085, -0.049)
  deckWalk(motor, 0.085, 0.049)
  deckWalk(motor, 0.085, 0.022)
  deckWalk(motor, 0.196, 0.014)
})

test('the rail blocks walking overboard and the tapered bow leaves room outside the hull', () => {
  const motor = makeMotor()
  motor.reset(...deckVisit)
  motor.step(0.6, -Math.PI / 2, walk)
  assert.ok(motor.grounded && motor.x > deckVisit[0] && motor.x < shipX + 0.067)
  near(motor.y, deckY)

  motor.reset(shipX + 0.063, deckY, shipZ + 0.197)
  motor.step(0.4, 0, { ...walk, forward: 0 })
  assert.ok(motor.grounded)
  near(motor.y, shelfY)
})

for (const mini of [true, false])
  test(`the ${mini ? 'miniature' : 'story'} player can climb from the shelf and back`, () => {
    const motor = makeMotor(mini)
    const { climbZ, exitX } = shipBoardingRoute
    motor.reset(2.543, shelfY, -8.93)
    walkTo(motor, 2.543, climbZ, shelfY)

    function ride(direction: number, pitch: number, height: number) {
      let climbed = false
      for (let i = 0; i < 180; i++) {
        motor.step(1 / 60, direction, { ...walk, pitch })
        climbed ||= motor.climbing
        if (motor.grounded && Math.abs(motor.y - height) < 0.00001) break
      }
      assert.ok(climbed && motor.grounded && !motor.climbing)
      near(motor.y, height)
    }
    ride(Math.PI / 2, 0.3, deckY)
    near(motor.x, exitX, 0.006)
    ride(-Math.PI / 2, -0.5, shelfY)
    near(motor.x, shipBoardingRoute.climbX, 0.006)
  })
