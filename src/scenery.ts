import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { box, ladderHalfWidth, ladderModels, playhouseFootprint, type Finish, type Panel } from './map.ts'
import type { Box } from './movement.ts'

const paints = {
  paint: 0xf3eee4,
  wall: 0xe1d4b6,
  trim: 0xe3e4da,
  dark: 0x424749,
  oak: 0xad673b,
  brass: 0xfcae47,
  teal: 0x189595,
  red: 0xcc4336,
  glow: 0xffe3a3,
}

export function softTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  gradient.addColorStop(0, 'white')
  gradient.addColorStop(0.38, 'rgba(255,255,255,.5)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(canvas)
}

// Keep the grass below eye level. One mesh of tapered blades and one
// instanced mesh of petals, stems and leaves cover the entire lawn.
export function meadow() {
  const patch = new T.Group()
  const { x0, x1, z0, z1 } = playhouseFootprint
  const insidePlayhouse = (x: number, z: number, spread: number) =>
    x + spread > x0 && x - spread < x1 && z + spread > z0 && z - spread < z1
  let seed = 2026
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const blades = [],
    colors = []
  const root = new T.Color(0x437531),
    tip = new T.Color(0xb6db57)
  for (let i = 0; i < 4300; i++) {
    const x = 0.18 + 4.12 * random(),
      z = 3.835 + 6.24 * random()
    const h = 0.005 + random() ** 2 * 0.019
    for (let j = 0; j < 4; j++) {
      const a = random() * Math.PI * 2,
        c = Math.cos(a),
        s = Math.sin(a)
      const dx = x + random() * 0.018,
        dz = z + random() * 0.018
      const r = 0.0008 + 0.0018 * random()
      if (insidePlayhouse(dx, dz, h * 0.6)) continue
      blades.push(
        dx - c * r,
        -0.091,
        dz - s * r,
        dx + c * r,
        -0.091,
        dz + s * r,
        dx + s * h * 0.6,
        -0.09 + h,
        dz - c * h * 0.6,
      )
      colors.push(root.r, root.g, root.b, root.r, root.g, root.b, tip.r, tip.g, tip.b)
    }
  }
  const grass = new T.BufferGeometry()
  grass.setAttribute('position', new T.Float32BufferAttribute(blades, 3))
  grass.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  patch.add(new T.Mesh(grass, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })))
  const petals = new T.InstancedMesh(new T.SphereGeometry(1, 10, 6), new T.MeshStandardMaterial(), 12 * 96)
  const part = new T.Object3D()
  let instance = 0
  function bulb(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tilt: number,
    angle: number,
    color: number,
  ) {
    part.position.set(x, y, z)
    part.scale.set(w, h, d)
    part.rotation.set(tilt, angle, 0, 'YXZ')
    part.updateMatrix()
    petals.setMatrixAt(instance, part.matrix)
    petals.setColorAt(instance++, new T.Color(color))
  }
  for (let i = 0; i < 96; i++) {
    const x = 0.4 + 3.61 * random(),
      z = 3.87 + 6.1 * random()
    const h = 0.038 + random() * 0.078,
      y = h - 0.09
    if (insidePlayhouse(x, z, 0.03)) continue
    const color = [0xfff9ea, 0xffae3b, 0xff8195, 0xfff9ea, 0xc593ff][i % 5]
    bulb(x, y - h / 2, z, 0.002, h / 2, 0.002, 0, 0, 0x679936)
    for (const side of [-1, 1])
      bulb(x, y - h * 0.58, z + side * 0.012, 0.006, 0.0018, 0.017, -side * 0.55, 0, 0x82bd49)
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4
      bulb(x + Math.sin(a) * 0.014, y, z + Math.cos(a) * 0.014, 0.006, 0.003, 0.012, -0.24, a, color)
    }
    bulb(x, y + 0.002, z, 0.009, 0.006, 0.009, 0, 0, 0xffb31a)
  }
  petals.count = instance
  patch.add(petals)
  return patch
}

export function scenery(scene: T.Scene, panels: Panel[], solids: Box[]) {
  const batches = new Map<Finish, T.BufferGeometry[]>()
  function add(f: Finish, g: T.BufferGeometry, x: number, y: number, d: number, yaw = 0) {
    if (!batches.has(f)) batches.set(f, [])
    g.rotateY(yaw).translate(x, y, -d)
    batches.get(f)!.push(g.index ? g.toNonIndexed() : g)
  }
  function slab(
    f: Finish,
    x: number,
    y: number,
    d: number,
    w: number,
    h: number,
    l: number,
    r = 0.002,
    yaw = 0,
  ) {
    add(f, new RoundedBoxGeometry(w, h, l, 1, r), x, y, d, yaw)
  }
  function post(f: Finish, x: number, y: number, d: number, r: number, h: number) {
    add(f, new T.CylinderGeometry(r, r, h, 24), x, y, d)
  }
  for (const { bounds: b, finish, bevel } of panels) {
    slab(
      finish,
      (b.x0 + b.x1) / 2,
      (b.y0 + b.y1) / 2,
      -(b.z0 + b.z1) / 2,
      b.x1 - b.x0,
      b.y1 - b.y0,
      b.z1 - b.z0,
      bevel,
    )
  }
  slab('paint', 3.06, 0.412, 6.665, 0.024, 0.596, 0.681, 0.004, 0.523)
  slab('brass', 3.098, 0.67, 6.644, 0.015, 0.018, 0.45, 0.003, 0.523)
  for (const d of [6.24, 6.83]) {
    add('brass', new T.CylinderGeometry(0.014, 0.014, 0.04, 20).rotateZ(Math.PI / 2), 2.851, 0.372, d)
  }
  function spool(x: number, y: number, d: number, r: number, h: number, colour: Finish) {
    post('oak', x, y + h * 0.5, d, r * 0.6, h)
    for (const s of [0.065, 0.935]) post('oak', x, y + h * s, d, r, h * 0.12)
    post(colour, x, y + h * 0.5, d, r * 0.845, h * 0.74)
    for (let i = 0; i < 16; i++) {
      const g = new T.TorusGeometry(0.838 * r, 0.0016, 6, 32).rotateX(Math.PI / 2 + Math.sin(i) * 0.05)
      add(colour, g, x, y + h * (0.164 + i * 0.045), d)
    }
    post('dark', x, y + h, d, r * 0.155, 0.0005)
    solids.push(box(x - r, x + r, d - r, d + r, y, y + h))
  }
  spool(1.833, 0, 6.232, 0.045, 0.105, 'teal')
  spool(2.46, 0.119, 6.366, 0.062, 0.151, 'red')
  spool(2.5, 0.119, 6.794, 0.052, 0.127, 'teal')
  spool(2.747, 0.43, 6.67, 0.084, 0.188, 'teal')
  spool(2.46, 0.43, 6.49, 0.073, 0.16, 'red')

  // Handmade matchbox blocks with inset stars, flanking the burrow.
  function block(x: number, y: number, d: number, size: number, color: Finish, yaw: number) {
    slab(color, x, y + size / 2, d, size, size, size, 0.006, yaw)
    const star = new T.Shape()
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5,
        r = size * (i % 2 ? 0.17 : 0.325)
      const u = r * Math.sin(a),
        v = r * Math.cos(a)
      if (i === 0) star.moveTo(u, v)
      else star.lineTo(u, v)
    }
    star.closePath()
    for (let i = 0; i < 4; i++) {
      const face = yaw + (i * Math.PI) / 2
      add('trim', new T.ShapeGeometry(star).translate(0, 0, size * 0.5 + 0.0003), x, y + size / 2, d, face)
    }
    solids.push(box(x - size / 2, x + size / 2, d - size / 2, d + size / 2, y, y + size))
  }
  block(1.827, 0, 5.838, 0.094, 'red', 0.18)
  block(1.817, 0.094, 5.838, 0.087, 'brass', -0.26)
  block(1.737, 0, 5.738, 0.08, 'teal', -0.26)
  block(2.81, 0.119, 6.833, 0.095, 'brass', 0.25)
  block(2.716, 0.119, 6.759, 0.074, 'teal', -0.13)
  block(2.648, 0.915, 6.146, 0.059, 'red', -0.11)
  block(3.644, 0, 6.92, 0.1, 'red', 0.25)
  block(3.642, 0.1, 6.926, 0.094, 'teal', 0.51)

  // A curved brass-banded lintel, two wooden jambs and individual studs.
  function doorFrame(x: number, d: number, yaw: number) {
    const place = (f: Finish, g: T.BufferGeometry) => add(f, g, x, 0, d, yaw)
    for (const sign of [-1, 1]) {
      place('oak', new RoundedBoxGeometry(0.027, 0.104, 0.04, 2, 0.003).translate(sign * 0.098, 0.052, 0))
      for (const h of [0.023, 0.082])
        place('brass', new T.SphereGeometry(0.005, 12, 8).translate(sign * 0.098, h, 0.02))
    }
    for (const [r, t, f] of [
      [0.098, 0.015, 'oak'],
      [0.099, 0.004, 'brass'],
    ] as const) {
      place(f, new T.TorusGeometry(r, t, 12, 44, Math.PI).translate(0, 0.093, f === 'oak' ? 0 : 0.014))
    }
    // Fill the corners of the rectangular cut with timber inside the arch.
    for (let i = 0; i < 18; i++) {
      const u = (i - 8.5) * 0.01
      const h = 0.093 + Math.sqrt(0.086 ** 2 - u ** 2)
      const top = 0.094 + Math.sqrt(0.098 ** 2 - u ** 2)
      place('oak', new T.BoxGeometry(0.0102, top - h, 0.026).translate(u, (h + top) / 2, 0))
    }
    place('brass', new T.TorusGeometry(0.013, 0.002, 10, 24).translate(0, 0.196, 0.02))
    place('glow', new T.SphereGeometry(0.01, 20, 12).translate(0, 0.196, 0.02))
    for (let i = -3; i <= 3; i++)
      place(
        'brass',
        new T.SphereGeometry(0.004, 10, 8).translate(
          0.097 * Math.sin(i * 0.413),
          0.093 + 0.097 * Math.cos(i * 0.413),
          0.017,
        ),
      )
  }
  doorFrame(1.977, 6.04, -Math.PI / 2)
  doorFrame(2.1, 5.554, 0)
  // Frame the crawl space with supports and inset guide lights.
  for (let i = 0; i <= 6; i++) {
    const x = 2.288 + 0.096 * i
    for (const side of [-1, 1]) {
      const d = 6.04 + side * 0.083
      slab('oak', x, 0.032, d, 0.015, 0.064, 0.014)
      slab('glow', x, 0.021, d - side * 0.008, 0.009, 0.007, 0.003)
    }
  }
  for (const { axis, across, rail, edge, base, top, route } of ladderModels) {
    const alongX = axis === 'x'
    const [x, d] = alongX ? [rail, across] : [across, rail]
    const bracket = Math.abs(edge - rail) + 0.006
    for (const sign of [-1, 1]) {
      const side = across + sign * ladderHalfWidth
      const [sideX, sideD] = alongX ? [rail, side] : [side, rail]
      post('teal', sideX, (base + top) / 2, sideD, 0.0045, top - base)
      post('brass', sideX, base + 0.003, sideD, 0.009, 0.006)
      const offset = (edge - rail) / 2
      slab(
        'brass',
        sideX + (alongX ? offset : 0),
        top - 0.006,
        sideD + (alongX ? 0 : offset),
        alongX ? bracket : 0.011,
        0.01,
        alongX ? 0.011 : bracket,
      )
    }
    const { firstY, spacing, radius } = route.rungs
    const treadCount = Math.floor((top - radius - firstY) / spacing) + 1
    for (let i = 0; i < treadCount; i++) {
      const y = firstY + i * spacing
      const rung = new T.CylinderGeometry(radius, radius, 2 * ladderHalfWidth, 8)
      if (alongX) rung.rotateX(Math.PI / 2)
      else rung.rotateZ(Math.PI / 2)
      add(i % 6 === 0 ? 'brass' : 'oak', rung, x, y, d)
      if (i % 6 === 0)
        for (const sign of [-1, 1])
          post(
            i % 12 === 0 ? 'glow' : 'brass',
            x + (alongX ? 0 : sign * ladderHalfWidth),
            y,
            d + (alongX ? sign * ladderHalfWidth : 0),
            0.006,
            0.009,
          )
    }
  }
  for (const [f, shapes] of batches) {
    const material =
      f === 'glow'
        ? new T.MeshBasicMaterial({ color: paints[f] })
        : new T.MeshStandardMaterial({
            color: paints[f],
            metalness: f === 'brass' ? 0.37 : 0,
            roughness: f === 'paint' ? 0.39 : 0.56,
          })
    const geom = mergeGeometries(shapes)
    scene.add(new T.Mesh(geom, material))
  }

  const soft = softTexture()
  const shadow = new T.MeshBasicMaterial({
    color: 0x2b120e,
    transparent: true,
    map: soft,
    depthWrite: false,
    opacity: 0.68,
  })
  for (const [x, d, r] of [
    [1.813, 5.835, 0.115],
    [1.737, 5.738, 0.095],
    [1.833, 6.232, 0.08],
    [1.665, 6.04, 0.061],
    [1.972, 6.04, 0.139],
    [2.977, 7.35, 0.115],
  ]) {
    const mesh = new T.Mesh(new T.PlaneGeometry(2 * r, 2 * r), shadow)
    mesh.rotation.x = -Math.PI / 2
    mesh.position.set(x, 0.0005, -d)
    scene.add(mesh)
  }
  const particles = new Float32Array(3 * 420)
  for (let i = 0; i < particles.length; i += 3) {
    particles[i] = 1.34 + Math.random() * 2.54
    particles[i + 1] = Math.random() * 1.4
    particles[i + 2] = -5.6 - Math.random() * 2.55
  }
  const dust = new T.Points(
    new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(particles, 3)),
    new T.PointsMaterial({
      map: soft,
      size: 0.007,
      transparent: true,
      color: 0xffdd91,
      opacity: 0.75,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  scene.add(dust)
  return dust
}
