import type { Box, Motor } from './movement.ts'

// Both polylines start under furniture. The wheels pivot in place at each
// bend to keep the full body in the checked aisle, even after a collision.
export const downstairs = [
  [3.59, -2.44], // Inside the bend of the red sofa
  [3.59, -3.4],
  [3.325, -3.4],
  [3.325, -4.44],
  [3.325, -7.12],
  [3.325, -7.93],
  [3.325, -7.12],
  [3.325, -4.44],
  [2.1, -4.44],
  [2.1, -5.12],
  [2.1, -4.44],
  [1.56, -4.44],
  [1.56, -3.4],
] as const

export const upstairs = [
  [3.337, -1.11], // Centre of the double bed in the primary bedroom
  [3.337, -3.3],
  [2.55, -3.3],
  [2.55, -3.95],
  [1.51, -3.95],
  [1.51, -4.9],
  [1.51, -7.8],
  [1.51, -8.44],
  [0.68, -8.44], // Turn short of the stairwell
] as const

type Point = readonly [number, number]
type Path = readonly Point[]
type Location = { x: number; y: number; z: number }

const downstairsBait = {
  crumbSide: [3.045, -4.44],
  crumbRoute: downstairs[3],
  sockSide: [3.49, -7.12],
  sockRoute: downstairs[4],
} as const
const upstairsBait = {
  crumbSide: [1.19, -4.9],
  crumbRoute: upstairs[5],
  sockSide: [1.32, -7.8],
  sockRoute: upstairs[6],
} as const

function matches(a: Point, b: Point) {
  return a[0] === b[0] && a[1] === b[1]
}

function ramp(distance: number) {
  return Math.min(1, Math.max(0, 0.5 + distance / 0.18))
}

export class Sweep {
  x: number
  z: number
  angle = Math.PI
  age = 0
  private path: Path
  private floor: number
  private next = 1
  private direction = 1
  private pauseUntil = 0.45
  private retreatUntil = 0
  private excursion?: 'out' | 'back'
  private blockedUntil = 0
  crumbsPlaced = false
  sockPlaced = false

  constructor(path: Path, floor: number) {
    this.path = path
    this.floor = floor
    this.x = path[0][0]
    this.z = path[0][1]
  }

  get y() {
    return this.heightAt(this.x, this.z)
  }

  private heightAt(x: number, z: number) {
    // Follow the living room rug and the low sills on the bedroom route.
    if (!this.floor) return 0.018 * ramp(z + 3.095)
    const doorway = Math.min(ramp(2.29 - x), ramp(x - 2.16))
    const hall = Math.min(ramp(1.79 - x), ramp(z + 4.52))
    return this.floor + Math.max(0.01 * doorway, 0.012 * hall)
  }

  get retreating() {
    return this.age < this.retreatUntil
  }

  get bait() {
    return this.floor ? upstairsBait : downstairsBait
  }

  get paused() {
    return this.age < this.pauseUntil
  }

  get sockStuck() {
    return this.age < this.blockedUntil
  }

  get eating() {
    return this.excursion === 'back' && this.paused
  }

  get canOfferCrumbs() {
    return !this.crumbsPlaced && !this.excursion
  }

  get canOfferSock() {
    return !this.sockPlaced && !this.sockStuck
  }

  offerCrumbs() {
    if (!this.canOfferCrumbs) return false
    this.crumbsPlaced = true
    return true
  }

  offerSock() {
    if (!this.canOfferSock) return false
    this.sockPlaced = true
    return true
  }

  private advance() {
    if (this.next === 0 || this.next === this.path.length - 1) this.direction *= -1
    this.next += this.direction
  }

  private turnBack() {
    if (this.excursion) {
      this.excursion = 'back'
      this.crumbsPlaced = false
      return
    }
    this.direction *= -1
    this.next += this.direction
    const [x, z] = this.path[this.next]
    if (Math.hypot(this.x - x, this.z - z) < 0.001) this.advance()
  }

  private arrive(target: Point) {
    if (this.excursion === 'out') {
      this.excursion = 'back'
      this.crumbsPlaced = false
      this.pauseUntil = this.age + 2
      return
    }
    if (this.excursion === 'back') {
      this.excursion = undefined
      return
    }
    if (this.crumbsPlaced && matches(target, this.bait.crumbRoute)) this.excursion = 'out'
    if (this.sockPlaced && matches(target, this.bait.sockRoute)) {
      this.sockPlaced = false
      this.blockedUntil = this.pauseUntil = this.age + 5
    }
    this.advance()
  }

  patrol(dt: number, canCarry?: (x: number, y: number, z: number) => boolean) {
    this.age += dt
    if (this.paused) return
    const target =
      this.excursion === 'out'
        ? this.bait.crumbSide
        : this.excursion === 'back'
          ? this.bait.crumbRoute
          : this.path[this.next]
    const [x, z] = target
    const dx = x - this.x,
      dz = z - this.z
    const delta = Math.atan2(dx, dz) - this.angle
    const turn = Math.atan2(Math.sin(delta), Math.cos(delta))
    this.angle += Math.sign(turn) * Math.min(Math.abs(turn), dt * 5.5)
    if (Math.abs(turn) > 0.22) return
    const gap = Math.hypot(dx, dz)
    const stride = gap > 0 ? Math.min(1, (dt * 0.62) / gap) : 1
    const nextX = this.x + stride * dx
    const nextZ = this.z + stride * dz
    if (canCarry && !canCarry(nextX, this.heightAt(nextX, nextZ), nextZ)) {
      this.pauseUntil = this.age + 0.5
      this.turnBack()
      return
    }
    this.x = nextX
    this.z = nextZ
    if (stride === 1) this.arrive(target)
  }

  bump(player: Location) {
    const height = player.y - this.y
    if (this.retreating || this.eating || this.sockStuck || height >= 0.0965 || height < -0.022) return false
    if (Math.hypot(this.x - player.x, this.z - player.z) >= 0.196) return false
    this.retreatUntil = this.age + 2.7
    this.pauseUntil = this.age + 0.55
    this.turnBack()
    return true
  }

  tick(dt: number, player: Location) {
    this.patrol(dt)
    return this.bump(player)
  }
}

export const deckHeight = 0.074
const halfDeck = 0.108
const mouseRadius = 0.022
const mouseHeight = 0.092

export class VacuumDeck {
  private readonly roof: Box = { x0: 0, x1: 0, y0: -1e3, y1: -1e3, z0: 0, z1: 0 }
  private readonly solids: Box[]
  private grace = 0

  constructor(solids: Box[]) {
    this.solids = solids
    solids.push(this.roof)
  }

  hide() {
    this.roof.y0 = this.roof.y1 = -1e3
    this.grace = 0
  }

  clear(x: number, y: number, z: number, height: number, radius = mouseRadius) {
    return !this.solids.some((b) => {
      if (b === this.roof || b.y0 >= y + height || b.y1 <= y + 0.000001) return false
      return Math.hypot(Math.max(0, b.x0 - x, x - b.x1), Math.max(0, b.z0 - z, z - b.z1)) < radius
    })
  }

  riding(player: Motor) {
    const { x, y, z, grounded } = player
    const { x0, x1, y1, z0, z1 } = this.roof
    return (
      grounded &&
      Math.abs(y - y1) < 0.000001 &&
      Math.hypot(Math.max(0, x0 - x, x - x1), Math.max(0, z0 - z, z - z1)) < mouseRadius - 0.000001
    )
  }

  get exiting() {
    return this.grace > 0
  }

  move(route: Sweep, dt: number, player: Motor, active: boolean) {
    const riding = this.riding(player)
    const { x, y, z } = route
    const offsetX = player.x - x
    const offsetZ = player.z - z
    if (active) {
      route.patrol(
        dt,
        riding
          ? (x, y, z) =>
              this.clear(x, y + deckHeight, z, mouseHeight) &&
              this.clear(x + offsetX, y + deckHeight, z + offsetZ, mouseHeight)
          : undefined,
      )
    }
    this.roof.y0 = this.roof.y1 = -1e3
    this.grace = riding ? 0.42 : Math.max(0, this.grace - dt)
    if (!active || !this.clear(route.x, route.y + deckHeight, route.z, mouseHeight)) return
    const roof = this.roof
    roof.x0 = route.x - halfDeck
    roof.x1 = route.x + halfDeck
    roof.y1 = route.y + deckHeight
    roof.y0 = roof.y1 - 0.004
    roof.z0 = route.z - halfDeck
    roof.z1 = route.z + halfDeck
    if (riding) {
      player.x += route.x - x
      player.y += route.y - y
      player.z += route.z - z
    }
  }
}
