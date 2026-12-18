import assert from 'node:assert/strict'
import test from 'node:test'
import {
  MINI_HEIGHT,
  MINI_WALK_SPEED,
  Motor,
  MOUSE_SPRINT_SPEED,
  MOUSE_WALK_SPEED,
  type Box,
  type Motion,
} from '../src/movement.ts'

const floor = { x0: -4, x1: 4, z0: -12, z1: 4, y0: -0.1, y1: 0 }
const idle = { forward: 0, right: 0, sprint: false, jump: false, crouch: false }

function run(motor: Motor, seconds: number, motion: Partial<Motion>, fps = 60, yaw = 0) {
  for (let i = 0; i < Math.round(seconds * fps); i++) motor.step(1 / fps, yaw, { ...idle, ...motion })
}

function near(actual: number, expected: number, tolerance = 0.00001) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} should be near ${expected}`)
}

test('walking follows camera yaw and preserves analog speed without diagonal boosts', () => {
  const m = new Motor([floor], [])
  for (const fps of [15, 30, 60, 120, 144]) {
    m.reset(0, 0, 0)
    run(m, 1, { forward: 0.5 }, fps, Math.PI / 2)
    const startX = (-MOUSE_WALK_SPEED * 0.96) / 2
    near(m.x, startX)
    near(m.z, 0)
    run(m, 1, { forward: 1, right: 1, sprint: true }, fps)
    near(m.x, (MOUSE_SPRINT_SPEED * 0.96) / Math.SQRT2 + startX)
    near(m.z, (-MOUSE_SPRINT_SPEED * 0.96) / Math.SQRT2)
  }
})

test('both figures ease into walking, reverse promptly, and stop as soon as input is released', () => {
  for (const [mini, speed] of [
    [false, MOUSE_WALK_SPEED],
    [true, MINI_WALK_SPEED],
  ] as const) {
    const motor = new Motor([floor], [])
    motor.mini = mini
    motor.reset(0, 0, 0)
    motor.step(0.04, 0, { ...idle, forward: 1 })
    near(motor.z, -speed * 0.01)
    motor.step(0.08, 0, { ...idle, forward: 1 })
    near(motor.z, -speed * 0.08)
    motor.step(0.1, 0, { ...idle, forward: 1 })
    near(motor.z, -speed * 0.18)
    motor.step(0.04, 0, { ...idle, forward: -1 })
    near(motor.z, -speed * 0.17)
    const stopped = motor.z
    motor.step(0.3, 0, idle)
    assert.equal(motor.z, stopped)
    motor.step(0.04, 0, { ...idle, forward: 1 })
    near(motor.z, -speed * 0.18)
  }
})

test('a single jump reaches 22 cm and resolves the first floor or ceiling crossed', () => {
  const ceiling = { ...floor, y0: 0.15, y1: 0.151 }
  const m = new Motor([floor, ceiling], [])
  m.reset(0, 0, 0)
  m.step(0.04, 0, { ...idle, jump: true })
  near(m.y, 0.15 - 0.092)
  m.step(0.2, 0, idle)
  assert.ok(m.grounded)
  m.reset(0, ceiling.y1, 0)
  m.step(0.01, 0, { ...idle, jump: true })
  m.step(0.225, 0, idle)
  near(m.y, ceiling.y1 + 0.22)
  m.step(0.5, 0, idle)
  near(m.y, ceiling.y1)
  assert.ok(m.grounded)
})

test('both characters can hop onto a thin tabletop from beside it and still walk beneath it', () => {
  const tabletop = { ...floor, x0: 0.14, x1: 0.55, y0: 0.15, y1: 0.18 }
  for (const [mini, radius, height] of [
    [false, 0.022, 0.092],
    [true, 0.011, MINI_HEIGHT],
  ] as const) {
    const motor = new Motor([floor, tabletop], [])
    motor.mini = mini
    const x = tabletop.x0 - radius
    motor.reset(x, 0, 0)
    for (let frame = 0; frame < 60; frame++) {
      motor.step(1 / 60, -Math.PI / 2, { ...idle, forward: 1, jump: frame === 0 })
    }
    assert.ok(motor.grounded && motor.x > tabletop.x0)
    near(motor.y, tabletop.y1)

    motor.reset(x, 0, 0)
    run(motor, 1, { forward: 1 }, 60, -Math.PI / 2)
    assert.ok(motor.grounded && motor.x > tabletop.x0 && !motor.crouched)
    near(motor.y, 0)

    // Jumping from directly underneath still hits the underside.
    let peak = 0
    for (let frame = 0; frame < 60; frame++) {
      motor.step(1 / 60, 0, { ...idle, jump: frame === 0 })
      peak = Math.max(peak, motor.y)
    }
    near(peak, tabletop.y0 - height, 0.0002)
    assert.ok(motor.grounded)
    near(motor.y, 0)
  }
})

test('a sprint slides along thin walls without passing through them', () => {
  const m = new Motor([floor, { ...floor, x0: 0.5, x1: 0.501, y1: 1 }], [])
  m.reset(0, 0, 0)
  m.step(1, 0, { ...idle, sprint: true, forward: 1, right: 1 })
  near(m.x, 0.5 - 0.022)
  near(m.z, (-MOUSE_SPRINT_SPEED * 0.96) / Math.SQRT2)
})

test('low tunnels require ducking and keep the mouse low until the exit', () => {
  const m = new Motor([floor, { ...floor, y0: 0.052, y1: 0.3, z0: -0.45, z1: -0.1 }], [])
  m.reset(0, 0, 0)
  const forward = { forward: 1 }
  run(m, 0.5, forward)
  near(m.z, -0.078)
  run(m, 1, { ...forward, crouch: true })
  run(m, 1.5, forward)
  assert.ok(m.z < -0.36 && m.z > -0.45 && m.crouched)
  near(m.eyeHeight, 0.036)
  run(m, 1.2, forward)
  assert.ok(m.z < -0.48)
  near(m.eyeHeight, 0.074)
})

test('touch movement ducks at a low entrance, stays low at rest and stops upright at walls', () => {
  const tunnel = { ...floor, y0: 0.052, y1: 0.3, z0: -0.45, z1: -0.1 }
  const wall = { ...floor, z1: -0.7, y1: 1 }
  for (const fps of [15, 60, 144]) {
    const m = new Motor([floor, tunnel, wall], [])
    m.reset(0, 0, 0)
    const sprint = { forward: 1, autoCrouch: true, sprint: true }
    run(m, 0.4, sprint, fps)
    assert.ok(m.crouched && m.z < -0.1)
    run(m, 0.2, { autoCrouch: true }, fps)
    assert.ok(m.crouched)
    run(m, 4, sprint, fps)
    near(m.z, -0.678)
    assert.ok(!m.crouched && m.grounded)
  }
})

test('small thresholds need headroom and larger steps need a jump', () => {
  const lip = { ...floor, z1: -0.1, y1: 0.014 }
  const roof = { ...floor, y0: 0.1, y1: 0.2 }
  const cases: [Box[], number][] = [
    [[lip], 0.014],
    [[{ ...lip, y1: 0.015 }], 0],
    [[lip, roof], 0],
  ]
  for (const [solids, y] of cases) {
    const m = new Motor([floor, ...solids], [])
    m.reset(0, 0, 0)
    run(m, 0.5, { forward: 1 })
    near(m.y, y)
    near(m.z, y > 0 ? -MOUSE_WALK_SPEED * 0.46 : -0.078)
  }
})

test('holding jump crosses all 14 rises in the house and lands on the upper floor', () => {
  const steps = Array.from({ length: 14 }, (_, i) => ({
    ...floor,
    y0: (i * 2.56) / 14,
    y1: ((i + 1) * 2.56) / 14,
    z1: -(5.64 + (i * 2.5) / 13),
    z0: i === 13 ? -12 : -(5.64 + ((i + 1) * 2.5) / 13),
  }))
  for (const fps of [15, 60, 144]) {
    for (const sprint of [false, true]) {
      const m = new Motor([floor, ...steps], [])
      m.reset(0.4, 0, -5.55)
      for (let frame = 0; frame < 20 * fps && m.z > -8.3; frame++) {
        m.step(1 / fps, 0, { ...idle, forward: 1, jump: true, sprint })
      }
      run(m, 0.6, {}, fps)
      near(m.y, 2.56)
      assert.ok(m.z <= -8.3 && m.grounded)
    }
  }
})

test('a ladder supports controlled descent, stepping away, and a clean worktop dismount', () => {
  const counter = { ...floor, y1: 0.9, z1: -0.1 }
  const ladder = { x0: -0.1, x1: 0.1, z0: -0.1, z1: 0, y0: 0, y1: 0.9 }
  const m = new Motor([floor, counter], [ladder])
  m.reset(0, 0, -0.05)
  run(m, 0.5, { jump: true })
  near(m.y, 0.38)
  run(m, 0.5, {})
  near(m.y, 0.14)
  assert.ok(m.climbing)
  run(m, 0.4, { right: 1 })
  assert.ok(!m.climbing && m.grounded)
  m.reset(0, 0, -0.05)
  run(m, 1.6, { forward: 1, jump: true })
  near(m.y, counter.y1)
  assert.ok(m.z < counter.z1 && !m.climbing && m.grounded)
})

test('the mouse can stand on a narrow trim and jump just after leaving the edge', () => {
  const trim = { ...floor, y1: 0.11, x0: -0.01, x1: 0.01 }
  const m = new Motor([floor, trim], [])
  m.reset(0, trim.y1, 0)
  run(m, 0.5, { forward: 1 })
  near(m.y, trim.y1)
  for (let frame = 0; frame < 60 && m.grounded; frame++) run(m, 1 / 60, { right: 1 })
  assert.ok(!m.grounded)
  run(m, 0.1, { jump: true })
  assert.ok(m.y > trim.y1)
})

test('the plane cruises and steers along the current heading at a steady descent', () => {
  const m = new Motor([floor], [])
  for (const fps of [15, 60, 144]) {
    m.reset(0, 2, 0)
    assert.ok(!m.gliding)
    run(m, 1, { glide: true }, fps)
    assert.ok(m.gliding)
    near(m.z, -1)
    near(m.y, 1.76)
    run(m, 1, { glide: true, right: 1 }, fps, Math.PI / 2)
    near(m.x, -1)
    near(m.z, -1.6)
    near(m.y, 1.52)
  }
  m.step(0.2, 0, idle)
  assert.ok(!m.gliding)
  near(m.y, 1.312)
  near(m.z, -1.6)
})

test('holding glide preserves the jump ascent and stops automatically on landing', () => {
  const m = new Motor([floor], [])
  m.reset(0, 0, 0)
  run(m, 0.1, { glide: true })
  assert.ok(!m.gliding && m.grounded)
  run(m, 0.2, { jump: true, glide: true })
  assert.ok(!m.gliding && m.y > 0.2)
  near(m.z, 0)
  run(m, 0.2, { glide: true })
  assert.ok(m.gliding && m.z < -0.1)
  run(m, 1, { glide: true })
  assert.ok(!m.gliding && m.grounded)
  const landed = m.z
  run(m, 0.2, { glide: true })
  near(m.z, landed)
})

test('a head-on wall impact stalls the plane until it turns away', () => {
  const wall = { ...floor, z0: -0.401, z1: -0.4, y1: 3 }
  const m = new Motor([floor, wall], [])
  m.reset(0, 2, 0)
  m.step(0.6, 0, { ...idle, glide: true, forward: 1 })
  near(m.z, -0.4 + 0.022)
  assert.ok(!m.gliding && m.y < 1.6)
  const stalled = m.y
  m.step(0.2, -Math.PI / 2, { ...idle, glide: true, forward: -1 })
  assert.ok(m.gliding)
  near(m.x, 0.15)
  near(m.y, stalled - 0.048)
})

test('a ladder takes priority over flight and a thin shelf catches a gliding mouse', () => {
  const ladder = { ...floor, y1: 1, z0: -0.1 }
  const shelf = { ...floor, y0: 0.499, y1: 0.5, z1: -0.2 }
  const m = new Motor([floor, shelf], [ladder])
  m.reset(0, 0, 0)
  run(m, 0.4, { jump: true, glide: true })
  run(m, 0.2, { glide: true })
  assert.ok(m.climbing && !m.gliding)
  near(m.z, 0)
  m.reset(0, 0.7, -0.3)
  m.step(0.17, 0, idle)
  m.step(0.5, 0, { ...idle, glide: true })
  near(m.y, shelf.y1)
  assert.ok(m.grounded && !m.gliding)
})
