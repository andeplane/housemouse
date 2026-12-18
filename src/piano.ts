import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { box } from './map.ts'
import type { Box, Motor, Ladder } from './movement.ts'
import type { Sound } from './sound.ts'

// West.Piano faces +X. From the bench, moving right means travelling into -Z.
const start = 3.916,
  width = 0.024,
  end = start + 52 * width
const hinge = 0.322,
  front = 0.522,
  shortFront = 0.44,
  surface = 0.766
const ladder = 4.976
const rungX = 0.554,
  firstRung = 0.038,
  rungSpacing = 0.049,
  rungRadius = 0.007
const colours = [0xff6850, 0xffbc31, 0x2cc9ac, 0x4699ef, 0xd774cd]

function casework(scene: T.Scene, solids: Box[], ladders: Ladder[]) {
  const parts: T.BufferGeometry[] = []
  function add(g: T.BufferGeometry, x: number, y: number, d: number, paint: number) {
    const part = g.index ? g.toNonIndexed() : g
    part.translate(x, y, -d)
    const colour = new T.Color(paint)
    const n = part.getAttribute('position').count
    const attr = new T.BufferAttribute(new Float32Array(n * 3), 3)
    for (let i = 0; i < n; i++) attr.setXYZ(i, colour.r, colour.g, colour.b)
    parts.push(part.setAttribute('color', attr))
  }
  const ebony = 0x231f26,
    brass = 0xf2b743
  add(new RoundedBoxGeometry(0.029, 0.172, 1.29, 2, 0.004), 0.308, 0.827, 4.54, ebony)
  add(new RoundedBoxGeometry(0.005, 0.006, 1.28, 1, 0.001), 0.324, 0.789, 4.54, 0x95242a)
  add(new RoundedBoxGeometry(0.002, 0.002, 1.28, 1, 0.0005), 0.323, 0.897, 4.54, brass)
  for (const d of [start - 0.012, end + 0.012]) {
    add(new RoundedBoxGeometry(0.212, 0.025, 0.024, 2, 0.003), 0.418, 0.7535, d, ebony)
    solids.push(box(0.312, 0.524, d - 0.012, d + 0.012, 0.741, surface))
  }
  solids.push(
    box(0.294, hinge, 3.895, 5.185, 0.741, 0.913),
    box(hinge, 0.541, start, end, 0.741, surface),
    // Adjacent black keys are closer together than the mouse's diameter.
    box(hinge, shortFront, start + width - 0.007, end - width * 2 + 0.007, surface, surface + 0.012),
  )

  // Painted climbing rails and brass collars hook over the keyboard lip.
  for (const d of [ladder - 0.071, ladder + 0.071]) {
    add(new T.CylinderGeometry(0.008, 0.008, surface, 18), rungX, surface / 2, d, 0x0d969b)
    add(new RoundedBoxGeometry(0.041, 0.012, 0.018, 2, 0.004), 0.543, surface - 0.006, d, brass)
    add(new T.CylinderGeometry(0.011, 0.011, 0.019, 18), rungX, 0.0095, d, ebony)
  }
  for (let i = 0; i < 15; i++) {
    const h = firstRung + rungSpacing * i
    add(
      new T.CylinderGeometry(rungRadius, rungRadius, 0.169, 18).rotateX(Math.PI / 2),
      rungX,
      h,
      ladder,
      colours[i % colours.length],
    )
    for (const d of [ladder - 0.071, ladder + 0.071]) {
      add(new T.CylinderGeometry(0.01, 0.01, 0.016, 16), rungX, h, d, brass)
    }
  }
  solids.push(box(0.539, 0.564, ladder - 0.083, ladder + 0.083, 0, surface))
  ladders.push({
    ...box(0.518, 0.662, ladder - 0.101, ladder + 0.101, 0, surface),
    climbX: 0.595,
    exitX: 0.492,
    miniClimbOffset: 0.018,
    rungs: { x: rungX, z: -ladder, firstY: firstRung, spacing: rungSpacing, radius: rungRadius },
  })
  scene.add(
    new T.Mesh(
      mergeGeometries(parts),
      new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.36, metalness: 0.15 }),
    ),
  )
}

export function piano(scene: T.Scene, solids: Box[], ladders: Ladder[], audio: Sound) {
  casework(scene, solids, ladders)
  const material = new T.MeshStandardMaterial({ roughness: 0.24 })
  function bank(length: number, size: number, count: number) {
    const geometry = new RoundedBoxGeometry(length, 0.023, size, 1, 0.0011)
    geometry.translate(length / 2, -0.0115, 0)
    const mesh = new T.InstancedMesh(geometry, material, count)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    scene.add(mesh)
    return mesh
  }
  const whites = bank(front - hinge, width - 0.001, 52)
  const blacks = bank(shortFront - hinge, 0.014, 36)
  const byWhite = new Map<number, number>()
  const keys = new Map<number, { mesh: T.InstancedMesh; index: number; depth: number; pressed: number }>()
  for (let midi = 21, white = 0, black = 0; midi <= 108; midi++) {
    const sharp = [1, 3, 6, 8, 10].includes(midi % 12)
    const depth = start + (white + (sharp ? 0 : 0.5)) * width
    if (!sharp) byWhite.set(white, midi)
    keys.set(midi, { mesh: sharp ? blacks : whites, index: sharp ? black++ : white++, depth, pressed: -1 })
  }
  function noteAt(x: number, d: number) {
    const n = byWhite.get(Math.floor((d - start) / width))
    if (n === undefined) return
    if (x <= shortFront) {
      for (const adjacent of [n - 1, n + 1]) {
        const key = keys.get(adjacent)
        if (key?.mesh === blacks && Math.abs(key.depth - d) <= 0.007) return adjacent
      }
    }
    return n
  }

  const transform = new T.Matrix4()
  const ivory = new T.Color(0xfff8e9),
    ebony = new T.Color(0x191a23)
  const highlight = new T.Color(0xffaf31),
    tint = new T.Color()
  function draw(now: number, held?: number) {
    for (const [midi, k] of keys) {
      const black = k.mesh === blacks
      const press = midi === held ? 1 : Math.max(0, 1 - (now - k.pressed) / 170)
      transform.makeRotationZ(-0.036 * press)
      transform.setPosition(hinge, surface + (black ? 0.012 : 0), -k.depth)
      k.mesh.setMatrixAt(k.index, transform)
      k.mesh.setColorAt(k.index, tint.copy(black ? ebony : ivory).lerp(highlight, press * 0.82))
    }
    for (const mesh of [whites, blacks]) {
      mesh.instanceMatrix.needsUpdate = true
      mesh.instanceColor!.needsUpdate = true
    }
  }
  draw(0)
  let previous: number | undefined
  let x = 0,
    d = 0,
    last = 0,
    animateUntil = 0
  return (m: Motor) => {
    // At either end the original cheek stops the mouse 1.5 mm past the
    // final key. Include that sliver so a sprint still plays A0 and C8.
    const depth = T.MathUtils.clamp(-m.z, start + 0.0001, end - 0.0001)
    const onKeys =
      m.grounded &&
      m.y >= surface - 0.001 &&
      m.y <= surface + 0.013 &&
      m.x >= hinge &&
      m.x <= front &&
      Math.abs(-m.z - depth) < 0.003
    const now = performance.now()
    if (onKeys) {
      const distance = Math.hypot(m.x - x, depth - d)
      // Sample the actual path so sprinting at 30 fps still plays every key.
      // Never sweep across a teleport or across the gap between two jumps.
      const count = previous !== undefined && distance < 0.14 ? Math.max(1, Math.ceil(distance / 0.005)) : 1
      for (let i = 1; i <= count; i++) {
        const n = noteAt(x + ((m.x - x) * i) / count, d + ((depth - d) * i) / count)
        if (n !== undefined && previous !== n) {
          audio.piano(n, (Math.min(0.05, (now - last) / 1000) * (i - 1)) / count)
          previous = n
        }
        if (n !== undefined) keys.get(n)!.pressed = now
      }
      animateUntil = now + 200
      x = m.x
      d = depth
      last = now
    } else previous = undefined
    if (animateUntil) {
      draw(now, previous)
      if (now >= animateUntil) animateUntil = 0
    }
  }
}
