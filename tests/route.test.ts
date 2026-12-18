import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { buildMap, entryYaw, ladders, pickup, start, targets, type Point } from '../src/map.ts'
import { Motor, MOUSE_WALK_SPEED, type Motion } from '../src/movement.ts'

const house = JSON.parse(readFileSync(new URL('../public/house.json', import.meta.url), 'utf8'))
const { solids } = buildMap(house.boxes)
if (process.env.HOUSEMOUSE_LAYOUT) {
  const layout = JSON.parse(readFileSync(process.env.HOUSEMOUSE_LAYOUT, 'utf8'))
  solids.push(...layout.extras)
  ladders.splice(0, ladders.length, ...layout.ladders)
}
const idle = { forward: 0, right: 0, sprint: false, jump: false, crouch: false }

// Only steer, walk and use the normal controls after spawning. All height
// changes must come from the motor colliding with the generated house.
function spawn(hz = 60, controls: Partial<Motion> = {}) {
  const m = new Motor(solids, ladders)
  m.reset(...start)
  const position = () => [m.x, m.y, m.z].map((n) => n.toFixed(3)).join(', ')
  function advance(frames: number, input: Partial<Motion> = {}, yaw = entryYaw) {
    for (let i = 0; i < frames; i++) m.step(1 / hz, yaw, { ...idle, ...controls, ...input })
  }
  function walk(x: number, depth: number, mode?: 'crawl' | 'hop' | 'hold' | 'sprint-hop', check?: () => void) {
    const transitSeconds = Math.hypot(x - m.x, depth + m.z) / MOUSE_WALK_SPEED
    for (let i = 0; i < (5 + 1.5 * transitSeconds) * hz; i++) {
      const dx = x - m.x,
        dz = -depth - m.z
      if (Math.hypot(dx, dz) < Math.max(0.008, 0.45 / hz)) return
      advance(
        1,
        {
          forward: 1,
          sprint: mode === 'sprint-hop',
          crouch: mode === 'crawl',
          jump: mode === 'hold' || ((mode === 'hop' || mode === 'sprint-hop') && i === 0),
        },
        Math.atan2(-dx, -dz),
      )
      check?.()
    }
    assert.fail(`Blocked at (${position()}) on the way to x=${x}, depth=${depth}`)
  }
  function reach([x, y, z]: Point) {
    const distance = Math.hypot(m.x - x, m.y + m.eyeHeight - y, m.z - z)
    assert.ok(distance < 0.088, `Missed (${x}, ${y}, ${z}) at (${position()})`)
  }
  function standOnFloor() {
    assert.ok(m.grounded && Math.abs(m.y) < 0.001 && !m.crouched, `Expected to stand at (${position()})`)
  }
  return { m, advance, walk, reach, standOnFloor }
}

test('the pickup and all three kitchen targets are reachable in order from spawn', () => {
  const { m, advance, walk, reach } = spawn()
  walk(1.665, 6.04)
  reach(pickup)
  walk(2.22, 6.04)
  reach(targets[0])
  advance(60, { forward: 1 })
  assert.ok(m.x < 2.3 && !m.crouched, 'standing should block entry under the dishwasher')
  walk(2.6, 6.04, 'crawl')
  assert.ok(m.crouched)
  walk(3.04, 6.04, 'crawl')
  walk(3.04, 6.53)
  assert.ok(!m.crouched)

  // Approach from inside the swung door, hop over the trim onto the shelf.
  walk(2.99, 6.53)
  walk(2.59, 6.53, 'hop')
  reach(targets[1])
  assert.ok(m.grounded && m.y > 0.11)
  walk(3.04, 6.53)
  walk(3.04, 6.27)
  walk(3.33, 6.27)
  walk(3.33, 7.35)
  walk(3.02, 7.35)

  // Climb the left ladder, then follow the narrow worktop beside the sink.
  advance(30, { forward: 1, jump: true }, Math.PI / 2)
  assert.ok(m.climbing)
  walk(2.865, 7.35, 'hold')
  walk(2.865, 5.975)
  walk(2.609, 5.975)
  reach(targets[2])
  assert.ok(m.grounded && m.y > 0.9)
})

test('phone movement ducks under the dishwasher and stands on both sides of the service tunnel', () => {
  const { m, advance } = spawn()
  function forwardTo(x: number) {
    const direction = Math.sign(x - m.x)
    for (let frame = 0; frame < 420 && direction * (x - m.x) > 0; frame++) {
      advance(1, { forward: 1, autoCrouch: true }, direction * entryYaw)
    }
    assert.ok(Math.abs(x - m.x) < 0.015, `Blocked at x=${m.x} walking to x=${x}`)
    assert.ok(m.grounded && Math.abs(m.z - start[2]) < 0.001)
  }

  forwardTo(2.22)
  assert.ok(!m.crouched)
  forwardTo(2.6)
  assert.ok(m.crouched)
  forwardTo(3.04)
  assert.ok(!m.crouched)
  forwardTo(2.6)
  assert.ok(m.crouched)
  forwardTo(2.22)
  assert.ok(!m.crouched)
  forwardTo(start[0])
  assert.ok(!m.crouched)
})

test('the opposite kitchen trim supports a walk to the second ladder', () => {
  const { m, walk, advance } = spawn()
  walk(2.22, 6.04)
  walk(3.04, 6.04, 'crawl')
  walk(3.49, 6.04)
  walk(3.49, 6.53)
  walk(3.825, 6.53, 'sprint-hop')
  advance(12)
  assert.ok(m.grounded && Math.abs(m.y - 0.092) < 0.001)
  walk(3.825, 6.12)
  assert.ok(m.grounded && Math.abs(m.y - 0.092) < 0.001)
  walk(3.93, 6.12, 'hold')
  assert.ok(m.grounded && m.y > 0.9)
})

test('the second mousehole leads to the dining room and up the house stairs', () => {
  const { m, walk, advance } = spawn()
  walk(2.1, 6.04)
  walk(2.1, 5.36)
  walk(0.47, 5.36)
  walk(0.47, 5.55)
  walk(0.47, 8.42, 'hold')
  advance(36)
  assert.ok(m.grounded && Math.abs(m.y - 2.56) < 0.001)
})

for (const hz of [30, 60]) {
  for (const [control, autoCrouch] of [['keyboard', false], ['touch', true]] as const) {
    test(`walk from the hall under the stairs and out again with ${control} at ${hz} Hz`, () => {
      const { m, advance, walk, standOnFloor } = spawn(hz, { autoCrouch })
      walk(0.47, 6.04, undefined, standOnFloor)
      advance(3 * hz, { forward: 1 }, Math.PI / 2)
      assert.ok(m.x > 0.01 && m.x < 0.08, `Expected the outer wall to stop movement at x=${m.x}`)
      standOnFloor()
      walk(1.38, 6.04, undefined, standOnFloor)
      walk(0.79, 6.04, undefined, standOnFloor)
      // The narrow passage beside the chess table opens back into the hall.
      walk(0.79, 6.6, undefined, standOnFloor)
      walk(1.12, 6.6, undefined, standOnFloor)
    })

    test(`walk in and back out under the first stair tread with ${control} at ${hz} Hz`, () => {
      const { m, walk, advance, standOnFloor } = spawn(hz, { autoCrouch })
      walk(1.38, 5.36, undefined, standOnFloor)
      walk(0.47, 5.36, undefined, standOnFloor)
      walk(0.47, 6.3, undefined, standOnFloor)
      walk(0.47, 5.74, undefined, standOnFloor)

      // The wood above this opening stops a jump without blocking floor travel.
      let peak = 0
      for (let frame = 0; frame < hz / 2; frame++) {
        advance(1, { jump: frame === 0 })
        peak = Math.max(peak, m.y)
      }
      assert.ok(
        peak > 0.025 && peak < 0.08,
        `Jump passed through the first tread or never left the floor (peak ${peak})`,
      )
      standOnFloor()
      walk(0.47, 5.36, undefined, standOnFloor)
      walk(1.38, 5.36, undefined, standOnFloor)
    })

    for (const [pace, depth, sprint] of [['walking', 5.6, false], ['sprinting', 5.55, true]] as const) {
      test(`held jump reaches the landing when ${pace} with ${control} at ${hz} Hz`, () => {
        const { m, walk, advance, standOnFloor } = spawn(hz, { autoCrouch })
        walk(1.38, 5.36)
        walk(0.47, 5.36)
        walk(0.47, depth)
        standOnFloor()

        // Hold forward and jump from just in front of the first tread.
        for (let frame = 0; frame < (sprint ? 10 : 23) * hz && m.z > -8.42; frame++) {
          advance(1, { forward: 1, jump: true, sprint }, 0)
        }
        advance(hz / 2)
        assert.ok(
          m.z <= -8.42 && m.grounded && Math.abs(m.y - 2.56) < 0.001,
          `Missed the stair landing at y=${m.y.toFixed(3)}, z=${m.z.toFixed(3)}`,
        )
      })
    }
  }

  test(`the stairs still support climbing, block movement at the railing and allow a return down at ${hz} Hz`, () => {
    const { m, walk, advance, standOnFloor } = spawn(hz)
    walk(1.38, 5.36)
    walk(0.47, 5.36)
    walk(0.47, 5.55)
    walk(0.47, 7.026, 'hold')
    advance(hz / 2)
    assert.ok(m.grounded && m.y > 1.3 && m.y < 1.6)

    // Hop toward a visible baluster from close enough to clear the stringer.
    walk(0.79, 7.026)
    advance(1, { forward: 1, jump: true }, -Math.PI / 2)
    advance(hz - 1, { forward: 1 }, -Math.PI / 2)
    assert.ok(
      m.x > 0.79 && m.x < 0.91 && m.grounded && m.y > 1.3,
      'Crossed the balustrade or fell from the stair',
    )
    walk(0.47, 7.026)
    walk(0.47, 8.42, 'hold')
    advance(hz / 2)
    assert.ok(m.grounded && Math.abs(m.y - 2.56) < 0.001)

    walk(0.47, 7.026)
    advance(hz / 2)
    assert.ok(m.grounded && m.y > 1.3 && m.y < 1.6)
    walk(0.47, 5.36)
    advance(hz / 2)
    standOnFloor()
  })
}

if (process.env.HOUSEMOUSE_LAYOUT) {
  // World coordinates measured at the visible ladders, independent of the
  // motor's capture zones. Start beyond each zone and turn around in place.
  const routes = [
    // name, approach X, depth, floor Y, landing Y, edge of supporting surface
    ['sink counter', 3.099, 7.35, 0, 0.914, 2.912],
    ['hob counter', 3.681, 6.115, 0, 0.914, 3.87],
    ['cupboard', 2.858, 6.11, 0.914, 1.538, 2.654],
    ['ship shelf', 2.759, 8.93, 2.56, 4.0645, 2.5595],
    ['piano', 0.735, 4.976, 0, 0.766, 0.541],
  ] as const

  for (const [name, approach, depth, floor, top, edge] of routes) {
    test(`walk up and down the furnished ${name} ladder without jumping`, () => {
      const { m, advance } = spawn()
      m.reset(approach, floor, -depth)
      assert.ok(m.grounded && !m.crouched)
      const toward = Math.sign(edge - approach)
      function traverse(up: boolean) {
        const yaw = ((up ? -toward : toward) * Math.PI) / 2
        const pitch = up ? 0.4 : -0.7
        const destination = up ? top : floor
        let onRungs = false
        for (let frame = 0; frame < 300; frame++) {
          advance(1, { forward: 1, pitch }, yaw)
          const fraction = (m.y - floor) / (top - floor)
          if (fraction > 0.25 && fraction < 0.75) {
            assert.ok(m.climbing, `Lost grip at y=${m.y} on the way ${up ? 'up' : 'down'}`)
            if (name === 'ship shelf' && up && !onRungs) {
              const height = m.y
              advance(15, { pitch }, yaw)
              assert.ok(m.climbing && Math.abs(m.y - height) < 0.001, 'Slipped while resting on the ladder')
            }
            onRungs = true
          }
          if (m.grounded && !m.climbing && Math.abs(m.y - destination) < 0.003) break
        }
        // Release movement. A fall from the edge must not pass as a descent.
        advance(20, { pitch }, yaw)
        const at = [m.x, m.y, m.z].map((v) => v.toFixed(3)).join(', ')
        assert.ok(onRungs, `Never climbed ${up ? 'up' : 'down'} at ${at}`)
        assert.ok(m.grounded && !m.climbing && Math.abs(m.y - destination) < 0.003, `Missed landing at ${at}`)
        assert.ok(Math.abs(m.z + depth) < 0.06, `Drifted away from ladder at ${at}`)
        assert.ok((up ? toward : -toward) * (m.x - edge) > 0, `Wrong side of edge at ${at}`)
      }
      traverse(true)
      traverse(false)
    })
  }
}
