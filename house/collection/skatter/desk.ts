import { Part, model, turn } from './parts'

export const scissors = model('Rød saks', root => {
  const p = new Part()
  for (const s of [-1,1]) {
    p.at([-10,3.205,0],[0,s*.135,0],() => {
      p.ring(0xd8462c,[-32,0,s*8],10.5,3.7,[turn/4,0,0],[1.46,1,1])
      p.box(0xe85f37,[-9,0,3*s],[19,5.6,7],2)
      p.at([0,s*.72,0],[-turn/4,0,0],()=>{
        p.plate(0xc4cbd3,[[-6,-3],[63,-1],[67,0],[63,1.8],[-6,4]],-.65,1.3)
      })
    })
  }
  p.rod(0x6d707d,[-10,2,0],[-10,7,0],3.7,12)
  p.add(root,'Blades and handles')
})

export const bottle = model('Blå drikkeflaske',root => {
  const p = new Part()
  const profile = [[0,28],[2,32],[8,34],[133,34],[140,33],[147,28],[150,24]]
  p.loft(0x384a99,profile.length,20,(i,j)=>{
    const [h,r] = profile[i], a = turn*j/20
    return [r*Math.cos(a),h,r*Math.sin(a)]
  })
  p.rod(0xfffaec,[0,147,0],[0,157,0],33,24,32)
  p.oval(0xfffaec,[0,155,0],[32,15,32])
  p.rod(0xf5e8d0,[0,166,0],[0,178,0],11,16,9)
  for(let i=0;i<3;i++) {
    const y=79+13*i
    p.cord(0xfff5df,[[-23,y,25],[-13,y+4,31],[0,y,34],[13,y-4,31],[23,y,25]],2.4,10)
  }
  p.add(root,'Bottle and cap')
})

// Leave the back of the unfinished build open.
export const building = model('Byggeplass på pulten',root => {
  const p = new Part()
  p.box(0xb2a4d1,[0,2,0],[175,4,135],1.9)
  p.box(0x9596a3,[12,7,0],[128,6,104],1.5)
  for(let i=0;i<5;i++) {
    const x=-36+24*i
    p.box([0x356258,0xd24b38,0xf6e8ce,0x364f9a,0xffcb54][i],[x,16,-41],[24,12,18],1)
    for (let j=-1;j<=1;j++)p.rod(0xeed9b6,[x+j*8,22,-41],[x+j*8,24,-41],2.4,6)
  }
  for(const x of [-42,62]) {
    p.box(0x454152,[x,29,3],[14,38,14],1)
    p.box(0x314991,[x,51,1],[18,7,83],1)
  }
  p.box(0xfff5da,[0,22,32],[73,24,12],1.5)
  p.box(0xd84537,[0,35,32],[75,3,13],1)
  for(let i=0;i<5;i++)p.box(0x293b69,[-24+12*i,22,38],[8,10,1])
  p.box(0xeeba34,[55,22,30],[24,24,19],1)
  p.box(0x2d313d,[-64,9,5],[7,9,84],1)
  p.box(0x9c3a35,[-64,21,-32],[28,15,13],2)
  p.add(root,'Construction bricks')
})
