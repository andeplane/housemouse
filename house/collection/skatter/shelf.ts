import { Part, model, turn } from './parts'

export const moonBox=model('Skrin med månefaser',root=>{
  const p=new Part(), purple=0x583775
  p.box(0x6a3929,[0,17,0],[201,34,25],4)
  p.box(0xab6d35,[0,27,0],[205,3,27],1)
  p.box(purple,[0,34,0],[193,2,24],1)
  for(let i=-2;i<=2;i++) {
    p.rod(0xffd151,[i*35,35,0],[i*35,36,0],11,24)
    if(i)p.rod(purple,[i*35+Math.sign(i)*(13-5*Math.abs(i)),36,0],[i*35+Math.sign(i)*(13-5*Math.abs(i)),36.5,0],10.8,24)
  }
  p.box(0xd69e47,[0,23,13],[14,14,3],1)
  p.add(root,'Moon phases and clasp')
})

export const stones=model('Tre lyse steiner',root=>{
  const p=new Part()
  p.oval(0xd8c5a9,[0,14,0],[59,14,32],[0,-.33,0])
  p.oval(0xf8edd9,[0,36,0],[74,15,32],[0,.29,.06])
  p.oval(0xece3d2,[-8,69,0],[45,22,32])
  for(let i=0;i<38;i++){
    const a=i*2.4,b=1-i/38,h=Math.sqrt(1-b*b)
    p.oval(i%4?0xccbfaa:0xa59a86,[-8+44*h*Math.cos(a),69+21.8*b,31*h*Math.sin(a)],[1+i%3,1.2,1.6])
  }
  p.add(root,'Beach stones','soft')
})

export const cube=model('Grå kube med røde krystaller',root=>{
  const p=new Part()
  p.box(0x524d49,[0,67,0],[130,134,130],3)
  const shades=[0x888784,0xa0998d,0x5c5b60,0x7a7572]
  for(let i=0;i<5;i++)p.at([0,67,0],i===4?[-turn/4,0,0]:[0,i*turn/4,0],()=>{
    for(let j=0;j<9;j++)for(let k=0;k<9;k++){
      const seed=Math.floor(500*(1+Math.sin(i*432+j*127+k*13)))
      const gem=seed%7===0
      p.box(gem?0xb3372e:shades[seed%4],[(j-4)*14.8,(k-4)*14.8,65],[14.7,14.7,gem?2.4:4+seed%3])
      if(gem)p.box(0xf77856,[(j-4)*14.8-2,(k-4)*14.8+2,66.6],[6,5,2])
    }
  })
  p.add(root,'Stone and crystals')
})

export const clip=model('Grønn klype',root=>{
  const p=new Part()
  p.box(0x329976,[0,3.5,0],[71,7,22],3)
  p.box(0x6abf92,[-26,8,0],[16,3,18],1.4)
  p.box(0x4db788,[0,17,0],[71,7,22],3,[0,0,.18])
  for (const side of [-1,1]) {
    p.rod(0x2c8666,[-15,11,side*7],[-15,11,side*12],9,14)
    p.rod(0x493a39,[-15,11,side*12],[-15,11,side*13],5.5,12)
    p.rod(0x978581,[-15,11,side*13],[-15,11,side*13.6],2,10)
  }
  for(let i=0;i<5;i++) p.box(0x93dbac,[11+i*4,22.5+i*.74,0],[1.5,1,17])
  p.add(root,'Clip and spring')
})

export const beetle=model('Bille med lange følehorn',root=>{
  const p=new Part()
  p.oval(0x63391f,[0,19,0],[43,17,22])
  p.oval(0x30212a,[-34,19,0],[19,15,18])
  for(const s of [-1,1]){
    p.oval(0x935433,[5,27,s*10],[34,11,12])
    p.oval(0x201d23,[-45,24,s*11],[6,5,6])
    p.oval(0xffdc92,[-49,26,s*13],[1.9,1.9,1.9])
    for(let j=-1;j<=1;j++)p.cord(0x36201c,[[j*20,12,12*s],[j*29,24,22*s],[j*37,2.6,33*s],[j*40,2.6,42*s]],1.8)
    p.cord(0x36201c,[[-44,20,8*s],[-58,31,20*s],[-58,54,36*s],[-19,58,46*s],[3,47,51*s]],1.5,16)
  }
  p.add(root,'Wings and legs')
})

export const charms=model('To myke anheng',root=>{
  const p=new Part()
  for(const s of [-1,1]) {
    const c=s===1?0x292534:0x719740
    p.oval(c,[s*36,36,0],[34,36,30])
    p.oval(c,[s*36,58,0],[9,18,7],[0,0,-s*.55])
    p.ring(0x46404b,[s*26,73,0],7,2.2)
    p.ring(0x46404b,[s*22,86,0],9,2.2,[0,0,-s*.48],[.66,1.2,1])
    p.cord(0x46404b,[[s*19,94,0],[s*14,101,-7],[s*6,110,-30],[s*7,110,-41]],2.1)
  }
  p.ring(0x46404b,[0,110,-45],8,1.9,[turn/4,0,0])
  p.add(root,'Charms and hooks','soft')
})

export const coins = model('To gullmynter', root => {
  const p = new Part()
  for (const s of [-1,1]) {
    p.at([s*32,16,0],[-.13,0,s*.09],() => {
      p.rod(0xce8e33,[0,0,-1.5],[0,0,1.5],16,24)
      p.ring(0xffdb6a,[0,0,1.5],14.7,1,[0,0,0],[1,1,1],24)
      for (let j=0;j<5;j++) {
        const a = turn*j/5
        p.oval(0xffce62,[Math.sin(a)*4,Math.cos(a)*4,1.5],[2.6,5,1.1],[0,0,-a])
      }
    })
  }
  p.add(root,'Gold tokens','metal')
})

export const purpleClip = model('Lilla klype',root => {
  const p = new Part()
  for(const s of [-1,1]) {
    p.oval(0x8d377f,[s*10,12.3,7],[4,13,6],[0,0,s*.33])
    p.cord(0xab509f,[[s*7,18,7],[s*9,24,1],[s*7,26,-6],[s*4,26,-8]],2)
  }
  p.rod(0xdf91cb,[-8,20,9],[8,20,9],3.4,10)
  p.add(root,'Clip jaws')
})
