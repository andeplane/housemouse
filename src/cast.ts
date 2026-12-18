import { tr } from './i18n.ts'
import * as T from 'three'
import { catalogue } from '../house/collection/catalog.ts'
import {
  BRICK_SCALE,
  figure,
  poseFigure,
  counts,
  outfit,
  hatNames,
  gearNames,
  type Outfit,
  type LadderPose,
} from './figures.ts'
import { robot, animateRobot } from './toys.ts'
import { places } from './exploration.ts'

const el = (s: string) => document.getElementById(s)!
const available = [
  'bamser-hund',
  'hyller-kamel',
  'hyller-kaktus',
  'lekekasser-pirat',
  'skatter-sjomann',
  'skatter-bille',
  'lekekasser-fly',
  'lekekasser-banan',
  'lekekasser-matros',
  'lekekasser-trollmann',
  'stue-bamse',
  'stue-mus-rod',
  'stue-hest',
  'hyller-ugle',
  'kjokken-fisk',
  'kjokken-sitron',
]
const toyEnglish: Record<string, string> = {
  'bamser-hund': 'Plush dog',
  'bamser-grinchen': 'The Grinch',
  'bamser-blaa': 'Blue teddy bear',
  'bamser-vindusfigur': 'Little window figure',
  'bamser-flaske': 'Christmas bottle',
  'bamser-gripehand': 'Grabber hand',
  'hyller-kamel': 'Camel',
  'hyller-kaktus': 'Cactus',
  'hyller-ugle': 'Owl',
  'lekekasser-pirat': 'Captain with an eyepatch',
  'lekekasser-fly': 'Propeller plane',
  'lekekasser-banan': 'Banana figure',
  'lekekasser-matros': 'Little sailor',
  'lekekasser-trollmann': 'Wizard with a purple hat',
  'skatter-sjomann': 'Sailor',
  'skatter-bille': 'Beetle',
  'stue-bamse': 'Teddy in blue trousers',
  'stue-mus-rod': 'Christmas mouse in red',
  'stue-hest': 'Little wooden horse',
  'kjokken-fisk': 'Fish',
  'kjokken-sitron': 'Lemon',
}
export type Choice = { id: string; name: string; model: T.Group; style: Outfit; place: number }
export function toySelector(start: (choice: Choice) => void) {
  const dialog = el('dressing') as HTMLDialogElement
  const avatar = el('avatar') as HTMLSelectElement
  const destination = el('destination') as HTMLSelectElement
  const canvas = el('model') as HTMLCanvasElement
  const stage = new T.Scene()
  const camera = new T.PerspectiveCamera(31, 1, 0.005, 2)
  camera.position.set(0, 0.065, 0.242)
  camera.lookAt(0, 0.052, 0)
  let renderer: T.WebGLRenderer | undefined
  const key = new T.DirectionalLight(0xffe6c0, 2.15)
  key.position.set(1, 2, 2)
  const edge = new T.DirectionalLight(0xffd68e, 2.3)
  edge.position.set(-2, 1, -2)
  stage.add(key, edge, new T.HemisphereLight(0xfff9f1, 0xd2eaff, 1.9))
  const options = catalogue.filter((item) => available.includes(item.id) || item.id.startsWith('bamser-'))
  avatar.add(new Option(tr('Klossefigur', "Brick figure"), 'brick'))
  for (const item of options) avatar.add(new Option(tr(item.label, toyEnglish[item.id] ?? item.label), item.id))
  avatar.add(new Option(tr('Blikkvakt', "Tin guard"), 'robot'))
  for (const [i, place] of places.entries()) destination.add(new Option(place[0], String(i)))
  const form = el('outfit')
  const fields: Record<keyof Outfit, string> = {
    top: tr('Genser', "Shirt"),
    pants: tr('Bukse', "Trousers"),
    face: tr('Ansikt', "Face"),
    hat: tr('Hatt', "Hat"),
    gear: tr('Utstyr', "Gear"),
  }
  let style: Outfit = { top: 1, pants: 1, gear: 1, face: 0, hat: 1 }
  let instance: T.Group
  const cache = new Map<string, T.Group>()
  function build() {
    const id = avatar.value
    if (id === 'brick') return figure(style)
    if (!cache.has(id)) {
      const toy = id === 'robot' ? robot() : options.find((x) => x.id === id)!.make()
      const bounds = new T.Box3().setFromObject(toy)
      const size = bounds.getSize(new T.Vector3())
      const group = new T.Group()
      toy.position.sub(bounds.getCenter(new T.Vector3()).setY(bounds.min.y))
      group.add(toy)
      group.scale.setScalar(0.099 / Math.max(size.x, size.y, size.z))
      cache.set(id, group)
    }
    return cache.get(id)!.clone()
  }
  function show() {
    if (instance) stage.remove(instance)
    instance = build()
    stage.add(instance)
    form.hidden = avatar.value !== 'brick'
    for (const k of Object.keys(style) as (keyof Outfit)[]) {
      const value = style[k]
      el(k + '-value').textContent =
        k === 'gear' ? gearNames[value] : k === 'hat' ? hatNames[value] : fields[k] + ' ' + (value + 1)
    }
  }
  for (const k of Object.keys(fields) as (keyof Outfit)[]) {
    const line = document.createElement('div')
    const label = document.createElement('span')
    label.id = k + '-value'
    line.append(label)
    for (const direction of [-1, 1]) {
      const button = document.createElement('button')
      button.ariaLabel = (direction < 0 ? tr('Forrige ', "Previous ") : tr('Neste ', "Next ")) + fields[k].toLowerCase()
      button.textContent = direction < 0 ? '‹' : '›'
      button.onclick = () => {
        style[k] = (style[k] + direction + counts[k]) % counts[k]
        show()
      }
      if (direction < 0) line.prepend(button)
      else line.append(button)
    }
    form.append(line)
  }
  const shuffle = document.createElement('button')
  shuffle.id = 'shuffle'
  shuffle.textContent = tr('Overrask meg!', "Surprise me!")
  shuffle.onclick = () => {
    style = outfit(Math.floor(Math.random() * 1e9))
    show()
  }
  form.append(shuffle)
  avatar.onchange = show
  el('back').onclick = () => dialog.close()
  el('explore').onclick = () => {
    dialog.close()
    stage.remove(instance)
    start({
      model: instance,
      id: avatar.value,
      name: avatar.selectedOptions[0].text,
      style: { ...style },
      place: Number(destination.value),
    })
  }
  function preview(ms: number) {
    if (!dialog.open) return
    const t = ms / 1000
    instance.rotation.y = Math.sin(t * 1.28) * 0.45
    if (avatar.value === 'brick') poseFigure(instance, t, 0.135, t * 0.135)
    else if (avatar.value === 'robot') animateRobot(instance.children[0] as T.Group, t, true)
    renderer!.render(stage, camera)
    requestAnimationFrame(preview)
  }
  return () => {
    if (!renderer) {
      renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
      renderer.setSize(464, 464, false)
    }
    show()
    dialog.showModal()
    requestAnimationFrame(preview)
  }
}

// The follow camera yields to first person when there isn't room behind
// the toy. A crouching player can therefore still see through a mousehole.
export function follower(scene: T.Scene, boxes: import('./movement.ts').Box[]) {
  const ray = new T.Ray()
  const tmp = new T.Vector3()
  const wall = new T.Box3()
  const look = new T.Vector3()
  const position = new T.Vector3()
  let previous: Choice | undefined
  let range = 0
  let elevation = 0
  let height = 0
  let orbitReady = false

  function clearedRange(wanted: number, padding: number) {
    let distance = wanted
    const { x, y, z } = ray.origin
    for (const b of boxes) {
      const reach = distance + padding
      if (
        b.x0 > x + reach ||
        b.x1 < x - reach ||
        b.y0 > y + reach ||
        b.y1 < y - reach ||
        b.z0 > z + reach ||
        b.z1 < z - reach
      )
        continue
      if (b.x0 >= b.x1 || b.y0 >= b.y1 || b.z0 >= b.z1) continue
      wall.min.set(b.x0 - padding, b.y0 - padding, b.z0 - padding)
      wall.max.set(b.x1 + padding, b.y1 + padding, b.z1 + padding)
      if (ray.intersectBox(wall, tmp)) distance = Math.min(distance, tmp.distanceTo(ray.origin) - padding)
    }
    return Math.max(0, distance)
  }

  function gripPose(player: import('./movement.ts').Motor, yaw: number): LadderPose | undefined {
    if (!player.climbing) return
    const grip = player.activeLadder
    const rungs = grip?.rungs
    const gap = player.mini ? 0.012 : 0.022
    return {
      yaw,
      x: rungs?.x ?? player.x + gap * Math.sin(yaw),
      z: rungs?.z ?? grip?.climbZ ?? player.z + gap * Math.cos(yaw),
      firstY: rungs?.firstY ?? (grip?.y0 ?? 0) + 0.013,
      top: grip?.y1 ?? player.y + 0.07,
      spacing: rungs?.spacing ?? (player.mini ? 0.016 : 0.041),
      radius: rungs?.radius ?? (player.mini ? 0.0025 : 0.004),
    }
  }

  return (
    choice: Choice,
    player: import('./movement.ts').Motor,
    camera: T.PerspectiveCamera,
    time: number,
    dt: number,
    speed: number,
    footsteps: number,
    follow: boolean,
  ) => {
    const toy = choice.model
    if (!toy.parent) scene.add(toy)
    const mini = player.mini && choice.id === 'brick'
    const dx = player.x - position.x
    const dy = player.y - position.y
    const dz = player.z - position.z
    const travel = Math.hypot(dx, dz)
    const fresh = previous !== choice || Math.hypot(travel, dy) > Math.max(0.1, 3 * dt)
    previous = choice
    position.set(player.x, player.y, player.z)
    if (fresh) orbitReady = false
    toy.position.set(player.x, player.y, player.z)
    const cameraYaw = camera.rotation.y + Math.PI
    if (choice.id === 'brick') {
      toy.scale.setScalar(mini ? BRICK_SCALE : 1)
      const moving = dt > 0 && travel > 0.003 * dt
      const facing = player.ladderYaw ?? (mini && !fresh && moving ? Math.atan2(dx, dz) : cameraYaw)
      if (fresh || !mini) toy.rotation.y = facing
      else if (player.climbing || moving) {
        const turn = facing - toy.rotation.y
        toy.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * (player.climbing ? 27 : 16)))
      }
      poseFigure(toy, time, fresh ? 0 : speed, 0, {
        footsteps,
        grounded: player.grounded,
        verticalSpeed: player.verticalSpeed,
        climbing: gripPose(player, player.ladderYaw ?? facing),
        gliding: player.gliding,
      })
    } else {
      toy.rotation.y = cameraYaw
      const sway = player.grounded ? Math.min(0.08, speed * 0.22) * Math.sin(footsteps * Math.PI) : 0
      toy.rotation.z = fresh ? 0 : T.MathUtils.damp(toy.rotation.z, sway, 24, dt)
      toy.position.y += Math.abs(toy.rotation.z) * 0.036
      if (choice.id === 'robot') animateRobot(toy.children[0] as T.Group, time, speed > 0)
    }
    toy.visible = follow && (!player.crouched || (mini && player.climbing))
    if (!toy.visible) {
      orbitReady = false
      return false
    }
    const portrait = camera.aspect < 1
    if (mini) {
      const enteringOrbit = !orbitReady
      orbitReady = true
      const pitch = camera.rotation.x
      const yaw = camera.rotation.y
      const targetHeight = player.y + 0.028
      height = enteringOrbit ? targetHeight : T.MathUtils.lerp(height, targetHeight, 1 - Math.exp(-dt * 23))
      ray.origin.set(player.x, Math.max(player.y + 0.02, height), player.z)
      const desired = portrait ? 0.105 : 0.135
      const baseElevation = T.MathUtils.clamp(0.32 - pitch * 0.42, 0.12, 0.87)
      let rise = enteringOrbit
        ? baseElevation
        : T.MathUtils.lerp(elevation || baseElevation, baseElevation, 1 - Math.exp(-dt * 15))
      const aim = (tilt: number) => ray.direction.set(Math.sin(yaw), tilt, Math.cos(yaw)).normalize()
      aim(rise)
      let clear = clearedRange(desired, 0.004)
      if (clear < 0.065) {
        // A short, higher orbit keeps the figure visible beside the rails
        // when the usual offset is blocked by the deck, sill or wall.
        const high = Math.max(0.91, rise + 0.23)
        aim(high)
        const above = clearedRange(desired, 0.004)
        if (above > clear + 0.012) {
          rise = high
          clear = above
        } else aim(rise)
      }
      elevation = rise
      range =
        enteringOrbit || !range ? clear : Math.min(clear, T.MathUtils.lerp(range, desired, 1 - Math.exp(-dt * 12)))
      if (range < 0.033) {
        toy.visible = false
        return false
      }
      ray.at(range, camera.position)
      const horizontal = Math.hypot(camera.position.x - player.x, camera.position.z - player.z)
      const halfFov = T.MathUtils.degToRad(camera.fov * 0.5 - 3)
      const feet = Math.atan2(player.y - camera.position.y, horizontal)
      const hat = Math.atan2(player.y + 0.049 - camera.position.y, horizontal)
      const requested = Math.atan2(height - 0.007 + range * 0.55 * Math.sin(pitch) - camera.position.y, horizontal)
      // Leave the same pitch freedom until the figure reaches a frame edge.
      const lowest = hat - halfFov
      const highest = feet + halfFov
      const aimPitch = lowest <= highest ? T.MathUtils.clamp(requested, lowest, highest) : (lowest + highest) * 0.5
      look.set(player.x, camera.position.y + Math.tan(aimPitch) * horizontal, player.z)
      camera.lookAt(look)
      return true
    }

    ray.origin.copy(camera.position)
    camera.getWorldDirection(ray.direction).negate()
    ray.direction.y += 0.32
    ray.direction.normalize()
    // Clear the rigging when looking across the deck. Ease back to the
    // ordinary distance when turning down the length of the ship.
    const nearShip =
      player.y > 4.135 && player.y < 4.46 && Math.abs(player.x - 2.436) < 0.137 && Math.abs(player.z + 9.024) < 0.42
    const broadside = nearShip ? T.MathUtils.smoothstep(ray.direction.x, 0.2, 0.85) : 0
    const distance = clearedRange(T.MathUtils.lerp(portrait ? 0.229 : 0.26, portrait ? 0.718 : 0.485, broadside), 0.01)
    if (distance < 0.105) {
      toy.visible = false
      return false
    }
    ray.at(distance, camera.position)
    camera.rotation.x -= 0.115
    return true
  }
}
