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

const idle = { forward: 0, right: 0, sprint: false, jump: false, crouch: false }

const routes = [
  {
    name: 'the Lookout armchair cushion',
    floor: [1.67, 2.573, -1.476],
    yaw: Math.PI,
    height: 3.101,
    visit: [1.77, -1.22],
    exit: [1.67, -1.212],
  },
  {
    name: 'the Lookout window table near the books',
    floor: [1.172, 2.573, -1.16],
    yaw: 0,
    height: 3.165,
    visit: [1.237, -1.462],
    exit: [1.172, -1.399],
  },
  {
    name: 'the upstairs console beside the winter village',
    floor: [1.63, 2.56, -6.854],
    yaw: -Math.PI / 2,
    height: 3.275,
    visit: [1.916, -6.992],
    exit: [1.909, -6.854],
  },
] satisfies {
  name: string
  floor: Point
  yaw: number
  height: number
  visit: [number, number]
  exit: [number, number]
}[]

for (const mini of [false, true]) {
  for (const { name, floor, yaw, height, visit, exit } of routes) {
    test(`${mini ? 'the mini figure' : 'the mouse'} can visit ${name} and climb back down`, () => {
      const motor = new Motor(solids, layout?.ladders ?? ladders)
      motor.mini = mini
      motor.reset(...floor)
      const position = () => [motor.x, motor.y, motor.z].map((n) => n.toFixed(3)).join(', ')

      function standingAt(y: number) {
        return motor.grounded && !motor.climbing && !motor.crouched && Math.abs(motor.y - y) < 0.002
      }

      function climb(heading: number, target: number) {
        const start = motor.y
        const pitch = target > start ? 0.4 : -0.65
        let reachedRungs = false
        for (let frame = 0; frame < 600; frame++) {
          motor.step(1 / 60, heading, { ...idle, forward: 1, pitch })
          const progress = (motor.y - start) / (target - start)
          if (progress > 0.25 && progress < 0.75) {
            assert.ok(motor.climbing, `Lost grip at (${position()})`)
            reachedRungs = true
          }
          if (reachedRungs && standingAt(target)) return
        }
        assert.fail(`Expected to reach ${target} from ${start}, stopped at (${position()})`)
      }

      function walk([x, z]: [number, number]) {
        for (let frame = 0; frame < 120; frame++) {
          const dx = x - motor.x
          const dz = z - motor.z
          if (Math.hypot(dx, dz) < 0.009) {
            for (let rest = 0; rest < 12; rest++) motor.step(1 / 60, 0, idle)
            assert.ok(standingAt(height), `No standing room at (${position()})`)
            return
          }
          motor.step(1 / 60, Math.atan2(-dx, -dz), { ...idle, forward: 1 })
          assert.ok(Math.abs(motor.y - height) < 0.015 && !motor.climbing, `Left the top at (${position()})`)
        }
        assert.fail(`Expected to reach (${x}, ${z}), stopped at (${position()})`)
      }

      assert.ok(standingAt(floor[1]))
      climb(yaw, height)
      walk(visit)
      walk(exit)
      climb(yaw + Math.PI, floor[1])
    })
  }
}
