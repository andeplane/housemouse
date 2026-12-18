import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { buildMap, ladders, start, type Point } from '../src/map.ts'
import { MINI_WALK_SPEED, Motor, MOUSE_WALK_SPEED } from '../src/movement.ts'

const house = JSON.parse(readFileSync(new URL('../public/house.json', import.meta.url), 'utf8'))
const { solids } = buildMap(house.boxes)
const layout = process.env.HOUSEMOUSE_LAYOUT
  ? JSON.parse(readFileSync(process.env.HOUSEMOUSE_LAYOUT, 'utf8'))
  : undefined
if (layout) solids.push(...layout.extras)
const idle = { forward: 0, right: 0, sprint: false, jump: false, crouch: false }

function route(from: Point = start, mini = false) {
  const motor = new Motor(solids, layout?.ladders ?? ladders)
  motor.mini = mini
  motor.reset(...from)
  function tryWalking(x: number, z: number, jump = false) {
    const transitSeconds = Math.hypot(x - motor.x, z - motor.z) / (mini ? MINI_WALK_SPEED : MOUSE_WALK_SPEED)
    for (let frame = 0; frame < (4 + 1.5 * transitSeconds) * 60; frame++) {
      const dx = x - motor.x
      const dz = z - motor.z
      if (Math.hypot(dx, dz) < 0.008) return true
      motor.step(1 / 60, Math.atan2(-dx, -dz), { ...idle, forward: 1, jump })
    }
    return false
  }
  function walk(x: number, z: number, jump = false) {
    const reached = tryWalking(x, z, jump)
    const position = [motor.x, motor.y, motor.z].map((n) => n.toFixed(3)).join(', ')
    assert.ok(reached, `Blocked at (${position}) walking to (${x}, ${z})`)
  }
  function stand(y: number, tolerance = 0.001) {
    for (let frame = 0; frame < 36; frame++) motor.step(1 / 60, 0, idle)
    assert.ok(motor.grounded && !motor.crouched)
    assert.ok(Math.abs(motor.y - y) <= tolerance, `Expected floor at ${y}, got ${motor.y}`)
  }
  return { walk, tryWalking, stand }
}

test('the downstairs bathroom can be entered and left on foot from the game spawn', () => {
  const { walk, stand } = route()
  walk(1.38, -9.58)
  walk(3.3, -9.58)
  stand(0.0155, 0.01)
  walk(1.38, -9.58)
  walk(1.38, -6.04)
  stand(0)
})

test('the mini figure can cross the downstairs bathroom sill in both directions without jumping', () => {
  const { walk, stand } = route(start, true)
  walk(1.38, -9.58)
  walk(3.3, -9.58)
  stand(0.0155, 0.01)
  walk(1.38, -9.58)
  walk(1.38, -6.04)
  stand(0)
})

test('the upstairs bathroom can be entered and left on foot from the stair landing', () => {
  const { walk, stand } = route()
  walk(2.1, -6.04)
  walk(2.1, -5.36)
  walk(0.47, -5.36)
  walk(0.47, -5.55)
  walk(0.47, -8.42, true)
  stand(2.56)

  walk(1.58, -8.42)
  walk(1.58, -5)
  walk(3.4, -5)
  stand(2.563)
  walk(1.58, -5)
  walk(1.58, -8.42)
  stand(2.56)
})

test('the bathtub rim supports a landing and the drain is reachable in the hollow', () => {
  const { walk, stand } = route([3.85, 3.175, -4.905])
  stand(3.175)
  walk(4.132, -4.905)
  stand(2.712, 0.004)
  walk(4.026, -5.823)
  stand(2.712)
})

test('the downstairs shower floor is clear and its glass and tiled sides still block movement', () => {
  const { walk, tryWalking } = route([3.81, 0.008, -10.42])
  walk(4.15, -10.42)
  assert.equal(tryWalking(4.51, -10.42), false)
  assert.equal(route([3.81, 0.008, -10.42]).tryWalking(3.57, -10.42), false)
})

test('the open guest-room door leaves floor space beside its angled leaf', () => {
  const { walk, tryWalking } = route([1.23, 2.56, -12.9])
  walk(1.57, -12.9)
  assert.equal(tryWalking(1.74, -12.9), false)
})

test('the mouse can enter the open end of the chair runner but cannot cross the metal', () => {
  const { walk, tryWalking } = route([0.66, 0, -4.456])
  walk(1.015, -4.456)
  assert.equal(tryWalking(1.19, -4.456), false)
})

test('the lamp legs block movement only near their actual footprint on each floor', () => {
  route([3.94, 0, -3.194]).walk(4.19, -3.194)
  assert.equal(route([4.21, 0, -3.399]).tryWalking(4.34, -3.399), false)

  route([0.3313, 2.56, -10.5437]).walk(0.3313, -10.3562)
  assert.equal(route([0.61, 2.56, -10.5115]).tryWalking(0.51, -10.5115), false)
})

test('the garden door connects the lounge to the lawn and back without jumping', () => {
  const { walk, stand } = route()
  walk(1.38, -0.54)
  walk(1.98, -0.54)
  walk(1.98, 3.98)
  walk(2.85, 4.5)
  stand(-0.09)
  walk(1.98, 3.98)
  walk(1.98, -0.54)
  walk(1.38, -0.54)
  walk(1.38, -6.04)
  stand(0)
})

test('the mini figure can walk down and back up the terrace steps without jumping', () => {
  const { walk, stand } = route([1.38, 0, -0.54], true)
  walk(1.98, -0.54)
  walk(1.98, 0.95)
  walk(1.98, 3.98)
  walk(2.85, 4.5)
  stand(-0.09)
  walk(1.98, 3.98)
  walk(1.98, 0.95)
  walk(1.98, -0.54)
  walk(1.38, -0.54)
  stand(0)
})

test('the mini figure can walk under the open stairs and back out at ground level', () => {
  const { walk, stand } = route(start, true)
  walk(0.047, -6.04)
  stand(0)
  walk(1.38, -6.04)
  walk(0.79, -6.04)
  walk(0.79, -6.6)
  stand(0)
  walk(1.12, -6.6)
  stand(0)
})

test('the walls beside the corrected openings still block movement', () => {
  assert.equal(route([1.38, 0, -9.03]).tryWalking(2.4, -9.03), false)
  assert.equal(route([1.47, 2.56, -5.48]).tryWalking(2.6, -5.48), false)
  assert.equal(route([2.65, 0, -0.39]).tryWalking(2.65, 0.42), false)
})

test('the other upstairs room doors still allow travel in both directions', () => {
  const hall = route([1.55, 2.56, -4.66])
  hall.walk(1.55, -2.53)
  hall.walk(1.56, -1.82)
  hall.walk(1.55, -2.53)
  hall.walk(1.55, -4.66)

  const bedroom = route([1.59, 2.56, -4.55])
  bedroom.walk(1.7, -3.92)
  bedroom.walk(2.52, -3.92)
  bedroom.walk(1.7, -3.92)
  bedroom.walk(1.59, -4.55)

  const milo = route([1.5, 2.56, -8.3])
  milo.walk(2.85, -8.13)
  milo.walk(1.5, -8.3)

  const entry = route([1.21, 2.56, -10.6])
  entry.walk(1.21, -11.6)
  entry.walk(1.1, -11.7)
  entry.walk(1.1, -12.87)
  entry.walk(1.1, -11.7)
  entry.walk(1.21, -10.6)
})
