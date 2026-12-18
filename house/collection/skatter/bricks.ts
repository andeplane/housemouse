import { Part, model } from './parts'

const black=0x272333, red=0xd64233, lime=0xcbdf4d, sand=0xffefb8, blue=0x304976
const white=0xffffeb, grey=0x78787c, wood=0x744732, green=0x267354
function deck(p:Part,c:number,x:number,y:number,n:number,w:number,studs=true) {
  p.box(c,[x,y+2,0],[n*8,4,w*8],1)
  if(studs) for(let i=0;i<n;i++)for(let j=0;j<w;j++)
    p.rod(c,[x+(i-(n-1)/2)*8,y+4,(j-(w-1)/2)*8],[x+(i-(n-1)/2)*8,y+5.6,(j-(w-1)/2)*8],2.3,7)
}

export const freighter=model('Byggeskute med hvit bro',root=>{
  const p=new Part()
  p.box(black,[0,6,0],[322,12,56],5)
  p.box(grey,[-56,15,0],[220,7,61],2)
  for(let j=0;j<14;j++) p.rod(black,[-146+14*j,15,30],[-146+14*j,15,31],2.5)
  for(let i=0;i<5;i++) deck(p,[red,black,0x8a3558,lime,black][i],-128+i*64,19,8,8,i!==0)
  p.box(blue,[103,15.5,0],[110,8,62],2)
  for(const z of [-28,28]){
    p.box(sand,[105,23,z],[115,9,8.5],1)
    for(let j=0;j<3;j++)p.box(wood,[78+j*29,29,z],[9,7,8],1)
    for (let i=0;i<3;i++)p.box(grey,[-48+i*12,56-i*8,z],[12,62-i*16,8],1.3)
    p.box(white,[-135,46,z],[18,38,9],1.3)
    p.box(white,[-81,46,z],[15,38,9],1.3)
  }
  // White arch around the wheel and a glazed bridge over the red outriggers.
  p.rod(black,[-131,31,-30],[-131,31,30],24,20)
  p.rod(grey,[-131,31,29],[-131,31,32],13,18)
  p.box(red,[-109,31,36],[24,7,28],1.2)
  p.box(0x465065,[-109,53,0],[68,17,58],3)
  for (const z of [-31,29]) {
    p.plate(white,[[-144,39],[-140,47],[-134,54],[-125,58],[-115,60],[-105,59],
      [-95,56],[-88,50],[-83,40],[-75,39],[-75,65],[-144,65]],z,3,.7)
    p.box(0x7492a2,[-83,54,z+1.5],[9,11,4],1)
  }
  for (let i=0;i<3;i++) deck(p,grey,-48+i*12,86-16*i,2,7)
  p.box(0xf5cb3e,[142,34,0],[26,8,17],1.6)
  p.box(white,[-109,65,0],[78,9,64],2)
  deck(p,sand,-110,69,9,8)
  deck(p,grey,86,25,3,8)
  deck(p,black,138,25,6,8)
  p.add(root,'Bridge and cargo deck')
})

export const tower=model('Skuta med det høye tårnet',root=>{
  const p=new Part()
  p.box(blue,[0,5,0],[196,10,51],4)
  p.box(sand,[0,13,0],[214,9,58],2)
  p.box(lime,[90,12,0],[36,9,61],2)
  deck(p,grey,78,18,10,9)
  deck(p,green,-74,18,8,7)
  p.box(black,[-64,33,0],[36,22,34],3)
  p.box(green,[-67,47,0],[45,7,41],2)
  p.plate(0x48885b,[[-89,30],[-101,46],[-88,66],[-84,51],[-68,46],[-61,35]],18,5,1)
  p.plate(0xf5c757,[[-45,81],[-42,102],[-37,108],[-39,81]],-2,4,.5)
  p.rod(0xe7bb43,[-42,20,0],[-42,97,0],2.8)
  p.rod(black,[0,18,0],[0,265,0],5,8,3.5)
  for(const s of [-1,1]) for(const d of [-1,1])
    p.rod(wood,[24*s,18,19*d],[13*s,263,11*d],2.5)
  for(let j=0;j<=8;j++) {
    const y=24+29*j, w=24-1.3*j, z=19-j
    for(const d of [-1,1]) {
      p.rod(wood,[-w,y,d*z],[w,y,d*z],2)
      p.rod(wood,[d*w,y,-z],[d*w,y,z],2)
    }
  }
  deck(p,black,0,263,5,5)
  p.rod(grey,[-115,17,0],[-92,17,0],3)
  for(const s of [-1,1]) p.oval(wood,[-111,17+s*7,0],[3,8,4],[.35,0,0])
  p.add(root,'Ladders and propeller')
})

export const launch=model('Den hvite lettbåten',root=>{
  const p=new Part()
  p.box(white,[0,5,0],[76,10,30],4.8)
  p.oval(white,[-30,7,0],[17,6,15])
  p.box(black,[9,10,0],[42,4,18],1)
  for(const s of [-1,1])p.box(white,[0,13,s*12],[76,7,6],2)
  p.box(lime,[-25,12,0],[13,6,17],1)
  p.add(root,'Tender')
})

export const sailor=model('Liten sjømann',root=>{
  const p=new Part()
  p.at([0,6.3,0],[-Math.PI/2,0,0],()=>{
    p.box(white,[0,0,0],[15,15,10],2)
    p.box(blue,[0,0,5],[8,13,1])
    p.rod(0xebbb63,[0,8,0],[0,19,0],6,12)
    p.rod(wood,[0,17,0],[0,21,0],6.3,12)
    for(const s of [-1,1]) {
      p.box(black,[4*s,-14,0],[7,13,11],1)
      p.rod(white,[7*s,5,0],[13*s,-4,0],3)
      p.ring(0xebbb63,[14*s,-6,0],2,1.1)
      p.oval(black,[2*s,14,5.7],[.8,1,.7])
    }
  })
  p.add(root,'Captain')
})
