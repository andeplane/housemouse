import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { buildMap, houseLadders, ladderHalfWidth, ladders, type Point } from '../src/map.ts'
import { MINI_WALK_SPEED, Motor, MOUSE_WALK_SPEED } from '../src/movement.ts'

const house = JSON.parse(readFileSync(new URL('../public/house.json', import.meta.url), 'utf8'))
const { solids } = buildMap(house.boxes)
const layout = process.env.HOUSEMOUSE_LAYOUT
  ? JSON.parse(readFileSync(process.env.HOUSEMOUSE_LAYOUT, 'utf8'))
  : undefined
if (layout) solids.push(...layout.extras)

const idle = { forward: 0, right: 0, sprint: false, jump: false, crouch: false }

function from(point: Point, mini: boolean) {
  const motor = new Motor(solids, layout?.ladders ?? ladders)
  motor.mini = mini
  motor.reset(...point)
  const position = () => [motor.x, motor.y, motor.z].map((v) => v.toFixed(3)).join(', ')

  function stand(height: number) {
    for (let frame = 0; frame < 20; frame++) motor.step(1 / 60, 0, idle)
    assert.ok(motor.grounded && !motor.climbing && !motor.crouched, `No standing room at (${position()})`)
    assert.ok(Math.abs(motor.y - height) < 0.002, `Expected height ${height} at (${position()})`)
  }

  function walk(x: number, z: number) {
    const transitSeconds = Math.hypot(x - motor.x, z - motor.z) / (mini ? MINI_WALK_SPEED : MOUSE_WALK_SPEED)
    for (let frame = 0; frame < (1 + 1.5 * transitSeconds) * 60; frame++) {
      const dx = x - motor.x
      const dz = z - motor.z
      if (Math.hypot(dx, dz) < 0.009) return
      motor.step(1 / 60, Math.atan2(-dx, -dz), { ...idle, forward: 1 })
      assert.ok(!motor.climbing, `Unexpected grip walking to (${x}, ${z}) from (${position()})`)
    }
    assert.fail(`Blocked at (${position()}) walking to (${x}, ${z})`)
  }

  function climb(yaw: number, height: number) {
    const start = motor.y
    const pitch = height > start ? 0.4 : -0.65
    let gripped = false
    for (let frame = 0; frame < 1050; frame++) {
      motor.step(1 / 60, yaw, { ...idle, forward: 1, pitch })
      const progress = (motor.y - start) / (height - start)
      if (progress > 0.25 && progress < 0.75) {
        assert.ok(motor.climbing, `Lost grip at (${position()})`)
        gripped = true
      }
      if (gripped && motor.grounded && !motor.climbing && Math.abs(motor.y - height) < 0.002) break
    }
    assert.ok(gripped, `Never found the rungs at (${position()})`)
    stand(height)
  }

  stand(point[1])
  return { walk, stand, climb }
}

for (const mini of [false, true]) {
  const size = mini ? '4 cm Milo' : 'a full-size mouse'
  test(`${size} can climb from the downstairs bathroom to the toilet lid, cistern and vanity`, () => {
    const wc = from([2.574, 0.006, -9.9], mini)
    wc.climb(0, 0.464)
    wc.walk(2.574, -10.23)
    wc.stand(0.464)
    wc.walk(2.684, -10.376)
    wc.climb(0, 1.229)
    wc.climb(Math.PI, 0.464)
    wc.walk(2.574, -10.23)
    wc.climb(Math.PI, 0.006)

    const vanity = from([3.14, 0.006, -10.137], mini)
    vanity.climb(0, 0.856)
    vanity.walk(3.23, -10.338)
    vanity.walk(3.14, -10.338)
    vanity.climb(Math.PI, 0.006)
  })

  test(`${size} can walk across the primary duvet and descend from its foot`, () => {
    const bed = from([3.08, 2.56, -2.333], mini)
    bed.climb(Math.PI, 3.146)
    bed.walk(3.08, -1.69)
    bed.walk(3.7, -1.69)
    bed.walk(3.7, -0.85)
    bed.stand(3.202)
    bed.walk(3.08, -0.85)
    bed.walk(3.08, -2.127)
    bed.climb(0, 2.56)
  })

  test(`${size} can climb from the guest bed to both wall shelves and return to the floor`, () => {
    const guest = from([1.32, 2.56, -12.965], mini)
    guest.climb(0, 3.1845)
    guest.walk(1.27, -13.607)
    guest.climb(0, 4.1555)
    guest.walk(1.27, -13.923)
    guest.climb(Math.PI, 3.1845)
    guest.walk(1.27, -13.607)
    guest.walk(1.54, -13.607)
    guest.climb(0, 4.6245)
    guest.walk(1.54, -13.92)
    guest.climb(Math.PI, 3.1845)
    guest.walk(1.32, -13.3)
    guest.climb(Math.PI, 2.56)
  })

  for (const [depth, height] of [
    [7.91, 3.1524],
    [8.116, 4.0744],
  ]) {
    test(`${size} can climb onto Milo’s bunk at ${height} m and back down`, () => {
      const bunk = from([3.28, 2.56, -depth], mini)
      bunk.climb(-Math.PI / 2, height)
      bunk.walk(3.83, -depth)
      bunk.stand(height)
      bunk.climb(Math.PI / 2, 2.56)
    })
  }
}

test('the kitchen ladder feet clear both projecting plinths', () => {
  for (const { rail, across, route } of [houseLadders.sinkCounter, houseLadders.hobCounter]) {
    for (const side of [-1, 1]) {
      const centerZ = -across + side * ladderHalfWidth
      const footRadius = 0.009
      const overlaps = solids.some(
        (b) =>
          b.y0 < 0.006 && b.y1 > 0 &&
          b.x0 < rail + footRadius && b.x1 > rail - footRadius &&
          b.z0 < centerZ + footRadius && b.z1 > centerZ - footRadius,
      )
      assert.ok(!overlaps, `Kitchen ladder foot meets cabinet at (${rail}, ${centerZ})`)
    }
    assert.ok(Math.abs(route.climbX - route.rungs.x) <= 0.016)
  }
})
