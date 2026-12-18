import * as T from 'three'
import { buildMap, ladders, start, targets, type Point } from '../src/map.ts'
import { Adventure } from '../src/adventure.ts'
import { scenery } from '../src/scenery.ts'
import { piano } from '../src/piano.ts'
import { furnish, places } from '../src/exploration.ts'
import { Motor } from '../src/movement.ts'
import { Sound } from '../src/sound.ts'

export { walkStory } from './story.ts'

function checkToyPassages(motor: Motor) {
  function reaches(from: Point, x: number, z: number, crouch = false) {
    motor.reset(...from)
    for (let i = 0; i < 90; i++) {
      if (!motor.grounded || Math.abs(motor.y - from[1]) > 0.002 || (!crouch && motor.crouched))
        throw new Error(`Lost footing or headroom on toy route from ${from.join(', ')} to ${x}, ${z}`)
      const dx = x - motor.x
      const dz = z - motor.z
      if (Math.hypot(dx, dz) < 0.008) return true
      motor.step(1 / 60, Math.atan2(-dx, -dz), { forward: 1, right: 0, crouch, sprint: false, jump: false })
    }
    return false
  }

  if (!reaches([4.03, 3.096, -10.44], 4.03, -10.52))
    throw new Error('The empty corner beside the little ship is blocked')
  if (reaches([4.03, 3.096, -10.52], 3.91, -10.64))
    throw new Error('The mouse walked through the hull of the little ship')
  if (!reaches([4.34, 3.818, -10.814], 4.3, -10.759))
    throw new Error('The empty corner beside the propeller plane is blocked')

  // The quilt leaves enough headroom for a crouch under the belly.
  if (!reaches([4.371, 3.1524, -8.905], 4.214, -8.97, true))
    throw new Error('The mouse could not crouch below the plush dog')
  if (reaches([4.311, 3.1524, -8.786], 4.163, -8.847, true))
    throw new Error('The mouse walked through the front leg of the plush dog')
}

// Run in a separate browser page so the materials can use CanvasTexture
// without adding any testing entry points to the deployed game.
export function layout(boxes: number[][]) {
  const scene = new T.Scene()
  const { solids, panels } = buildMap(boxes)
  const routes = [...ladders]
  const initial = solids.length
  scenery(scene, panels, solids)
  furnish(scene, solids, routes)
  piano(scene, solids, routes, new Sound())
  const extras = solids.slice(initial)
  const m = new Motor(solids, routes)
  checkToyPassages(m)
  const blocked = []
  const newStarts = new Set(['Dukkestua', 'Terrassen', 'Lekekroken'])
  for (const mini of [false, true]) {
    m.mini = mini
    for (const [name, x, y, z] of places) {
      m.reset(x, y, z)
      if (m.crouched || (newStarts.has(name) && !m.grounded)) {
        blocked.push(`${name} (${mini ? 'Klossefigur' : 'mouse'})`)
      }
    }
  }
  m.mini = false
  const quest = new Adventure(scene, solids, new Sound())
  const camera = new T.PerspectiveCamera()
  const robot = scene.getObjectByName('roborock-s7')!
  let time = 0
  function step(frames: number) {
    for (let i = 0; i < frames; i++) {
      time += 1 / 60
      quest.update(1 / 60, time, m, camera, false, true)
    }
  }
  m.reset(...start)
  step(90)
  const parked = robot.position.toArray()
  m.reset(targets[0][0], 0, targets[0][2])
  step(66)
  const moving = robot.position.z < parked[2] - 0.2
  m.reset(robot.position.x, 0, robot.position.z)
  step(2)
  const afterBump = [quest.health, quest.score]
  m.reset(1.51, 2.56, -5.2)
  step(1)
  const bedroom = robot.position.toArray()
  step(75)
  const leftBed = robot.position.z < bedroom[2] - 0.2
  quest.reset('free')
  step(1)
  const peaceful = !robot.visible && quest.health === 3
  quest.reset('story')
  m.reset(...start)
  step(1)
  const restarted = robot.visible && robot.position.equals(new T.Vector3(...parked)) && quest.score === 0
  const story = { parked, moving, afterBump, bedroom, leftBed, peaceful, restarted }
  return { extras, ladders: routes, blocked, destinations: places.length, story }
}
