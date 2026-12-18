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

const idle = { forward: 0, right: 0, jump: false, sprint: false, crouch: false }
const walkForward = { ...idle, forward: 1 }
const dt = 1 / 120

function route(point: Point, mini: boolean) {
  const motor = new Motor(solids, layout?.ladders ?? ladders)
  motor.mini = mini
  motor.reset(...point)
  const at = () => [motor.x, motor.y, motor.z].map((v) => v.toFixed(3)).join(', ')

  function stand(y: number) {
    for (let i = 0; i < 30; i++) motor.step(dt, 0, idle)
    assert.ok(motor.grounded && !motor.crouched && !motor.climbing, `No standing room at (${at()})`)
    assert.ok(Math.abs(motor.y - y) < 0.002, `Expected footing at ${y}, reached (${at()})`)
  }

  function walk(x: number, z: number) {
    for (let i = 0; i < 1500; i++) {
      const dx = x - motor.x
      const dz = z - motor.z
      if (Math.hypot(dx, dz) < 0.007) return
      motor.step(dt, Math.atan2(-dx, -dz), walkForward)
    }
    assert.fail(`Blocked at (${at()}) while walking to (${x}, ${z})`)
  }

  function approach(yaw: number, y: number) {
    for (let i = 0; i < 500; i++) {
      const { x, z } = motor
      motor.step(dt, yaw, walkForward)
      assert.ok(Math.abs(motor.y - y) < 0.002, `Walked off the foothold at (${at()})`)
      if (motor.grounded && Math.hypot(motor.x - x, motor.z - z) < 0.00001) return
    }
    assert.fail(`The approach didn't stop at a visible face near (${at()})`)
  }

  function jump(yaw: number, y: number) {
    const from = motor.y
    let rose = false
    for (let i = 0; i < 180; i++) {
      motor.step(dt, yaw, { ...walkForward, jump: i === 0 })
      rose ||= motor.y > from + 0.01
      assert.ok(!motor.climbing, `Unexpected ladder on jump at (${at()})`)
      if (rose && motor.grounded) break
    }
    assert.ok(rose, `Jump did not leave the surface at (${at()})`)
    stand(y)
  }

  function climb(yaw: number, pitch: number, y: number) {
    let held = false
    for (let i = 0; i < 1500; i++) {
      motor.step(dt, yaw, { ...walkForward, pitch })
      held ||= motor.climbing
      if (held && motor.grounded && !motor.climbing) break
    }
    assert.ok(held, `Did not grab any rungs at (${at()})`)
    stand(y)
  }

  stand(point[1])
  return { stand, walk, approach, jump, climb }
}

for (const mini of [false, true]) {
  const name = mini ? '4 cm Milo' : 'A full-size mouse'
  test(`${name} can hop from the rug onto either green chair`, () => {
    for (const [x, floor] of [
      [0.338, 8.899],
      [0.769, 8.886],
    ]) {
      const chair = route([x, 0, -floor], mini)
      chair.approach(0, 0)
      chair.jump(0, 0.135)
      chair.approach(0, 0.135)
      chair.jump(0, 0.2785)
      chair.walk(x, -9.25)
      chair.stand(0.2785)
    }
  })

  test(`${name} can hop onto the tabletop and walk underneath it`, () => {
    const table = route([0.55, 0, -8.675], mini)
    table.approach(0, 0)
    table.jump(0, 0.147)
    table.approach(0, 0.147)
    table.jump(0, 0.296)
    table.approach(0, 0.296)
    table.jump(0, 0.453)
    table.walk(0.55, -9.095)
    table.stand(0.451)

    const underneath = route([1.13, 0, -9.27], mini)
    underneath.walk(0.13, -9.27)
    underneath.stand(0)
    underneath.walk(1.13, -9.27)
    underneath.stand(0)
  })

  test(`${name} can hop onto the white loveseat cushion and step back down`, () => {
    const sofa = route([1.16, 0, -9.521], mini)
    sofa.approach(0, 0)
    sofa.jump(0, 0.154)
    sofa.approach(0, 0.154)
    sofa.jump(0, 0.323)
    sofa.approach(0, 0.323)
    sofa.jump(0, 0.4943)
    sofa.walk(1.16, -9.942)
    sofa.stand(0.4943)
    sofa.walk(1.16, -9.51)
    sofa.stand(0)
  })

  test(`${name} can hop onto the lounge coffee table and red sofa`, () => {
    const table = route([1.94, 0, -1.82], mini)
    table.approach(-Math.PI / 2, 0)
    table.jump(-Math.PI / 2, 0.137)
    table.approach(-Math.PI / 2, 0.137)
    table.jump(-Math.PI / 2, 0.282)
    table.approach(-Math.PI / 2, 0.282)
    table.jump(-Math.PI / 2, 0.432)
    table.walk(2.46, -1.82)
    table.stand(0.432)

    const sofa = route([3.093, 0, -1.31], mini)
    sofa.approach(-Math.PI / 2, 0)
    sofa.jump(-Math.PI / 2, 0.158)
    sofa.approach(-Math.PI / 2, 0.158)
    sofa.jump(-Math.PI / 2, 0.318)
    sofa.approach(-Math.PI / 2, 0.318)
    sofa.jump(-Math.PI / 2, 0.472)
    sofa.walk(3.594, -1.31)
    sofa.stand(0.472)
  })

  test(`${name} can climb up and down the dining table ladder`, () => {
    const table = route([2.28, 0, -4.44], mini)
    table.climb(-Math.PI / 2, 0.4, 0.759)
    table.walk(2.6, -4.44)
    table.stand(0.759)
    table.climb(Math.PI / 2, -0.65, 0)
  })
}
