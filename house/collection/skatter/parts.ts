import * as THREE from 'three'

export type Point = [number, number, number]
export const turn = 2 * Math.PI
const origin: Point = [0, 0, 0]
const up = new THREE.Vector3(0, 1, 0)
const cube = new THREE.BoxGeometry()
// A rounded prism only needs three tangent points per corner for small details.
// Share the triangles across sizes and interpolate the face normals over the rim.
function bevelTemplate() {
  const normals: number[] = [], faces: number[] = []
  const at = (corner: number, axis: number) => 3*corner + axis
  const signs = (i: number) => [i&1 ? 1 : -1, i&2 ? 1 : -1, i&4 ? 1 : -1]
  function quad(a: number,b: number,c: number,d: number) {
    faces.push(a,b,c,a,c,d)
  }
  for (let i=0; i<8; i++) {
    const [x,y,z] = signs(i)
    normals.push(x,0,0, 0,y,0, 0,0,z)
    const d = x*y*z
    faces.push(at(i,0),at(i,d>0?1:2),at(i,d>0?2:1))
    for (let axis=0; axis<3; axis++) {
      if (i & (1<<axis)) continue
      const next = i | (1<<axis)
      const a=(axis+(d<0?1:2))%3, b=(axis+(d<0?2:1))%3
      quad(at(i,a),at(i,b),at(next,b),at(next,a))
    }
  }
  for (let axis=0; axis<3; axis++) {
    const j=1<<((axis+1)%3), k=1<<((axis+2)%3), i=1<<axis
    quad(at(i,axis),at(i+j,axis),at(7,axis),at(i+k,axis))
    quad(at(0,axis),at(k,axis),at(j+k,axis),at(j,axis))
  }
  const g = new THREE.BufferGeometry()
  g.setIndex(faces)
  g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3))
  g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(72),3))
  return g
}
const rim = bevelTemplate()
const bevel = new THREE.BoxGeometry(2, 2, 2, 3, 3, 3)
const fleck = new THREE.IcosahedronGeometry(1)
const sphere = new THREE.SphereGeometry(1, 10, 7)
const pebble = new THREE.SphereGeometry(1, 20, 12)
// Pegs and portholes sit flush on a solid surface, so omit their hidden caps.
const stud = new THREE.CylinderGeometry(1,1,1,6)
const side = stud.getIndex()!
stud.setIndex(Array.from(side.array).slice(0,stud.groups[2].start))
const rods = new Map<number, THREE.CylinderGeometry>()
const finishes = {
  satin: new THREE.MeshStandardMaterial({vertexColors: true, roughness: .47}),
  soft: new THREE.MeshStandardMaterial({vertexColors: true, roughness: .78}),
  metal: new THREE.MeshStandardMaterial({vertexColors: true, roughness: .32, metalness: .42}),
}
type Finish = keyof typeof finishes

/** Dimensions of small details are drawn in mm. Vertices and pivots in Three are metres. */
export function pivot(parent: THREE.Group, name: string, ...xyz: Point) {
  const group = new THREE.Group()
  group.name = name
  group.position.set(...xyz).multiplyScalar(.001)
  parent.add(group)
  return group
}

/** Share the finished geometry, never the pose or scene parent. */
export function model(name: string, draw: (root: THREE.Group) => void) {
  let template: THREE.Group | undefined
  return () => {
    if (!template) {
      template = new THREE.Group()
      template.name = name
      draw(template)
    }
    return template.clone()
  }
}

function pose(at: Point, rotation: Point | THREE.Quaternion, scale: Point) {
  const q = rotation instanceof THREE.Quaternion ? rotation :
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation))
  return new THREE.Matrix4().compose(new THREE.Vector3(...at), q, new THREE.Vector3(...scale))
}

/** A single indexed mesh per rigid part. Paint stays on the vertices. */
export class Part {
  private positions: number[] = []
  private normals: number[] = []
  private colors: number[] = []
  private faces: number[] = []
  private local = new THREE.Matrix4()

  at(at: Point, rotation: Point, draw: () => void) {
    const prior = this.local
    this.local = prior.clone().multiply(pose(at, rotation, [1,1,1]))
    draw()
    this.local = prior
  }

  shape(color: number, geometry: THREE.BufferGeometry, at: Point = origin,
        rotation: Point | THREE.Quaternion = origin, scale: Point = [1,1,1]) {
    const transform = this.local.clone().multiply(pose(at, rotation, scale))
    const normals = new THREE.Matrix3().getNormalMatrix(transform)
    const p = geometry.getAttribute('position'), n = geometry.getAttribute('normal')
    const base = this.positions.length / 3
    const v = new THREE.Vector3(), paint = new THREE.Color(color)
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(transform)
      this.positions.push(v.x*.001, v.y*.001, v.z*.001)
      v.fromBufferAttribute(n, i).applyNormalMatrix(normals)
      this.normals.push(v.x, v.y, v.z)
      this.colors.push(paint.r, paint.g, paint.b)
    }
    const index = geometry.index
    for (let i = 0; i < (index?.count ?? p.count); i++) this.faces.push(base + (index ? index.getX(i) : i))
  }

  box(c: number, at: Point, size: Point, radius = 0, rotation: Point = origin) {
    if (!radius) return this.shape(c, cube, at, rotation, size)
    const r = Math.min(radius, Math.min(...size)*.495)
    if (r <= 3.5) {
      // shape() copies each vertex into this part before the template is reused.
      const p = rim.attributes.position, n = rim.attributes.normal
      for (let j=0; j<p.count; j++) {
        const i = Math.floor(j/3)
        p.setXYZ(j,(i&1?1:-1)*(size[0]/2-r)+n.getX(j)*r,
          (i&2?1:-1)*(size[1]/2-r)+n.getY(j)*r,
          (i&4?1:-1)*(size[2]/2-r)+n.getZ(j)*r)
      }
      return this.shape(c, rim, at, rotation)
    }
    const g = bevel.clone(), p = g.attributes.position, n = g.attributes.normal
    const v = new THREE.Vector3(), normal = new THREE.Vector3()
    const core = new THREE.Vector3(...size).multiplyScalar(.5).addScalar(-r)
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
      normal.copy(v).round().normalize()
      v.set(Math.sign(v.x), Math.sign(v.y), Math.sign(v.z)).multiply(core).addScaledVector(normal, r)
      p.setXYZ(i, v.x, v.y, v.z)
      n.setXYZ(i, normal.x, normal.y, normal.z)
    }
    this.shape(c, g, at, rotation)
  }

  oval(c: number, at: Point, radii: Point, rotation: Point = origin) {
    this.shape(c, Math.max(...radii)<=3 ? fleck : Math.max(...radii)>30 ? pebble : sphere, at, rotation, radii)
  }

  rod(c: number, a: Point, b: Point, r: number, sides = 8, end = r) {
    const start = new THREE.Vector3(...a), delta = new THREE.Vector3(...b).sub(start)
    const h = delta.length(), mid = start.addScaledVector(delta, .5)
    if(r===end && r<2.5 && sides<=7 && h<=1.7) {
      return this.shape(c, stud, [mid.x,mid.y,mid.z], new THREE.Quaternion().setFromUnitVectors(up,delta.normalize()), [r,h,r])
    }
    if (!rods.has(sides)) rods.set(sides, new THREE.CylinderGeometry(1,1,1,sides))
    const g = end === r ? rods.get(sides)! : new THREE.CylinderGeometry(end/r,1,1,sides)
    this.shape(c, g, [mid.x,mid.y,mid.z], new THREE.Quaternion().setFromUnitVectors(up,delta.normalize()), [r,h,r])
  }

  ring(c: number, at: Point, radius: number, gauge: number, rotation: Point = origin,
       scale: Point = [1,1,1], segments = 18) {
    this.shape(c, new THREE.TorusGeometry(radius, gauge, 6, segments), at, rotation, scale)
  }

  cord(c: number, points: Point[], radius: number, segments = points.length*2) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)))
    this.shape(c, new THREE.TubeGeometry(curve, segments, radius, 5))
  }

  plate(c: number, outline: [number,number][], z: number, thickness: number, bevelSize = 0) {
    const face = new THREE.Shape(outline.map(([x,y]) => new THREE.Vector2(x,y)))
    this.shape(c, new THREE.ExtrudeGeometry(face, {
      depth: thickness, bevelEnabled: bevelSize > 0, bevelSegments: 1, bevelSize, bevelThickness: bevelSize,
    }), [0,0,z])
  }

  /** Closed stack of horizontal contours. Ring order goes from +X toward +Z. */
  loft(c: number, rows: number, sides: number, sample: (i: number, j: number) => Point) {
    const p: number[] = [], faces: number[] = []
    for (let i=0; i<rows; i++) {
      for (let j=0; j<sides; j++) {
        p.push(...sample(i,j))
        if (i === 0) continue
        const a=(i-1)*sides+j, b=(i-1)*sides+(j+1)%sides
        faces.push(a,a+sides,b, b,a+sides,b+sides)
      }
    }
    for (const row of [0, rows-1]) {
      const start = row*sides, cap = p.length/3
      const centre = new THREE.Vector3()
      for (let i=0; i<sides; i++) centre.add(new THREE.Vector3().fromArray(p,(start+i)*3))
      centre.divideScalar(sides)
      p.push(centre.x,centre.y,centre.z)
      for (let i=0; i<sides; i++) {
        const a=start+i, b=start+(i+1)%sides
        if (row) faces.push(cap,b,a)
        else faces.push(cap,a,b)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
    g.setIndex(faces)
    g.computeVertexNormals()
    this.shape(c,g)
  }

  add(parent: THREE.Group, name: string, finish: Finish = 'satin') {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.positions,3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals,3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.colors,3))
    g.setIndex(this.faces)
    const mesh = new THREE.Mesh(g, finishes[finish])
    mesh.name = name
    parent.add(mesh)
    return mesh
  }
}
