import { LatheGeometry, Vector2 } from 'three'
import { Part, model, pivot, turn } from './parts'

const steel = 0xc3c4c7, light = 0xe8e6dc, dark = 0x535765, hole = 0x242334
export const keys = model('Små sølvnøkler',root=>{
  const p=new Part()
  p.ring(steel,[0,3,-13],8,1.3,[turn/4,0,0])
  for(const i of [-1,1]) {
    p.at([0,2.3,-13],[0,i*.42,0],()=>{
      p.ring(light,[0,0,7],5,1.75,[turn/4,0,0])
      p.rod(steel,[0,0,12],[0,0,40],2,10)
      p.rod(light,[0,0,14],[0,0,16],2.3,12)
      p.box(steel,[2.6,0,37],[7,2.6,4],.6)
      p.rod(dark,[0,0,40],[0,0,40.3],1.2)
    })
  }
  p.add(root,'Key ring','metal')
})

export const cuffs = model('Håndjern',root=>{
  // Flat XY outlines turned face up on the paper. The two halves meet at the chain.
  const chain=new Part()
  const band = new LatheGeometry([
    [23,-2],[24,-3],[33,-3],[34,-2],[34,2],[33,3],[24,3],[23,2],[23,-2],
  ].map(([x,y]) => new Vector2(x,y)),36)
  for(let i=-1;i<=1;i++) chain.ring(steel,[7*i,5,0],4,1.15,[i?turn/4:0,0,0],[1.24,.82,1],12)
  chain.add(root,'Chain','metal')
  for(const s of [-1,1]) {
    const half=pivot(root,s<0?'cuff-left':'cuff-right',12*s,0,0)
    half.rotation.y=s===1?.16:-.16
    const p=new Part()
    p.at([0,4.75,0],[-turn/4,0,s*turn/4],()=>{
      p.ring(steel,[0,-3,0],3,1.3)
      p.plate(steel,[[-14,-5],[-10,-4],[10,-4],[14,-5],[17,-18],[9,-22],[-9,-22],[-17,-18]],-4,8,.75)
      p.shape(steel,band,[0,-47,0],[turn/4,0,0],[.94,1,1.09])
      p.rod(light,[0,-78,2.9],[0,-78,3.8],2.5,12)
      for (let i=0; i<6; i++) {
        const a = .72+.07*i
        p.box(dark,[s*25*Math.sin(a),-47+28*Math.cos(a),3],[.8,5,.5],0,[0,0,-s*a])
      }
      for(const sign of [-1,1]) {
        p.rod(light,[sign*10,-10,4],[sign*10,-10,5],1.7,10)
        p.rod(dark,[sign*27,-47,3],[sign*27,-47,4],2.1,12)
        p.rod(light,[sign*27,-47,4],[sign*27,-47,4.45],1.44,10)
      }
      p.rod(hole,[0,-12,4.7],[0,-12,4.95],2.3,12)
      p.box(hole,[0,-14.7,4.83],[2.1,4,.3])
      p.box(light,[0,-7,4.77],[11,.85,.25])
    })
    p.add(half,'Shackle and lock','metal')
  }
})

export const papers = model('Brev og sølvsnor',root=>{
  const p=new Part()
  for(let i=0;i<3;i++) p.box([0xe6d9c7,0xfcf2de,0xfffcf4][i],[i*3, .6+i*1.2,0],[199-6*i,1.2,141-5*i],.5,[0,.022*(i-2),0])
  for(let i=0;i<6;i++) p.box(0xc0695a,[61,3.8,26+i*6],[26-i%3*4,.5,1.4],0,[0,-.09,0])
  p.cord(steel,[[-84,4,33],[-94,5,48],[-72,7,55],[-66,5,43],[-86,6,45],[-82,5,57],[-55,6,58],[-23,5,47],[18,5,58]],1.45,40)
  p.add(root,'Letter paper','soft')
})
