import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { box, buildMap } from '../src/map.ts'
import { Motor } from '../src/movement.ts'
import { deckHeight, downstairs, upstairs, Sweep, VacuumDeck } from '../src/sweep.ts'

const { boxes } = JSON.parse(readFileSync(new URL('../public/house.json', import.meta.url), 'utf8'))
const { solids } = buildMap(boxes)
if (process.env.HOUSEMOUSE_LAYOUT)
  solids.push(...JSON.parse(readFileSync(process.env.HOUSEMOUSE_LAYOUT, 'utf8')).extras)

const dt = 1 / 60
const radius = 0.177
const height = 0.097
const sill = 0.0121

for (const [name, path, floor, startX, startZ] of [
  ['downstairs', downstairs, 0, 3.59, -2.44],
  ['upstairs', upstairs, 2.56, 3.337, -1.11],
] as const) {
  test(`the ${name} Roborock visits the entire route and returns without hitting furniture or stairs`, () => {
    const robot = new Sweep(path, floor)
    assert.deepEqual([robot.x, robot.z], [startX, startZ])
    const obstacles = solids.filter((b) => b.y1 > floor + sill && b.y0 < floor + 0.018 + height)
    // The stair opening has no solid at upstairs floor height.
    if (floor > 0) obstacles.push(box(0.045, 0.875, 5.64, 8.14, floor, floor + height))
    const route = [...path, ...path.slice(0, -1).reverse()]
    let next = 0
    for (let frame = 0; frame < 300 * 60 && next < route.length; frame++) {
      const { x, y, z } = robot
      assert.ok(y >= floor && y <= floor + 0.018001 && Number.isFinite(robot.angle))
      for (const b of obstacles) {
        if (b.y0 >= y + height || b.y1 <= y + sill) continue
        const dx = Math.max(0, b.x0 - x, x - b.x1)
        const dz = Math.max(0, b.z0 - z, z - b.z1)
        if (dx * dx + dz * dz < radius * radius)
          assert.fail(`Blocked at (${x}, ${y}, ${z}) by ${JSON.stringify(b)}`)
      }
      const [u, v] = route[next]
      if (Math.hypot(x - u, z - v) < 0.01) next++
      // Put the mouse directly over or under the robot on the other floor.
      assert.equal(robot.tick(dt, { x, y: floor === 0 ? 2.56 : 0, z }), false)
    }
    assert.equal(next, route.length, `Missed waypoint ${next} after ${robot.age} seconds`)
  })

  test(`the ${name} Roborock passes under a jump, reports one bump and retreats`, () => {
    const robot = new Sweep(path, floor)
    const touch = (offset: number) => robot.tick(dt, { x: robot.x, y: robot.y + offset, z: robot.z })
    const distance = () => Math.hypot(robot.x - startX, robot.z - startZ)
    // Make contact halfway along the first leg, away from its natural turn.
    const halfway = Math.hypot(path[1][0] - startX, path[1][1] - startZ) / 2
    for (let i = 0; i < 1800 && distance() < halfway; i++) assert.equal(touch(0.15), false)
    assert.ok(distance() >= halfway)
    assert.equal(touch(0), true)
    const before = distance()
    for (let i = 0; i < 15; i++) assert.equal(touch(0), false)
    for (let i = 0; i < 300 && distance() > before / 2; i++) assert.equal(touch(0.15), false)
    assert.ok(distance() <= before / 2, 'Robot should turn back toward its start after a bump')
    for (let i = 0; i < 300; i++) assert.equal(touch(0.15), false)
    assert.equal(touch(0), true, 'A later collision should be reported once the cooldown ends')
  })

  test(`crumbs divert the ${name} Roborock and a sock stalls it without dealing damage`, () => {
    const robot = new Sweep(path, floor)
    assert.equal(robot.offerCrumbs(), true)
    assert.equal(robot.offerCrumbs(), false)
    assert.equal(robot.offerSock(), true)
    const obstacles = solids.filter((b) => b.y1 > floor + sill && b.y0 < floor + 0.018 + height)
    let ate = false
    for (let i = 0; i < 2000 && !robot.sockStuck; i++) {
      robot.patrol(dt)
      const { x, y, z } = robot
      for (const b of obstacles) {
        if (b.y0 >= y + height || b.y1 <= y + sill) continue
        const dx = Math.max(0, b.x0 - x, x - b.x1)
        const dz = Math.max(0, b.z0 - z, z - b.z1)
        assert.ok(Math.hypot(dx, dz) >= radius, `Bait leads into furniture at (${x}, ${y}, ${z})`)
      }
      if (robot.eating) {
        assert.ok(Math.hypot(x - robot.bait.crumbSide[0], z - robot.bait.crumbSide[1]) < 0.001)
        assert.equal(robot.bump({ x, y, z }), false)
        ate = true
      }
    }
    assert.equal(ate, true, 'Robot must leave the regular route to reach the crumbs')
    assert.equal(robot.sockStuck, true, 'Robot must take the sock after passing it')
    const { x, y, z } = robot
    assert.equal(robot.bump({ x, y, z }), false)
    for (let i = 0; i < 240; i++) robot.patrol(dt)
    assert.deepEqual([robot.x, robot.z], [x, z], 'Robot pauses at the sock')
    for (let i = 0; i < 180; i++) robot.patrol(dt)
    assert.equal(robot.sockStuck, false)
    assert.ok(Math.hypot(robot.x - x, robot.z - z) > 0.1, 'Robot continues sweeping afterward')
  })
}

test('sprint-jump aboard upstairs, ride past Milo’s room, turn clear of the bed and dismount', () => {
  const geometry = [...solids]
  const robot = new Sweep(upstairs, 2.56)
  const deck = new VacuumDeck(geometry)
  const mouse = new Motor(geometry, [])
  mouse.reset(0.68, 2.56, -8.7)
  const idle = { forward: 0, right: 0, jump: false, sprint: false, crouch: false }
  const step = (forward = 0, jump = false, sprint = false) => {
    deck.move(robot, dt, mouse, true)
    mouse.step(dt, 0, { ...idle, forward, jump, sprint })
  }
  for (let i = 0; i < 2500 && Math.hypot(robot.x - 0.68, robot.z + 8.44) > 0.012; i++)
    deck.move(robot, dt, mouse, true)
  for (let i = 0; i < 70 && !deck.riding(mouse); i++) step(i < 24 ? -1 : 0, i === 0, true)
  assert.ok(deck.riding(mouse), 'Mouse must land on the moving deck after a sprint-jump')
  for (let i = 0; i < 150; i++) {
    step()
    assert.ok(deck.riding(mouse), 'Turning and crossing sills must preserve the rider’s footing')
  }
  assert.ok(mouse.x > 1.45 && mouse.z > -8.44, 'Ride must pass the hall by Milo’s room')
  let approachedBed = false
  for (let i = 0; i < 1250; i++) {
    step()
    assert.ok(deck.riding(mouse))
    assert.ok(deck.clear(mouse.x, mouse.y, mouse.z, 0.092), 'Rider must never enter solid furniture')
    if (robot.z > -2.65 && robot.x > 3.3) approachedBed = true
    if (approachedBed && robot.z < -2.9) break
  }
  assert.ok(approachedBed && robot.z < -2.9, 'Robot must turn away from the low bed opening')
  for (let i = 0; i < 90 && deck.riding(mouse); i++) step(1)
  assert.equal(deck.riding(mouse), false, 'Walking off must release the rider')
  assert.equal(deck.exiting, true, 'Walking off the deck grants time to clear the bumper')
})

test('jumping off the Roborock uses normal jump physics', () => {
  const geometry = [...solids]
  const robot = new Sweep(upstairs, 2.56)
  const deck = new VacuumDeck(geometry)
  const mouse = new Motor(geometry, [])
  for (let i = 0; i < 2500 && Math.hypot(robot.x - 0.68, robot.z + 8.44) > 0.012; i++)
    deck.move(robot, dt, mouse, true)
  mouse.reset(robot.x, robot.y + deckHeight, robot.z)
  assert.ok(deck.riding(mouse))
  deck.move(robot, dt, mouse, true)
  mouse.step(dt, 0, { forward: 1, right: 0, jump: true, sprint: false, crouch: false })
  assert.equal(deck.riding(mouse), false)
  assert.ok(mouse.y > robot.y + 0.1)
})

test('an occupied downstairs Roborock stays outside the sofa’s low opening', () => {
  const geometry = [...solids]
  const robot = new Sweep(downstairs, 0)
  const deck = new VacuumDeck(geometry)
  const mouse = new Motor(geometry, [])
  for (let i = 0; i < 3600; i++) {
    deck.move(robot, dt, mouse, true)
    if (i > 1500 && robot.x > 3.58 && robot.z > -3.41) break
  }
  assert.ok(robot.x > 3.58 && robot.z > -3.41)
  mouse.reset(robot.x, robot.y + deckHeight, robot.z)
  assert.ok(deck.riding(mouse))
  let headedAway = false
  for (let i = 0; i < 260; i++) {
    deck.move(robot, dt, mouse, true)
    mouse.step(dt, 0, { forward: 0, right: 0, jump: false, sprint: false, crouch: false })
    assert.ok(deck.riding(mouse))
    assert.ok(deck.clear(mouse.x, mouse.y, mouse.z, 0.092))
    if (robot.x < 3.35 && robot.z < -3.55) {
      headedAway = true
      break
    }
  }
  assert.ok(headedAway, 'Robot must reverse and continue away from the sofa')
})
