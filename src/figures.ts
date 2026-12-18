import { tr } from './i18n.ts'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { makeAtlas, skin } from './wardrobe.ts'

export type Outfit = { top: number; pants: number; face: number; hat: number; gear: number }
/** A 40 mm figure measured from the sole to the top of the head stud. */
export const BRICK_SCALE = 0.445
export const counts: Outfit = { top: 50, pants: 50, face: 12, hat: 12, gear: 8 }
export const hatNames = [
  tr('Matroslue', "Sailor cap"),
  tr('Sjørøverhatt', "Pirate hat"),
  tr('Romhjelm', "Space helmet"),
  tr('Skogshatt', "Forest hat"),
  tr('Ridderhjelm', "Knight helmet"),
  tr('Skyggelue', "Baseball cap"),
  tr('Alpelue', "Beret"),
  tr('Oppdagerhatt', "Explorer hat"),
  tr('Hårsveis', "Hair"),
  tr('Krone', "Crown"),
  tr('Trollmannshatt', "Wizard hat"),
  tr('Uten hatt', "No hat"),
]
export const gearNames = [tr('Tomme hender', "Empty hands"), tr('Sabel', "Sabre"), tr('Kikkert', "Spyglass"), tr('Lykt', "Lantern"), tr('Pensel', "Paintbrush"), tr('Slikkepinne', "Lollipop"), tr('Nøkkel', "Key"), tr('Hammer', "Hammer")]

export function outfit(seed: number): Outfit {
  let state = seed | 0
  const roll = (n: number) => {
    state = (state + 0x6d2b79f5) | 0
    let x = Math.imul(state ^ (state >>> 15), state | 1)
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
    return Math.floor((((x ^ (x >>> 14)) >>> 0) / 4294967296) * n)
  }
  return {
    top: roll(counts.top),
    pants: roll(counts.pants),
    face: roll(counts.face),
    hat: roll(counts.hat),
    gear: roll(counts.gear),
  }
}

const { PI, cos, sin } = Math
const gold = 0xffbf42,
  honey = 0xce6a1d,
  navy = 0x17263f,
  black = 0x202030,
  coral = 0xe83731,
  cream = 0xfff5d7,
  blue = 0x165dba,
  teal = 0x08adac,
  brown = 0x71361f,
  silver = 0xbbd2de,
  steel = 0x586a87,
  purple = 0x713ea6
const plastic = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.31, metalness: 0.06 })
const materials = new Map<number, T.MeshStandardMaterial>()
let atlas: T.CanvasTexture | undefined
function print(cell: number) {
  if (cell < 0) return plastic
  let m = materials.get(cell)
  if (!m) {
    // A change of outfit only changes the UV transform. Sharing the exact
    // texture avoids triggering another texture upload when blinking.
    if (!atlas) {
      atlas = new T.CanvasTexture(makeAtlas())
      atlas.colorSpace = T.SRGBColorSpace
      atlas.anisotropy = 2
    }
    const tile = new T.Vector2((cell % 8) + 0.009, 15 - Math.floor(cell / 8) + 0.009)
    m = new T.MeshStandardMaterial({ map: atlas, vertexColors: true, roughness: 0.33, metalness: 0.04 })
    // Negative UVs select the moulded plastic colour on the same draw, so
    // cuffs, clips etc. never inherit the shirt pattern.
    m.onBeforeCompile = (s) => {
      s.uniforms.printTile = { value: tile }
      s.vertexShader =
        'uniform vec2 printTile;\n' +
        s.vertexShader.replace(
          '#include <uv_vertex>',
          '#include <uv_vertex>\nvMapUv = (printTile + vMapUv * 0.982) / vec2(8.0, 16.0);',
        )
      s.fragmentShader = s.fragmentShader.replace(
        '#include <map_fragment>',
        'if (vMapUv.x >= 0.0) diffuseColor *= texture2D(map, vMapUv);',
      )
    }
    materials.set(cell, m)
  }
  return m
}

type V3 = [number, number, number]
type UV = (x: number, y: number, z: number, u: number) => [number, number]
const flat: UV = () => [0.04, 0.96]
const white = 0xffffff

// Parts are modelled in millimetres and batched once per pivot. All the
// people in the house use the same immutable geometry at each pivot.
class Part {
  private vertices: number[] = []
  private normals: number[] = []
  private uv: number[] = []
  private colours: number[] = []
  private indices: number[] = []
  add(g: T.BufferGeometry, colour: number, at: V3 = [0, 0, 0], uv?: UV) {
    const start = this.vertices.length / 3,
      c = new T.Color(colour)
    const p = g.attributes.position,
      n = g.attributes.normal
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      this.vertices.push(x + at[0], y + at[1], z + at[2])
      this.normals.push(n.getX(i), n.getY(i), n.getZ(i))
      this.colours.push(c.r, c.g, c.b)
      if (uv) this.uv.push(...uv(x, y, z, g.attributes.uv.getX(i)))
      else this.uv.push(-16, 0)
    }
    for (let j = 0; j < (g.index?.count ?? p.count); j++) this.indices.push(start + (g.index ? g.index.getX(j) : j))
  }
  oval(colour: number, at: V3, scale: V3, tilt = 0) {
    this.add(new T.SphereGeometry(1, 16, 10).scale(...scale).rotateZ(tilt), colour, at)
  }
  box(colour: number, at: V3, size: V3, r = 1, tilt = 0) {
    this.add(new RoundedBoxGeometry(...size, 1, r).rotateZ(tilt), colour, at)
  }
  drum(colour: number, at: V3, r: number, height: number, top = r) {
    this.add(new T.CylinderGeometry(top, r, height, 24), colour, at)
  }
  band(colour: number, at: V3, r: number, width: number) {
    this.add(new T.TorusGeometry(r, width, 8, 28).rotateX(PI / 2), colour, at)
  }
  build() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.vertices, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.colours, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setIndex(this.indices)
    return g
  }
}
const moulds = new Map<string, T.BufferGeometry>()
function piece(id: string, cell: number, make: (part: Part) => void) {
  let g = moulds.get(id)
  if (!g) {
    const batch = new Part()
    make(batch)
    g = batch.build()
    moulds.set(id, g)
  }
  const mesh = new T.Mesh(g, print(cell))
  mesh.name = id
  mesh.castShadow = true
  return mesh
}
function body(b: Part) {
  const torso = new RoundedBoxGeometry(35, 25, 19, 2, 1.3)
  const pos = torso.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setX(i, pos.getX(i) * (0.905 - (0.19 * pos.getY(i)) / 25))
  // Smooth tapered front and sides, a thin inset rim and a stud for the neck.
  const n = torso.attributes.normal
  for (let i = 0; i < n.count; i++) n.setY(i, n.getY(i) + 0.133 * Math.abs(n.getX(i)))
  torso.normalizeNormals()
  b.add(torso, white, [0, 16.5, 0], (x, y, z) =>
    z > 8.2 ? [0.5 + x / (35 * (0.905 - (0.19 * y) / 25)), 0.5 + y / 25] : flat(0, 0, 0, 0),
  )
  b.drum(skin, [0, 30.4, 0], 7.6, 3.5)
  b.drum(honey, [0, 29.7, 0], 7.9, 1)
  b.add(new RoundedBoxGeometry(34.5, 4.2, 18.6, 1, 0.65), 0xc9c9c9, [0, 2.6, 0], flat)
}
function head(b: Part) {
  const profile = [
    [0.01, -12.1],
    [10.9, -12.1],
    [12, -11.85],
    [13.3, -10.9],
    [13.91, -9.9],
    [14, -9],
    [14, 9],
    [13.9, 10],
    [13.37, 10.96],
    [12.5, 11.76],
    [11.4, 12.1],
    [0.01, 12.1],
  ]
  b.add(
    new T.LatheGeometry(
      profile.map(([r, h]) => new T.Vector2(r, h)),
      40,
      -PI,
    ),
    white,
    [0, 0, 0],
    (_, y, __, u) => [T.MathUtils.clamp(0.5 + ((u - 0.5) * 360) / 145, 0.012, 0.988), 0.5 + y / 24.4],
  )
  b.drum(skin, [0, 13.9, 0], 7.2, 3.8)
  b.drum(honey, [0, 15.81, 0], 5.8, 0.06)
  b.band(skin, [0, 15.64, 0], 6.62, 0.55)
}

// The grip is a rounded open ring. Its hole follows the handle of each prop.
function clip(b: Part, at: V3, scale = 1) {
  const shell = new T.Shape(),
    a = 0.68
  shell.absarc(0, 0, 5.7, a, 2 * PI - a, false)
  shell.absarc(0, 0, 3, 2 * PI - a, a, true)
  shell.closePath()
  const g = new T.ExtrudeGeometry(shell, {
    depth: 5.25,
    bevelEnabled: true,
    bevelSize: 0.57,
    bevelThickness: 0.57,
    bevelSegments: 3,
    curveSegments: 16,
  })
  g.translate(0, 0, -2.625)
    .rotateZ(-PI / 2)
    .rotateX(-PI / 2)
    .scale(scale, scale, scale)
  b.add(g, skin, at)
}
const upperArm = 12.3,
  lowerArm = 14.1
function arm(b: Part) {
  b.add(new T.SphereGeometry(6.35, 18, 12), white, [0, 0, 0], flat)
  b.add(new T.CylinderGeometry(6.3, 5.55, upperArm, 16), white, [0, -upperArm / 2, 0], flat)
}
function forearm(b: Part) {
  b.add(new T.SphereGeometry(5.6, 16, 10), white, [0, 0, 0], flat)
  b.add(new T.CylinderGeometry(5.6, 4.75, 9.5, 18), white, [0, -4.6, 0], flat)
  b.add(new T.CylinderGeometry(5.12, 5, 2.5, 16), cream, [0, -9.6, 0])
  b.add(new T.CylinderGeometry(3.7, 3.7, 4.5, 16), skin, [0, -12, 0])
}
const upper = 13.65,
  lower = 13.45,
  sole = 5.35,
  hip = 31.4
function trouser(b: Part, s: number, thigh: boolean) {
  const length = thigh ? upper : lower
  // One continuous design across both halves of the trousers. The hinge
  // sits behind the fabric so it peeks out only while bending the knee.
  const part = new RoundedBoxGeometry(15.5, length + 1, 14.2, 1, 1.05)
  b.add(part, white, [0, -length / 2, 0], (x, y, z) =>
    z > 5.9
      ? [0.5 + (x + s * 8.2) / 32.4, T.MathUtils.clamp(1 - (length / 2 - y + (thigh ? 0 : upper)) / 32, 0, 1)]
      : [0.04, 0.96],
  )
  b.add(
    new T.CylinderGeometry(thigh ? 6.9 : 6.4, thigh ? 6.9 : 6.4, 15.3, 18).rotateZ(PI / 2),
    0xe7e7e7,
    [0, 0, 0],
    flat,
  )
  if (!thigh) b.add(new T.CylinderGeometry(2.7, 2.7, 15.6, 16).rotateZ(PI / 2), 0xb6b6b6, [0, 0, 0], flat)
}
function shoe(b: Part) {
  b.box(black, [0, -1.1, 2.15], [15.7, 7.1, 19.6], 1.45)
  b.box(navy, [0, -4.3, 2.15], [15.8, 2.1, 19.9], 0.8)
  b.box(steel, [0, 0.4, 2.55], [14.2, 3.6, 14.1], 1.6)
  b.box(cream, [0, 1.6, 8.6], [10.5, 1.35, 1.8], 0.6)
}

function headwear(b: Part, id: number) {
  // Hats sit directly on top of the same head and hide its mounting stud.
  const badge = (colour: number, y: number, z: number) => {
    b.add(new T.CylinderGeometry(3.25, 3.25, 1.35, 20).rotateX(PI / 2), colour, [0, y, z])
    b.add(new T.CylinderGeometry(1.9, 1.9, 1.65, 6).rotateX(PI / 2), cream, [0, y, z])
  }
  switch (id) {
    case 0: // Sailor
      b.oval(cream, [0, 14, -1], [16, 6.35, 16])
      b.drum(navy, [0, 11, 0], 14.5, 4)
      b.band(gold, [0, 10, 0], 14.5, 0.7)
      b.oval(navy, [0, 9, 11], [13, 1.37, 9])
      badge(gold, 13, 14.85)
      break
    case 1: {
      // A turned up tricorn with a gold cord and a feather.
      b.oval(navy, [0, 13, 0], [16.1, 9.6, 15.5])
      b.band(coral, [0, 12.1, 0], 15.3, 1.4)
      const brim = new T.CylinderGeometry(21, 21, 2, 48)
      const p = brim.attributes.position
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          z = p.getZ(i),
          r = Math.hypot(x, z) / 21
        const f = Math.cos(3 * Math.atan2(x, z))
        p.setXYZ(i, x * (1 - 0.15 * f), p.getY(i) + r * (5 + 5 * f), z * (1 - 0.15 * f))
      }
      brim.computeVertexNormals()
      b.add(brim, gold, [0, 10.4, 0])
      b.add(brim.clone().scale(0.99, 1, 0.99), navy, [0, 9.2, 0])
      b.oval(coral, [13, 20, -4], [3.45, 10, 2.8], -0.47)
      b.oval(cream, [15.2, 23, -3.8], [1.25, 6.8, 2.85], -0.55)
      badge(gold, 15.4, 16.7)
      break
    }
    case 2:
      b.oval(cream, [0, 12, -1], [16.9, 10, 17.9])
      b.oval(cream, [0, 3, -7], [16.8, 16.2, 10.8])
      for (const s of [-1, 1]) {
        b.add(new T.CylinderGeometry(6, 6, 4, 22).rotateZ(PI / 2), blue, [s * 15, 1.5, 0])
        b.add(new T.CylinderGeometry(4, 4, 4.4, 20).rotateZ(PI / 2), teal, [s * 15, 1.5, 0])
      }
      b.oval(blue, [0, 10, 10], [14.8, 2.6, 6.3])
      b.oval(teal, [0, 10, 11], [11, 1.3, 6.1])
      break
    case 3:
    case 7:
      b.oval(id === 3 ? 0x2f8e56 : 0xd1893a, [0, 10, 0], [21.5, 2.2, 19.4], id === 3 ? 0.123 : 0)
      b.drum(id === 3 ? 0x307348 : 0xc88038, [0, 14.8, 0], 14.8, 10.8, 11.8)
      b.oval(id === 3 ? 0x2f8e56 : 0xd1893a, [0, 20, 0], [11.9, 1.8, 11.9])
      b.drum(brown, [0, 13.65, 0], 14.9, 3.25, 14.1)
      if (id === 3) b.oval(coral, [-13, 18, 3], [3.1, 10, 1.95], 0.45)
      else b.box(gold, [0, 13.4, 14.8], [6, 4, 1.35])
      break
    case 4:
      b.oval(steel, [0, 10, 0], [16.3, 10.8, 16.2])
      b.band(silver, [0, 9.5, 0], 16.1, 1)
      for (const s of [-1, 1]) {
        b.box(silver, [s * 13.8, 1.5, 0], [4.2, 18.5, 13], 1.5)
        b.oval(gold, [s * 16.25, 3, 0], [1.4, 3, 3])
      }
      b.oval(coral, [0, 21, -2], [3.3, 5, 13])
      b.oval(0xf75c39, [0, 23, -5], [2.4, 4.9, 9.7])
      b.box(gold, [0, 12, 16], [4.1, 8, 2.6])
      break
    case 5:
      b.oval(coral, [0, 11, 0], [15.5, 9.6, 15.2])
      b.band(cream, [0, 10.1, 0], 15, 0.95)
      b.oval(coral, [0, 9.5, 13.3], [14, 1.3, 10.8])
      b.drum(cream, [0, 20.6, 0], 2, 1.85)
      badge(cream, 14, 14)
      break
    case 6:
      b.drum(navy, [0, 10.3, 0], 14.55, 3.2)
      b.oval(purple, [-2.5, 14, 0], [17.5, 6.5, 16.2], -0.23)
      b.oval(0xff6580, [-6, 20, 0], [2.2, 2, 2.2])
      break
    case 8: // Sculpted curls
      b.oval(brown, [0, 12, -2], [16.4, 8, 16.2])
      b.oval(brown, [0, 3, -8], [15.35, 12.5, 8.3])
      for (const s of [-1, 1]) b.oval(brown, [s * 13.4, 6, -1], [3.2, 10.4, 8], s * 0.14)
      for (let k = 0; k < 5; k++)
        b.oval(
          k % 2 ? 0x8c4826 : 0x6a351e,
          [k * 4.8 - 9.6, 13 - sin(k) * 1.6, 10 - Math.abs(k - 2)],
          [6.3, 5.1, 6.35],
          0.56,
        )
      break
    case 9:
      b.drum(gold, [0, 13, 0], 14.75, 7, 15.6)
      b.band(honey, [0, 10.1, 0], 14.85, 0.75)
      for (let k = 0; k < 8; k++) {
        const a = (k * PI) / 4,
          x = sin(a),
          z = cos(a)
        b.add(new T.ConeGeometry(3.93, 8, 10), gold, [13 * x, 19, 13 * z])
        b.oval(k % 2 ? teal : coral, [15.4 * x, 13.5, 15.4 * z], [1.9, 2.5, 1.9])
        b.oval(gold, [13 * x, 22.8, 13 * z], [1.42, 1.42, 1.42])
      }
      break
    case 10:
      b.oval(purple, [0, 10, 0], [21, 2, 20])
      b.drum(purple, [0, 21, 0], 15, 21, 1.5)
      b.band(gold, [0, 13.4, 0], 13.9, 1.49)
      b.oval(gold, [0, 31, 0], [2.65, 2.65, 2.65])
      for (let i = -1; i <= 1; i++) b.oval(cream, [5 * i, 21 - i * 3, 6 + i], [1.18, 1.6, 1.2])
      break
  }
}

function accessory(b: Part, id: number) {
  b.drum(brown, [0, 1, 0], 1.93, 18)
  b.drum(gold, [0, -8.5, 0], 2.6, 2.1)
  switch (id) {
    case 1:
      b.box(gold, [0, 6.6, 0], [14, 2.75, 5], 1.3)
      b.box(silver, [0.73, 17, 0], [5.7, 19, 2.94], 1.27, -0.094)
      b.box(cream, [2.59, 27, 0], [4.56, 9, 2.45], 1.28, -0.38)
      b.box(steel, [-0.6, 17, 1.2], [1.04, 14, 1], 0.48, -0.094)
      break
    case 2:
      b.drum(teal, [0, 14, 0], 3.2, 18, 4.83)
      for (const y of [6, 16, 23]) b.drum(gold, [0, y, 0], y === 23 ? 5 : 4, 1.65)
      b.oval(0x87e5ff, [0, 24, 0], [4, 0.8, 4])
      break
    case 3:
      b.drum(navy, [0, 7, 0], 4.3, 5, 5.55)
      b.drum(gold, [0, 9, 0], 6, 1.75)
      b.oval(0xff751c, [0, 15.2, 0], [4.3, 7.1, 4.1], 0.15)
      b.oval(0xffdf60, [0, 14.2, 2], [2.81, 6.3, 2.53], -0.22)
      break
    case 4:
      b.drum(silver, [0, 10, 0], 3, 5.9, 3.72)
      b.oval(cream, [0, 14.6, 0], [3.83, 5.21, 3.83])
      b.oval(teal, [0, 17, 0], [3.86, 4.71, 3.86])
      break
    case 5:
      b.oval(0xff527e, [0, 16, 0], [7.8, 7.8, 2.84])
      for (const r of [5.3, 2.4]) b.add(new T.TorusGeometry(r, 0.8, 7, 22), cream, [0, 16, r === 5.3 ? 2.07 : 2.65])
      break
    case 6:
      b.drum(gold, [0, 5, 0], 1.94, 23)
      b.box(gold, [3, -6, 0], [5, 2.8, 2.7])
      for (const s of [-1, 1]) b.add(new T.TorusGeometry(4.2, 1.4, 8, 18), gold, [s * 3.77, 19.1, 0])
      break
    case 7:
      b.drum(honey, [0, 13, 0], 2.15, 13)
      b.box(steel, [0, 18, 0], [10.5, 8.5, 17], 1.6)
      for (const s of [-1, 1]) b.box(silver, [0, 18, 9 * s], [11.4, 9.3, 3], 1.3)
      break
  }
}

function limb(s: number, pelvis: T.Group, chest: T.Mesh, style: Outfit) {
  const thigh = piece('Hip' + s, 50 + style.pants, (b) => trouser(b, s, true))
  const shin = piece('Knee' + s, 50 + style.pants, (b) => trouser(b, s, false))
  const boot = piece('Boot', -1, shoe)
  pelvis.add(thigh)
  thigh.position.x = s * 8.2
  thigh.add(shin)
  shin.position.y = -upper
  shin.add(boot)
  boot.position.y = -lower
  const sleeve = piece('Arm' + s, style.top, arm)
  const elbow = piece('Elbow' + s, style.top, forearm)
  const wrist = piece('Grip', -1, (b) => clip(b, [0, 0, 0]))
  sleeve.position.set(19 * s, 22.3, 0)
  chest.add(sleeve)
  elbow.position.y = -upperArm
  wrist.position.y = -lowerArm
  sleeve.add(elbow)
  elbow.add(wrist)
  let tool: T.Mesh | undefined
  if (s < 0 && style.gear > 0) {
    tool = piece('Gear' + style.gear, -1, (b) => accessory(b, style.gear))
    tool.rotation.x = 0.38
    wrist.add(tool)
  }
  return { s, thigh, shin, boot, sleeve, elbow, wrist, tool }
}
type Limb = ReturnType<typeof limb>
type Rig = {
  pelvis: T.Group
  chest: T.Mesh
  face: T.Mesh
  limbs: Limb[]
  offset: number
  cell: number
  lastYaw: number
  lastTime: number
  turn: number
  move: number
  run: number
  climbMix: number
  lastClimb?: LadderPose
  wasGrounded?: boolean
  airSince: number
  landedAt: number
  impact: number
  verticalSpeed: number
}
const rigs = new WeakMap<T.Group, Rig>()

export function figure(style: Outfit, size = 1) {
  const root = new T.Group(),
    pelvis = new T.Group()
  root.name = 'Klossefigur'
  root.scale.setScalar(size)

  // Only the inner group uses millimetres. Editors and NPCs can freely
  // position, scale, tilt or turn the outer root in world coordinates.
  const scale = new T.Group()
  root.add(scale)
  scale.scale.setScalar(0.001)
  scale.add(pelvis)
  const chest = piece('Torso', style.top, body)
  const face = piece('Head', 100 + style.face, head)
  pelvis.add(chest)
  chest.add(face)
  face.position.y = 43.7
  if (style.hat !== 11) face.add(piece('Hat' + style.hat, -1, (b) => headwear(b, style.hat)))
  const limbs = [limb(-1, pelvis, chest, style), limb(1, pelvis, chest, style)]
  const offset = (style.top * 2.49 + style.face * 1.4 + style.pants * 0.207) % 7
  rigs.set(root, {
    pelvis,
    chest,
    face,
    limbs,
    offset,
    cell: 100 + style.face,
    lastYaw: 0,
    lastTime: -10,
    turn: 0,
    move: 0,
    run: 0,
    climbMix: 0,
    airSince: -10,
    landedAt: -10,
    impact: 0,
    verticalSpeed: 0,
  })
  poseFigure(root, 0, 0, 0)
  return root
}

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => x * x * (3 - 2 * x)

export type LadderPose = {
  yaw: number
  x: number
  z: number
  firstY: number
  top: number
  spacing: number
  radius: number
}
type FigureMotion = {
  footsteps?: number
  grounded: boolean
  verticalSpeed: number
  climbing?: LadderPose
  gliding: boolean
}

// Advance the gait with travel. Solve both links down to the ankle, keeping
// the tilted sole above the floor.
function step(leg: Limb, phase: number, move: number, run: number, height: number) {
  const cycle = 74
  const contact = 0.4 - 0.105 * run
  const edge = 0.5 * contact
  const t = (phase + edge + 1) % 1
  let z: number,
    lift = 0,
    angle = 0
  if (t < contact) {
    z = (edge - t) * cycle
    const q = t / contact
    angle = -0.14 * (1 - clamp(q * 4)) + 0.265 * clamp(q * 4 - 3)
  } else {
    // A Hermite return releases the toe and lands on the heel with the
    // same rearward speed as the supporting foot.
    const u = (t - contact) / (1 - contact)
    z = cycle * (contact * (ease(u) - 0.5) - (1 - contact) * u * (1 - u) * (1 - 2 * u))
    const arc = sin(PI * u)
    lift = (4.6 + 4.9 * run) * arc * arc
    angle = 0.265 - 0.405 * ease(u) + (0.16 + 0.19 * run) * sin(2 * PI * u)
  }
  z *= move
  angle *= move
  bendLeg(leg, height, z, lift * move, angle)
}

function bendLeg(leg: Limb, height: number, z: number, lift: number, angle: number) {
  const support = sole * cos(angle) + Math.max(12.1 * sin(angle), -7.8 * sin(angle))
  const down = height - support - lift
  const reach = Math.max(0.01, Math.hypot(down, z))
  const thighCos = (upper * upper + reach * reach - lower * lower) / (2 * upper * reach)
  const kneeCos = (reach * reach - upper * upper - lower * lower) / (2 * upper * lower)
  const a = Math.atan2(-z, down) - Math.acos(T.MathUtils.clamp(thighCos, -1, 1))
  const b = Math.acos(T.MathUtils.clamp(kneeCos, -1, 1))
  leg.thigh.rotation.x = a
  leg.shin.rotation.x = b
  leg.boot.rotation.x = angle - a - b
}

const downAxis = new T.Vector3(0, -1, 0)
const sideAxis = new T.Vector3(0, 0, 1)
const upAxis = new T.Vector3(0, 1, 0)
const direction = new T.Vector3()
const joint = new T.Vector3()
const pole = new T.Vector3()
const target = new T.Vector3()
const upperTurn = new T.Quaternion()
const lowerTurn = new T.Quaternion()
const endTurn = new T.Quaternion()
const bodyTurn = new T.Quaternion()

// Solve the two hinges to a target in the shoulder or pelvis coordinate
// frame. The pole keeps elbows from flipping and knees facing the rung.
function reach(
  upperJoint: T.Object3D,
  lowerJoint: T.Object3D,
  end: T.Object3D,
  upperLength: number,
  lowerLength: number,
  mix: number,
) {
  direction.subVectors(target, upperJoint.position)
  const length = Math.max(0.05, direction.length())
  direction.divideScalar(length)
  const span = T.MathUtils.clamp(length, Math.abs(upperLength - lowerLength) + 0.05, upperLength + lowerLength - 0.05)
  const along = (span * span + upperLength * upperLength - lowerLength * lowerLength) / (2 * span)
  const bend = Math.sqrt(Math.max(0, upperLength * upperLength - along * along))
  pole.addScaledVector(direction, -pole.dot(direction)).normalize()
  joint.copy(direction).multiplyScalar(along).addScaledVector(pole, bend)
  upperTurn.setFromUnitVectors(downAxis, target.copy(joint).normalize())
  lowerTurn.setFromUnitVectors(downAxis, target.copy(direction).multiplyScalar(span).sub(joint).normalize())
  endTurn.premultiply(bodyTurn.copy(lowerTurn).invert())
  lowerTurn.premultiply(bodyTurn.copy(upperTurn).invert())
  upperJoint.quaternion.slerp(upperTurn, mix)
  lowerJoint.quaternion.slerp(lowerTurn, mix)
  end.quaternion.slerp(endTurn, mix)
}

// Each contact rests on a specific world-space rung during the supporting
// part of the cycle. The same path plays backwards on descent.
function rungTarget(group: T.Group, ladder: LadderPose, side: number, hand: boolean) {
  const scale = group.scale.x
  const phase =
    (group.position.y + (hand ? 56 : 6) * scale * 0.001 - ladder.firstY) / ladder.spacing + (hand ? side : -side) * 0.25
  const index = Math.floor(phase)
  const swing = ease(clamp((phase - index - 0.29) / 0.42))
  const last = Math.max(0, Math.floor((ladder.top - ladder.radius - ladder.firstY + 1e-6) / ladder.spacing))
  const from = Math.min(last, Math.max(hand ? 0 : -1, index))
  const to = Math.min(last, Math.max(hand ? 0 : -1, index + 1))
  const lift = from === to ? 0 : sin(PI * swing)
  const forward = -ladder.radius * (hand ? 0.66 : 0.2) - (hand ? 0.0007 : 0.0038) - 0.003 * lift
  const right = (hand ? 20 : 8.2) * scale * 0.001 * side
  const y = ladder.firstY + T.MathUtils.lerp(from, to, swing) * ladder.spacing
  target.set(
    ladder.x + right * cos(ladder.yaw) + forward * sin(ladder.yaw),
    y + (hand ? 0 : ladder.radius + sole * scale * 0.001),
    ladder.z - right * sin(ladder.yaw) + forward * cos(ladder.yaw),
  )
}

/** Time in seconds, speed in m/s, stride is cumulative distance in metres. */
export function poseFigure(group: T.Group, time: number, speed: number, stride: number, motion?: FigureMotion) {
  const rig = rigs.get(group)
  if (!rig) return
  const { pelvis, chest, face, limbs, offset } = rig
  const dt = time - rig.lastTime
  const delta = group.rotation.y - rig.lastYaw
  const yawChange = Math.atan2(sin(delta), cos(delta))
  if (dt <= 0 || dt > 0.35) rig.turn = 0
  else rig.turn = T.MathUtils.lerp(rig.turn, T.MathUtils.clamp(yawChange / dt, -4, 4), 1 - Math.exp(-dt * 11))
  rig.lastYaw = group.rotation.y
  rig.lastTime = time
  const scale = group.scale.x
  const blending = dt > 0 && dt <= 0.35
  const smooth = (rate: number) => (blending ? 1 - Math.exp(-dt * rate) : 1)
  const ladder = motion?.climbing
  if (ladder) rig.lastClimb = ladder
  rig.climbMix = T.MathUtils.lerp(rig.climbMix, ladder ? 1 : 0, smooth(ladder ? 22 : 18))
  const climbing = rig.climbMix
  const air = !!motion && !motion.grounded && !ladder
  const airborne = air && !motion.gliding
  if (motion) {
    if (!motion.grounded && rig.wasGrounded !== false) rig.airSince = time
    if (motion.grounded && rig.wasGrounded === false && !rig.lastClimb && blending && rig.verticalSpeed < -0.15) {
      rig.landedAt = time
      rig.impact = clamp(-rig.verticalSpeed / 0.88)
    }
    rig.verticalSpeed = motion.verticalSpeed
    rig.wasGrounded = motion.grounded
  }
  const gaitSpeed = speed / scale
  rig.move = T.MathUtils.lerp(rig.move, ladder || air ? 0 : clamp(gaitSpeed / 0.112), smooth(18))
  const running = ease(clamp((gaitSpeed - (motion ? 0.22 : 0.18)) / (motion ? 0.6 : 0.3)))
  rig.run = T.MathUtils.lerp(rig.run, ladder || air ? 0 : running, smooth(19))
  const move = rig.move
  const run = rig.run
  const phase =
    motion?.footsteps === undefined
      ? (Math.abs(stride) / (0.074 * scale)) % 1
      : (motion.footsteps / 2 + 1 - (0.4 - 0.105 * run) / 2) % 1
  const walk = phase * 2 * PI,
    clock = time + offset
  const weight = cos(walk) * move
  const sway = sin(walk) * move
  const landingAge = clamp((time - rig.landedAt) / 0.22)
  const landing = motion?.grounded ? (1 - ease(landingAge)) * ease(clamp(landingAge * 9 + 0.18)) * rig.impact : 0
  const airAge = time - rig.airSince
  const launch = airborne ? ease(clamp(airAge / 0.055)) : 0
  const tuck = airborne ? ease(clamp((airAge - 0.065) / 0.11)) * (1 - ease(clamp(-motion.verticalSpeed / 0.65))) : 0
  const fall = airborne ? launch * ease(clamp(-motion.verticalSpeed / 0.66)) : 0
  const stretch = airborne ? launch * (1 - ease(clamp(airAge / 0.15))) : 0
  const height = T.MathUtils.lerp(
    hip +
      0.265 * sin(clock * 3) * (1 - move) +
      move * (-2.5 + (1.65 - run * 1.1) * cos(2 * walk)) -
      7.5 * landing +
      1.0 * stretch -
      3.4 * tuck,
    27,
    climbing,
  )
  pelvis.position.set(weight * 0.88 * (1 - climbing), height, 4 * climbing)
  chest.rotation.set(
    T.MathUtils.lerp(
      0.017 + move * (0.085 + run * 0.17) + 0.018 * sin(clock * 2) + 0.31 * landing - 0.12 * stretch + 0.13 * tuck,
      0.16,
      climbing,
    ),
    (sway * 0.133 + rig.turn * 0.041) * (1 - climbing),
    (-weight * 0.052 - rig.turn * 0.043 * move - 0.11 * tuck) * (1 - climbing),
    'YXZ',
  )
  face.rotation.set(
    -chest.rotation.x * 0.76 + T.MathUtils.lerp(0.048 * sin(clock * 2.24) + 0.16 * fall, 0.1, climbing),
    (-0.71 * chest.rotation.y + rig.turn * 0.074 + sin(clock * 1.36) * (0.245 - 0.18 * move)) * (1 - climbing),
    0.047 * cos(clock * 1.81) * (1 - climbing),
  )
  face.material = print(rig.cell + ((clock + 1.252) % 3.42 < 0.115 ? 12 : 0))
  for (const l of limbs) {
    l.thigh.rotation.set(0, 0, 0)
    l.shin.rotation.set(0, 0, 0)
    l.boot.rotation.set(0, 0, 0)
    if (airborne)
      bendLeg(
        l,
        height,
        l.s * (3.3 * launch + 3.9 * tuck),
        3.4 * launch + tuck * (l.s > 0 ? 6.8 : 2.4),
        0.31 * stretch - 0.16 * fall,
      )
    else step(l, phase + (l.s === 1 ? 0.5 : 0), move * (1 - 0.7 * landing), run, height)
    const wave = !motion && l.s === 1 ? (1 - move) * clamp((sin(clock * 0.94) - 0.83) * 7) : 0
    const swing = sway * l.s * (motion ? 0.35 + 0.27 * run : 0.68 + 0.38 * run)
    l.sleeve.rotation.set(
      swing -
        0.1 -
        run * move * 0.18 -
        0.035 * sin(clock * 2 + l.s) -
        0.9 * wave -
        0.98 * stretch -
        0.39 * tuck +
        0.25 * fall -
        0.65 * landing,
      l.s * 0.061,
      l.s * (0.11 + 0.07 * move + 0.54 * fall + 0.22 * tuck + wave * (1.95 + 0.25 * sin(clock * 11))),
      'ZXY',
    )
    l.elbow.rotation.set(-0.35 - 0.42 * tuck - 0.2 * stretch - 0.16 * landing, 0, 0)
    l.wrist.rotation.set(0.31 + 0.24 * tuck, 0, 0)
    if (l.tool) l.tool.visible = !ladder
  }
  const grips = rig.lastClimb
  if (grips && climbing > 0.005) {
    for (const l of limbs) {
      rungTarget(group, grips, l.s, false)
      pelvis.worldToLocal(target)
      pole.set(l.s * 0.17, 0, 1)
      pelvis.getWorldQuaternion(bodyTurn).invert()
      endTurn.setFromAxisAngle(upAxis, grips.yaw).premultiply(bodyTurn)
      reach(l.thigh, l.shin, l.boot, upper, lower, climbing)

      rungTarget(group, grips, l.s, true)
      chest.worldToLocal(target)
      pole.set(l.s * 0.42, -1, -0.37)
      chest.getWorldQuaternion(bodyTurn).invert()
      endTurn
        .setFromAxisAngle(sideAxis, (l.s * PI) / 2)
        .premultiply(upperTurn.setFromAxisAngle(upAxis, grips.yaw))
        .premultiply(bodyTurn)
      reach(l.sleeve, l.elbow, l.wrist, upperArm, lowerArm, climbing)
    }
  } else if (!ladder) {
    rig.lastClimb = undefined
  }
}

export function mitts(style: Outfit) {
  const pair = new T.Group()
  for (const s of [-1, 1]) {
    const hand = piece('FPS' + s, style.top, (b) => {
      clip(b, [0, 0, 0], 1.91)
      b.add(new T.CylinderGeometry(6.4, 6.4, 12, 24).rotateX(PI / 2), skin, [0, 0, -12])
      b.add(new T.CylinderGeometry(10.2, 10.2, 4, 24).rotateX(PI / 2), cream, [0, 0, -16])
      b.add(new T.CylinderGeometry(10.2, 11.3, 19, 24).rotateX(PI / 2), white, [0, 0, -26], flat)
      b.add(new T.TorusGeometry(10.4, 0.83, 8, 24), gold, [0, 0, -20])
    })
    if (s === -1 && style.gear) {
      const prop = piece('Gear' + style.gear, -1, (b) => accessory(b, style.gear))
      prop.scale.setScalar(1.62)
      prop.rotation.x = 0.24
      hand.add(prop)
    }
    hand.scale.setScalar(0.001)
    hand.rotation.set(-0.17, PI + s * 0.15, s * 0.26)
    hand.position.set(0.034 * s, 0.003, -0.003)
    pair.add(hand)
  }
  return pair
}
