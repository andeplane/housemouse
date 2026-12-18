import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { buildMap, ladders, type Point } from '../src/map.ts'
import { Motor } from '../src/movement.ts'

const house = JSON.parse(readFileSync(new URL('../public/house.json', import.meta.url), 'utf8'))
const { solids } = buildMap(house.boxes)
const layout = process.env.HOUSEMOUSE_LAYOUT
  ? JSON.parse(readFileSync(process.env.HOUSEMOUSE_LAYOUT, 'utf8'))
  : undefined
if (layout) solids.push(...layout.extras)

const forward = { forward: 1, right: 0, sprint: false, jump: false, crouch: false }
const lawn = -0.09

function spawn(mini: boolean, position: Point) {
  const motor = new Motor(solids, layout?.ladders ?? ladders)
  motor.mini = mini
  motor.reset(...position)
  assert.ok(motor.grounded && !motor.crouched)
  return motor
}

function ride(motor: Motor, yaw: number, pitch: number, height: number, levels: number[] = []) {
  const seen = new Set<number>()
  let climbed = false
  for (let frame = 0; frame < 1800; frame++) {
    motor.step(1 / 60, yaw, { ...forward, pitch })
    climbed ||= motor.climbing
    if (motor.climbing) for (const level of levels) if (Math.abs(level - motor.y) < 0.02) seen.add(level)
    if (climbed && motor.grounded && Math.abs(motor.y - height) < 0.003 && seen.size === levels.length) return
  }
  assert.fail(`Could not climb to y=${height} at ${motor.x}, ${motor.y}, ${motor.z}`)
}

function walkTo(motor: Motor, x: number, z: number, minHeight: number) {
  for (let frame = 0; frame < 900; frame++) {
    const dx = x - motor.x
    const dz = z - motor.z
    if (Math.hypot(dx, dz) < 0.005 && motor.grounded) return
    motor.step(1 / 60, Math.atan2(-dx, -dz), forward)
    assert.ok(motor.y > minHeight && !motor.crouched, `Lost the route at ${motor.x}, ${motor.y}, ${motor.z}`)
  }
  assert.fail(`Could not walk to x=${x}, z=${z}`)
}

for (const mini of [false, true]) {
  const player = mini ? 'miniature' : 'story'

  test(`the ${player} player can climb the terrace seat, table and swing and get back down`, () => {
    const routes: { start: Point; yaw: number; height: number }[] = [
      { start: [1.291, lawn, 1.512], yaw: Math.PI / 2, height: 0.415 },
      { start: [2.624, lawn, 1.82], yaw: -Math.PI / 2, height: 0.6605 },
      { start: [1.964, lawn, 7.928], yaw: Math.PI, height: 0.265 },
    ]
    for (const { start, yaw, height } of routes) {
      const motor = spawn(mini, start)
      ride(motor, yaw, 0.3, height)
      assert.ok(!motor.crouched)
      ride(motor, yaw + Math.PI, -0.45, lawn)
    }
  })

  test(`the ${player} player can cross the heater platform along the outer edge and return to the terrace`, () => {
    const motor = spawn(mini, [2.62, lawn, 1.03])
    const levels = [0.15, 0.62, 1.35]
    ride(motor, 0, 0.3, 2.16, levels)
    walkTo(motor, 2.505, 0.22, 2.159)
    walkTo(motor, 2.505, 0.63, 2.159)
    walkTo(motor, 3.75, 0.63, 2.159)
    walkTo(motor, 2.505, 0.63, 2.159)
    walkTo(motor, 2.505, 0.22, 2.159)
    walkTo(motor, 2.62, 0.22, 2.159)
    ride(motor, Math.PI, -0.45, lawn, levels)
  })

  test(`the ${player} player can climb onto the apple limb and walk out over the swing`, () => {
    const motor = spawn(mini, [1.676, lawn, 7.994])
    ride(motor, Math.PI, 0.3, 1.583)
    walkTo(motor, 2.23, 8.145, 1.55)
    assert.ok(motor.y > 1.56)
    walkTo(motor, 1.676, 8.14, 1.55)
    ride(motor, 0, -0.45, lawn)
  })

  test(`the ${player} player can reach the playhouse ridge and use the roof ladder to return`, () => {
    const motor = spawn(mini, [2.09, lawn, 9.55])
    ride(motor, Math.PI / 2, 0.3, 1.19)
    walkTo(motor, 1.145, 9.55, 1.165)
    assert.ok(motor.y > 1.61)
    walkTo(motor, 1.954, 9.55, 1.165)
    ride(motor, -Math.PI / 2, -0.45, lawn)
  })
}
