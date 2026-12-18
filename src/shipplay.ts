import { tr } from './i18n.ts'
import * as T from 'three'
import { deckHeight } from '../house/collection/catalog.ts'
import type { Motor } from './movement.ts'
import type { Sound } from './sound.ts'

const { smoothstep } = T.MathUtils

function salute(ship: T.Object3D, sound: Sound) {
  const helm = ship.getObjectByName('helm')!
  const shutters = ship.getObjectByName('shutters') as T.InstancedMesh
  const cannons = ship.getObjectByName('cannons') as T.InstancedMesh
  const travel = 0.037 // Clear the 30 mm shutter before the paper rises.
  // Read the actual hinge positions so each puff starts at its own muzzle.
  const ports = Array.from({ length: shutters.count }, (_, i) => {
    const hinge = new T.Matrix4()
    shutters.getMatrixAt(i, hinge)
    const tip = new T.Vector3(0, -0.016, travel - 0.004).applyMatrix4(hinge)
    return { hinge, tip, delay: (tip.x + 0.231) * 0.55 }
  })
  const paper = new T.InstancedMesh(
    new T.PlaneGeometry(0.004, 0.008),
    new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false }),
    12 * ports.length,
  )
  paper.name = 'confetti'
  paper.instanceMatrix.setUsage(T.DynamicDrawUsage)
  paper.visible = paper.frustumCulled = false
  ship.add(paper)
  const colors = [0xff5355, 0xffd45b, 0x33efd3, 0x77c6ff, 0xfff5db]
  const pieces = Array.from({ length: paper.count }, (_, i) => {
    paper.setColorAt(i, new T.Color(colors[(i + Math.floor(i / ports.length)) % colors.length]))
    const { tip, delay } = ports[i % ports.length]
    return {
      tip,
      start: 0.58 + delay + Math.random() * 0.05,
      duration: 0.77 + Math.random() * 0.25,
      height: 0.16 + 0.07 * Math.random(),
      drift: Math.random() * 0.21 - 0.105,
      curl: 0.24 + 0.12 * Math.random(),
      spin: Math.random() * 20 - 10,
      phase: i * 2.4,
    }
  })
  const bit = new T.Object3D()
  const transform = new T.Matrix4(),
    motion = new T.Matrix4(),
    hidden = new T.Matrix4().makeScale(0, 0, 0)
  let age = Infinity
  return (dt: number, turn: boolean) => {
    if (turn && age >= 1.8) {
      age = 0
      sound.play('click')
    }
    if (age >= 1.8) return false
    const before = age
    age += dt
    if (before < 0.45 && age >= 0.45) sound.play('land')
    if (before < 0.58 && age >= 0.58) sound.play('fire')
    if (before < 1.48 && age >= 1.48) sound.play('click')

    helm.rotation.x = 2.4 * (smoothstep(age, 0, 0.52) - smoothstep(age, 1, 1.52))
    for (let i = 0; i < ports.length; i++) {
      const { hinge, delay } = ports[i]
      const t = age - delay
      const flap = smoothstep(t, 0.03, 0.26) - smoothstep(t, 1.08, 1.31)
      const slide = smoothstep(t, 0.26, 0.45) - smoothstep(t, 0.88, 1.07)
      const recoil = smoothstep(t, 0.58, 0.62) - smoothstep(t, 0.62, 0.83)
      shutters.setMatrixAt(i, transform.multiplyMatrices(hinge, motion.makeRotationX(-1.63 * flap)))
      cannons.setMatrixAt(
        i,
        transform.multiplyMatrices(hinge, motion.makeTranslation(0, 0, travel * slide - 0.009 * recoil)),
      )
    }
    shutters.instanceMatrix.needsUpdate = cannons.instanceMatrix.needsUpdate = true

    // A little updraft curls the paper back over the rails. It disappears
    // before reaching the deck, even on the raised stern.
    paper.visible = age >= 0.58 && age < 1.8
    if (paper.visible) {
      for (let i = 0; i < pieces.length; i++) {
        const { tip, start, duration, height, drift, curl, spin, phase } = pieces[i]
        const t = (age - start) / duration
        if (t < 0 || t >= 0.82) {
          paper.setMatrixAt(i, hidden)
          continue
        }
        const flutter = Math.sin(phase + 19 * t) * t
        bit.position.set(
          tip.x + drift * t + 0.014 * flutter,
          tip.y + 4 * height * t * (1 - t),
          tip.z + Math.sign(tip.z) * (0.09 * t - curl * t * t) + 0.01 * flutter,
        )
        bit.rotation.set(spin * t, phase + 12 * t, phase + flutter)
        bit.scale.setScalar(1 - smoothstep(t, 0.7, 0.82))
        bit.updateMatrix()
        paper.setMatrixAt(i, bit.matrix)
      }
      paper.instanceMatrix.needsUpdate = true
    }
    return age < 1.8
  }
}

export function shipPlay(
  root: T.Group,
  sound: Sound,
): (dt: number, player: Motor, action: boolean) => string {
  const ship = root.children[0]
  const wheel = ship.getObjectByName('helm')!
  const flag = ship.getObjectByName('pirate-flag')!
  const lid = ship.getObjectByName('chest-lid')!
  const loot = ship.getObjectByName('treasure')!
  const saluteAtHelm = salute(ship, sound)
  const feet = new T.Vector3()
  let time = 0,
    open = false,
    lift = 0
  return (dt, player, action) => {
    time += dt
    ship.worldToLocal(feet.set(player.x, player.y, player.z))
    const onDeck = player.grounded && feet.y >= deckHeight / 1000 - 0.001 && feet.y <= 0.202
    const atHelm = onDeck && Math.hypot(feet.x - wheel.position.x, feet.z) < 0.079
    const atChest = onDeck && Math.hypot(feet.x - loot.position.x, feet.z) < 0.078
    const busy = saluteAtHelm(dt, action && atHelm)
    flag.rotation.y = 0.23 * Math.sin(2.8 * time) + 0.08 * Math.sin(7 * time)

    if (action && atChest) {
      open = !open
      sound.play('click')
    }
    const last = lift
    lift = T.MathUtils.clamp(lift + (open ? dt : -dt) / 0.65, 0, 1)
    if (last < 0.6 && lift >= 0.6) sound.play('collect')
    lid.rotation.z = -1.95 * smoothstep(lift, 0, 0.55)
    const rise = smoothstep(lift, 0.43, 1)
    loot.position.y = 0.169 + rise * (0.017 + 0.0018 * Math.sin(time * 4))
    loot.rotation.y = rise * (Math.PI + 0.38 * Math.sin(time * 3))

    if (atHelm) return busy ? tr('Konfettisalutt!', 'Confetti salute!') : tr('Vri på roret!', 'Turn the ship’s wheel!')
    if (atChest) return open ? tr('Gull i jolla! Lukk kista', 'Gold in the dinghy! Close the chest') : tr('Åpne skattekista i jolla', 'Open the treasure chest in the dinghy')
    return ''
  }
}
