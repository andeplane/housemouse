import { tr } from './i18n.ts'
import * as T from 'three'
import type { Motor } from './movement.ts'

// The exposed reflector faces the terrace.
const heater = new T.Vector3(3.18, 2.218, 0.374)
const halfWidth = 0.25
const halfHeight = 0.02
const warningRange = 0.24
const heatWarning = tr('Varmelampa er glovarm. Hold avstand!', 'The patio heater is scorching hot. Keep back!')
const sizzleWarning = tr('Au! Varmelampa svir.', 'Ow! The patio heater burns.')

function softLightMap() {
  const size = 64
  const pixels = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = Math.abs((2 * x + 1) / size - 1)
      const ny = Math.abs((2 * y + 1) / size - 1)
      const falloff = Math.max(0, 1 - nx ** 5 - ny ** 2)
      const offset = (x + y * size) * 4
      pixels.fill(255, offset, offset + 3)
      pixels[offset + 3] = 255 * falloff ** 3
    }
  }
  const map = new T.DataTexture(pixels, size, size)
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

function glowingCoil() {
  const turns = 32
  const sections = turns * 9
  const points: T.Vector3[] = []
  for (let i = 0; i <= sections; i++) {
    const u = i / sections
    const angle = u * turns * Math.PI * 2
    points.push(new T.Vector3((u - 0.5) * 0.472, 0.0049 * Math.cos(angle), 0.0049 * Math.sin(angle)))
  }
  return new T.TubeGeometry(new T.CatmullRomCurve3(points), sections, 0.00165, 6)
}

export function terraceHeat(scene: T.Scene, playSizzle: () => void) {
  const lamp = new T.Group()
  lamp.name = 'Terrace heater element'
  lamp.position.copy(heater)
  scene.add(lamp)
  const glass = new T.MeshStandardMaterial({ color: 0x270c07, roughness: 0.28, metalness: 0.38 })
  const plate = new T.Mesh(new T.BoxGeometry(0.514, 0.065, 0.007), glass)
  plate.position.z = -0.002
  lamp.add(plate)

  const coil = glowingCoil()
  const coilLight = new T.MeshBasicMaterial({ color: 0xff9938, toneMapped: false })
  const mounts = new T.CylinderGeometry(0.0052, 0.0052, 0.013, 10).rotateZ(Math.PI / 2)
  const ceramic = new T.MeshStandardMaterial({ color: 0xeecca1, roughness: 0.82 })
  for (const y of [-0.012, 0.012]) {
    const wire = new T.Mesh(coil, coilLight)
    wire.position.set(0, y, 0.01)
    lamp.add(wire)
    for (const x of [-0.241, 0.241]) {
      const bracket = new T.Mesh(mounts, ceramic)
      bracket.position.set(x, y, 0.01)
      lamp.add(bracket)
    }
  }
  const glowMap = softLightMap()
  const glow = new T.MeshBasicMaterial({
    color: 0xff510a,
    map: glowMap,
    opacity: 0.78,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    toneMapped: false,
    blending: T.AdditiveBlending,
  })
  // Texture alpha carries the falloff. Use the same soft mask for the sparks.
  const halo = new T.Mesh(new T.PlaneGeometry(0.67, 0.21), glow)
  halo.position.z = 0.018
  lamp.add(halo)

  const warmth = new T.SpotLight(0xff6028, 1.35, 1.45, 0.88, 0.72, 2)
  warmth.position.set(0, -0.022, 0.13)
  warmth.target.position.set(0, -0.48, 0.73)
  lamp.add(warmth, warmth.target)

  const sparkCount = 11
  const sparkPositions = new T.Float32BufferAttribute(new Float32Array(sparkCount * 3), 3).setUsage(T.DynamicDrawUsage)
  const sparkGeometry = new T.BufferGeometry().setAttribute('position', sparkPositions)
  const sparkColor = new T.PointsMaterial({
    color: 0xff9d2f,
    size: 0.014,
    map: glowMap,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    blending: T.AdditiveBlending,
  })
  const sparks = new T.Points(sparkGeometry, sparkColor)
  sparks.visible = false
  sparks.frustumCulled = false
  lamp.add(sparks)

  const burst = new T.Vector3()
  let contact = false
  let scorchedAt = -Infinity
  let power = 1

  return {
    update(dt: number, time: number, player: Motor, reduced: boolean): string | undefined {
      const eyeTop = player.y + player.eyeHeight + (player.mini ? 0.008 : 0.018)
      const dx = player.x - T.MathUtils.clamp(player.x, heater.x - halfWidth, heater.x + halfWidth)
      const dy = Math.max(heater.y - halfHeight - eyeTop, player.y - heater.y - halfHeight, 0)
      const dz = player.z - heater.z
      const distance = Math.hypot(dx, dy, Math.max(dz, 0))
      const inFront = dz > -0.009
      const touching = inFront && distance < (player.mini ? 0.06 : 0.072)
      if (!touching) contact = false
      if (touching && !contact && time - scorchedAt > 1.1) {
        contact = true
        scorchedAt = time
        burst.set(player.x - heater.x, Math.min(0.02, eyeTop - heater.y), Math.max(0.019, dz))
        player.knockBack(dx, Math.max(0.048, dz))
        playSizzle()
      }

      const age = time - scorchedAt
      const simmer = reduced ? 1 : 1 + 0.055 * Math.sin(time * 4.7) + 0.025 * Math.sin(time * 10.3)
      power = reduced ? 1 : T.MathUtils.damp(power, simmer, 9, dt)
      glow.opacity = 0.73 * power
      warmth.intensity = 1.35 * power
      sparks.visible = !reduced && age < 0.43
      if (sparks.visible) {
        sparkColor.opacity = 0.85 * (1 - age / 0.43) ** 2
        for (let i = 0; i < sparkCount; i++) {
          const angle = i * 2.4
          const fade = age * (0.22 + 0.026 * (i % 4))
          sparkPositions.setXYZ(
            i,
            burst.x + Math.cos(angle) * fade,
            burst.y + Math.sin(angle) * fade * 0.77 + age * (0.14 - age * 0.7),
            burst.z + fade * (0.28 + 0.12 * (i % 5)),
          )
        }
        sparkPositions.needsUpdate = true
      }
      if (!inFront || distance >= warningRange) return
      return age < 0.98 ? sizzleWarning : heatWarning
    },
  }
}
