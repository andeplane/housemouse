import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Three levels leave room for paws in front. Dimensions are in millimetres,
// with positive depth into the cupboard.
type ShelfBox = [number,number,number,number,number,number]
type Profile = [number,number][]
const levels = [274,548]
const stacks = [
  // x, shelf level, depth, half width, half depth, height
  [-185,0,187,60,60,74], [-60,0,178,55,55,107], [67,0,167,66,66,123],
  [186,0,246,39,39,165], [192,0,132,39,39,88],
  [-184,274,175,60,60,105], [-86,274,135,41,32,94], [0,274,136,41,32,94],
  [95,274,164,52,52,152], [199,274,147,49,36,92], [199,274,238,49,36,92],
  [-155,548,190,89,89,76], [-11,548,241,51,51,89], [-4,548,131,67,46,114],
  [98,548,139,37,37,96], [194,548,138,46,46,84], [135,548,250,93,39,90],
]

export const dishBoxes:ShelfBox[] = [
  ...levels.map((y):ShelfBox=>[-.25,.25,(y-15)/1000,y/1000,-.304,0]),
  ...stacks.map(([x,y,d,w,b,h]):ShelfBox=>[(x-w)/1000,(x+w)/1000,y/1000,(y+h)/1000,(-d-b)/1000,(b-d)/1000]),
]

// Two bands of enamel decoration on a shared, wraparound porcelain decal.
function transfer() {
  const c=document.createElement('canvas')
  c.width=1024
  c.height=512
  const b=c.getContext('2d')!
  const berry='#ab3234', blue='#223a6c', leaf='#51785d', gold='#c99540', ivory='#fff3ce'
  b.fillStyle='white'
  b.fillRect(0,0,1024,512)
  function oval(color:string,x:number,y:number,w:number,h:number,angle=0) {
    b.beginPath()
    b.ellipse(x,y,w,h,angle,0,2*Math.PI)
    b.fillStyle=color
    b.fill()
  }
  function stem(color:string,points:number[][],width=4) {
    b.beginPath()
    for(const [x,y] of points) b.lineTo(x,y)
    b.strokeStyle=color
    b.lineWidth=width
    b.lineCap='round'
    b.stroke()
  }
  for (let i=0;i<3;i++) {
    b.save()
    b.translate(512+(i-1)*1024/3,0)
    // Red fleurons, a pair of sweeping blue petals and gilt stamens.
    for (const side of [-1,1]) {
      b.save()
      b.scale(side,1)
      stem(leaf,[[5,139],[69,57],[116,50],[146,78]])
      oval(leaf,100,44,17,6,-.6)
      oval(leaf,133,58,13,5,.87)
      for (let n=0;n<9;n++) {
        const a=(n-4)*.31
        oval(gold,55+49*Math.cos(a),119+49*Math.sin(a),12,5,a)
      }
      oval(blue,59,119,40,48)
      oval('white',45,118,36,45)
      oval(berry,18,134,35,27,-.6)
      oval(gold,17,137,22,17,-.6)
      oval(berry,17,137,14,11,-.6)
      oval(blue,143,111,14,21,-.26)
      oval(blue,158,136,12,15)
      oval(gold,141,108,6,9)
      b.restore()
    }
    oval(berry,0,89,30,52)
    oval(gold,0,95,19,33)
    oval(ivory,0,98,11,24)
    oval(berry,0,145,11,8)
    for(let j=0;j<3;j++) oval(blue,(j-1)*21,187-Math.abs(j-1)*9,5,5)

    // The breakfast bowls have little owls and leafy blue trees.
    for(const s of [-1,1]) {
      b.save()
      b.scale(s,1)
      stem(blue,[[74,470],[102,431],[111,364],[101,294],[115,258]],6)
      for(let j=0;j<6;j++) {
        const y=290+j*24
        stem(leaf,[[109,y+22],[145,y-10]],2)
        oval(j%2?gold:leaf,142,y-8,14,7,-.7)
        oval(j%2?leaf:gold,89,y+4,13,5,.76)
        oval(berry,120,y,4,4)
      }
      b.restore()
    }
    stem(blue,[[-91,433],[15,430],[103,414]],7)
    oval(blue,0,356,53,72)
    oval('#4a7798',0,371,38,51)
    for(let j=0;j<4;j++)for(let k=-1;k<2;k++)oval(ivory,k*16,361+j*15,4,6)
    for(const s of [-1,1]) {
      oval(blue,32*s,301,13,33,s*.6)
      oval(ivory,20*s,322,19,21)
      oval(gold,20*s,323,13,14)
      oval(blue,20*s,323,8,10)
      oval(ivory,20*s+2,320,3,3)
    }
    oval(gold,0,343,6,10)
    b.restore()
  }
  const map=new T.CanvasTexture(c)
  map.wrapS=T.RepeatWrapping
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}

export function crockery():T.Group {
  const cupboard=new T.Group()
  cupboard.name='Frokostserviset'
  const pearl=0xfff8ea, cream=0xffe39b, gold=0xd3963a, mineral=0xb0cbd7
  const glaze=new T.MeshStandardMaterial({vertexColors:true,roughness:.23})
  const enamel=new T.MeshStandardMaterial({vertexColors:true,map:transfer(),roughness:.22})
  const crystal=new T.MeshStandardMaterial({vertexColors:true,roughness:.11,transparent:true,depthWrite:false,opacity:.45})
  const groups=new Map<T.Material,T.BufferGeometry[]>()
  function add(g:T.BufferGeometry,material:T.Material,color:number,x:number,y:number,d:number,tilt=0) {
    if(!groups.has(material)) groups.set(material,[])
    const rgb=new T.Color(color)
    const v=g.getAttribute('position')
    if (!g.index) g.setIndex(Array.from({length:v.count},(_,i)=>i))
    const colors=new T.BufferAttribute(new Float32Array(3*v.count),3)
    for (let i=0;i<v.count;i++) colors.setXYZ(i,rgb.r,rgb.g,rgb.b)
    g.setAttribute('color', colors)
    g.rotateZ(tilt).translate(x,y,-d)
    groups.get(material)!.push(g)
  }
  function turn(x:number,y:number,d:number,profile:Profile,color:number,
    { print='',tilt=0,flutes=0,glass=false,segments=36 }={}) {
    const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),segments)
    const pos=g.getAttribute('position'),uv=g.getAttribute('uv')
    const top=Math.max(...profile.map(p=>p[1]))
    const lip=profile.findIndex(p=>p[1]===top)
    for(let i=0;i<pos.count;i++){
      const t=uv.getX(i),f=pos.getY(i)/top
      if(print) {
        // Map only the exterior wall, keeping the rim and inside plain.
        const above=print==='owl'?f:(f-(print==='mug'?.61:.39))/(print==='mug'?.39:.61)
        const dye=print==='owl'?490-251*f:228-219*Math.max(0,above)
        uv.setXY(i,t+.5,i%profile.length>lip?1:1-dye/512)
      }
      if(flutes) {
        const wave=Math.cos(2*Math.PI*flutes*t)
        const relief=1+.023*wave
        pos.setXYZ(i,pos.getX(i)*relief,pos.getY(i)+(glass?0:1.4*wave*f),pos.getZ(i)*relief)
      }
    }
    if(flutes)g.computeVertexNormals()
    add(g,glass?crystal:print?enamel:glaze,color,x,y,d,tilt)
  }
  function handle(x:number,y:number,d:number,points:Profile,wire:number,color:number,tilt=0) {
    const curve=new T.CatmullRomCurve3(points.map(([a,b])=>new T.Vector3(a,b,0)))
    add(new T.TubeGeometry(curve,20,wire,8,false),glaze,color,x,y,d,tilt)
  }
  function edge(x:number,y:number,d:number,r:number,color:number) {
    add(new T.TorusGeometry(r,.78,5,36).rotateX(Math.PI/2),glaze,color,x,y,d)
  }
  function plates(x:number,y:number,d:number,n:number,r:number,step:number,color:number) {
    const h=step*1.92
    for(let i=0;i<n;i++) {
      const cx=x+Math.sin(i*3)*1.25
      const base=y+i*step
      turn(cx,base,d,[[0,1],[r*.45,0],[r*.50,1],[r*.75,h*.39],[r*.99,h-2],[r,h-1],
        [r*.99,h],[r*.95,h],[r*.71,h*.62],[r*.49,h*.37],[0,h*.37]],color)
      edge(cx,base+h-.6,d,r-.35,color===cream?gold:0x68829c)
    }
  }
  function bowl(x:number,y:number,d:number,r:number,h:number,color:number,print='',flutes=0) {
    turn(x,y,d,[[0,1],[.4*r,0],[.45*r,3],[r*.63,h*.15],[r*.82,h*.42],[r*.95,h*.77],
      [r,h-1],[r*.98,h],[r*.95,h-1],[r*.87,h*.62],[r*.63,h*.27],[r*.36,7],[0,7]],
      color,{print,flutes})
  }
  function cup(x:number,y:number,d:number,tilt:number) {
    turn(x,y,d,[[0,2],[15,0],[17,4],[25,12],[30,23],[33,40],[34,55],[33,56],[31,55],
      [30,41],[27,24],[21,13],[15,8],[0,8]],pearl,{print:'cup',tilt})
    handle(x,y,d,[[31,45],[43,53],[51,47],[50,35],[40,24],[26,18]],2.6,pearl,tilt)
  }
  for(const h of levels) add(new RoundedBoxGeometry(500,15,304,1,1.4),glaze,0xeee5d5,0,h-7.5,152)

  // Breakfast bowls and the ribbed cranberry tumbler.
  for(let j=0;j<2;j++) bowl(-185,j*16,187,59,58,j?mineral:pearl)
  for(let j=0;j<6;j++) bowl(-60,j*12,178,54,46,0xffefcc,'',8)
  for(let j=0;j<3;j++) bowl(67,j*20,167,66,81,pearl,'owl')
  for(let j=0;j<3;j++) {
    turn(186,j*42,246,[[0,0],[28,0],[30,6],[38,77],[37,78],[36,77],[28,10],[0,10]],mineral,{glass:true})
    edge(186,j*42+77,246,37,0xc2d2d9)
  }
  turn(192,0,132,[[0,0],[27,0],[29,4],[27,9],[34,16],[36,27],[37,84],[37,87],
    [35,87],[34,37],[32,23],[28,15],[0,15]],0xea6487,{glass:true,flutes:18,segments:72})
  edge(192,87,132,37,0xffb6c8)
  edge(192,5,132,28,0xa83461)

  // Tea service with the top cups tucked diagonally into the ones below.
  plates(-184,274,175,5,58,10,cream)
  bowl(-184,324,175,39,53,cream)
  edge(-184,377,175,38,gold)
  for(const [x,d] of [[-96,135],[-12,136],[-96,216],[-12,220]]) {
    turn(x,274,d,[[0,1],[20,0],[25,3],[29,12],[31,29],[31,90],[32,93],[31,94],[29,93],
      [28,25],[24,11],[19,7],[0,7]],pearl,{print:'mug'})
    handle(x,274,d,[[29,78],[46,79],[50,72],[50,34],[44,24],[29,23]],4.6,pearl)
    edge(x,367,d,31,gold)
  }
  plates(95,274,164,6,51,9,pearl)
  for(const [x,y,d] of [[95,330,164],[188,274,147],[188,274,238]]) {
    cup(x,y,d,0)
    cup(x+3,y+35,d,.138)
  }

  // Upper level, including the lidded sugar bowl and the matching jug.
  plates(-155,548,190,4,88,15,0xd3e1e1)
  plates(-11,548,241,9,50,9,pearl)
  turn(-4,548,131,[[0,0],[26,0],[26,4],[33,10],[43,33],[45,51],[42,65],[35,72],
    [36,79],[41,82],[41,84],[0,84]],pearl,{print:'cup'})
  for(const s of [-1,1]) handle(-4,548,131,[[39*s,60],[54*s,73],[63*s,67],[62*s,53],[34*s,15]],3,pearl)
  turn(-4,632,131,[[0,0],[42,0],[39,4],[24,10],[11,11],[0,12]],pearl)
  edge(-4,632,131,41,gold)
  add(new T.TorusGeometry(9,2.6,8,24),glaze,pearl,-4,651,131)
  turn(98,548,139,[[0,0],[19,0],[21,5],[32,36],[35,67],[31,80],[35,94],[34,96],
    [32,95],[28,81],[32,66],[29,37],[16,9],[0,9]],pearl,{print:'cup'})
  handle(98,548,139,[[32,76],[46,88],[55,86],[56,72],[44,46],[24,22]],3.4,pearl)
  turn(194,548,138,[[0,0],[30,0],[39,7],[44,20],[44,42],[40,50],[0,51]],mineral,
    {glass:true,flutes:24,segments:96})
  turn(194,599,138,[[0,0],[44,0],[45,3],[34,8],[7,12],[5,23],[7,26],[5,31],[0,32]],
    mineral,{glass:true})
  edge(194,600,138,45,0xc2d2d9)
  add(new RoundedBoxGeometry(186,90,78,1,2),glaze,0x852e31,135,593,250)
  for(const h of [555,627]) add(new T.BoxGeometry(187,2,79),glaze,gold,135,h,250)

  // Merge all ceramic forms sharing the same glaze into one draw.
  for(const [material,parts] of groups) {
    const g=mergeGeometries(parts)
    cupboard.add(new T.Mesh(g.scale(.001,.001,.001),material))
  }
  return cupboard
}
