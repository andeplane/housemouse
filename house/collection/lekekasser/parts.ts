import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export type XYZ = [number, number, number]
const origin: XYZ = [0, 0, 0]
const up = new THREE.Vector3(0, 1, 0)
const cube = new THREE.BoxGeometry()
const ball = new THREE.SphereGeometry(1, 12, 8)
const rod = new THREE.CylinderGeometry(1, 1, 1, 12)
const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.53 })

// Bake each rigid set of pieces into one indexed, vertex-painted mesh.
export class Parts {
  private positions: number[] = []
  private normals: number[] = []
  private colors: number[] = []
  private indices: number[] = []

  part(shape: THREE.BufferGeometry, color: number, center: XYZ = origin,
       rotation: XYZ | THREE.Quaternion = origin, size: XYZ = [1, 1, 1]) {
    const q = rotation instanceof THREE.Quaternion ? rotation :
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation))
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...center), q, new THREE.Vector3(...size))
    const n = new THREE.Matrix3().getNormalMatrix(m)
    const offset = this.positions.length / 3
    const pos = shape.getAttribute('position')
    const normal = shape.getAttribute('normal')
    const tint = shape.getAttribute('color')
    const p = new THREE.Vector3()
    const c = new THREE.Color(color)
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i).applyMatrix4(m)
      this.positions.push(p.x, p.y, p.z)
      p.fromBufferAttribute(normal, i).applyNormalMatrix(n)
      this.normals.push(p.x, p.y, p.z)
      if (tint) this.colors.push(c.r * tint.getX(i), c.g * tint.getY(i), c.b * tint.getZ(i))
      else this.colors.push(c.r, c.g, c.b)
    }
    const index = shape.index
    for (let i = 0; i < (index?.count ?? pos.count); i++) {
      this.indices.push(offset + (index ? index.getX(i) : i))
    }
  }

  box(center: XYZ, size: XYZ, color: number, bevel = 0, rotation: XYZ = origin) {
    if (bevel) this.part(new RoundedBoxGeometry(...size, 1, Math.min(bevel, .49*Math.min(...size))), color, center, rotation)
    else this.part(cube, color, center, rotation, size)
  }

  oval(center: XYZ, radii: XYZ, color: number, rotation: XYZ = origin) {
    this.part(ball, color, center, rotation, radii)
  }

  bar(a: XYZ, b: XYZ, radius: number, color: number, endRadius = radius, sides = 12) {
    const mid = new THREE.Vector3(...a).lerp(new THREE.Vector3(...b), 0.5)
    const axis = new THREE.Vector3(...b).sub(new THREE.Vector3(...a))
    const len = axis.length()
    const q = new THREE.Quaternion().setFromUnitVectors(up, axis.normalize())
    if (endRadius === radius && sides === 12) this.part(rod, color, mid.toArray(), q, [radius, len, radius])
    else this.part(new THREE.CylinderGeometry(endRadius, radius, len, sides), color, mid.toArray(), q)
  }

  cord(points: XYZ[], radius: number, color: number, steps = 12) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)))
    this.part(new THREE.TubeGeometry(curve, steps, radius, 6), color)
  }

  geometry() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3))
    g.setIndex(this.indices)
    return g
  }

  mesh(material = paint) {
    return new THREE.Mesh(this.geometry(), material)
  }
}

// Only the transforms change from instance to instance.
export function model(make: () => THREE.Group) {
  let template: THREE.Group | undefined
  return () => {
    template ??= make()
    return template.clone()
  }
}
