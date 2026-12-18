import type { HouseItem } from '../catalog'
import { accessFor, includeFootprint, shelving, type KitchenItem } from './access'
import { pantry, gadgets, containers, coffeeShelf } from './cupboards'
import { sweets } from './sweets'
import { groceries } from './foodDrawers'
import { machines, coffeeMachines } from './appliances'
import { cold, balconies } from './refrigerator'
import { cookware, drawers } from './utensils'
import { fruit } from './fruit'
import { counter, hood } from './counter'

const kitchen: KitchenItem[] = [
  shelving, ...pantry, ...gadgets, ...containers, ...coffeeShelf, ...sweets,
  ...machines, ...groceries, ...coffeeMachines, ...cold, ...balconies,
  ...cookware, ...fruit, ...counter, ...hood, ...drawers,
]

export const kitchenAccess = new Map(kitchen.map(item=>[
  item.id, {zone:item.zone, ...accessFor(item)},
]))
export const items: HouseItem[] = kitchen.map(includeFootprint)
