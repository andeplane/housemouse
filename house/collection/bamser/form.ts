import * as THREE from 'three'

export type Point = [number, number, number]
// Horizontal cross-section, in metres. The centre may shift as the piece bends.
type Ring = [y: number, rx: number, rz: number, z?: number, x?: number]
const zero: Point = [0, 0, 0]

// Short overlapping strands. One small, repeatable monochrome tile for all the plush.
function nap() {
  const size = 128
  const pixels = new Uint8Array(size * size * 4).fill(255)
  let seed = 847
  function random() {
    seed = (1664525 * seed + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let i = 0; i < 11000; ++i) {
    const x = random() * size, y = random() * size
    const tilt = random() - .5, shade = 211 + 40 * random()
    for (let t = 0; t < 5; ++t) {
      const u = Math.floor(x + tilt * t + size) % size
      const v = Math.floor(y + t) % size
      const p = 4 * (v * size + u)
      pixels[p] = pixels[p + 1] = pixels[p + 2] = shade + t
    }
  }
  const tile = new THREE.DataTexture(pixels, size, size)
  tile.wrapS = tile.wrapT = THREE.RepeatWrapping
  tile.generateMipmaps = true
  tile.minFilter = THREE.LinearMipmapLinearFilter
  tile.magFilter = THREE.LinearFilter
  tile.needsUpdate = true
  return tile
}

const fleece = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .96, map: nap() })
const thread = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .66 })
export const plastic = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38 })

/** Bake the small pieces into a single indexed mesh per finish, including the embroidery. */
export class Parts {
  private readonly xyz: number[] = []
  private readonly rgb: number[] = []
  private readonly uv: number[] = []
  private readonly faces: number[] = []
  private readonly seams: [number, number][] = []
  private transform = new THREE.Matrix4()

  pose(at: Point, rotation: Point, draw: () => void) {
    const previous = this.transform
    const local = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rotation))
    this.transform = previous.clone().multiply(local.setPosition(...at))
    draw()
    this.transform = previous
  }

  // Drape in the pattern's own coordinates, before posing the head or body.
  drape(front: (x: number, y: number) => number, draw: () => void) {
    const start = this.xyz.length
    const pose = this.transform
    this.transform = new THREE.Matrix4()
    draw()
    this.transform = pose
    const vertex = new THREE.Vector3()
    for (let i = start; i < this.xyz.length; i += 3) {
      vertex.fromArray(this.xyz, i)
      vertex.z += front(vertex.x, vertex.y)
      vertex.applyMatrix4(pose).toArray(this.xyz, i)
    }
  }

  loft(colour: number, rings: Ring[], segments = 20) {
    const point = new THREE.Vector3()
    const tint = new THREE.Color(colour)
    const repeats = Math.max(1, Math.round(Math.PI * 2 * Math.max(...rings.map(r => r[1])) / .067))
    let length = 0
    let first = 0
    for (const [j, [y, rx, rz, z = 0, x = 0]] of rings.entries()) {
      const start = this.xyz.length / 3
      const pole = rx === 0 && rz === 0
      const prev = rings[j - 1]
      if (prev) length += Math.hypot(y - prev[0], rx - prev[1], z - (prev[3] ?? 0))
      const shade = .87 + .13 * Math.min(1, 3 * j / (rings.length - 1))
      for (let i = 0; i <= (pole ? 0 : segments); ++i) {
        const a = i * 2 * Math.PI / segments
        point.set(x + rx * Math.sin(a), y, z + rz * Math.cos(a)).applyMatrix4(this.transform)
        this.xyz.push(point.x, point.y, point.z)
        this.rgb.push(tint.r * shade, tint.g * shade, tint.b * shade)
        this.uv.push(repeats * i / segments, length / .067)
      }
      if (!pole) this.seams.push([start, start + segments])
      if (prev) {
        const fromPole = start - first === 1
        for (let i = 0; i < segments; ++i) {
          const a = fromPole ? first : first + i, b = pole ? start : start + i
          if (!fromPole) this.faces.push(a, a + 1, b)
          if (!pole) this.faces.push(b, fromPole ? a : a + 1, b + 1)
        }
      }
      first = start
    }
  }

  oval(colour: number, at: Point, radii: Point, rotation = zero, n = 16, taper = 0) {
    const [rx, ry, rz] = radii
    const rings: Ring[] = [[-ry, 0, 0]]
    const count = Math.ceil(n / 2)
    for (let i = 1; i < count; ++i) {
      const a = (i / count - .5) * Math.PI
      const width = Math.cos(a) * (1 + taper * Math.sin(a))
      rings.push([ry * Math.sin(a), rx * width, rz * width])
    }
    rings.push([ry, 0, 0])
    this.pose(at, rotation, () => this.loft(colour, rings, n))
  }

  // Curved thread, trim or piping. Endpoints can tuck inside the fabric.
  cord(colour: number, radius: number, points: Point[], segments = points.length * 2, sides = 6) {
    const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)))
    const tube = new THREE.TubeGeometry(path, segments, radius, sides)
    tube.applyMatrix4(this.transform)
    const position = tube.getAttribute('position')
    const base = this.xyz.length / 3, c = new THREE.Color(colour)
    for (let i = 0; i < position.count; ++i) {
      this.xyz.push(position.getX(i), position.getY(i), position.getZ(i))
      this.rgb.push(c.r, c.g, c.b)
      this.uv.push(i % (sides + 1) / sides, Math.floor(i / (sides + 1)) / segments)
      if (i % (sides + 1) === 0) this.seams.push([base + i, base + i + sides])
    }
    for (const i of tube.getIndex()!.array) this.faces.push(base + i)
    tube.dispose()
  }

  mesh(material: THREE.Material) {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.xyz, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.rgb, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2))
    g.setIndex(this.faces)
    g.computeVertexNormals()
    const normal = g.getAttribute('normal'), sum = new THREE.Vector3(), other = new THREE.Vector3()
    for (const [i, j] of this.seams) {
      sum.fromBufferAttribute(normal, i).add(other.fromBufferAttribute(normal, j)).normalize()
      normal.setXYZ(i, sum.x, sum.y, sum.z)
      normal.setXYZ(j, sum.x, sum.y, sum.z)
    }
    return new THREE.Mesh(g, material)
  }
}

// Share only the immutable render resources. Each placement gets its own transform tree.
export function model(name: string, build: () => THREE.Mesh[]) {
  let template: THREE.Group | undefined
  return () => {
    if (!template) {
      template = new THREE.Group()
      template.name = name
      template.add(...build())
      const bounds = new THREE.Box3().setFromObject(template)
      const centre = bounds.getCenter(new THREE.Vector3())
      for (const part of template.children) {
        part.position.set(-centre.x, -bounds.min.y, -centre.z)
        part.castShadow = part.receiveShadow = true
      }
    }
    return template.clone()
  }
}

export function plush(name: string, sew: (fur: Parts, trim: Parts) => void) {
  return model(name, () => {
    const fur = new Parts(), trim = new Parts()
    sew(fur, trim)
    return [fur.mesh(fleece), trim.mesh(thread)]
  })
}
