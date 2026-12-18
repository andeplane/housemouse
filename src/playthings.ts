import { tr } from './i18n.ts'
import * as T from 'three'
import type { Motor } from './movement.ts'
import type { Sound } from './sound.ts'

// Interactions share the same button. A prop near the player takes priority
// over an equipped tool. All distances are measured from the player's feet.
export function playthings(scene: T.Scene, items: Map<string, T.Group>, audio: Sound) {
  const pianoLamp = new T.PointLight(0xffbc63, 0.37, 1.19)
  pianoLamp.position.set(0.225, 1.092, -4.704)
  scene.add(pianoLamp)
  const jewel = new T.Mesh(
    new T.OctahedronGeometry(0.025),
    new T.MeshStandardMaterial({
      color: 0x16eaba,
      emissive: 0x107266,
      metalness: 0.25,
      roughness: 0.23,
    }),
  )
  scene.add(jewel)
  jewel.visible = false
  const sweets = ['kjokken-fisk', 'kjokken-drops', 'kjokken-sjokoladeegg', 'kjokken-sjokolade']
  const eaten = new Map<string, number>()
  let timer = 0,
    light = true,
    open = false,
    progress = 0
  return (dt: number, m: Motor, act: boolean) => {
    timer += dt
    const close = (x: number, y: number, d: number, r: number) => Math.hypot(m.x - x, m.y - y, m.z + d) < r
    const byLamp = close(0.286, 0.916, 4.704, 0.325)
    const bySafe = close(2.94, 3.3025, 10.59, 0.275)
    if (byLamp && act) {
      light = !light
      audio.play('click')
      pianoLamp.intensity = light ? 0.37 : 0
      const model = items.get('stue-lampe')
      const glow = model?.getObjectByName('filament-glow')
      const dial = model?.getObjectByName('lamp-dial')
      if (glow) glow.visible = light
      if (dial) dial.rotation.z = light ? -1.12 : 0.4
    }
    if (bySafe && act) {
      open = !open
      audio.play('click')
    }
    const safe = items.get('skatter-safe')
    if (safe) {
      const last = progress
      progress = T.MathUtils.clamp(progress + (open ? dt : -dt), 0, 1)
      safe.getObjectByName('safe-knob')!.rotation.z = T.MathUtils.smoothstep(progress, 0, 0.25) * 1.55
      safe.getObjectByName('safe-door')!.rotation.y = T.MathUtils.smoothstep(progress, 0.25, 0.83) * 1.67
      jewel.visible = progress > 0.42
      jewel.rotation.y = timer * 1.3
      jewel.position.set(2.944, 3.363 + Math.sin(timer * 3) * 0.007, -10.67)
      if (last < 0.8 && progress >= 0.8) audio.play('collect')
    }
    if (byLamp) return light ? tr('Slukk pianolampa', 'Turn off the piano lamp') : tr('Tenn pianolampa', 'Turn on the piano lamp')
    if (bySafe) return open ? tr('Lukk safen', 'Close the safe') : tr('Vri om låsen', 'Turn the lock')
    let nearest = '',
      distance = 0.109
    for (const id of sweets) {
      const item = items.get(id)
      if (!item) continue
      const remaining = (eaten.get(id) ?? 0) - timer
      item.children[0].visible = remaining <= 0
      if (remaining > 0) continue
      const p = item.position
      const d = Math.hypot(m.x - p.x, m.y - p.y, m.z - p.z)
      if (d < distance) {
        distance = d
        nearest = id
      }
    }
    if (nearest && act) {
      eaten.set(nearest, timer + 6)
      audio.play(nearest === 'kjokken-drops' ? 'stun' : 'pickup')
    }
    return nearest
      ? [
          tr('Smak på en rød fisk', 'Try a red gummy fish'),
          tr('Smak på et surt drops', 'Try a sour candy'),
          tr('Spis sjokoladeegget', 'Eat the chocolate egg'),
          tr('Smak på sjokoladen', 'Taste the chocolate'),
        ][
          sweets.indexOf(nearest)
        ]
      : ''
  }
}
