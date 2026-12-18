import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

type Triple = [number, number, number]
const enamel = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.09 })
const brass = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.27, metalness: 0.49 })
const felt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.91 })
const lit = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
const red = 0xdf4232,
  wine = 0x922637,
  cream = 0xffedc5,
  navy = 0x172539
const teal = 0x108b8f,
  gold = 0xffbd4d,
  shine = 0xffe89a,
  bronze = 0xad6326
const across: Triple = [0, 0, Math.PI / 2]
const along: Triple = [Math.PI / 2, 0, 0]

// Model in mm. Each independently moving piece becomes one draw per finish,
// even when it has several colours, screws, trim etc.
class Part {
  private batches = new Map<THREE.Material, THREE.BufferGeometry[]>()

  add(
    geometry: THREE.BufferGeometry,
    position: Triple,
    color: number,
    finish: THREE.Material,
    rotation?: Triple,
  ) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    g.deleteAttribute('uv')
    if (rotation) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rotation)))
    g.translate(...position)
    const count = g.getAttribute('position').count
    const colors = new THREE.BufferAttribute(new Float32Array(3 * count), 3)
    const c = new THREE.Color(color)
    for (let i = 0; i < count; i++) colors.setXYZ(i, c.r, c.g, c.b)
    g.setAttribute('color', colors)
    if (!this.batches.has(finish)) this.batches.set(finish, [])
    this.batches.get(finish)!.push(g)
  }

  box(
    at: Triple,
    size: Triple,
    radius: number,
    color: number,
    finish: THREE.Material = enamel,
    rot?: Triple,
  ) {
    this.add(new RoundedBoxGeometry(...size, radius >= 2 ? 2 : 1, radius), at, color, finish, rot)
  }

  oval(at: Triple, radii: Triple, color: number, finish: THREE.Material = enamel, rot?: Triple) {
    this.add(new THREE.SphereGeometry(1, 18, 12).scale(...radii), at, color, finish, rot)
  }

  drum(at: Triple, radius: number, length: number, color: number, rot?: Triple, finish = brass) {
    this.add(new THREE.CylinderGeometry(radius, radius, length, radius < 3 ? 12 : 28), at, color, finish, rot)
  }

  ring(at: Triple, radius: number, wire: number, color: number, finish: THREE.Material = brass) {
    this.add(new THREE.TorusGeometry(radius, wire, 10, 32), at, color, finish)
  }

  build(name: string, at: Triple = [0, 0, 0]) {
    const part = new THREE.Group()
    part.name = name
    part.position.set(...at).multiplyScalar(0.001)
    for (const [material, shapes] of this.batches) {
      const geometry = mergeGeometries(shapes).scale(0.001, 0.001, 0.001)
      const mesh = new THREE.Mesh(geometry, material)
      mesh.castShadow = material !== lit
      part.add(mesh)
    }
    return part
  }
}

function makeRobot() {
  const body = new Part()
  body.box([0, 37, 0], [43, 35, 30], 6, red)
  body.box([0, 23, 0], [42, 5, 29], 2.4, wine)
  body.drum([0, 56, 0], 12, 8, bronze)
  body.drum([0, 56, 0], 13, 2, shine)

  // Cream chest plate, illuminated power gauge and a slotted back cover.
  body.box([0, 38, 15], [31, 20, 3], 1.5, cream)
  body.box([0, 38, 16.5], [21, 10, 1.4], 0.7, navy)
  for (let i = -1; i <= 1; i++) {
    body.box([0, 38 + 5 * i, -15], [21, 2, 1.4], 0.7, wine)
    body.oval([6 * i, 38, 17.3], [2, 2, 0.6], i === 1 ? 0xff9b45 : 0x72f5e8, lit)
  }
  body.box([0, 75, 0], [57, 36, 39], 8, cream)
  body.box([0, 83, 0], [58, 21, 40], 7, red)
  body.box([0, 74, 18], [50, 27, 8], 4, gold, brass)
  body.box([0, 74, 19], [47, 24, 8], 4, navy)
  body.drum([0, 94, 0], 6, 3, gold)
  for (const s of [-1, 1]) {
    body.drum([29 * s, 75, 0], 10, 6, wine, across, enamel)
    body.drum([32 * s, 75, 0], 7.5, 3, gold, across)
    body.drum([34 * s, 75, 0], 4, 2, cream, across, enamel)
    body.oval([9 * s, 74.5, 23], [4, 6.4, 1], teal)
    body.oval([9 * s, 74.5, 23.5], [2.8, 5, 1], 0xb1fff6, lit)
    body.oval([16 * s, 69, 23], [2, 1, 0.6], 0xf78050, lit)
    body.drum([12.8 * s, 38, 16.5], 1.2, 0.9, bronze, along)
  }

  const toy = body.build('Patrol')
  const crank = new Part()
  crank.drum([0, 4, 0], 2, 9, gold)
  crank.drum([0, 9, 0], 3, 4, shine, along)
  for (const s of [-1, 1]) crank.ring([s * 6, 10, 0], 5, 1.6, gold)
  toy.add(crank.build('crank', [0, 94, 0]))

  for (const s of [-1, 1]) {
    const arm = new Part()
    arm.oval([0, 0, 0], [7, 7, 8], cream)
    arm.drum([0, -8, 0], 4.5, 14, navy, undefined, enamel)
    arm.drum([0, -9, 0], 5.4, 2, gold, undefined, enamel)
    arm.box([0, -17, 0], [13, 12, 15], 4, red)
    arm.oval([0, -23, 1], [7.5, 7, 8], wine)
    arm.oval([-4 * s, -21, 7], [4, 4.5, 4], red)
    const foot = new Part()
    foot.drum([0, 17, 0], 5.5, 14, navy, undefined, enamel)
    foot.drum([0, 16, 0], 6, 2, gold, undefined, enamel)
    foot.box([0, 7, 3], [18, 12, 25], 5, red)
    foot.box([0, 2, 3], [19, 4, 26], 2, navy)
    toy.add(arm.build('arm' + s, [27 * s, 47, 0]), foot.build('foot' + s, [11 * s, 0, 0]))
  }
  return toy
}

export function animateRobot(group: THREE.Group, time: number, walking: boolean) {
  const stride = walking ? Math.sin(time * 11) : 0
  group.getObjectByName('crank')!.rotation.y = time * 1.7
  for (const s of [-1, 1]) {
    const arm = group.getObjectByName('arm' + s)!
    arm.rotation.x = s * stride * 0.62 - 0.12
    arm.rotation.z = s * (0.13 + Math.sin(time * 3) * 0.04)
    const foot = group.getObjectByName('foot' + s)!
    foot.position.z = s * stride * 0.009
    foot.position.y = walking ? Math.max(0, s * Math.cos(time * 11)) * 0.005 : 0
  }
}

function makeKey() {
  const item = new Part()
  item.drum([0, -7, 0], 2.6, 32, gold)
  item.drum([0, -22, 0], 3, 2.8, bronze)
  for (const y of [-20, -14]) item.box([5, y, 0], [8, 4, 4.3], 1, gold, brass)
  for (const y of [0, 4]) item.drum([0, y, 0], 4.6, 2, shine)
  for (const s of [-1, 1]) {
    item.ring([7.5 * s, 13, 0], 7.6, 2.6, gold)
    item.oval([0, 10, 2.6 * s], [3.6, 3.6, 1.9], 0xfff49d, lit)
    item.ring([0, 10, s * 3.4], 3.6, 0.85, shine)
  }
  item.drum([0, 10, 0], 5.6, 6, gold, along)
  item.ring([0, 0, -1], 27, 0.37, 0xffdd7e, lit)
  for (const [x, y, size] of [
    [-23, 14, 4],
    [27, -2, 3.4],
    [18, -21, 2],
    [-16, -11, 2],
  ]) {
    for (const angle of [0, Math.PI / 2]) {
      item.add(new THREE.OctahedronGeometry(size).scale(0.24, 1, 0.24), [x, y, 0], 0xfff9cb, lit, [
        0,
        0,
        angle,
      ])
    }
  }
  return item.build('Winding key')
}

function makeBlaster() {
  const gun = new Part()
  const angle: Triple = [-0.23, 0, 0]
  gun.box([0, -4, 1], [14, 33, 18], 4, 0x602f22, enamel, angle)
  gun.box([0, -5, 1.3], [15, 28, 15], 3, 0xac5931, enamel, angle)
  gun.box([0, -18, 4.4], [16, 4, 19], 1.8, gold, brass, angle)
  for (const y of [-12, 3]) gun.drum([0, y, -y * 0.23], 1.6, 16, shine, across)
  gun.add(new THREE.TorusGeometry(8, 1.5, 10, 28), [0, 0, -13], gold, brass, [0, Math.PI / 2, 0])
  gun.box([0, 4, -12], [4, 10, 3], 1.5, red, enamel, angle)

  // Telescoping brass muzzle, bands, cork and a flared rubber plunger.
  gun.drum([0, 16, -23], 9, 76, bronze, along)
  gun.drum([0, 16, -49], 10, 24, gold, along)
  gun.drum([0, 16, -60], 11, 6, teal, along, enamel)
  for (const z of [-44, -48, -52, -56, -63]) gun.ring([0, 16, z], 10, 0.95, shine)
  gun.drum([0, 16, -66], 8.5, 7, 0xdba262, along, felt)
  gun.drum([0, 16, -72], 4.5, 9, wine, along, enamel)
  gun.add(new THREE.CylinderGeometry(4.6, 12, 7, 32), [0, 16, -79], red, enamel, along)
  gun.ring([0, 16, -82.5], 11.5, 1.5, red, enamel)

  gun.box([0, 16, -10], [25, 24, 53], 7, teal)
  for (const z of [-36, 13]) gun.drum([0, 16, z], 13, 4, gold, along)
  gun.drum([0, 16, 17], 11, 5, navy, along, enamel)
  gun.ring([0, 16, 19], 9, 1.5, shine)
  gun.oval([0, 16, 19], [7, 7, 2], red)
  for (const s of [-1, 1]) {
    gun.drum([s * 12.5, 16, -5], 7.7, 2, gold, across)
    gun.drum([s * 13.5, 16, -5], 5.5, 1, cream, across, enamel)
    gun.drum([s * 14, 16, -5], 2, 1.5, bronze, across)
    for (let z = -28; z < -16; z += 4) gun.box([s * 12.5, 16, z], [1.5, 9, 2], 0.7, navy, enamel, angle)
  }
  gun.box([0, 28, -8], [11, 2, 30], 1, navy)
  for (let z = -19; z <= 3; z += 5) gun.box([0, 29, z], [7, 1, 2.5], 0.5, 0x89ffdb, lit)
  gun.box([0, 29, -34], [4, 6, 4], 1, red)
  return gun.build('Cork popper')
}

function makePaws() {
  const pair = new Part()
  for (const s of [-1, 1]) {
    const x = s * 34
    const slope: Triple = [0.32, 0.35 * s, 0]
    pair.oval([x + 7 * s, -7, 19], [12, 11, 23], 0x976348, felt, slope)
    pair.oval([x + 2 * s, -2, 6], [12.5, 11, 11], 0xc99269, felt, slope)
    pair.oval([x, 0, 0], [11, 8.5, 12], 0xf3c9a1, felt)
    pair.oval([x - s * 9, -1, -7], [4.6, 4.9, 8], 0xf3aa93, felt, [0, 0.31 * s, 0])
    for (let i = -1; i <= 1; i++) {
      const tip = x + i * 6 * s
      const z = -14 + i * i * 2
      pair.oval([tip, 0.6, z], [3.7, 4.8, 8], 0xfab5a0, felt, [0, -0.12 * i * s, 0])
      pair.oval([tip, 2.7, z - 6], [2, 1.4, 3.8], 0xffebd7, felt, [-0.42, 0, 0])
    }
  }
  return pair.build('Mouse paws')
}

// Clones share the immutable geometry and materials, but not the animation pivots.
let patrol: THREE.Group, collectible: THREE.Group, popper: THREE.Group, hands: THREE.Group
export function robot() {
  return (patrol ??= makeRobot()).clone()
}
export function key() {
  return (collectible ??= makeKey()).clone()
}
export function blaster() {
  return (popper ??= makeBlaster()).clone()
}
export function paws() {
  return (hands ??= makePaws()).clone()
}
