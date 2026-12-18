import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { buildMap, ladders, type Point } from '../src/map.ts'
import { MINI_WALK_SPEED, Motor, MOUSE_WALK_SPEED } from '../src/movement.ts'

const { boxes } = JSON.parse(readFileSync(new URL('../public/house.json', import.meta.url), 'utf8'))
const { solids } = buildMap(boxes)
const layout = process.env.HOUSEMOUSE_LAYOUT
  ? JSON.parse(readFileSync(process.env.HOUSEMOUSE_LAYOUT, 'utf8'))
  : undefined
if (layout) solids.push(...layout.extras)
const idle = { forward: 0, right: 0, jump: false, sprint: false, crouch: false }

function walk(motor: Motor, x: number, z: number) {
  const floor = motor.y
  const transitSeconds = Math.hypot(x - motor.x, z - motor.z) / (motor.mini ? MINI_WALK_SPEED : MOUSE_WALK_SPEED)
  for (let i = 0; i < (1 + 1.5 * transitSeconds) * 60; i++) {
    const dx = x - motor.x
    const dz = z - motor.z
    const remaining = Math.hypot(dx, dz)
    if (remaining < 0.006) return true
    const forward = Math.min(1, remaining / 0.014)
    motor.step(1 / 60, Math.atan2(-dx, -dz), { ...idle, forward })
    assert.ok(motor.y >= floor - 0.02, `Lost footing at ${motor.x}, ${motor.y}, ${motor.z}`)
    assert.ok(!motor.crouched, `Lost standing clearance at ${motor.x}, ${motor.y}, ${motor.z}`)
  }
  return false
}

function roundTrip(points: Point[], mini = false) {
  const motor = new Motor(solids, layout?.ladders ?? ladders)
  const [first] = points
  motor.mini = mini
  motor.reset(...first)
  for (const [x, y, z] of [...points.slice(1), ...points.slice(0, -1).reverse()]) {
    const reached = walk(motor, x, z)
    const position = [motor.x, motor.y, motor.z].map((n) => n.toFixed(3)).join(', ')
    assert.ok(reached, `Blocked at (${position}) walking to (${x}, ${z})`)
    for (let i = 0; i < 7; i++) motor.step(1 / 60, 0, idle)
    assert.ok(motor.grounded, `No support at (${position})`)
    assert.ok(Math.abs(y - motor.y) <= 0.006, `Expected floor at ${y}, got ${motor.y}`)
  }
}

test('the lit lower bathroom passage connects the vanity to the shower in both directions', () => {
  roundTrip([
    [3.38, 0.0155, -9.9],
    [3.38, 0.006, -10.65],
    [3.23, 0.006, -10.65],
    [3.23, 0.008, -10.841],
    [4.17, 0.008, -10.841],
    [4.17, 0.01, -10.64],
  ])
})

test('the four-centimetre explorer can enter the shower through the secret passage', () => {
  roundTrip([
    [3.38, 0.0155, -9.9],
    [3.38, 0.006, -10.65],
    [3.23, 0.006, -10.65],
    [3.23, 0.008, -10.841],
    [4.17, 0.008, -10.841],
    [4.17, 0.01, -10.64],
  ], true)
})

test('the bath and blue bedroom share a passage inside their common wall', () => {
  roundTrip([
    [3.62, 2.563, -4.64],
    [3.62, 2.563, -4.45],
    [2.62, 2.563, -4.45],
    [2.62, 2.56, -4.29],
  ])
})

test('the mouse can cross the wall from beside the blue bedroom bed to the upstairs hall', () => {
  roundTrip([
    [2.42, 2.56, -1.12],
    [2.225, 2.562, -1.12],
    [2.225, 2.562, -2.95],
    [2.006, 2.56, -2.95],
  ])
})

test('the guest-room passage stays level with the lower shelf above the red bed', () => {
  roundTrip([
    [1.052, 4.1555, -13.9],
    [1.052, 4.1555, -14.15],
    [1.735, 4.1555, -14.15],
    [1.735, 4.1555, -13.9],
  ])
})

test('the guest-room wall still encloses the passage', () => {
  const motor = new Motor(solids, [])
  motor.reset(1.735, 4.1555, -14.15)
  assert.equal(walk(motor, 1.735, -14.24), false)
  assert.equal(walk(motor, 1.45, -13.9), false)
})
