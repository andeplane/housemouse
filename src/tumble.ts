import { tr } from './i18n.ts'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Box, Motor } from './movement.ts'
import type { Sound } from './sound.ts'

const shelf = 1.538,
  edge = 2.665,
  counter = 0.915,
  halfHeight = 0.035
const origin = new T.Vector3(2.628, shelf + halfHeight, -5.89)
const coral = 0xe74f46,
  ivory = 0xffefcf,
  honey = 0xffba47,
  jade = 0x178f85

function mug() {
  const parts: T.BufferGeometry[] = []
  function paint(g: T.BufferGeometry, hex: number) {
    const c = new T.Color(hex)
    const colors = new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)
    for (let i = 0; i < colors.count; i++) colors.setXYZ(i, c.r, c.g, c.b)
    g.setAttribute('color', colors)
    parts.push(g)
  }
  function lathe(profile: number[][], hex: number) {
    paint(
      new T.LatheGeometry(
        profile.map(([r, h]) => new T.Vector2(r, h)),
        48,
      ),
      hex,
    )
  }
  lathe(
    [
      [0, -34],
      [17, -35],
      [19, -35],
      [20, -32],
      [24, -28],
      [27, -21],
      [28, -14],
      [29, 26],
      [30, 33],
    ],
    coral,
  )
  lathe(
    [
      [30, 33],
      [29, 35],
      [27, 35],
      [26, 33],
      [25, -14],
      [23, -22],
      [17, -28],
      [10, -29],
      [0, -29],
    ],
    ivory,
  )
  for (const [r, h] of [
    [29.5, 31],
    [28.6, 17],
    [27.9, -12],
    [27.7, -17],
  ]) {
    paint(
      new T.TorusGeometry(r, 0.75, 6, 42).rotateX(Math.PI / 2).translate(0, h, 0),
      h === 31 ? honey : ivory,
    )
  }
  const curve = new T.CatmullRomCurve3(
    [
      [23, 18],
      [36, 23],
      [44, 21],
      [49, 12],
      [46, -1],
      [38, -10],
      [24, -16],
    ].map(([z, y]) => new T.Vector3(0, y, z)),
  )
  paint(new T.TubeGeometry(curve, 26, 10 / 3, 10, false), coral)
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3
    for (let k = 0; k < 6; k++) {
      const petal = (k * Math.PI) / 3
      paint(
        new T.SphereGeometry(1, 9, 6)
          .scale(2.6, 4.4, 1.25)
          .translate(0, 5, 28.5)
          .rotateZ(petal)
          .translate(0, 2, 0)
          .rotateY(angle),
        ivory,
      )
    }
    paint(new T.SphereGeometry(3, 10, 6).translate(0, 2, 28.6).rotateY(angle), honey)
    paint(new T.SphereGeometry(2.7, 10, 6).translate(0, 2, 28.6).rotateY(angle + Math.PI / 6), jade)
  }
  const g = mergeGeometries(parts).scale(0.001, 0.001, 0.001)
  const cup = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.21 }))
  cup.name = 'Blomsterkoppen'
  cup.position.copy(origin)
  return cup
}

function chips() {
  const outline = new T.Shape()
  outline.moveTo(-0.015, -0.006)
  outline.lineTo(0.002, -0.014)
  outline.lineTo(0.014, -0.007)
  outline.lineTo(0.009, 0.012)
  outline.lineTo(-0.008, 0.008)
  outline.lineTo(-0.013, 0.011)
  outline.closePath()
  const g = new T.ExtrudeGeometry(outline, {
    depth: 0.002,
    bevelThickness: 0.00045,
    bevelSize: 0.00045,
    bevelSegments: 2,
  })
  // Keep the curvature of the cup wall, even on small fragments.
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - p.getX(i) ** 2 / 0.058)
  g.computeVertexNormals()
  const pieces = new T.InstancedMesh(g, new T.MeshStandardMaterial({ roughness: 0.28 }), 22)
  for (let i = 0; i < pieces.count; i++)
    pieces.setColorAt(i, new T.Color([coral, ivory, coral, ivory, honey, jade, coral][i % 7]))
  pieces.frustumCulled = false
  pieces.visible = false
  return pieces
}

export function tumble(
  scene: T.Scene,
  solids: Box[],
  audio: Sound,
  onBreak: () => void,
): (dt: number, m: Motor) => string {
  const cup = mug(),
    pieces = chips()
  const sparks = new T.InstancedMesh(
    new T.OctahedronGeometry(0.006),
    new T.MeshBasicMaterial({ color: 0xffe37a, toneMapped: false }),
    16,
  )
  sparks.frustumCulled = false
  sparks.visible = false
  scene.add(cup, pieces, sparks)
  const bits = Array.from({ length: pieces.count }, () => ({
    position: new T.Vector3(),
    velocity: new T.Vector3(),
    angle: 0,
    spin: 0,
    radius: 1,
  }))
  const impact = new T.Vector3(),
    velocity = new T.Vector3(),
    tmp = new T.Object3D()
  // Only surfaces beneath the drop can catch a bouncing shard.
  const surfaces = solids.filter(
    (b) => b.x1 > 2.35 && b.x0 < 3.8 && b.z0 < -5.4 && b.z1 > -6.35 && b.y1 < shelf - 0.03 && b.y1 > 0,
  )
  function support(p: T.Vector3) {
    let top = p.x >= 2.3 && p.x <= 2.912 && p.z >= -6.348 && p.z <= -5.67 ? counter : 0
    for (const b of surfaces) {
      if (b.y1 > top && b.y1 <= p.y + 0.006 && p.x >= b.x0 && p.x <= b.x1 && p.z >= b.z0 && p.z <= b.z1)
        top = b.y1
    }
    return top
  }
  let phase: 'ready' | 'sliding' | 'falling' | 'broken' = 'ready'
  let age = 0,
    lastX = 0,
    lastZ = 0
  function smash(y: number) {
    phase = 'broken'
    age = 0
    impact.copy(cup.position)
    impact.y = y + 0.009
    onBreak()
    audio.play('smash')
    cup.visible = false
    pieces.visible = sparks.visible = true
    for (const bit of bits) {
      const a = Math.random() * Math.PI * 2,
        speed = 0.21 + Math.random() * 0.67
      bit.position.copy(impact)
      bit.velocity.set(
        velocity.x * 0.19 + speed * Math.cos(a),
        0.38 + Math.random() * 0.99,
        speed * Math.sin(a),
      )
      bit.radius = 0.4 + Math.random() * 0.72
      bit.spin = Math.random() * 46 - 23
      bit.angle = a
    }
  }
  function scatter(dt: number) {
    for (const [i, b] of bits.entries()) {
      b.velocity.y -= 8 * dt
      b.position.addScaledVector(b.velocity, dt)
      b.angle += dt * b.spin
      const y = support(b.position) + 0.0048
      if (b.position.y < y && b.velocity.y < 0) {
        b.position.y = y
        b.velocity.y *= -0.35
        b.velocity.multiplyScalar(0.69)
        b.spin *= 0.65
      }
      tmp.position.copy(b.position)
      tmp.rotation.set(
        -Math.PI / 2 + Math.sin(b.angle) * Math.min(1, Math.abs(b.spin) * 0.08),
        b.angle * 0.34,
        i * 1.73,
        'YXZ',
      )
      tmp.scale.setScalar(b.radius * T.MathUtils.clamp((3.35 - age) * 2, 0, 1))
      tmp.updateMatrix()
      pieces.setMatrixAt(i, tmp.matrix)
    }
    pieces.instanceMatrix.needsUpdate = true
    pieces.visible = age < 3.35
    sparks.visible = age < 0.65
    if (sparks.visible) {
      const k = age / 0.65
      for (let i = 0; i < sparks.count; i++) {
        const a = i * 2.4,
          r = 0.21 * k ** 0.6
        tmp.position
          .copy(impact)
          .add(new T.Vector3(Math.cos(a) * r, k * (0.12 + 0.03 * (i % 6)), Math.sin(a) * r))
        tmp.rotation.set(k * 3, a, k * 5)
        tmp.scale.set(1, 2.2, 1).multiplyScalar((1 - k) * 1.6)
        tmp.updateMatrix()
        sparks.setMatrixAt(i, tmp.matrix)
      }
      sparks.instanceMatrix.needsUpdate = true
    }
  }
  return (dt, m) => {
    const dx = m.x - lastX,
      dz = m.z - lastZ
    lastX = m.x
    lastZ = m.z
    const distance = Math.hypot(m.x - origin.x, m.z - origin.z)
    const nearby = Math.abs(m.y - shelf) < 0.07 && distance < 0.28
    if (phase === 'ready') {
      // Sweep the contact, so sprinting past at a low frame rate still nudges
      // the cup. Ignore resets and jumps which clear the rim.
      const travel = Math.hypot(dx, dz)
      const t = T.MathUtils.clamp(
        ((m.x - origin.x) * dx + (m.z - origin.z) * dz) / (travel * travel || 1),
        0,
        1,
      )
      const touch = Math.hypot(m.x - dx * t - origin.x, m.z - dz * t - origin.z)
      if (dt > 0 && nearby && touch < 0.051 && travel > 0 && travel < dt * 1.55) {
        const speed = travel / dt
        velocity.set(0.235 + 0.25 * speed + 0.5 * Math.max(0, speed - 0.99), 0, (dz / dt) * 0.091)
        phase = 'sliding'
      } else return nearby ? tr('Dytt blomsterkoppen over kanten!', 'Push the flowerpot over the edge!') : ''
    }
    const steps = Math.max(1, Math.ceil(dt * 120)),
      h = dt / steps
    for (let i = 0; i < steps; i++) {
      age += h
      if (phase === 'sliding') {
        cup.position.addScaledVector(velocity, h)
        if (cup.position.x >= edge) phase = 'falling'
      } else if (phase === 'falling') {
        velocity.y -= 8 * h
        cup.position.addScaledVector(velocity, h)
        cup.rotation.z -= h * (7 + velocity.x * 6)
        cup.rotation.x += h * 1.8
        const surface = support(cup.position)
        if (cup.position.y - halfHeight <= surface) smash(surface)
      } else if (phase === 'broken' && age < 3.4) scatter(h)
    }
    if (phase === 'broken') {
      if (age > 4.6 && (!nearby || distance > 0.105)) {
        cup.position.copy(origin)
        cup.rotation.set(0, 0, 0)
        cup.visible = true
        phase = 'ready'
      }
      return age < 2.25
        ? impact.y < 0.1
          ? tr('Knusende bra! Helt ned på gulvet!', 'Smashing! All the way to the floor!')
          : tr('Knusende bra! Prøv med fart neste gang.', 'Smashing! Try a running start next time.')
        : ''
    }
    return ''
  }
}
