import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { buildMap, ladders, type Point } from '../src/map.ts'
import { MINI_WALK_SPEED, Motor, MOUSE_WALK_SPEED } from '../src/movement.ts'

const house = JSON.parse(readFileSync(new URL('../public/house.json', import.meta.url), 'utf8'))
const { solids } = buildMap(house.boxes)
const layout = process.env.HOUSEMOUSE_LAYOUT
  ? JSON.parse(readFileSync(process.env.HOUSEMOUSE_LAYOUT, 'utf8'))
  : undefined
if (layout) solids.push(...layout.extras)
const idle = { forward: 0, right: 0, sprint: false, jump: false, crouch: false }

function walk(from: Point, toX: number, toZ: number, frames?: number, mini = false) {
  const motor = new Motor(solids, layout?.ladders ?? ladders)
  motor.mini = mini
  motor.reset(...from)
  const speed = mini ? MINI_WALK_SPEED : MOUSE_WALK_SPEED
  frames ??= (1 + 1.5 * Math.hypot(toX - from[0], toZ - from[2]) / speed) * 60
  for (let frame = 0; frame < frames; frame++) {
    const dx = toX - motor.x
    const dz = toZ - motor.z
    if (Math.hypot(dx, dz) < 0.008) return { motor, reached: true }
    motor.step(1 / 60, Math.atan2(-dx, -dz), { ...idle, forward: 1 })
  }
  return { motor, reached: false }
}

function assertStandingPassage(from: Point, x: number, z: number) {
  const { motor, reached } = walk(from, x, z)
  assert.ok(reached, `Stopped at (${motor.x.toFixed(3)}, ${motor.z.toFixed(3)}) before (${x}, ${z})`)
  assert.ok(motor.grounded && !motor.crouched)
  assert.equal(motor.y, -0.09)
}

test('the mouse can walk beneath the terrace sectional and table', () => {
  assertStandingPassage([2.32, -0.09, 0.57], 3.58, 0.57)
  assertStandingPassage([2.32, -0.09, 1.62], 3.68, 1.62)
})

test('the open side of the dark terrace bench fits the standing mouse', () => {
  assertStandingPassage([1.42, -0.09, 1.9], 1.04, 1.9)
})

test('the mouse can cross the lawn beneath the apple tree swing', () => {
  assertStandingPassage([2.57, -0.09, 8.145], 1.38, 8.145)
})

test('the sofa leg, low bench rail, and apple trunk still block a direct walk', () => {
  assert.equal(walk([2.32, -0.09, 0.912], 2.64, 0.912).reached, false)
  assert.equal(walk([1.04, -0.09, 1.9], 0.79, 1.9).reached, false)
  assert.equal(walk([1.08, -0.09, 8.29], 0.58, 8.29).reached, false)
})

test('the open terrace door leaf has room beneath its panel', () => {
  assertStandingPassage([1.44, -0.09, 0.74], 1.82, 0.74)
  // Give the mouse enough time to move beyond the panel face in open air.
  const { motor, reached } = walk([1.525, 0.09, 0.74], 1.61, 0.74, 9)
  assert.equal(reached, false)
  assert.ok(motor.x > 1.538 && motor.x < 1.54)
})

test('the lawn beside the playhouse still reaches its solid walls', () => {
  assertStandingPassage([1.98, -0.09, 8.58], 1.98, 9.64)
  const wall = walk([2.18, -0.09, 9.64], 1.84, 9.64)
  assert.equal(wall.reached, false)
  assert.ok(wall.motor.x > 1.93 && wall.motor.x < 1.932)
  assert.equal(walk([0.8, -0.09, 8.65], 0.8, 9.15).reached, false)
  assert.equal(walk([1.473, -0.083, 9.7], 1.473, 10.13).reached, false)
})

for (const mini of [false, true]) {
  test(`${mini ? 'the miniature figure' : 'the mouse'} can walk in, across the playhouse floor and out`, () => {
    for (const [from, toX, toZ, expectedY] of [
      [[1.473, -0.09, 8.58], 1.473, 9.45, -0.083],
      [[1.473, -0.083, 9.45], 0.7, 9.58, -0.083],
      [[1.473, -0.083, 9.45], 1.473, 8.58, -0.09],
    ] as const) {
      const { motor, reached } = walk([...from], toX, toZ, undefined, mini)
      assert.ok(reached, `Stopped at (${motor.x.toFixed(3)}, ${motor.z.toFixed(3)}) before (${toX}, ${toZ})`)
      assert.ok(motor.grounded && !motor.crouched)
      assert.equal(motor.y, expectedY)
    }
  })

  test(`${mini ? 'the miniature figure' : 'the mouse'} can jump onto the playhouse cushion`, () => {
    const motor = new Motor(solids, layout?.ladders ?? ladders)
    motor.mini = mini
    motor.reset(0.724, -0.083, 9.8)
    for (let frame = 0; frame < 90; frame++) {
      motor.step(1 / 60, Math.PI / 2, { ...idle, forward: motor.x > 0.64 ? 1 : 0, jump: frame === 0 })
    }
    assert.ok(motor.grounded && !motor.crouched)
    assert.ok(motor.x >= 0.61 && motor.x <= 0.65, `Expected to reach the cushion, got x=${motor.x}`)
    assert.equal(motor.y, 0.108)
  })
}

test('the outward-swinging leaf remains solid next to the doorway', () => {
  const leaf = walk([1.45, -0.09, 8.68], 1, 8.68)
  assert.equal(leaf.reached, false)
  assert.ok(leaf.motor.x > 1.226 && leaf.motor.x < 1.228)
})
