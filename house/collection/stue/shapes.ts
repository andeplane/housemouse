import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export type XYZ = [number, number, number]
export const tau = 2 * Math.PI
export const gold = 0xe5ae54, bright = 0xffe2a1, steel = 0xb9c7d0, ink = 0x282433
export const ivory = 0xfff5e1, rose = 0xb83547, pine = 0x326252
export const satin = new T.MeshStandardMaterial({ vertexColors: true, roughness: .53 })
export const metal = new T.MeshStandardMaterial({ vertexColors: true, metalness: .52, roughness: .27 })
export const glaze = new T.MeshStandardMaterial({ vertexColors: true, roughness: .2, metalness: .08 })
export const glass = new T.MeshStandardMaterial({
  vertexColors: true, transparent: true, opacity: .43, depthWrite: false, roughness: .16,
})
export const light = new T.MeshStandardMaterial({
  vertexColors: true, emissive: 0xffaf44, emissiveIntensity: 1.45,
})

/** Each instance has independent transforms. Only immutable buffers and finishes are shared. */
export function model(build: () => T.Group) {
  let original: T.Group | undefined
  return () => (original ??= build()).clone()
}

const up = new T.Vector3(0, 1, 0)
const colours = new Map<number, T.Color>()

/** Bake local parts into a single indexed, vertex-coloured mesh per finish. */
export class Batch {
  private positions: number[] = []
  private normals: number[] = []
  private rgb: number[] = []
  private faces: number[] = []

  add(shape: T.BufferGeometry, hex: number, at?: XYZ, rotation?: XYZ) {
    if (rotation) shape.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rotation)))
    if (at) shape.translate(...at)
    const p = shape.getAttribute('position'), n = shape.getAttribute('normal')
    const shade = colours.get(hex) ?? new T.Color(hex)
    colours.set(hex, shade)
    const offset = this.positions.length / 3
    for (let i = 0; i < p.count; i++) {
      this.positions.push(p.getX(i), p.getY(i), p.getZ(i))
      this.normals.push(n.getX(i), n.getY(i), n.getZ(i))
      this.rgb.push(shade.r, shade.g, shade.b)
    }
    const index = shape.index
    for (let i = 0; i < (index?.count ?? p.count); i++) this.faces.push(offset + (index ? index.getX(i) : i))
  }

  oval(hex: number, at: XYZ, radii: XYZ, rotation?: XYZ, sides = 10) {
    this.add(new T.SphereGeometry(1, sides, Math.ceil(sides / 2)).scale(...radii), hex, at, rotation)
  }

  box(hex: number, at: XYZ, size: XYZ, bevel = 0, rotation?: XYZ) {
    this.add(bevel ? new RoundedBoxGeometry(...size, 1, bevel) : new T.BoxGeometry(...size), hex, at, rotation)
  }

  rod(hex: number, start: XYZ, end: XYZ, r: number, top = r, sides = 10) {
    const a = new T.Vector3(...start), b = new T.Vector3(...end)
    const axis = b.clone().sub(a)
    const shape = new T.CylinderGeometry(top, r, axis.length(), sides)
    shape.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, axis.normalize()))
    this.add(shape, hex, a.lerp(b, .5).toArray())
  }

  curve(hex: number, path: XYZ[], radius: number, steps = 10, closed = false) {
    const spline = new T.CatmullRomCurve3(path.map(p => new T.Vector3(...p)), closed)
    this.add(new T.TubeGeometry(spline, steps, radius, 5, closed), hex)
  }

  /** Profile is [radius, height], traced from the bottom up. */
  turn(hex: number, profile: [number, number][], at?: XYZ, sides = 20, rotation?: XYZ) {
    this.add(new T.LatheGeometry(profile.map(p => new T.Vector2(...p)), sides), hex, at, rotation)
  }

  ring(hex: number, at: XYZ, r: number, wire: number, sides = 20) {
    this.add(new T.TorusGeometry(r, wire, 5, sides).rotateX(Math.PI / 2), hex, at)
  }

  mesh(finish = satin) {
    const shape = new T.BufferGeometry()
    shape.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
    shape.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3))
    shape.setAttribute('color', new T.Float32BufferAttribute(this.rgb, 3))
    shape.setIndex(this.faces)
    return new T.Mesh(shape, finish)
  }

  group(finish = satin) {
    return new T.Group().add(this.mesh(finish))
  }
}
