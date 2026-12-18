import * as THREE from 'three'
import { model, Parts, type XYZ } from './parts'

const hull = 0x913a2a, red = 0xb8452b, walnut = 0x64392a, oak = 0xd6a972
const gold = 0xe5c280, cream = 0xffe5a6, deck = 0x937763, ink = 0x201b29
const tau = 2 * Math.PI

// Each surface follows the same longitudinal stations, from transom to bow.
function surface(p: Parts, color: number, cols: number, rows: number,
                 at: (u: number, v: number) => XYZ) {
  const shape = new THREE.BufferGeometry()
  const points: number[] = [], indices: number[] = []
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      const k = points.length / 3
      points.push(...at(i / cols, j / rows))
      if (i && j) indices.push(k-cols-2,k-cols-1,k, k,k-1,k-cols-2)
    }
  }
  shape.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
  shape.setIndex(indices)
  shape.computeVertexNormals()
  p.part(shape, color)
}

const width = (z: number) => .070 - .014 * (z/.15)**2 - .045 * Math.max(0, z/.15)**5
const rise = (z: number) => .068 + .027 * THREE.MathUtils.smoothstep(z,.041,.093)
  + .061 * THREE.MathUtils.smoothstep(-z,.044,.104)
const stations = Array.from({length: 25}, (_, i) => i * .0125 - .15)

function hullAndDeck(p: Parts) {
  // Flat waterline so the toy stands unaided, with a flared red bilge.
  surface(p, walnut, 1, 24, (u,v) => {
    const z = .30*v - .15
    return [(2*u-1)*width(z)*.76, 0, z]
  })
  surface(p, red, 1, 24, (u,v) => {
    const z = .30*v - .15
    return [(2*u-1)*width(z),.051,z]
  })
  for (const s of [-1,1]) {
    surface(p,hull,5,24,(u,v) => {
      const z = .30*v - .15
      return [s*width(z)*(.76+.24*Math.sin(u*Math.PI/2)), .051*u, z]
    })
    surface(p,walnut,1,24,(u,v) => {
      const z = .30*v - .15
      return [s*width(z),.051+u*(rise(z)-.051),z]
    })
    p.cord(stations.map(z => [s*width(z),rise(z),z]),.0025,cream,32)
    p.cord(stations.map(z => [s*width(z),.049,z]),.0016,gold,24)
    const end = s*.15
    surface(p,hull,1,5,(u,v) => [
      (2*u-1)*width(end)*(.76+.24*Math.sin(v*Math.PI/2)), .051*v, end,
    ])
    p.box([0,(rise(end)+.051)/2,end],[2*width(end),rise(end)-.051,.004],walnut,.001)
    p.box([0,rise(end),end],[2*width(end)+.004,.004,.005],cream,.0018)
    for (const z of [-.129,-.104,.083,.106,.129]) {
      const y = z < 0 ? .085 : .069
      const x = s * (width(z)+.0008)
      const arch: XYZ[] = [[x,y-.012,z-.008],[x,y+.006,z-.008],[x,y+.012,z],
        [x,y+.006,z+.008],[x,y-.012,z+.008]]
      // Wrap the arched trim around the curved sides.
      for (const point of arch) point[0] = s*(width(point[2])+.0015)
      surface(p,ink,4,1,(u,v) => {
        const d = z+(u-.5)*.016
        return [s*(width(d)+.001),y-.012+v*(.018+.006*Math.sin(u*Math.PI)),d]
      })
      p.cord(arch,.0018,gold,12)
    }
    const scroll: XYZ[] = []
    for(let i=0;i<=18;i++) {
      const a = i*.49, r = .011-.00051*i, z = .059+r*Math.cos(a)
      scroll.push([s*(width(z)+.0015),.056+r*Math.sin(a),z])
    }
    p.cord(scroll,.0014,gold,22)
  }

  for (const [start,end,y] of [[-.15,-.072,.108],[.075,.15,.083]]) {
    surface(p,deck,1,12,(u,v) => {
      const z = start+(end-start)*v
      return [(2*u-1)*width(z),y,z]
    })
    const edge = start<0 ? end : start
    p.box([0,y-.003,edge],[2*width(edge),.006,.004],oak,.001)
    for (const s of [-1,1]) p.bar([s*.048,.051,edge],[s*.048,y,edge],.0038,walnut)
  }
  for (let i=-4;i<=4;i++) {
    const x = i*.011
    p.box([x,.0512,0],[.0008,.0004,.16],hull)
    p.box([x,.1082,-.111],[.0007,.0004,.076],0x765c4a)
    p.box([x,.0832,.1],[.0007,.0004,.048],0x775d4c)
  }
  // Tall pale stern board, with a six-pane window and gilded side scrolls.
  p.box([0,.135,-.15],[.115,.052,.005],gold,.002)
  for (const s of [-1,1]) {
    p.box([s*.057,.135,-.128],[.004,.052,.047],gold,.0015,[.08,0,0])
    for (let i=0;i<3;i++) {
      p.box([i*.013-.013,.137+s*.006,-.15],[.010,.009,.0058],cream,.0016)
    }
  }
  p.bar([0,.108,-.09],[0,.137,-.09],.004,walnut)
  p.part(new THREE.TorusGeometry(.016,.0021,6,18),red,[0,.135,-.084])
  for(let i=0;i<8;i++) {
    p.bar([0,.135,-.084],[.022*Math.cos(i*tau/8),.135+.022*Math.sin(i*tau/8),-.084],.0017,red)
  }
  p.bar([0,.135,-.096],[0,.135,-.078],.004,gold)
}

function rigging(p: Parts) {
  p.bar([0,.05,-.008],[0,.318,-.008],.0068,oak,.0055,18)
  p.bar([-.098,.263,-.016],[.098,.263,-.016],.0035,oak)
  // A loose triangular cloth panel. The sewn edge follows the same folds.
  function sail(u: number, v: number): XYZ {
    const x = (u-.5)*(.18-.085*v) - .04*v
    return [x,.263-(.152-.063*u)*v, -.016-.024*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)
      +.004*v*Math.cos(5*Math.PI*u)]
  }
  surface(p,0x201e30,18,14,sail)
  for (const s of [0,1]) {
    p.cord(Array.from({length:11},(_,i)=>sail(s,i/10)),.0018,ink)
    p.cord([sail(s,1),[(s-.5)*.111,.088,-.029],[(s-.5)*.125,.055,-.05]],.0009,ink)
  }
  p.cord(Array.from({length:15},(_,i)=>sail(i/14,1)),.0019,ink,18)
  // The rope ladder leans away from the mast.
  for (const s of [-1,1]) p.bar([s*.015,.056,.042],[s*.009,.274,.001],.0011,ink)
  for(let i=0;i<11;i++) {
    const t = i/11, y = .066+.216*t, z = .04-.041*t, r = .019-.006*t
    p.bar([-r,y,z],[r,y+.002*Math.sin(i),z],.0019,oak,.0019,8)
  }
  p.bar([0,.073,.099],[0,.105,.216],.0056,oak,.004)
  surface(p,ink,8,5,(u,v)=>[.011*Math.sin(Math.PI*u)*v,.092+.012*u-(.004+.04*u)*v,.147+.061*u])
  // Small skull and crossed bones on the short bow flag.
  p.bar([-.009,.082,.107],[-.009,.139,.107],.0016,oak)
  p.box([.009,.122,.107],[.036,.026,.0015],ink,.0006)
  for (const s of [-1,1]) {
    const z = .107+s*.001
    p.oval([.009,.126,z],[.006,.005,.0007],0xfff4df)
    for (const k of [-1,1]) {
      p.oval([.009+k*.002,.126,z+s*.0006],[.0013,.0015,.0005],ink)
      p.bar([.009+k*.009,.119,z],[.009-k*.009,.112,z],.00085,0xfff4df,.00085,6)
    }
  }
}

export const pirateShip = model(() => {
  const p = new Parts()
  hullAndDeck(p)
  rigging(p)
  const ship = p.mesh(new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: .68, side: THREE.DoubleSide,
  }))
  return new THREE.Group().add(ship)
})
