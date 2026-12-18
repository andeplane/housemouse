import type { HouseItem } from '../catalog'
import { prop, cream } from './form'
import { baseUnits, wallUnits, fridge, type Zone } from './layout'

// Interior partitions sit inside the slightly wider door fronts.
const bays = [wallUnits.oils,wallUnits.electronics,wallUnits.containers,wallUnits.coffee]
const boards = bays.flatMap((unit,i)=>unit.shelves.slice(1).map(top=>({
  z:(1.5-i)*.526, base:top-.016-1.728,
})))

export const shelving = prop('shelving','hyller','Hyller i kjøkkenskapene',2.485,7.263,1.728,0,p=>{
  for (const {z,base} of boards) p.slab(cream,0,base,z,.328,.016,.508,.002)
})
shelving.boxes = boards.map(({z,base})=>[-.164,.164,base,base+.016,z-.254,z+.254])

export type KitchenItem = HouseItem & {zone: Zone}

/** Closed positions are the catalogue transforms. Attach door items to a
 * common hinge with Object3D.attach before rotating it. For drawers translate
 * the entire tray by slideX * progress, including all roots on that shelf. */
export function accessFor({zone,at}: KitchenItem) {
  if (zone==='door') return {kind:'hinge',pivot:fridge.hinge,yaw:fridge.openYaw} as const
  if (zone==='fridge') return {kind:'fridge',shelf:fridge.shelves.findIndex(y=>y===at[1])} as const
  if (zone==='coffee'||zone==='electronics'||zone==='containers'||zone==='oils'||zone==='crockery') {
    const unit = wallUnits[zone]
    const left = unit.hinge==='left'
    return {kind:'wall',pivot:[2.665,0,-unit.d[left?0:1]],yaw:left?-1.44:1.44} as const
  }
  if (zone==='appliances') return {kind:'hinge',pivot:[2.888,0,-8.322],yaw:1.44} as const
  if (zone==='food'||zone==='pots'||zone==='cutlery'||zone==='paper') {
    const unit = baseUnits[zone]
    const shelf = unit.shelves.findIndex(y=>y===at[1])
    return {kind:'drawer',shelf,front:Math.min(unit.fronts-1,shelf),slideX:unit.slide} as const
  }
  return {kind:'fixed'} as const
}

// Coarse walkable tops and obstructions for the exposed props. Avoid treating
// a whole drawer or a loose pickup as an impassable box.
const footprints: Record<string,[width:number,height:number,depth:number]> = {
  'kjokken-brodfjol':[.334,.024,.256],
  'kjokken-hjerte':[.151,.015,.136],
  'kjokken-papirholder':[.079,.231,.079],
  'kjokken-fruktfat':[.19,.09,.19],
  'kjokken-paprika':[.142,.05,.176],
  'kjokken-sleiver':[.103,.147,.103],
  'kjokken-saft':[.195,.231,.061],
  'kjokken-salt':[.097,.112,.13],
  'kjokken-kakebokser':[.186,.166,.186],
  'kjokken-kaffeboks':[.113,.157,.113],
  'kjokken-trakter':[.248,.321,.238],
  'kjokken-skummer':[.1,.169,.097],
  'kjokken-kapselmaskin':[.139,.281,.238],
  'kjokken-melk':[.072,.194,.072],
}

export function includeFootprint(item: KitchenItem) {
  const size = footprints[item.id]
  if (size) {
    const [w,h,d] = size
    item.boxes = [[-w/2,w/2,0,h,-d/2,d/2]]
  }
  return item
}
