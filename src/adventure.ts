import * as T from 'three'
import { advance, newGame, type Mode } from '../rules/src/app/main.ts'
import { key, blaster, robot, animateRobot } from './toys.ts'
import { targets, pickup, type Point } from './map.ts'
import { softTexture } from './scenery.ts'
import { storyVacuum } from './vacuum.ts'
import type { Sound } from './sound.ts'
import type { Motor, Box } from './movement.ts'

const patrols: [Point, Point][] = [
  [
    [3.42, 0, -5.78],
    [3.42, 0, -7.91],
  ],
  [
    [3.024, 0, -7.62],
    [3.68, 0, -7.62],
  ],
  [
    [2.694, 0.915, -6.12],
    [2.694, 0.915, -5.804],
  ],
]
const vec = (p: Point) => new T.Vector3(...p)
const hint = (mobile: boolean, desktop: string, touch: string) => (mobile ? touch : desktop)
type Section = 'keys' | 'patrol' | 'quiet' | 'free'

export class Adventure {
  private guards
  private vacuum
  caughtByVacuum = false
  private gun = blaster()
  private keys = targets.map((p, i) => {
    const model = key()
    model.position.set(...p)
    if (!i) model.rotation.y = Math.PI / 2
    return model
  })
  private aimRay = new T.Ray()
  private beam = new T.Mesh(
    new T.CylinderGeometry(0.0018, 0.0012, 1, 8).rotateX(Math.PI / 2),
    new T.MeshBasicMaterial({ color: 0xffdf86, transparent: true, opacity: 0.95, depthWrite: false }),
  )
  private wall = new T.Box3()
  private readonly solids: Box[]
  private section: Section = 'keys'
  private vacuumPrepared = false
  private timeout = 0
  private distractedUntil = 0
  private run = newGame('story')
  private cooldown = 0
  private feedback = ''
  private audio: Sound
  get health() {
    return this.run.health
  }
  get armed() {
    return this.section === 'keys' && this.run.armed
  }
  get collected() {
    return this.run.keys
  }
  get score() {
    return this.run.keys.length
  }
  get free() {
    return this.section === 'free'
  }
  get hasHealth() {
    return this.section === 'keys' || this.section === 'patrol'
  }
  get vacuumPrompt() {
    return this.hasHealth ? this.vacuum.prompt : ''
  }
  hurt = false
  message = ''
  recoil = 0
  private mouse = new T.Vector3()

  constructor(scene: T.Scene, solids: Box[], audio: Sound) {
    this.audio = audio
    this.solids = solids
    const soft = softTexture()
    this.vacuum = storyVacuum(scene, audio, soft, solids)
    const halo = new T.SpriteMaterial({
      color: 0xffb735,
      map: soft,
      blending: T.AdditiveBlending,
      transparent: true,
      opacity: 0.54,
      depthWrite: false,
    })
    for (const item of [...this.keys, this.gun]) {
      const glow = new T.Sprite(halo)
      glow.scale.setScalar(item === this.gun ? 0.16 : 0.115)
      item.add(glow)
      scene.add(item)
    }
    this.beam.visible = false
    scene.add(this.beam)
    this.guards = patrols.map(([a, b], i) => {
      const model = robot()
      model.scale.setScalar(i === 2 ? 0.93 : 1.12)
      const shade = new T.Mesh(
        new T.PlaneGeometry(0.124, 0.086),
        new T.MeshBasicMaterial({
          map: soft,
          transparent: true,
          opacity: 0.72,
          color: 0x2b1120,
          depthWrite: false,
        }),
      )
      shade.rotation.x = -Math.PI / 2
      scene.add(model, shade)
      return { model, shade, start: vec(a), end: vec(b), progress: i * 0.36, stunned: 0 }
    })
    this.reset()
  }

  reset(mode: Mode = 'story') {
    this.enter(mode === 'story' ? 'keys' : 'free', { keys: [], armed: false }, true)
  }

  enter(section: Section, checkpoint: { keys: readonly number[]; armed: boolean }, resetVacuum = false) {
    this.section = section
    this.run = newGame(this.free ? 'free' : 'story')
    if (section === 'keys') {
      for (const index of checkpoint.keys) this.run = advance(this.run, { type: 'key', index })
      if (checkpoint.armed) this.run = { ...this.run, armed: true }
    }
    if (resetVacuum) this.vacuum.reset()
    else this.vacuum.suspend()
    this.vacuumPrepared = false
    this.caughtByVacuum = false
    this.timeout = this.cooldown = this.recoil = 0
    this.distractedUntil = 0
    this.feedback = this.message = ''
    this.hurt = this.beam.visible = false
    this.gun.visible = section === 'keys' && !this.armed
    this.keys.forEach((k, i) => (k.visible = section === 'keys' && !this.run.keys.includes(i)))
    this.guards.forEach((g, i) => {
      g.stunned = 0
      g.progress = i * 0.36
      g.model.visible = g.shade.visible = section === 'keys'
    })
  }

  prepareVacuum(dt: number, player: Motor) {
    if (!this.hasHealth) return
    this.vacuum.prepare(dt, player, this.section === 'keys' ? this.score : 3)
    this.vacuumPrepared = true
  }

  distractGuards(time: number) {
    if (this.section !== 'keys') return
    this.distractedUntil = time + 4
    this.tell('Blikkvaktene hørte koppen!', 2)
  }

  private tell(text: string, seconds = 2.05) {
    this.feedback = text
    this.timeout = seconds
  }

  private contact(time: number, vacuum: boolean) {
    const next = advance(this.run, { type: 'contact', time })
    if (next === this.run) return false
    this.run = next
    this.caughtByVacuum = vacuum && next.result === 'caught'
    this.audio.play('hit')
    this.tell(
      vacuum ? 'Au! Hopp over Roborock eller smett unna!' : 'Hopp over vakta eller skyt en kork!',
      1.65,
    )
    return true
  }

  private fire(camera: T.Camera) {
    if (!this.armed || this.cooldown > 0) return
    this.audio.play('fire')
    this.cooldown = 0.32
    this.aimRay.origin.copy(camera.position)
    camera.getWorldDirection(this.aimRay.direction)
    let range = 2.25
    const spot = new T.Vector3()
    for (const box of this.solids) {
      if (box.x0 >= box.x1 || box.y0 >= box.y1 || box.z0 >= box.z1) continue
      this.wall.min.set(box.x0, box.y0, box.z0)
      this.wall.max.set(box.x1, box.y1, box.z1)
      if (this.aimRay.intersectBox(this.wall, spot)) range = Math.min(range, camera.position.distanceTo(spot))
    }
    let hit
    for (const guard of this.guards) {
      const center = spot.copy(guard.model.position)
      center.y += 0.06
      const dist = camera.position.distanceTo(center)
      if (dist < range && this.aimRay.distanceToPoint(center) < 0.057 + dist * 0.045 && !guard.stunned) {
        range = dist
        hit = guard
      }
    }
    if (hit) {
      hit.stunned = 5
      this.audio.play('stun')
      this.tell('Blikkvakten tar en lur!', 1.1)
    }
    const muzzle = new T.Vector3(0.034, -0.029, -0.085)
      .applyQuaternion(camera.quaternion)
      .add(camera.position)
    this.aimRay.at(range, spot)
    this.beam.position.lerpVectors(muzzle, spot, 0.5)
    this.beam.scale.z = muzzle.distanceTo(spot)
    this.beam.lookAt(spot)
  }

  update(
    dt: number,
    time: number,
    m: Motor,
    camera: T.Camera,
    action: boolean,
    mobile: boolean,
    interact?: (action: boolean) => boolean,
  ) {
    this.timeout -= dt
    if (this.hasHealth) {
      if (!this.vacuumPrepared) this.prepareVacuum(dt, m)
      const { contact, usedAction, message } = this.vacuum.update(m, camera.rotation.y, action)
      this.vacuumPrepared = false
      action = action && !usedAction
      if (contact) this.contact(time, true)
      if (message) this.tell(message)
    }
    if (interact) action = interact(action)
    if (this.section !== 'keys') {
      this.updateFeedback(time)
      return action
    }
    this.cooldown -= dt
    this.mouse.set(m.x, m.y + m.eyeHeight, m.z)
    this.gun.position.set(pickup[0], pickup[1] + 0.007 * Math.sin(time * 3), pickup[2])
    this.gun.rotation.set(0, 0.26 * Math.sin(time * 1.5), 0.11)
    if (!this.armed && this.mouse.distanceTo(this.gun.position) < 0.105) {
      this.run = advance(this.run, { type: 'pickup' })
      this.gun.visible = false
      this.audio.play('pickup')
      this.tell(hint(mobile, 'Korkpistol! Klikk for å skyte.', 'Korkpistol! Trykk på siktet for å skyte.'))
    }
    for (const [i, k] of this.keys.entries()) {
      if (!k.visible) continue
      k.rotation.y = time * 1.95 + i
      k.position.y = targets[i][1] + Math.sin(time * 3 + i) * 0.006
      if (this.mouse.distanceTo(k.position) < 0.096) {
        k.visible = false
        this.run = advance(this.run, { type: 'key', index: i })
        if (this.score < 3) {
          this.audio.play('collect')
          this.tell(this.score === 1 ? 'Kling! Nøkkelen vekket Roborock!' : 'Bare én nøkkel igjen!', 2.1)
        } else this.audio.play('win')
      }
    }
    const distracted = time < this.distractedUntil
    for (const [i, g] of this.guards.entries()) {
      g.stunned = Math.max(0, g.stunned - dt)
      if (!g.stunned && !distracted) g.progress += dt * (i === 0 ? 0.11 : 0.21)
      const u = 1 - Math.abs(1 - (g.progress % 2))
      const p = g.model.position.lerpVectors(g.start, g.end, u)
      g.shade.position.copy(p)
      g.shade.position.y += 0.002
      const distance = Math.hypot(p.x - m.x, p.z - m.z)
      const close = distance < 0.54 && Math.abs(m.y - p.y) < 0.14
      const patrolHeading =
        Math.atan2(g.end.x - g.start.x, g.end.z - g.start.z) + (g.progress % 2 > 1 ? Math.PI : 0)
      g.model.rotation.set(
        0,
        distracted
          ? Math.atan2(2.83 - p.x, -5.89 - p.z)
          : close
            ? Math.atan2(m.x - p.x, m.z - p.z)
            : patrolHeading,
        Math.min(1, g.stunned * 4) * 1.1,
        'YXZ',
      )
      p.y += 0.027 * Math.min(1, g.stunned * 4)
      animateRobot(g.model, time, !g.stunned && !distracted)
    }
    if (action) this.fire(camera)
    this.beam.visible = this.cooldown > 0.23
    this.recoil = Math.max(0, (this.cooldown - 0.13) / 0.19)
    if (this.score !== 3 && !distracted)
      for (const g of this.guards) {
        const p = g.model.position
        if (g.stunned || Math.hypot(p.x - m.x, p.z - m.z) > 0.069 || m.y > p.y + 0.09 || m.y + 0.09 < p.y)
          continue
        if (this.contact(time, false)) g.stunned = 2
      }
    this.updateFeedback(time)
    return false
  }

  private updateFeedback(time: number) {
    this.hurt = this.hasHealth && this.run.protectedUntil - time > 1.7
    this.message =
      this.timeout > 0
        ? this.feedback
        : this.hasHealth && this.vacuum.warning
          ? 'Roborock! Hopp eller smett unna!'
          : ''
  }

  // Guidance is optional. Every route and every key is live from the start.
  guidance(m: Motor, mobile: boolean): [Point | undefined, string] {
    if (this.section !== 'keys') return [undefined, '']
    const d = -m.z,
      x = m.x
    const first = this.keys.findIndex((k) => k.visible)
    if (first < 0) return [undefined, '']
    if (m.y > 2.4 || (m.y > 0.2 && x < 1 && d > 5.5 && d < 8.5)) {
      return [m.y >= 2.5 ? [0.47, 2.56, -8.0] : [0.47, 0, -5.48], 'Ned trappa til kjøkkenet']
    }
    if (x < 1.99 && d > 5.57) {
      return [
        !this.armed ? pickup : [1.997, 0.06, -6.04],
        !this.armed ? 'Gå bort til korkpistolen' : 'Inn i musehullet',
      ]
    }
    if (d < 5.56) return [[2.1, 0.06, -5.75], 'Finn musehullet ved kjøkkenet']
    if (x < 2.95 && d < 6.13 && m.y < 0.1) {
      if (d < 5.94) return [[2.1, 0.06, -6.04], 'Følg tunnelen']
      if (first === 0) return [targets[0], 'Finn nøkkelen i veggen']
      return [
        [3.045, 0.03, -6.04],
        m.crouched || x > 2.9 ? 'Følg lysene' : hint(mobile, 'Hold Ctrl eller C for å krype', 'Gå rett fram'),
      ]
    }
    if (first === 0) return [[2.873, 0.035, -6.04], 'Kryp inn under oppvaskmaskinen']
    if (m.climbing && d > 7.2 && d < 7.5 && x > 2.85 && x < 3.1)
      return [[2.812, 0.915, -7.35], 'Se opp og gå mot benken']
    if (m.y > 0.85) {
      if (first === 1) return [[3.03, 0.04, -6.24], 'Skapet under vasken']
      if (x > 3.6) return [[3.02, 0.06, -7.35], 'Bruk stigen på motsatt side']
      if (d > 6.015) return [[2.864, 0.97, -5.975], 'Balanser langs kanten av vasken']
      return [targets[2], 'Nøkkelen ligger ved enden av benken']
    }
    if (first === 1) {
      if (x > 3.24 && d > 6.35) return [[3.315, 0.06, -6.245], 'Gå rundt skapdøra']
      if (d < 6.32 && x > 3.13) return [[3.045, 0.06, -6.26], 'Smett inn bak skapdøra']
      if (d < 6.34)
        return [
          [3.035, 0.08, -6.5],
          m.crouched && !mobile ? 'Slipp Ctrl eller C for å reise deg' : 'Inn bak skapdøra til venstre',
        ]
      return [targets[1], m.y < 0.1 ? 'Hopp opp i skapet' : 'Finn nøkkelen i skapet']
    }
    if (d < 6.95) {
      if (x < 2.97 && d > 6.31) return [[3.043, 0.09, -6.47], 'Hopp ut på gulvet']
      if (x < 3.23 && d > 6.32) return [[3.038, 0.07, -6.252], 'Ut samme vei']
      if (x < 3.25) return [[3.355, 0.08, -6.247], 'Rund skapdøra']
      return [[3.34, 0.06, -7.35], 'Følg lista til stigen']
    }
    if (Math.abs(d - 7.35) > 0.12) return [[3.1, 0.12, -7.35], 'Finn den turkise stigen ved vasken']
    return [[2.812, 0.915, -7.35], 'Se opp og gå mot stigen']
  }
}
