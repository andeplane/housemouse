import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { Scene } from 'three'
import { terraceHeat } from '../src/heat.ts'
import { buildMap, ladders } from '../src/map.ts'
import { Motor, type Box, type Ladder, type Motion } from '../src/movement.ts'
import { outdoorPlatforms } from '../src/outdoors.ts'

const terrace = { x0: 2.5, x1: 3.8, y0: -0.2, y1: -0.09, z0: 0, z1: 1 }
const walkway = { ...terrace, y0: 2.143, y1: 2.16, z0: 0.41, z1: 0.71 }
const idle: Motion = { forward: 0, right: 0, jump: false, sprint: false, crouch: false }
const warning = 'The patio heater is scorching hot. Keep back!'
const sizzle = 'Ow! The patio heater burns.'

function setup(mini: boolean, obstacles: Box[] = []) {
  const motor = new Motor([terrace, walkway, ...obstacles], [])
  motor.mini = mini
  let soundCount = 0
  const scene = new Scene()
  const heat = terraceHeat(scene, () => soundCount++)
  return { motor, scene, heat, hits: () => soundCount }
}

for (const mini of [false, true]) {
  test(`the terrace heater warns, then recoils and releases the ${mini ? 'figure' : 'mouse'}`, () => {
    const { motor, scene, heat, hits } = setup(mini)
    const dt = 1 / 120
    motor.reset(3.18, 2.16, 0.54)
    assert.equal(heat.update(dt, 0, motor, false), warning)
    assert.equal(hits(), 0)
    assert.ok(motor.grounded)
    const inward = { ...idle, forward: 1 }
    let frame = 1
    for (; frame < 360 && hits() === 0; frame++) {
      motor.step(dt, 0, inward)
      heat.update(dt, frame * dt, motor, false)
    }
    assert.equal(hits(), 1)
    assert.ok(motor.verticalSpeed > 0)
    assert.equal(heat.update(dt, frame * dt, motor, false), sizzle)
    const lamp = scene.getObjectByName('Terrace heater element')!
    const sparks = lamp.children.find((child) => child.type === 'Points')
    assert.ok(sparks?.visible)
    assert.equal(heat.update(dt, frame * dt, motor, true), sizzle)
    assert.equal(sparks.visible, false)

    const contactZ = motor.z
    // Continuing to hold toward the lamp should not cancel the recoil.
    for (let i = 0; i < 20; i++) {
      motor.step(dt, 0, inward)
      heat.update(dt, frame++ * dt, motor, true)
    }
    assert.ok(motor.z > contactZ + 0.12 && motor.z < 0.71)
    assert.equal(hits(), 1)
    for (let i = 0; i < 70; i++) motor.step(dt, 0, idle)
    assert.equal(motor.y, walkway.y1)
    assert.ok(motor.grounded)
    const x = motor.x
    motor.step(0.4, 0, { ...idle, right: 1 })
    assert.ok(motor.x > x + 0.025)
  })
}

test('the heater leaves room to pass under it, behind it and around the outside of the walkway', () => {
  const { motor, heat, hits } = setup(false)
  for (const [x, y, z] of [
    [3.18, -0.09, 0.48],
    [3.18, 2.16, 0.32],
    [3.18, 2.16, 0.68],
    [3.7, 2.16, 0.44],
  ]) {
    motor.reset(x, y, z)
    assert.equal(heat.update(1 / 60, 1, motor, false), undefined)
    assert.deepEqual([motor.x, motor.y, motor.z], [x, y, z])
  }
  assert.equal(hits(), 0)
})

test('heat recoil respects walls and a continuous contact gives the player time to move away', () => {
  const wall = { ...walkway, y0: 2.16, y1: 2.57, z0: 0.46, z1: 0.48 }
  const { motor, heat, hits } = setup(false, [wall])
  motor.reset(3.18, 2.16, 0.425)
  const dt = 1 / 60
  for (let frame = 0; frame < 150; frame++) {
    heat.update(dt, frame * dt, motor, false)
    motor.step(dt, 0, idle)
    assert.ok(motor.z <= 0.4380001)
  }
  assert.equal(hits(), 1)
  assert.ok(motor.grounded)
  motor.step(0.6, 0, { ...idle, right: 1 })
  assert.ok(motor.x > 3.28)
  motor.reset(3.18, 2.16, 0.68)
  heat.update(dt, 3.1, motor, false)
  motor.reset(3.18, 2.16, 0.425)
  heat.update(dt, 3.2, motor, false)
  assert.equal(hits(), 2)
})

test('contact with the heater releases a ladder grip before the recoil begins', () => {
  const ladder: Ladder = {
    x0: 3.12,
    x1: 3.24,
    y0: 1.76,
    y1: 2.31,
    z0: 0.404,
    z1: 0.447,
    climbX: 3.18,
    climbZ: 0.422,
    exitX: 3.18,
    exitZ: 0.382,
  }
  for (const mini of [false, true]) {
    const motor = new Motor([{ ...terrace, y0: 1.7, y1: 1.76 }], [ladder])
    motor.mini = mini
    motor.reset(3.18, 1.76, 0.5)
    const heat = terraceHeat(new Scene(), () => {})
    const dt = 1 / 60
    const inward = { ...idle, forward: 1 }
    let caught = false
    for (let frame = 0; frame < 240; frame++) {
      motor.step(dt, 0, inward)
      const climbing = motor.activeLadder
      if (heat.update(dt, frame * dt, motor, false) !== sizzle) continue
      assert.equal(climbing, ladder)
      assert.equal(motor.activeLadder, undefined)
      assert.equal(motor.climbing, false)
      const z = motor.z
      motor.step(0.1, 0, inward)
      assert.ok(motor.z > z + 0.09)
      assert.equal(motor.activeLadder, undefined)
      caught = true
      break
    }
    assert.ok(caught)
  }
})

for (const dt of [1 / 60, 0.085]) {
  test(`holding into the terrace heater still gives room to escape at ${dt === 0.085 ? 'low FPS' : '60 FPS'}`, () => {
    const baked = process.env.HOUSEMOUSE_LAYOUT
      ? JSON.parse(readFileSync(new URL('../public/house.json', import.meta.url), 'utf8')).boxes
      : []
    const { solids } = buildMap(baked)
    const bars = outdoorPlatforms.map(({ bounds }) => bounds).filter(({ y1, z0 }) => y1 === 2.16 && z0 === 0.41)
    const right = Math.floor(bars.length * 0.52)
    const gap = (bars[right - 1].x1 + bars[right].x0) / 2
    for (const mini of [false, true]) {
      for (const sprint of [false, true]) {
        for (const x of [3.18, gap]) {
          const motor = new Motor(solids, ladders)
          motor.mini = mini
          let hits = 0
          const heat = terraceHeat(new Scene(), () => hits++)
          motor.reset(x, 2.16, 0.56)
          assert.ok(motor.grounded)
          let time = 0
          const inward = { ...idle, forward: 1, sprint }
          while (time < 5) {
            motor.step(dt, 0, inward)
            heat.update(dt, (time += dt), motor, true)
            assert.ok(motor.z >= 0.391 + (mini ? 0.011 : 0.022) - 1e-6, `crossed heater face at x=${x}, z=${motor.z}`)
            assert.ok(motor.y >= 2.16 - 1e-6, `fell through walkway at x=${x}, y=${motor.y}, z=${motor.z}`)
          }
          assert.ok(hits >= 2, 'holding toward the heater should produce another impact after the cooldown')
          const escape = { ...idle, forward: -1 }
          for (let frame = 0; frame * dt < 3 && motor.z < 0.65; frame++) {
            motor.step(dt, 0, escape)
            heat.update(dt, (time += dt), motor, true)
          }
          assert.ok(motor.z >= 0.65 && motor.z < 0.72)
          for (let frame = 0; frame * dt < 0.5; frame++) motor.step(dt, 0, idle)
          assert.ok(motor.grounded)
          assert.equal(motor.y, 2.16)
          assert.equal(heat.update(dt, time + 0.5, motor, true), undefined)
        }
      }
    }
  })
}

test('the casing and reflector stop a sprint even while heat is on cooldown', () => {
  const { solids } = buildMap([])
  // Keep the casing's outer end supported beyond the grate so this check
  // measures the collision face instead of falling clear underneath it.
  solids.push({ ...walkway, z0: 0.31 })
  for (const mini of [false, true]) {
    const motor = new Motor(solids, ladders)
    motor.mini = mini
    const clearance = mini ? 0.011 : 0.022
    for (const [x, face] of [
      [3.18, 0.391],
      [3.49, 0.36],
    ]) {
      motor.reset(x, 2.16, 0.52)
      for (let frame = 0; frame < 20; frame++) motor.step(0.085, 0, { ...idle, forward: 1, sprint: true })
      assert.ok(Math.abs(motor.z - face - clearance) < 1e-6)
    }
  }
})
