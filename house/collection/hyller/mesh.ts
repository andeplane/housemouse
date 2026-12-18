import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export type XYZ = [number, number, number]
export const tau = 2 * Math.PI
export const cloth = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .87 })
export const enamel = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .23, metalness: .43 })
const satin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .56 })

/** Share the finished buffers, never the transforms or animation state. */
export function model(build: () => THREE.Group) {
  let template: THREE.Group | undefined
  return () => (template ??= build()).clone()
}

/** Merge stationary parts by finish, with colour baked into the vertices. */
export class Parts {
  private positions: number[] = []
  private normals: number[] = []
  private colours: number[] = []
  private indices: number[] = []

  add(shape: THREE.BufferGeometry, hex: number, at?: XYZ, rotation?: XYZ) {
    if (rotation) shape.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)))
    if (at) shape.translate(...at)
    const p = shape.getAttribute('position')
    const n = shape.getAttribute('normal')
    const c = new THREE.Color(hex)
    const start = this.positions.length / 3
    for (let i = 0; i < p.count; ++i) {
      this.positions.push(p.getX(i), p.getY(i), p.getZ(i))
      this.normals.push(n.getX(i), n.getY(i), n.getZ(i))
      this.colours.push(c.r, c.g, c.b)
    }
    const index = shape.index
    for (let i = 0; i < (index?.count ?? p.count); ++i) this.indices.push(start + (index?.getX(i) ?? i))
  }

  box(colour: number, at: XYZ, size: XYZ, radius = 0, rotation?: XYZ) {
    const shape = radius ? new RoundedBoxGeometry(...size, 1, radius) : new THREE.BoxGeometry(...size)
    this.add(shape, colour, at, rotation)
  }

  oval(colour: number, at: XYZ, radii: XYZ, segments = 10, rotation?: XYZ) {
    const sphere = new THREE.SphereGeometry(1, segments, Math.ceil(segments / 2))
    this.add(sphere.scale(...radii), colour, at, rotation)
  }

  bead(colour: number, at: XYZ, r: number) {
    this.add(new THREE.OctahedronGeometry(r), colour, at)
  }

  /** Flat, die-cut illustration, facing +Z before rotation. */
  print(colour: number, at: XYZ, outline: [number, number][], rotation?: XYZ) {
    const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)))
    this.add(new THREE.ShapeGeometry(shape), colour, at, rotation)
  }

  /** Pose a subassembly without adding a draw call or a new scene node. */
  place(at: XYZ, rotation: XYZ, build: () => void) {
    const start = this.positions.length
    build()
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation))
    const offset = new THREE.Vector3(...at)
    const v = new THREE.Vector3()
    for (let i = start; i < this.positions.length; i += 3) {
      v.fromArray(this.positions, i).applyQuaternion(q).add(offset).toArray(this.positions, i)
      v.fromArray(this.normals, i).applyQuaternion(q).toArray(this.normals, i)
    }
  }

  cord(colour: number, points: XYZ[], radius: number, steps = 10, closed = false) {
    const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), closed)
    this.add(new THREE.TubeGeometry(path, steps, radius, 5, closed), colour)
  }

  /** Joined rings with continuous normals, including across the back seam. */
  rings(colour: number, count: number, sides: number, point: (i: number, angle: number) => XYZ, at?: XYZ, rotation?: XYZ) {
    const vertices: number[] = [], faces: number[] = []
    for (let i = 0; i < count; ++i) {
      for (let j = 0; j < sides; ++j) {
        vertices.push(...point(i, tau * j / sides))
        if (i === 0) continue
        const a = i * sides + j, b = i * sides + (j + 1) % sides
        faces.push(a - sides, a, b, a - sides, b, b - sides)
      }
    }
    const shape = new THREE.BufferGeometry()
    shape.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
    shape.setIndex(faces)
    shape.computeVertexNormals()
    this.add(shape, colour, at, rotation)
  }

  turn(colour: number, profile: [number, number][], at?: XYZ, sides = 20, rotation?: XYZ) {
    this.rings(colour, profile.length, sides, (i, a) => {
      const [y, r] = profile[i]
      return [r * Math.cos(a), y, r * Math.sin(a)]
    }, at, rotation)
  }

  mesh(material = satin) {
    const shape = new THREE.BufferGeometry()
    shape.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3))
    shape.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3))
    shape.setAttribute('color', new THREE.Float32BufferAttribute(this.colours, 3))
    shape.setIndex(this.indices)
    return new THREE.Mesh(shape, material)
  }

  group(material = satin) {
    return new THREE.Group().add(this.mesh(material))
  }
}
