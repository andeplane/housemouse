import { Part, model } from './parts'

const cream=0xfff4d9, white=0xfffdf5, seam=0xd7c8b0, black=0x26222b
function glove(front:boolean){
  return model(front?'Keeperhanske med polstring':'Keeperhanske med gripeflate',root=>{
    const p=new Part()
    p.box(black,[0,5,0],[85,10,44],4)
    p.box(cream,[0,26,0],[92,44,47],14)
    p.box(black,[0,50,0],[96,14,49],6,[0,0,.055])
    p.box(cream,[0,99,0],[103,99,43],19)
    p.box(black,[51,82,0],[37,90,34],16,[0,0,-.55])
    p.box(cream,[54,91,4],[36,80,35],17,[0,0,-.54])
    for(let i=0;i<4;i++) {
      const x=-39+26*i, h=[62,82,90,80][i], a=.045*(1.5-i)
      p.at([x,128,0],[0,0,a],()=>{
        p.box(seam,[0,h/2,0],[26,h,30],12)
        p.box(cream,[0,h/2,1],[24.8,h,31],12)
        if(front) {
          p.box(white,[0,h/2,14],[20,h-4,11],5.3)
          for(let j=0;j<5;j++)p.box(seam,[0,h-10-j*6,19.6],[14,1.4,1.2],0,[0,0,.15])
        }
      })
    }
    p.box(white,[0,28,24],[82,34,6],2.9)
    for(const s of [-1,1])for(let j=0;j<5;j++)
      p.box(seam,[s*(25+j*3),28,27],[1.6,25,1.8],0,[0,0,-s*.35])
    p.cord(black,[[12,35,27],[0,38,27],[-11,33,27],[9,23,27],[1,17,27],[-13,20,27]],3.7,16)
    if(front) {
      for(let i=0;i<4;i++)p.box(white,[-37+24*i,99,20],[20,83,10],4.9)
      for(let i=0;i<5;i++)p.box(cream,[-26,76+i*13,25],[41,9,5],2.4,[0,0,-.48])
      for(let i=0;i<6;i++)p.box(cream,[11,68+i*12,25],[12,9,6],2.9)
      for(let j=0;j<4;j++)p.box(cream,[53+j*4,87+j*8,19],[28,7,6],2.9,[0,0,-.55])
      for(const x of [-14,13])p.ring(black,[x,x<0?191:202,20],6,1.6)
    }
    p.add(root,'Latex and wrist strap','soft')
  })
}
export const right=glove(true),left=glove(false)
