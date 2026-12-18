import * as THREE from 'three'
import { closedBookcase } from './hyller/billy'
import { cabinet } from './reference/items'
export { deckHeight, deckVisit, shipBoardingRoute } from './reference/ship-layout'

/** Metres in game world coordinates. Origin of each model is its base centre.
 * For Blender (x,depth,height), use [x,height,-depth]. Yaw is about Y, radians.
 * Models must not rely on an absolute scene position so they can be played. */
export interface HouseItem {
  id: string
  label: string
  at: [number, number, number]
  yaw?: number
  make: () => THREE.Group
  animate?: (group: THREE.Group, seconds: number) => void
  /** Optional, local to the model, before yaw. */
  boxes?: [number, number, number, number, number, number][]
  zone?: string
}
const modules = import.meta.glob<{ items: HouseItem[] }>('./*/items.ts', { eager: true })
export const catalogue = Object.values(modules).flatMap((m) => m.items)

export function positionItem(item: HouseItem) {
  const root = new THREE.Group()
  root.name = item.id
  root.position.set(...item.at)
  root.rotation.y = item.yaw ?? 0
  root.add(item.make())
  return root
}

// Fixed supports remain when the things resting on them are switched off.
export function categoryOf({ id }: HouseItem) {
  if (
    [
      'overskap',
      'hyller-billy',
      'kjokken-hyller',
      'stue-glasshylle',
      'lekekasser-figurer',
      'lekekasser-klosser',
      'lekekasser-deler',
    ].includes(id)
  )
    return 'fittings'
  if (
    id.startsWith('stue-mus-') ||
    id === 'stue-lysestake' ||
    id === 'stue-kalender' ||
    id === 'bamser-grinchen'
  )
    return 'christmas'
  if (id === 'servise' || id.startsWith('kjokken-')) return 'kitchen'
  if (id === 'roborock-s7' || id.startsWith('stue-')) return 'living'
  if (id.startsWith('library-') || (id.startsWith('hyller-') && /boker|romramme|plante/.test(id)))
    return 'books'
  if (
    id === 'black-pearl' ||
    /^lekekasser-(skute|pirat$)/.test(id) ||
    /^skatter-(bro|tarn|lettbat|sjomann|titanic|isfjell|isflak)/.test(id)
  )
    return 'ships'
  return 'toys'
}

export function makeHomeItem(item: HouseItem) {
  if (item.id === 'overskap') return positionItem({ ...item, make: () => cabinet(false) })
  if (item.id === 'hyller-billy') return positionItem({ ...item, make: closedBookcase })
  const root = positionItem(item)
  if (['lekekasser-figurer', 'lekekasser-klosser'].includes(item.id)) root.position.x = 4.301
  return root
}
