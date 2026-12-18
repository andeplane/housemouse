import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { HouseItem } from '../catalog'
import { ship } from './ship'
import { shipAt, shipBoxes, shipYaw } from './ship-layout'
import { crockery, dishBoxes } from './crockery'

// Open shell beneath the existing lights and steel trim.
// The front door swings toward the dining area.
export function cabinet(open = true) {
  const root = new T.Group()
  const doors = new T.Group()
  doors.name = 'cabinet-doors'
  root.add(doors)
  const paint = new T.MeshStandardMaterial({ color: 0xf0efe8, roughness: 0.35 })
  const parts: T.BufferGeometry[] = []
  for (const h of [0.0105, 0.85])
    parts.push(new RoundedBoxGeometry(0.354, 0.021, 2.646, 1, 0.002).translate(0.177, h, -1.323))
  parts.push(new RoundedBoxGeometry(0.018, 0.82, 2.646, 1, 0.002).translate(0.009, 0.43, -1.323))
  for (let i = 0; i <= 5; i++) {
    const d = 0.008 + i * 0.526
    parts.push(new RoundedBoxGeometry(0.336, 0.82, 0.016, 1, 0.002).translate(0.186, 0.43, -d))
    if (i === 5) continue
    const door = new RoundedBoxGeometry(0.022, 0.86, 0.526, 2, 0.003)
    if (open && i === 0) door.translate(0, 0, -0.263).rotateY(-1.44).translate(0.365, 0.43, -0.002)
    else if (open && i === 4) door.translate(0, 0, 0.263).rotateY(1.44).translate(0.365, 0.43, -2.642)
    else door.translate(0.365, 0.43, -(0.258 + i * 0.531))
    const front = new T.Mesh(door, paint)
    front.name = 'cupboard-door-' + (i + 1)
    doors.add(front)
  }
  root.add(new T.Mesh(mergeGeometries(parts), paint))
  return root
}
export const items: HouseItem[] = [
  {
    id: 'black-pearl',
    label: 'Den svarte skuta',
    at: [...shipAt],
    yaw: shipYaw,
    make: ship,
    boxes: shipBoxes,
  },
  {
    id: 'servise',
    label: 'Blomsterserviset',
    at: [2.653, 1.538, -5.9355],
    yaw: Math.PI / 2,
    make: crockery,
    boxes: dishBoxes,
  },
  {
    id: 'overskap',
    label: 'Overskapet',
    at: [2.3, 1.517, -5.677],
    make: cabinet,
    boxes: [
      [0, 0.354, 0, 0.021, -2.646, 0],
      [0, 0.018, 0.021, 0.86, -2.646, 0],
      [0.018, 0.354, 0.021, 0.86, -0.016, 0],
      [0.018, 0.376, 0.021, 0.86, -2.112, -0.519],
      [0.354, 0.896, 0, 0.86, -0.055, 0],
      [0.018, 0.354, 0.021, 0.86, -2.646, -2.63],
      [0.354, 0.896, 0, 0.86, -2.646, -2.573],
    ],
  },
]
