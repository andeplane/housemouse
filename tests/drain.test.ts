import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import * as T from 'three'
import { createDrainRide } from '../src/drain.ts'
import { buildMap, ladders } from '../src/map.ts'
import { Motor } from '../src/movement.ts'
import { Sound } from '../src/sound.ts'

const house = JSON.parse(readFileSync(new URL('../public/house.json', import.meta.url), 'utf8'))
const { solids } = buildMap(house.boxes)
const motion = {
  forward: 0,
  right: 0,
  sprint: false,
  jump: false,
  crouch: false,
}
const input = {
  active: true,
  action: false,
  right: 0,
  touch: false,
  reduced: false,
  jump: false,
}
const dt = 1 / 60

test('a hop from the worktop starts the pipe ride and lands on the downstairs toilet', () => {
  for (const mini of [false, true]) {
    const world = new T.Scene()
    const audio = new Sound()
    const cues: string[] = []
    audio.play = (cue) => {
      cues.push(cue)
    }
    const ride = createDrainRide(world, audio)
    const camera = new T.PerspectiveCamera()
    const player = new Motor(solids, ladders)
    player.mini = mini
    player.reset(2.59, 0.914, -6.935)
    let beat = ride.update(dt, 0, player, input)
    assert.match(beat.hint, /drain/)
    assert.equal(beat.lock, undefined)
    let frame = 1
    for (; frame < 180 && !beat.lock; frame++) {
      const towardDrain = player.z < -6.747
      player.step(dt, Math.PI, {
        ...motion,
        forward: towardDrain ? 1 : 0,
        jump: towardDrain,
      })
      beat = ride.update(dt, frame * dt, player, {
        ...input,
        jump: towardDrain,
      })
    }
    assert.equal(beat.lock, true)
    camera.position.set(player.x, player.y + player.eyeHeight, player.z)
    assert.equal(ride.view(camera), 'house')
    const views = new Set()
    for (const rideEnd = frame + 500; frame < rideEnd && !beat.warp; frame++) {
      beat = ride.update(dt, frame * dt, player, input)
      views.add(ride.view(camera))
      assert.ok(camera.position.toArray().every(Number.isFinite))
      assert.ok(camera.quaternion.toArray().every(Number.isFinite))
    }
    assert.ok(views.has('pipe'))
    assert.deepEqual(cues, ['drainDive', 'collect', 'splash'])
    assert.match(beat.message!, /toilet/)
    assert.match(beat.message!, /one bubble/)
    assert.equal(beat.lock, undefined)
    assert.equal(ride.view(camera), undefined)
    assert.ok(beat.warp)
    const [x, y, z] = beat.warp
    player.reset(x, y, z)
    assert.ok(player.grounded && !player.crouched)
    const dismounted = () => player.grounded && player.y < 0.05 && player.z > z + 0.21
    for (let frame = 0; frame < 300 && !dismounted(); frame++) {
      player.step(dt, Math.PI, { ...motion, forward: 1 })
    }
    assert.ok(dismounted())
  }
})

test('the drain action requires free exploration and resets cleanly when leaving it', () => {
  const world = new T.Scene()
  const ride = createDrainRide(world, new Sound())
  const camera = new T.PerspectiveCamera()
  const player = new Motor(solids, ladders)
  player.reset(2.64, 0.737, -6.74)
  assert.equal(ride.update(dt, 0, player, { ...input, active: false, action: true }).lock, undefined)
  assert.equal(ride.view(camera), undefined)
  assert.match(ride.update(dt, 0, player, input).prompt!, /Jump into the drain/)
  assert.equal(ride.update(dt, 0, player, { ...input, action: true }).lock, true)
  ride.reset()
  assert.equal(ride.view(camera), undefined)
  assert.equal(world.getObjectByName('Toilet splash')?.visible, false)
  assert.match(ride.update(dt, 0, player, input).prompt!, /Jump into the drain/)
})
