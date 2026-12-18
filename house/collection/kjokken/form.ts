import * as THREE from 'three'
import type { HouseItem } from '../catalog'
import type { Zone } from './layout'

export type Point = [number, number, number]
type Profile = [radius: number, height: number][]
type Paint = (p: Form) => void
export const sink = Math.PI / 2, hob = -sink
export const cream = 0xfff2d7, bone = 0xfffaf1, ink = 0x282538, cocoa = 0x743827
export const gold = 0xe9b25c, ochre = 0xffc441, copper = 0xc47147, steel = 0xaebdc7
export const blue = 0x334c84, sage = 0x7eb69b, coral = 0xef523c, wood = 0xe7b47a
export const plum = 0x842e4e, rose = 0xe78a91, teal = 0x327879, mint = 0xc5dfcf
const tau = 2 * Math.PI
const finish = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, metalness: .08 })

/** Metres, +Z facing the user. Join coloured surfaces into one indexed mesh.
 * A little painted bounce light and a dark foot keep edges legible in cupboards. */
export class Form {
  private positions: number[] = []
  private colors: number[] = []
  private indices: number[] = []
  private matrix = new THREE.Matrix4()
  private point = new THREE.Vector3()
  private color = new THREE.Color()

  place(x: number, y: number, z: number, draw: Paint, rotation: Point = [0,0,0], scale: Point = [1,1,1]) {
    const previous = this.matrix
    const relative = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rotation))
    relative.scale(new THREE.Vector3(...scale)).setPosition(x,y,z)
    this.matrix = previous.clone().multiply(relative)
    draw(this)
    this.matrix = previous
  }

  private vertex(x: number, y: number, z: number, light: number) {
    const c = this.color
    const v = this.point.set(x,y,z).applyMatrix4(this.matrix)
    this.positions.push(v.x,v.y,v.z)
    this.colors.push(c.r*light,c.g*light,c.b*(.972*light+.028))
  }

  // Collapse each pole to a single vertex. This avoids degenerate triangles
  // and keeps small rounded labels inexpensive when filling a whole drawer.
  private skin(n: number, rows: number, vertex: (i: number, j: number) => void,
               pole: (row: number) => boolean = () => false) {
    let previous = 0, previousPole = false
    for (let j=0; j<rows; j++) {
      const current = this.positions.length/3, currentPole = pole(j)
      for (let i=0; i<(currentPole ? 1 : n); i++) vertex(i,j)
      if (j>0) for (let i=0; i<n; i++) {
        const next = (i+1)%n
        if (!previousPole) this.indices.push(previous+i,previous+next,currentPole ? current : current+i)
        if (!currentPole) this.indices.push(previousPole ? previous : previous+next,current+next,current+i)
      }
      previous = current
      previousPole = currentPole
    }
  }

  turn(c: number, x: number, y: number, z: number, profile: Profile, n=16, depth=1) {
    this.color.setHex(c)
    const h = Math.max(.0001,...profile.map(row=>row[1]))
    this.skin(n,profile.length,(i,j)=>{
      const [r,t] = profile[j], a = i*tau/n
      this.vertex(x+r*Math.sin(a),y+t,z+r*depth*Math.cos(a),.78+.22*t/h+.046*Math.cos(a+.7))
    },j=>profile[j][0]<1e-9)
  }

  tin(c: number, x: number, y: number, z: number, r: number, h: number, n=16, depth=1) {
    const b = Math.min(.002,r*.14,h*.21)
    this.turn(c,x,y,z,[[0,0],[r-b,0],[r,b],[r,h-b],[r-b,h],[0,h]],n,depth)
  }

  ball(c: number,x: number,y: number,z: number,rx: number,ry=rx,rz=rx,n=12) {
    const rows = Math.max(4,Math.ceil(n/2))
    this.turn(c,x,y-ry,z,Array.from({length:rows+1},(_,i)=>{
      const a = i*Math.PI/rows
      return [rx*Math.sin(a),ry*(1-Math.cos(a))]
    }),n,rz/rx)
  }

  /** Rounded rectangle with rolled top and bottom edges. y is its bottom. */
  slab(c: number,x: number,y: number,z: number,w: number,h: number,d: number,r=.003) {
    this.color.setHex(c)
    r = Math.min(r,w*.48,d*.48)
    const b = Math.min(r*.8,h*.32), m = r>.005 ? 4 : 3
    const levels = [[0,0,.72],[r-b,0,.74],[r,b,.89],[r,h-b,1],[r-b,h,1.04],[0,h,1.03]]
    this.skin(4*m,levels.length,(i,j)=>{
      const [radius,t,l] = levels[j], k = Math.floor(i/m)
      const a = (k+i%m/(m-1))*Math.PI/2
      const u = (k<2?1:-1)*(w/2-r)+radius*Math.sin(a)
      const v = (k===0||k===3?1:-1)*(d/2-r)+radius*Math.cos(a)
      this.vertex(x+(j===0||j===5?0:u),y+t,z+(j===0||j===5?0:v),l)
    },j=>j===0||j===5)
  }

  cord(c: number,r: number,path: Point[],closed=false,sides=6) {
    const points = path.map(v=>new THREE.Vector3(...v))
    const curve = points.length===2 ? new THREE.LineCurve3(points[0],points[1])
      : new THREE.CatmullRomCurve3(points,closed)
    const steps = points.length===2 ? 1 : Math.max(8,points.length*2)
    const frames = curve.computeFrenetFrames(steps,closed)
    const centres = curve.getSpacedPoints(steps)
    this.color.setHex(c)
    this.skin(sides,steps+1,(i,j)=>{
      const a = i*tau/sides, centre = centres[j], u = frames.normals[j], v = frames.binormals[j]
      const p = r*Math.cos(a), q = r*Math.sin(a)
      this.vertex(centre.x+p*u.x+q*v.x,centre.y+p*u.y+q*v.y,centre.z+p*u.z+q*v.z,.92+.08*Math.cos(a))
    })
  }

  loop(c: number,x: number,y: number,z: number,rx: number,rz: number,r: number,n=12) {
    this.cord(c,r,Array.from({length:n},(_,i)=>[x+rx*Math.sin(i*tau/n),y,z+rz*Math.cos(i*tau/n)]),true)
  }

  mesh() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.positions,3))
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.colors,3))
    g.setIndex(this.indices)
    g.computeVertexNormals()
    g.computeBoundingBox()
    return new THREE.Mesh(g,finish)
  }
}

export function prop(zone: Zone,id: string,label: string,x: number,d: number,
                     y: number,yaw: number,draw: Paint): HouseItem & {zone: Zone} {
  let template: THREE.Mesh | undefined
  return {
    id:'kjokken-'+id, label, at:[x,y,-d], yaw, zone,
    make() {
      // Geometry is lazy and immutable. A replay gets a separate transform tree.
      if (!template) {
        const p = new Form()
        draw(p)
        template = p.mesh()
        const b = template.geometry.boundingBox!
        template.geometry.translate(-(b.max.x+b.min.x)/2,-b.min.y,-(b.max.z+b.min.z)/2)
        template.name = label
      }
      const group = new THREE.Group()
      group.name = 'kjokken-'+id
      group.add(template.clone())
      return group
    },
  }
}
