// Metres, Y up. The motor position is the centre of the player's feet.
export type Box = {
  x0: number
  x1: number
  y0: number
  y1: number
  z0: number
  z1: number
  stairTread?: boolean
}

// The climb line clears projecting trim. The exit is on supporting ground.
export type Ladder = Box & {
  climbX?: number
  exitX?: number
  climbZ?: number
  exitZ?: number
  // Distance along the climb-to-exit direction for the smaller body.
  miniClimbOffset?: number
  rungs?: { x: number; z?: number; firstY: number; spacing: number; radius?: number }
}

export type Motion = {
  forward: number
  right: number
  jump: boolean
  sprint: boolean
  crouch: boolean
  autoCrouch?: boolean
  glide?: boolean
  pitch?: number
}

export const MINI_HEIGHT = 0.04
export const MOUSE_WALK_SPEED = 0.22
export const MINI_WALK_SPEED = 0.096
export const MOUSE_SPRINT_SPEED = 0.75
export const MINI_SPRINT_SPEED = 0.36
const WALK_RAMP_TIME = 0.08

const MOUSE = {
  radius: 0.022,
  height: 0.092,
  lowHeight: 0.048,
  eye: 0.074,
  lowEye: 0.036,
  step: 0.014,
  walk: MOUSE_WALK_SPEED,
  sprint: MOUSE_SPRINT_SPEED,
  crawl: 0.12,
  gravity: 8,
}
const MINI = {
  radius: 0.011,
  height: MINI_HEIGHT,
  lowHeight: 0.025,
  eye: 0.033,
  lowEye: 0.019,
  step: 0.014,
  walk: MINI_WALK_SPEED,
  sprint: MINI_SPRINT_SPEED,
  crawl: 0.054,
  gravity: 3.4,
}
const JUMP_HEIGHT = 0.22
const GLIDE_DESCENT = 0.24
const RECOIL_DURATION = 0.18
const RECOIL_SPEED = 1.55
const CLIMB_SPEED = 0.76
const MINI_CLIMB_SPEED = 0.14
const MINI_CLIMB_SPRINT = 0.23
const MINI_CLIMB_TRANSFER = 0.3
const EPS = 0.000001

function distance(p: number, low: number, high: number) {
  return Math.max(low - p, 0, p - high)
}

function underfoot(b: Box, x: number, z: number, radius: number) {
  const dx = distance(x, b.x0, b.x1)
  const dz = distance(z, b.z0, b.z1)
  return dx * dx + dz * dz < (radius - EPS) ** 2
}

export class Motor {
  x = 0
  y = 0
  z = 0
  grounded = false
  climbing = false
  gliding = false
  crouched = false
  mini = false
  private readonly solids: Box[]
  private readonly ladders: Ladder[]
  private grip?: Ladder
  private readonly nearby: Box[] = []
  private walkRamp = 0
  private lastWalkX = 0
  private lastWalkZ = 0
  private recoil = 0
  private recoilX = 0
  private recoilZ = 0
  private vy = 0
  private climbVelocity = 0
  private grace = 0
  private jumpBuffer = 0
  private jumpTop = -Infinity
  private held = false
  private usedForClimb = false

  constructor(solids: Box[], ladders: Ladder[]) {
    this.solids = solids
    this.ladders = ladders
  }

  get eyeHeight() {
    const { eye, lowEye } = this.body
    return this.crouched ? lowEye : eye
  }

  get activeLadder() {
    return this.grip
  }

  get ladderYaw() {
    const ladder = this.grip
    if (ladder?.climbX === undefined || ladder.exitX === undefined) return undefined
    const climbZ = ladder.climbZ ?? (ladder.z0 + ladder.z1) / 2
    return Math.atan2(ladder.exitX - ladder.climbX, (ladder.exitZ ?? climbZ) - climbZ)
  }

  get verticalSpeed() {
    return this.vy
  }

  private get body() {
    return this.mini ? MINI : MOUSE
  }

  knockBack(x: number, z: number) {
    const length = Math.hypot(x, z)
    if (length < EPS) return
    this.recoil = RECOIL_DURATION
    this.recoilX = (x / length) * RECOIL_SPEED
    this.recoilZ = (z / length) * RECOIL_SPEED
    this.grip = undefined
    this.climbing = this.gliding = this.grounded = false
    this.grace = this.jumpBuffer = this.climbVelocity = this.walkRamp = 0
    this.jumpTop = -Infinity
    this.vy = this.mini ? 0.51 : 0.68
  }

  reset(x: number, y: number, z: number) {
    this.x = x
    this.y = y
    this.z = z
    this.walkRamp = this.lastWalkX = this.lastWalkZ = 0
    this.recoil = this.recoilX = this.recoilZ = 0
    this.vy = this.climbVelocity = this.grace = this.jumpBuffer = 0
    this.jumpTop = -Infinity
    this.grip = undefined
    this.held = this.climbing = this.gliding = this.usedForClimb = false
    this.gather(0)
    const { height, radius } = this.body
    this.crouched = !this.fits(x, y, z, height)
    this.grounded = this.nearby.some((b) => Math.abs(b.y1 - y) <= EPS && underfoot(b, x, z, radius))
  }

  step(dt: number, yaw: number, input: Motion) {
    if (!(dt > 0)) return
    if (input.jump && !this.held) this.jumpBuffer = 0.1
    if (!input.jump) this.usedForClimb = false
    this.held = input.jump
    const scale = Math.max(1, Math.hypot(input.forward, input.right))
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    const dx = (input.right * c - input.forward * s) / scale
    const dz = (-input.forward * c - input.right * s) / scale
    const moving = dx !== 0 || dz !== 0
    if (!moving || dx * this.lastWalkX + dz * this.lastWalkZ < -EPS) this.walkRamp = 0
    this.lastWalkX = dx
    this.lastWalkZ = dz
    // The paper plane flies along the camera heading even with a neutral stick.
    const cruise = 1 + (0.25 * input.forward) / scale
    const bank = (0.6 * input.right) / scale

    // Bound work after a suspended tab. Even a sprint moves less than a
    // radius per substep, so the mouse can't skip over a thin trim piece.
    const elapsed = Math.min(dt, 1)
    const count = Math.ceil(elapsed * 120)
    const h = elapsed / count
    const { walk, sprint, crawl, height: standing, lowHeight } = this.body
    for (let i = 0; i < count; i++) {
      // Integrate the start ramp over this substep. Steering and release
      // are immediate, including when stopping at the edge of a platform.
      const ramp = Math.min(h, WALK_RAMP_TIME - this.walkRamp)
      const travelTime = moving ? h - ramp * (1 - (this.walkRamp + ramp / 2) / WALK_RAMP_TIME) : 0
      const stride = travelTime * (input.sprint ? sprint : walk)
      this.gather(Math.max(sprint, input.glide ? 1.4 : 0, this.recoil ? RECOIL_SPEED : 0) * h)
      this.crouched = input.crouch || !this.fits(this.x, this.y, this.z, standing)
      if (this.recoil > 0) {
        const span = Math.min(h, this.recoil)
        const push = (span * (this.recoil - span / 2)) / RECOIL_DURATION
        this.recoil -= span
        this.jumpBuffer = 0
        const height = this.crouched ? lowHeight : standing
        this.moveAxis(true, this.recoilX * push, height)
        this.moveAxis(false, this.recoilZ * push, height)
        this.vertical(h, height, false)
        continue
      }
      // Duck only if the next step leads into a low opening. Running into
      // a solid wall should never lower the camera.
      if (input.autoCrouch && this.grounded && !this.crouched && !this.climbing && moving) {
        const x = this.x + dx * stride
        const z = this.z + dz * stride
        this.crouched = !this.fits(x, this.y, z, standing) && this.fits(x, this.y, z, lowHeight)
      }
      const height = this.crouched ? lowHeight : standing
      if (this.climb(h, height, dx, dz, input)) {
        this.walkRamp = 0
        continue
      }
      this.gliding = !!input.glide && !this.grounded && !this.climbing && this.vy <= 0
      if (this.gliding) {
        this.walkRamp = 0
        const x = this.x,
          z = this.z
        this.moveAxis(true, (bank * c - cruise * s) * h, height)
        this.moveAxis(false, (-bank * s - cruise * c) * h, height)
        // A glancing collision can slide along a wall. A head-on hit stalls
        // the plane until the player steers away or clears the obstruction.
        if (Math.hypot(this.x - x, this.z - z) < 0.35 * h) this.gliding = false
      } else {
        if (moving) this.walkRamp += ramp
        const travel = this.crouched ? travelTime * crawl : stride
        const takingOff = (this.grounded || this.grace > h) && this.wantsJump(input.jump)
        const jumpTop = takingOff ? this.y + JUMP_HEIGHT : this.jumpTop
        this.moveAxis(true, dx * travel, height, false, jumpTop)
        this.moveAxis(false, dz * travel, height, false, jumpTop, input.jump && dz < 0)
      }
      this.vertical(h, height, input.jump)
    }
  }

  private climb(h: number, height: number, dx: number, dz: number, input: Motion) {
    const { radius, step } = this.body
    const walking = Math.hypot(dx, dz) > 0.08
    const down = walking && (input.pitch ?? 0) < -0.2
    if (!this.grip && (walking || input.jump)) {
      for (const b of this.ladders) {
        if (b.climbX === undefined || b.exitX === undefined) continue
        if (this.y < b.y0 - step || this.y > b.y1 + step) continue
        const climbZ = b.climbZ ?? (b.z0 + b.z1) / 2
        const exitZ = b.exitZ ?? climbZ
        const axisX = b.exitX - b.climbX
        const axisZ = exitZ - climbZ
        const axisLength = Math.hypot(axisX, axisZ)
        if (axisLength < EPS) continue
        const headingX = axisX / axisLength
        const headingZ = axisZ / axisLength
        const toward = dx * headingX + dz * headingZ
        const across = dx * headingZ - dz * headingX
        const threshold = Math.max(0.1, Math.abs(across) * 0.35)
        // Catch the ladder from the landing before stepping over the edge.
        // A sideways walk along a counter or rail should pass straight by.
        if (down) {
          if (this.y < b.y1 - step || toward > -threshold) continue
          const x0 = axisX ? Math.min(b.exitX, b.climbX) : b.x0
          const x1 = axisX ? Math.max(b.exitX, b.climbX) : b.x1
          const z0 = axisZ ? Math.min(exitZ, climbZ) : b.z0
          const z1 = axisZ ? Math.max(exitZ, climbZ) : b.z1
          if (distance(this.x, x0, x1) > radius || distance(this.z, z0, z1) > radius) continue
        } else {
          if (this.y >= b.y1 - step) continue
          if (distance(this.x, b.x0, b.x1) > radius || distance(this.z, b.z0, b.z1) > radius) continue
          if (input.jump ? toward < -0.2 : toward < threshold) continue
        }
        this.grip = b
        break
      }
    }
    const ladder = this.grip
    if (ladder?.climbX === undefined || ladder.exitX === undefined) return false
    const { climbX, exitX, y1 } = ladder
    const climbZ = ladder.climbZ ?? (ladder.z0 + ladder.z1) / 2
    const exitZ = ladder.exitZ ?? climbZ
    const axisX = exitX - climbX
    const axisZ = exitZ - climbZ
    if (!down && input.forward < -0.25 && dx * axisX + dz * axisZ < 0) {
      this.grip = undefined
      this.climbing = false
      this.climbVelocity = 0
      return false
    }
    this.climbing = true
    this.grounded = this.gliding = false
    this.usedForClimb = input.jump
    this.grace = this.jumpBuffer = this.vy = 0
    this.jumpTop = -Infinity
    if (!walking && !input.jump) {
      this.climbVelocity = 0
      return true
    }

    // Keep a hand on the ladder while crossing the gap at the top in
    // either direction. Guide imprecise touch input towards the rungs
    // using the same collision checks as walking, never a position snap.
    const exiting = !down && this.y >= y1 - EPS
    const offset = this.mini && ladder.miniClimbOffset ? ladder.miniClimbOffset / Math.hypot(axisX, axisZ) : 0
    const x = exiting ? exitX : climbX + axisX * offset
    const z = exiting ? exitZ : climbZ + axisZ * offset
    const climbSpeed = this.mini ? (input.sprint ? MINI_CLIMB_SPRINT : MINI_CLIMB_SPEED) : CLIMB_SPEED
    const gap = Math.hypot(x - this.x, z - this.z)
    const speed = (this.mini ? Math.min(MINI_CLIMB_TRANSFER, 0.08 + 8 * gap) : climbSpeed) * h
    const scale = Math.min(1, speed / Math.max(gap, EPS))
    const approach = (delta: number) => (this.mini ? scale * delta : Math.max(-speed, Math.min(speed, delta)))
    this.moveAxis(true, approach(x - this.x), height, this.y >= y1 - step)
    this.moveAxis(false, approach(z - this.z), height, this.y >= y1 - step)
    const aligned = Math.abs(this.x - x) < EPS && Math.abs(this.z - z) < EPS
    if (exiting) {
      if (aligned) {
        this.grip = undefined
        this.climbing = false
        this.climbVelocity = 0
        this.sweepVertical(this.y - speed, height)
      }
    } else if (aligned || (!this.mini && !down)) {
      let vertical = climbSpeed * (down ? -1 : 1)
      if (this.mini) {
        const remaining = Math.max(0, down ? this.y - ladder.y0 : y1 - this.y)
        const eased = Math.min(climbSpeed, 0.08 + 9 * remaining) * Math.sign(vertical)
        if (this.climbVelocity * eased < 0) this.climbVelocity = 0
        this.climbVelocity += (eased - this.climbVelocity) * -Math.expm1(-18 * h)
        vertical = this.climbVelocity
      }
      const target = this.y + vertical * h
      this.sweepVertical(down ? target : Math.min(y1, target), height)
      if (down && (this.grounded || this.y <= ladder.y0 + EPS)) {
        this.grip = undefined
        this.climbing = false
        this.climbVelocity = 0
      }
    }
    return true
  }

  private gather(margin: number) {
    this.nearby.length = 0
    const reach = this.body.radius + margin
    for (const b of this.solids) {
      if (b.x0 <= this.x + reach && b.x1 >= this.x - reach && b.z0 <= this.z + reach && b.z1 >= this.z - reach)
        this.nearby.push(b)
    }
  }

  private fits(x: number, y: number, z: number, height: number) {
    const { radius } = this.body
    return !this.nearby.some((b) => b.y1 > y + EPS && b.y0 < y + height - EPS && underfoot(b, x, z, radius))
  }

  private moveAxis(
    alongX: boolean,
    delta: number,
    height: number,
    atLip = false,
    jumpTop = -Infinity,
    jumpUpStairs = false,
  ) {
    if (Math.abs(delta) < EPS) return
    const { radius, step } = this.body
    const start = alongX ? this.x : this.z
    const end = start + delta
    let limit = end
    let top = this.y
    for (const b of this.nearby) {
      if (b.y1 <= this.y + EPS) continue
      // Catch a reachable overhang at its front edge until the feet clear it.
      // Ordinary walking can still pass underneath where there is headroom.
      const canJumpOntoTop = b.y1 <= jumpTop + EPS
      // Holding jump on a staircase also keeps the next tread in front of
      // the player while they wait to land and take off again.
      const canJumpOntoTread = jumpUpStairs && b.stairTread && b.y1 <= this.y + JUMP_HEIGHT
      if (!canJumpOntoTop && !canJumpOntoTread && b.y0 >= this.y + height - EPS) continue
      const side = alongX ? distance(this.z, b.z0, b.z1) : distance(this.x, b.x0, b.x1)
      if (side >= radius - EPS) continue
      // Slice the horizontal circle at the closest point of this face.
      const reach = Math.sqrt(radius ** 2 - side ** 2)
      const low = (alongX ? b.x0 : b.z0) - reach
      const high = (alongX ? b.x1 : b.z1) + reach
      if (delta > 0 && start <= low + EPS && end > low) limit = Math.min(limit, low)
      else if (delta < 0 && start >= high - EPS && end < high) limit = Math.max(limit, high)
      else continue
      top = Math.max(top, b.y1)
    }

    // Step onto a threshold only with clearance both above the current
    // position and at the destination, including inside crawl spaces.
    if (
      (this.grounded || atLip) &&
      top > this.y &&
      top <= this.y + step + EPS &&
      this.fits(this.x, this.y, this.z, height + top - this.y) &&
      this.fits(alongX ? end : this.x, top, alongX ? this.z : end, height)
    ) {
      this.y = top
      limit = end
    }
    if (alongX) this.x = limit
    else this.z = limit
  }

  private wantsJump(held: boolean) {
    return this.jumpBuffer > 0 || (held && !this.usedForClimb)
  }

  private vertical(h: number, height: number, jump: boolean) {
    const { gravity } = this.body
    this.grace = this.grounded ? 0.07 : Math.max(0, this.grace - h)
    const ladder =
      (jump || this.climbing) &&
      this.ladders.find(
        (b) =>
          b.climbX === undefined &&
          this.x >= b.x0 &&
          this.x <= b.x1 &&
          this.z >= b.z0 &&
          this.z <= b.z1 &&
          this.y >= b.y0 - EPS &&
          (this.y < b.y1 - EPS || (this.climbing && this.y <= b.y1 + EPS)),
      )
    let target: number
    if (ladder) {
      // Keep the grip at the top until the player walks onto the worktop.
      this.climbing = true
      this.gliding = false
      this.usedForClimb = jump
      this.grace = this.jumpBuffer = this.vy = 0
      target = Math.min(ladder.y1, this.y + h * (jump ? (this.mini ? MINI_CLIMB_SPEED : CLIMB_SPEED) : -0.48))
    } else {
      this.climbing = false
      if (this.grace > 0 && this.wantsJump(jump)) {
        this.gliding = false
        this.vy = Math.sqrt(2 * gravity * JUMP_HEIGHT)
        this.jumpTop = this.y + JUMP_HEIGHT
        this.grace = this.jumpBuffer = 0
      }
      this.jumpBuffer = Math.max(0, this.jumpBuffer - h)
      if (this.gliding) {
        this.vy = -GLIDE_DESCENT
        target = this.y + this.vy * h
      } else {
        target = this.y + h * (this.vy - (gravity * h) / 2)
        this.vy -= gravity * h
      }
    }

    this.sweepVertical(target, height)
    if (this.vy <= 0) this.jumpTop = -Infinity
  }

  private sweepVertical(target: number, height: number) {
    const { radius } = this.body
    this.grounded = false
    const rising = target > this.y
    for (const b of this.nearby) {
      if (!underfoot(b, this.x, this.z, radius)) continue
      if (rising && b.y0 >= this.y + height - EPS && b.y0 <= target + height) {
        target = b.y0 - height
        this.vy = 0
      } else if (!rising && b.y1 <= this.y + EPS && b.y1 >= target) {
        target = b.y1
        this.vy = 0
        this.grounded = true
        this.climbing = false
        this.gliding = false
      }
    }
    this.y = target
  }
}
