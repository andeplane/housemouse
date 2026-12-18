import assert from 'node:assert/strict'
import test from 'node:test'
import { buildMap } from '../src/map.ts'
import { MINI_HEIGHT, MINI_WALK_SPEED, Motor, type Box, type Ladder, type Motion } from '../src/movement.ts'

const floor = { x0: -1, x1: 1, y0: -0.1, y1: 0, z0: -1, z1: 1 }
const idle: Motion = { forward: 0, right: 0, jump: false, sprint: false, crouch: false }

function walk(motor: Motor, dt: number, yaw: number, input: Partial<Motion>) {
  motor.step(dt, yaw, { ...idle, ...input })
}

function close(actual: number, expected: number, tolerance = 0.000001) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `Expected ${actual} within ${tolerance} of ${expected}`)
}

test('the smaller body clears a low ship passage and keeps its eye below its head', () => {
  const rail = { ...floor, y0: 0.044, y1: 0.052, z0: -0.3, z1: -0.1 }
  const wall = { ...floor, x0: 0.12, x1: 0.2, y0: 0, y1: 0.1 }
  const motor = new Motor([floor, rail, wall], [])
  motor.mini = true
  motor.reset(0, 0, 0)
  for (let i = 0; i < 2; i++) walk(motor, 1, 0, { forward: 1 })
  close(motor.z, -MINI_WALK_SPEED * 1.96)
  assert.ok(!motor.crouched && motor.eyeHeight > 0.03 && motor.eyeHeight < MINI_HEIGHT)
  for (let i = 0; i < 2; i++) walk(motor, 1, 0, { right: 1 })
  close(motor.x, 0.109)

  motor.mini = false
  motor.reset(0, 0, 0)
  walk(motor, 0.5, 0, { forward: 1 })
  close(motor.z, -0.078)
  close(motor.eyeHeight, 0.074)
})

for (const fps of [30, 60, 120]) {
  test(`a mini jump eases through the apex and preserves its height at ${fps} Hz`, () => {
    const motor = new Motor([floor], [])
    motor.mini = true
    motor.reset(0, 0, 0)
    let time = 0
    let peak = 0
    let lastVelocity = 0
    do {
      walk(motor, 1 / fps, 0, { jump: time === 0 })
      time += 1 / fps
      peak = Math.max(peak, motor.y)
      if (!motor.grounded && time > 1 / fps) {
        assert.ok(lastVelocity > motor.verticalSpeed && lastVelocity - motor.verticalSpeed < 0.13)
      }
      lastVelocity = motor.verticalSpeed
    } while (!motor.grounded && time < 1)
    assert.ok(motor.grounded && time > 0.7 && time < 0.8)
    close(peak, 0.22, 0.001)
  })

  test(`the mini figure ascends the house stairs with held jump at ${fps} Hz`, () => {
    const { solids } = buildMap([])
    for (const [depth, sprint] of [
      [5.6, false],
      [5.55, true],
    ] as const) {
      const motor = new Motor(solids, [])
      motor.mini = true
      motor.reset(0.47, 0, -depth)
      for (let frame = 0; frame < 40 * fps && motor.z > -8.42; frame++) {
        walk(motor, 1 / fps, 0, { forward: 1, jump: true, sprint })
      }
      walk(motor, 1, 0, {})
      close(motor.y, 2.56)
      assert.ok(motor.grounded && motor.z <= -8.42)
    }
  })

  test(`a fresh jump press gets the mini figure onto the first house stair at ${fps} Hz`, () => {
    const { solids } = buildMap([])
    const motor = new Motor(solids, [])
    motor.mini = true
    motor.reset(0.47, 0, -5.615)
    for (let frame = 0; frame < fps; frame++) {
      walk(motor, 1 / fps, 0, { forward: 1, jump: frame === 0 })
    }
    close(motor.y, 2.56 / 14)
    assert.ok(motor.grounded && motor.z < -5.64)
  })
}

const landing = { ...floor, x0: -0.4, x1: 0, y0: 0, y1: 0.44 }
const ladder: Ladder = {
  x0: -0.02,
  x1: 0.14,
  z0: -0.08,
  z1: 0.08,
  y0: 0,
  y1: 0.44,
  climbX: 0.025,
  exitX: -0.08,
  rungs: { x: 0.008, z: 0, firstY: 0.024, spacing: 0.024, radius: 0.004 },
}

function transpose<T extends Box>(box: T) {
  return { ...box, x0: box.z0, x1: box.z1, z0: box.x0, z1: box.x1 }
}

for (const zFacing of [false, true]) {
  const suffix = zFacing ? 'Z-facing' : 'X-facing'
  test(`look and walk for a collision-free mini ladder trip on a ${suffix} ladder`, () => {
    const route = zFacing
      ? { ...transpose(ladder), climbX: 0, exitX: 0, climbZ: 0.025, exitZ: -0.08 }
      : ladder
    const motor = new Motor([floor, zFacing ? transpose(landing) : landing], [route])
    motor.mini = true
    motor.reset(zFacing ? 0.045 : 0.16, 0, zFacing ? 0.16 : 0.045)
    const up = zFacing ? 0 : Math.PI / 2
    const along = () => (zFacing ? motor.z : motor.x)
    const across = () => (zFacing ? motor.x : motor.z)
    const dt = 1 / 60
    let firstRise: number | undefined
    let crossed = false
    for (let frame = 0; frame < 360; frame++) {
      const before = motor.y
      walk(motor, dt, up, { forward: 1, pitch: 0.55 })
      assert.ok(motor.y >= before - 0.000001 && motor.y - before < 0.009)
      if (motor.y > 0 && firstRise === undefined) {
        firstRise = motor.y
        close(along(), 0.025)
        close(across(), 0)
        assert.ok(firstRise < 0.0008, 'the start of the climb should be slower than the middle')
      }
      if (motor.y > 0 && motor.y < ladder.y1) {
        assert.ok(along() >= 0.011 && motor.activeLadder === route)
        close(motor.ladderYaw!, zFacing ? Math.PI : -Math.PI / 2)
      }
      if (motor.y > 0.15 && motor.y < 0.3 && !crossed) {
        crossed = true
        const at = [motor.x, motor.y, motor.z]
        walk(motor, 0.25, up, {})
        assert.deepEqual([motor.x, motor.y, motor.z], at)
      }
      if (motor.y === ladder.y1 && motor.grounded) break
    }
    assert.ok(crossed && motor.grounded && !motor.climbing)
    close(motor.y, ladder.y1)
    assert.ok(along() < -0.077 && motor.activeLadder === undefined)

    let descending = false
    for (let frame = 0; frame < 360; frame++) {
      const before = motor.y
      walk(motor, dt, up + Math.PI, { forward: 1, pitch: -0.6 })
      assert.ok(motor.y <= before + 0.000001 && before - motor.y < 0.009)
      if (motor.y > 0 && motor.y < ladder.y1) {
        descending = true
        assert.ok(along() >= 0.011 && motor.activeLadder === route)
      }
      if (motor.y === 0 && motor.grounded) break
    }
    assert.ok(descending && motor.grounded && !motor.climbing)
    assert.ok(along() >= 0.025)
  })
}

test('a ledge over the rungs blocks the climb before the figure intersects it', () => {
  const lip = { ...floor, x0: 0, x1: 0.08, y0: 0.24, y1: 0.26 }
  const motor = new Motor([floor, landing, lip], [ladder])
  motor.mini = true
  motor.reset(0.16, 0, 0)
  for (let frame = 0; frame < 180; frame++) {
    walk(motor, 1 / 60, Math.PI / 2, { forward: 1, pitch: 0.55 })
  }
  close(motor.x, ladder.climbX!)
  close(motor.y, lip.y0 - MINI_HEIGHT)
  assert.equal(motor.activeLadder, ladder)
  assert.ok(motor.climbing && !motor.grounded)
})
