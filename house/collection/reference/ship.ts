import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { beam, boarding, deckHeight, masts, mastHeights, railRuns, railTop } from './ship-layout'

// Coordinates are local to the cradle. The bow points along +X.
type XYZ = [number, number, number]

// Batch the hundreds of little pieces by finish, without expanding indexed
// spheres and cylinders, and keep the paint on the vertices.
class Paint {
  positions: number[] = []
  normals: number[] = []
  colors: number[] = []
  indices: number[] = []
  add(g: T.BufferGeometry, c: number) {
    const color = new T.Color(c)
    const start = this.positions.length / 3
    const { position: p, normal: n } = g.attributes
    for (let i = 0; i < p.count; i++) {
      this.positions.push(p.getX(i), p.getY(i), p.getZ(i))
      this.normals.push(n.getX(i), n.getY(i), n.getZ(i))
      this.colors.push(color.r, color.g, color.b)
    }
    const index = g.index
    for (let i = 0; i < (index?.count ?? p.count); i++)
      this.indices.push(start + (index ? index.getX(i) : i))
  }
  geometry() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    g.setIndex(this.indices)
    return g.scale(.001, .001, .001)
  }
  mesh(material: T.Material) {
    return new T.Mesh(this.geometry(), material)
  }
}

const black = 0x191929, navy = 0x292b40, slate = 0x42475c, iron = 0x87909b
const brass = 0xe5a858, brown = 0x7d4531, teak = 0xb26c3d, cocoa = 0x482a28
const red = 0xdc4538, mint = 0x80c6b1, cream = 0xffedd1, light = 0xffdf83, blue = 0x00889c
const pi = Math.PI, { sin, cos } = Math
const seatDepth = .5

function buildShip() {
  const shell = new Paint(), canvas = new Paint(), lantern = new Paint()
  const helm = new Paint(), lid = new Paint(), treasure = new Paint(), flag = new Paint()
  const shutters = new Paint(), barrels = new Paint(), ports: T.Matrix4[] = []
  const vec = (v: XYZ) => new T.Vector3(...v)
  function box(c: number, at: XYZ, size: XYZ, bevel = 0, turn = 0, batch = shell) {
    const g = bevel ? new RoundedBoxGeometry(...size, 1, bevel) : new T.BoxGeometry(...size)
    batch.add(g.rotateZ(turn).translate(...at), c)
  }
  function ellipse(c: number, at: XYZ, radii: XYZ, batch = shell) {
    batch.add(new T.SphereGeometry(1, 14, 9).scale(...radii).translate(...at), c)
  }
  function bar(c: number, a: XYZ, b: XYZ, r: number, r2 = r, batch = shell) {
    const p = vec(a), q = vec(b), delta = q.clone().sub(p)
    const g = new T.CylinderGeometry(r2, r, delta.length(), r < 1.6 ? 5 : r < 4 ? 9 : 16)
    const mid = p.lerp(q,.5)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0), delta.normalize()))
    batch.add(g.translate(mid.x,mid.y,mid.z), c)
  }
  function line(c: number, points: XYZ[], r: number) {
    for (let i=1; i<points.length; i++) bar(c,points[i-1],points[i],r)
  }
  function sheet(c: number, steps: number, rows: number, fn: (u:number,v:number) => XYZ, batch = canvas) {
    const xyz:number[] = [], tris:number[] = []
    for (let j=0; j<=rows; j++) for (let i=0; i<=steps; i++) {
      const a=xyz.length/3
      xyz.push(...fn(i/steps,j/rows))
      if(i && j) tris.push(a-steps-2,a-steps-1,a, a-steps-2,a,a-1)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setIndex(tris)
    g.computeVertexNormals()
    batch.add(g,c)
  }

  // Cradle, tapered clinker hull and stepped dark-stained deck.
  for (const x of [-191,107]) {
    box(teak,[x,10,0],[19,20,156],2)
    for(const s of [-1,1]) box(brown,[x,29,s*38],[18,50,16],1.6)
  }
  const strake = (u:number, h:number, s:number, extra=0):XYZ => {
    const x = -288-41*h+(421+130*h)*u
    const width = beam(x)*(.25+.75*(1-(1-h)**3))
    return [x,24+(deckHeight-24)*h,s*(width+extra)]
  }
  // The moving ports share two draws. Each hinge points outboard along
  // its local +Z, including the ones on the narrowing bow.
  box(navy,[0,-15,0],[30,30,4],1,0,shutters)
  box(black,[0,-14,2],[26,24,1.5],.7,0,shutters)
  box(iron,[0,-28,2],[18,3,3],.7,0,shutters)
  bar(iron,[0,-16,-46],[0,-16,-6],9,6,barrels)
  bar(slate,[0,-16,-8],[0,-16,-4],7,7,barrels)
  bar(black,[0,-16,-5],[0,-16,-3.7],4,4,barrels)
  for (const s of [-1,1]) {
    for(let j=0;j<9;j++) {
      sheet(j%3===1?navy:black,24,3,(u,v)=>strake(u,(j+v)/9,s,1.5*(1-v)),shell)
    }
    for(const h of [.22,.46,.55,.89,.98]) {
      line(h===.46?slate:navy,Array.from({length:19},(_,i)=>strake(i/18,h,s,1)),2)
    }
    // Recess the backing below the plank tops so it only shows in the seams.
    sheet(brown,28,1,(u,v)=>{const [x,,z]=strake(u,1,s);return [x,deckHeight-1,z*v]},shell)
    for(const u of [0,1]) sheet(navy,2,12,(q,v)=>{
      const [x,y,z]=strake(u,v,s)
      return [x,y,z*q]
    },shell)
    for(let j=0;j<11;j++) {
      const x=-272+j*41
      if (j===6) continue
      const z=s*beam(x)
      box(slate,[x,112,z],[33,33,6],1.7)
      box(black,[x,112,z+s*3],[29,28,4],1)
      if (j%3===1 || j===8) {
        ports.push(new T.Matrix4().makeRotationY(s<0?pi:0).setPosition(x*.001,.128,(z+s*7)*.001))
      }
      bar(iron,[x-12,128,z+s*7],[x+12,128,z+s*7],2)
      box(iron,[x,96,z+s*4],[20,3,4])
    }
    if (s > 0) for(let j=0;j<7;j++) bar(iron,[-37,80+j*12,s*84],[-15,80+j*12,s*84],2.7)
  }
  for (const {side,from,to} of railRuns) {
    const railing:XYZ[]=[]
    const count=Math.ceil((to-from)/22)
    for(let i=0;i<=count;i++) {
      const x=from+(to-from)*i/count, z=side*(beam(x)-2)
      const h=railTop(x)
      bar(navy,[x,149,z],[x,h,z],2.7)
      bar(i%5?slate:brass,[x,h,z],[x,h+3,z],3.1)
      railing.push([x,h,z])
    }
    line(black,railing,3.7)
  }
  // A real boarding ladder runs from the top shelf to the break in the rail.
  const { x: ladderX, rungZ, firstRung, spacing, rungCount } = boarding
  for (const s of [-1,1]) {
    const x=ladderX+s*20
    line(brass,[[x,0,rungZ],[x,deckHeight-6,rungZ],
      [x,deckHeight+15,rungZ],[x,deckHeight+21,-83],[x,deckHeight+11,-73]],2.3)
  }
  for (let i=0;i<rungCount;i++) {
    const y=firstRung+i*spacing
    box(teak,[ladderX,y,rungZ],[43,4,5],0.65)
  }
  for(let i=-8;i<=8;i++) {
    const end=215-.007*(8*i)**2
    box(i%3?brown:teak,[(end-285)/2,deckHeight-2,8*i],[end+285,4,7.65],.35)
  }
  for (let i=0;i<24;i++) for(const z of [-60,60]) {
    const x=-205+i*15
    bar(cocoa,[x,deckHeight-seatDepth,z],[x,153,z],2.6)
  }

  // The stern has a table with two candles, a cup and folded chart inside.
  box(navy,[-273,152,0],[131,24,140],4)
  box(brown,[-281,165,0],[106,4,125],1)
  box(cocoa,[-296,178,0],[26,6,87],1)
  box(cream,[-296,182,21],[21,2,19],.7)
  bar(brass,[-296,181,-4],[-296,194,-4],2,5)
  for(const s of [-1,1]){
    bar(cream,[-296,181,s*33],[-296,195,s*33],2.4)
    ellipse(light,[-296,198,s*33],[2,4,2],lantern)
    box(black,[-283,180,s*69],[119,49,9],2)
    box(slate,[-284,204,s*68],[122,15,19],6)
    for(let j=0;j<3;j++) {
      const x=-321+35*j
      box(brass,[x,181,s*74],[28,32,3],1)
      box(black,[x,181,s*76],[26,30,3],1)
      lantern.add(new RoundedBoxGeometry(20,24,2,2,1).translate(x,181,s*78),light)
      bar(cocoa,[x,167,s*79],[x,194,s*79],1.5)
      bar(cocoa,[x-11,183,s*79],[x+11,183,s*79],1.5)
    }
    for(const x of [-320,-278,-236]) bar(black,[x,203,s*66],[x,227,s*66],2.5)
    bar(slate,[-333,227,s*66],[-222,227,s*66],3)
  }
  box(brown,[-269,197,0],[102,8,124],2)
  box(black,[-339,181,0],[7,45,141],2)
  for (const z of [-50,-25,0,25,50]) {
    lantern.add(new RoundedBoxGeometry(2,22,19,1,1).translate(-343,181,z),0xffb550)
    bar(cocoa,[-345,169,z],[-345,193,z],1.4)
  }
  box(black,[-324,70,0],[15,94,9],3,-.12)
  for(const z of [-55,0,55]) {
    bar(black,[-320,199,z],[-348,236,z],2.8)
    ellipse(light,[-348,243,z],[8,13,8],lantern)
    bar(black,[-348,229,z],[-348,234,z],5,10)
    bar(slate,[-348,252,z],[-348,260,z],11,3)
    for(const s of [-1,1]) bar(brass,[-348,232,z+s*7],[-348,254,z+s*7],1)
  }
  // Wheel and the tiny brick-red lifeboat between the masts.
  bar(teak,[-181,deckHeight-seatDepth,0],[-181,192,0],4)
  bar(cocoa,[-185,192,0],[-173,192,0],4)
  helm.add(new T.TorusGeometry(19,2.4,7,26).rotateY(pi/2),brown)
  for(let i=0;i<8;i++) {
    const y=cos(i*pi/4), z=sin(i*pi/4)
    bar(teak,[0,0,0],[0,25*y,25*z],1.5,1.9,helm)
    ellipse(i?teak:brass,[0,25*y,25*z],[2.2,2.2,2.2],helm)
  }
  bar(brass,[-4,0,0],[4,0,0],5,5,helm)
  bar(cocoa,[-5,0,0],[5,0,0],2.3,2.3,helm)
  box(cocoa,[6,156-seatDepth/2,0],[130,10+seatDepth,55],3)
  for(const s of [-1,1]) box(red,[6,169,28*s],[130,19,7],2)
  for(const x of [-55,-24,6,36,67]) box(x===-55||x===67?red:teak,[x,172,0],[9,10,52],1)

  // A little treasure chest fits between two thwarts. The lid opens away from
  // the helm, so the player approaching from the stern can see inside.
  box(brown,[-9,169,0],[19,16,36],1.3)
  box(cocoa,[-9,176.7,0],[16,1,33],.4)
  box(teak,[-9,2,0],[19,5,36],2,0,lid)
  for(const z of [-12,12]) {
    box(brass,[-9,169,z],[19.8,16,3],.6)
    box(brass,[-9,2,z],[19.8,5.8,3],2,0,lid)
    bar(brass,[0,177,z-2],[0,177,z+2],1.2)
  }
  box(brass,[-19,0,0],[2,7,5],.6,0,lid)
  box(black,[-20,0,0],[.4,2,1],0,0,lid)
  for(let i=0;i<5;i++){
    const x=i%2?-6.4:-11.6, z=i*6-12
    bar(light,[x,176,z],[x,177.65,z],3.8)
    bar(brass,[x,177.6,z],[x,178,z],2.6)
  }
  // Facets stay legible at mouse scale, even under the dark sails.
  for(let i=0;i<8;i++) {
    const facet=[0x13a9a8,0x33facf,0x098284,0xc7fff4][i%4]
    sheet(facet,1,1,(u,v)=>{
      const a=(i+u)*pi/4, r=6-3*v
      return [r*cos(a),2+3*v,r*sin(a)]
    },treasure)
    sheet(i%2?0x22d5ad:0x047a85,1,1,(u,v)=>{
      const a=(i+u)*pi/4
      return [6*v*cos(a),-5+7*v,6*v*sin(a)]
    },treasure)
  }
  bar(0xbffff0,[0,4.9,0],[0,5,0],3,3,treasure)

  // Mint winged figurehead and the anchor on the bow chain.
  bar(black,[150,161,0],[374,240,0],6.5,3)
  bar(brass,[362,236,0],[375,240,0],3.8)
  bar(mint,[205,122,0],[240,157,0],11,7)
  ellipse(mint,[247,163,0],[10,10,10])
  for(const s of [-1,1]) {
    for(let j=0;j<4;j++) ellipse(mint,[241-j*4,145-j*4,s*(9+3*j)],[8,14-j,5])
    bar(mint,[230,149,s*5],[215,159,s*14],3)
    line(slate,[[161,175,s*66],[190,129,s*78],[181,91,s*82]],1.5)
    for(let i=0;i<6;i++) shell.add(new T.TorusGeometry(3.3,.9,5,10)
      .rotateY(i%2?pi/2:0).translate(190-i*1.5,127-i*6.5,s*82),iron)
    bar(iron,[181,92,s*82],[157,49,s*82],3)
    line(iron,[[132,52,s*82],[146,48,s*82],[157,49,s*82],[170,59,s*82],[173,71,s*82]],2.8)
    bar(iron,[162,90,s*82],[191,75,s*82],2.4)
  }

  // Wind-braced yards, gently billowing sailcloth, ratlines and stays.
  function sail(x:number,bottom:number,top:number,half:number) {
    const cloth=(u:number,v:number):XYZ=>{
      const a=(u-.5)*half*2*(1-.14*v)
      const belly=31*sin(v*pi)*(.7+.3*sin(u*pi))+1.8*sin(u*9*pi)*sin(v*pi)
      return [x+9+belly+.54*a,bottom+(top-bottom)*v+8*sin(pi*u)*(1-v),.79*a]
    }
    sheet(0x242437,24,11,cloth)
    for(const u of [0,1]) line(slate,Array.from({length:9},(_,i)=>cloth(u,i/8)),1)
    line(navy,Array.from({length:10},(_,i)=>cloth(i/9,0)),1.4)
    bar(black,cloth(-.045,1),cloth(1.045,1),3.6)
    for(const u of [.02,.31,.68,.98]) {
      ellipse(iron,cloth(u,1),[3.9,3.9,3.9])
      if (u===.02||u===.98) bar(black,cloth(u,1),[x,top+36,0],.86)
    }
  }
  for (const [i,x] of masts.entries()) {
    const height=mastHeights[i], nest=[310,397,374][i]
    bar(black,[x,150,0],[x,height,0],8.7,3)
    for (let j=0;j<4;j++) bar(slate,[x,nest-60+j*29,0],[x,nest-56+j*29,0],9)
    bar(navy,[x,nest-17,0],[x,nest,0],12,26)
    bar(slate,[x,nest-4,0],[x,nest,0],30)
    for (const s of [-1,1]) {
      const bottom=i===0?209:175, z=i===0?64:78
      for(const dx of [-31,0,31]) bar(black,[x+dx,bottom,s*z],[x+dx*.35,nest,s*13],1.1)
      for(let j=1;j<10;j++) {
        const t=j/10, h=bottom+(nest-bottom)*t, side=s*(z+(13-z)*t), w=31-20*t
        bar(navy,[x-w,h,side],[x+w,h,side],.91)
      }
    }
    if(i) {
      // Keep the cloth clear of the player's eyes when standing in the boat.
      sail(x,262,nest-24,105)
      sail(x,nest+12,height-51,84)
    } else {
      sail(x,266,422,82)
      sheet(navy,12,8,(u,v)=>[x-12-100*u,275+u*9+111*(1-u)*v,10*sin(u*pi)])
    }
    if(i<2) bar(black,[x,height-8,0],[masts[i+1],mastHeights[i+1]-(i===0?70:18),0],1)
  }
  line(black,[[108,504,0],[372,240,0],[191,143,0]],1.2)
  sheet(black,16,8,(u,v)=>[137+211*u,239+8*sin(u*pi)+207*(1-u)*v,16*sin(u*pi)*sin(pi*v)])
  bar(black,[136,238,0],[349,238,0],1.1)

  // Keep the flag’s printed area flat so the design reads clearly on both faces.
  sheet(black,24,16,(u,v)=>{
    const fly=Math.max(0,(u-.82)/.18)**2
    const notch=Math.max(0,1-16*Math.min(Math.abs(v-.25),Math.abs(v-.8125)))
    return [-73*u+3*notch*fly,53*v+4*fly*sin(4*v+1),5*fly-2*Math.max(0,1-6*u)**2]
  },flag)
  const skull=new T.Shape()
  skull.moveTo(-7,29)
  skull.bezierCurveTo(-15,32,-14,49,0,49)
  skull.bezierCurveTo(14,49,15,32,7,29)
  skull.lineTo(6,24)
  for(const x of [4,0,-4]) {
    skull.lineTo(x+.8,24)
    skull.lineTo(x,28)
    skull.lineTo(x-.8,24)
  }
  skull.lineTo(-6,24)
  skull.closePath()
  const nose=new T.Path()
  nose.moveTo(-1.6,30)
  nose.lineTo(0,34)
  nose.lineTo(1.6,30)
  skull.holes.push(nose)
  const cutlass=new T.Shape()
  cutlass.moveTo(-16,6)
  cutlass.quadraticCurveTo(10,17,20,29)
  cutlass.quadraticCurveTo(17,18,-14,3)
  cutlass.closePath()
  for(const s of [-1,1]) {
    const eye=new T.Path()
    eye.absellipse(5*s,36,3.2,4.4,0,2*pi,false,-.5*s)
    skull.holes.push(eye)
    for(const face of [-1,1]) {
      flag.add(new T.ShapeGeometry(cutlass).scale(s,1,1).translate(-36,0,face*.32),cream)
      flag.add(new T.TorusGeometry(2.5,.85,5,13).translate(-36+12*s,7,face*.44),cream)
    }
  }
  for(const face of [-1,1]) flag.add(new T.ShapeGeometry(skull).translate(-36,0,face*.32),cream)
  ellipse(red,[-83,631,0],[8,13,8])
  ellipse(red,[-79,645,0],[8,8,8])
  ellipse(brass,[-72,644,0],[5,3,4])
  bar(red,[-87,629,0],[-94,606,0],4,1.5)
  for(const s of [-1,1]) {
    ellipse(blue,[-87,628,5*s],[6,10,3])
    ellipse(brass,[-87,632,6*s],[6,6,3])
    ellipse(black,[-77,647,7*s],[2,2,1])
  }
  function crew(x:number,y:number,z:number,c:number,side:number) {
    for(const sign of [-1,1]){
      box(navy,[x+sign*5,y+8-seatDepth/2,z],[9,16+seatDepth,10],1)
      bar(c,[x+10*sign,y+27,z],[x+14*sign,y+15,z+4*side],3.4)
      ellipse(light,[x+14*sign,y+15,z+5*side],[4,4,4])
    }
    box(c,[x,y+23,z],[19,17,12],2)
    bar(light,[x,y+31,z],[x,y+44,z],8)
    bar(black,[x,y+43,z],[x,y+46,z],14)
    bar(navy,[x,y+46,z],[x,y+53,z],9,7)
    for (const dx of [-3,3]) ellipse(black,[x+dx,y+38,z+7.6*side],[1,1.4,.8])
  }
  crew(-281,201,-36,blue,-1)
  crew(-132,151,45,red,1)
  crew(139,151,-39,teak,-1)
  const group = new T.Group()
  group.name = 'Milos skute'
  const finish = new T.MeshStandardMaterial({ vertexColors:true,side:T.DoubleSide,roughness:.42,metalness:.06 })
  const print = new T.MeshBasicMaterial({ vertexColors:true,side:T.DoubleSide,toneMapped:false })
  group.add(
    shell.mesh(finish),
    canvas.mesh(new T.MeshStandardMaterial({ vertexColors:true,side:T.DoubleSide,roughness:.83 })),
    lantern.mesh(new T.MeshBasicMaterial({ vertexColors:true,toneMapped:false })),
  )
  function part(name:string, batch:Paint, at:XYZ, material:T.Material=finish) {
    const mesh=batch.mesh(material)
    mesh.name=name
    mesh.position.copy(vec(at)).multiplyScalar(.001)
    group.add(mesh)
  }
  part('helm',helm,[-173,192,0])
  part('chest-lid',lid,[0,177,0])
  part('treasure',treasure,[-9,169,0],print)
  part('pirate-flag',flag,[-84,560,0],print)
  function bank(name:string, batch:Paint) {
    const mesh=new T.InstancedMesh(batch.geometry(),finish,ports.length)
    mesh.name=name
    ports.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix))
    group.add(mesh)
  }
  bank('shutters',shutters)
  bank('cannons',barrels)
  return group
}

let template:T.Group | undefined
export function ship() {
  return (template ??= buildShip()).clone()
}
