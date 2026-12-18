import type { Group } from 'three'
import { model, Parts, plastic, type Point } from './form'

const graphite = 0x292b38, steel = 0x8b9094, shadow = 0x59616b
const hinge: Point = [0, .018, .176]

const rest = model('Gripehånd', () => {
  const frame = new Parts(), fingers = new Parts()
  // Open trigger guard, sliding pull and moulded grip ridges.
  frame.cord(graphite, .011, [
    [-.026, 0, -.22], [-.025, 0, -.24], [0, 0, -.244], [.026, 0, -.24],
    [.026, 0, -.22], [.026, 0, -.148], [.021, 0, -.136], [0, 0, -.132],
    [-.022, 0, -.137], [-.026, 0, -.149], [-.026, 0, -.22], [-.025, 0, -.24],
  ], 40, 10)
  frame.cord(0x46485b, .008, [[-.027, 0, -.182], [0, 0, -.18], [.027, 0, -.182]], 6, 10)
  frame.cord(graphite, .007, [[0, 0, -.177], [0, 0, -.158], [0, 0, -.126]], 4, 10)
  for (let i = 0; i < 4; ++i) {
    frame.cord(0x373b48, .0025, [[-.023, .009, -.222 - i*.006], [0, .012, -.224 - i*.006], [.023, .009, -.222 - i*.006]], 5)
  }
  frame.pose([0, 0, 0], [Math.PI/2, 0, 0], () => {
    frame.loft(graphite, [
      [-.14, 0, 0], [-.137, .021, .013], [-.103, .02, .013], [-.099, .016, .012], [-.098, 0, 0],
    ], 12)
    frame.loft(0xffbe20, [
      [-.11, 0, 0], [-.105, .012, .011], [.124, .012, .011], [.129, 0, 0],
    ], 16)
    frame.loft(steel, [
      [.114, 0, 0], [.115, .015, .013], [.137, .015, .013], [.155, .033, .016],
      [.171, .036, .016], [.18, .033, .012], [.184, 0, 0],
    ])
    for (const z of [.118, .125, .132]) {
      frame.loft(shadow, [[z, .014, .012], [z+.001, .016, .014], [z+.003, .014, .012]], 16)
    }
  })
  for (const x of [-.006, .006]) {
    frame.cord(0xffd250, .0016, [[x, .009, -.1], [x, .009, .01], [x, .009, .116]], 3)
  }
  frame.cord(shadow, .009, [[-.026, .008, .152], [-.038, .032, .155], [-.038, .055, .166]], 10, 12)
  frame.oval(steel, [-.038, .055, .166], [.0095, .011, .009], undefined, 12)
  for (let i = 0; i < 4; i++) {
    const x = (i-1.5)*.017, reach = [.063, .071, .065, .057][i]
    frame.oval(shadow, [x, .014, hinge[2]], [.0085, .012, .011], undefined, 12)
    fingers.cord(steel, .0078, [
      [x, 0, 0], [x, .001, reach*.55], [x, .007, reach*.76], [x, .021, reach*.94], [x, .029, reach],
    ], 10, 10)
    fingers.oval(steel, [x, .029, reach], [.0078, .008, .0079], undefined, 12)
    fingers.oval(shadow, [x, .007, reach*.76], [.0084, .0086, .0084], undefined, 12)
  }
  const hand = fingers.mesh(plastic)
  hand.geometry.translate(...hinge)
  hand.name = 'fingers'
  return [frame.mesh(plastic), hand]
})

export const makeGrabber = () => {
  const group = rest()
  // Put the pivot at the knuckles while retaining the shared vertex buffers.
  const fingers = group.getObjectByName('fingers')!
  const pivot = group.clone(false)
  pivot.name = 'knuckles'
  pivot.position.copy(fingers.position)
  pivot.position.x += hinge[0]
  pivot.position.y += hinge[1]
  pivot.position.z += hinge[2]
  fingers.position.set(-hinge[0], -hinge[1], -hinge[2])
  group.add(pivot)
  pivot.add(fingers)
  return group
}

/** 0 is open, 1 is closed. The arm stays still on the bed. */
export function setGrip(group: Group, amount: number) {
  const pivot = group.getObjectByName('knuckles')
  if (pivot) pivot.rotation.x = -1.45 * Math.max(0, Math.min(1, amount))
}
