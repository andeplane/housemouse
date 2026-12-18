import { Part, model, turn } from './parts'

const china=0xfff9e9, snow=0xfffdf9, ink=0x212335, glass=0x45516a
const oxide=0xb13c28, brass=0xd99739, yolk=0xf8b13d, rail=0xe7c9a0

// Half-beam at stations from the stem (left) to the rounded counter stern.
const stations = [
  [-190, .6],[-174,6],[-151,13],[-126,18],[-96,20.5],[-56,21.5],
  [58,21.5],[105,20],[137,17],[166,13],[180,10],[187,6],[189,1],
]
function beam(x: number) {
  const k = stations.findIndex(([s]) => s >= x)
  const [a,wa] = stations[k-1], [b,wb] = stations[k]
  return wa+(wb-wa)*(x-a)/(b-a)
}

function liner(tall: boolean) {
  return model(tall ? 'Titanic med skorsteiner' : 'Titanic med lave fester', root => {
    const p = new Part()
    function strake(color: number, sections: number[][]) {
      p.loft(color,sections.length,stations.length*2,(i,j) => {
        const [h,length,width,sheer] = sections[i]
        const far = j < stations.length
        const [x,z] = stations[far ? j : stations.length*2-1-j]
        return [x*length-3*(1-length),h+sheer*(x/190)**6,z*width*(far?-1:1)]
      })
    }
    strake(oxide,[[0,.82,.68,0],[1.4,.88,.84,.3],[5,.936,.96,.6],[11,.978,1,1.1]])
    strake(ink,[[11,.978,1,1.1],[12,.984,1,1.3],[25,.999,1,3],[28,1,1,3.3]])
    strake(brass,[[27.2,1,1.008,3.2],[28.2,1,1.008,3.3]])
    strake(china,[[28.2,1,1,3.3],[30,1,1,3.3],[30.8,.996,.97,3.3]])
    p.box(china,[1,34,0],[260,8,37],3.2)
    p.box(0xe6e1d6,[1,38,0],[263,2,39],.85)
    p.box(snow,[0,41,0],[242,5,33],2)
    p.box(china,[-3,44,0],[243,1.6,36],.75)
    for (const s of [-1,1]) {
      for (let i=0; i<41; i++) {
        const x=-160+8*i
        const z=beam(x)*s
        p.rod(glass,[x,22,z-s],[x,22,z+.38*s],1.13,6)
        if (i>5 && i<35) p.box(glass,[x,35,18.45*s],[5.9,2.35,.45])
      }
      for (let i=0; i<8; i++) {
        const x = (i<4?-103:36)+(i%4)*20
        p.box(rail,[x,45,15*s],[17,2.2,5],1)
        p.oval(snow,[x,46.7,15*s],[8.4,2.2,2.7])
      }
      p.rod(brass,[156,6,s*8],[172,6,s*10],1.1)
      for (let i=0;i<3;i++) {
        const a=turn*i/3
        p.oval(brass,[171,6+2.1*Math.cos(a),s*10+2.1*Math.sin(a)],[1.2,2.95,1],[a,.26,0])
      }
      p.rod(ink,[148*s,30,0],[148*s,33,0],5,10)
      p.box(china,[168*s,33,0],[20,3,15],1.4)
      p.box(rail,[168*s,35,0],[3,2,15],.9)
      for (const d of [-1,1]) p.rod(china,[142*s,32,d*8],[128*s,40,d*11],1.05)
    }
    p.box(glass,[-116,46,0],[9,4.2,33],1.5)
    p.box(snow,[-116,48.7,0],[11,1.7,38],.7)
    p.box(china,[1,45,0],[207,3.5,15],1.5)
    for (let i=0; i<4; i++) {
      const x=-87+i*57
      p.box(snow,[x,47,0],[22,4.3,18],1.9)
      p.at([x,49,0],[0,0,-.115],() => {
        const h = tall ? 21 : 2.3
        p.rod(yolk,[0,-1,0],[0,h,0],6.45,14,6.25)
        if (tall) {
          p.rod(ink,[0,h-.3,0],[0,h+7,0],6.5,14)
          p.ring(glass,[0,h+7,0],5.9,.72,[Math.PI/2,0,0],[1,1,1],14)
          p.rod(0x101624,[0,h+7,0],[0,h+7.2,0],5.3,14)
        }
      })
      if (i<3) {
        p.box(china,[x+28.5,48,0],[16,5,13],2)
        for (const s of [-1,1]) p.rod(snow,[x+20,46,s*8],[x+20,51,s*8],2,8,2.8)
      }
    }
    p.add(root,'Hull, promenade and lifeboats')
  })
}

export const titanic = liner(true)
export const titanicLow = liner(false)

export function iceberg(small: boolean) {
  return model(small?'Isflak':'Isfjell',root => {
    const p = new Part()
    const n = 31
    // The irregular vertical flutes persist up the slopes. The two summits lean apart.
    const profiles = small ? [[0,1],[3,1],[12,.85],[21,.61],[28,.34],[32,.09]]
      : [[0,1],[4,.98],[16,.85],[25,.67],[37,.49],[48,.29],[57,.16],[61,.08]]
    p.loft(0xf6fcff,profiles.length*2-1,n,(i,j) => {
      const k = Math.floor(i/2)
      const [h0,r0] = profiles[k], [h1,r1] = profiles[k+i%2]
      const h = (h0+h1)/2, r = (r0+r1)/2
      const a=j*turn/n+.05*Math.sin(i*3+j)
      const ridge=1+.11*Math.sin(7*a)+.088*Math.cos(3*a)+.105*Math.sin(j*16+i*4)+.055*Math.cos(j*11+i*2)
      const x=(small?27:46)*r*ridge*Math.cos(a)+(small ? .25 : -.24)*h
      const z=(small?21:28)*r*ridge*Math.sin(a)
      return [x,h*(1+.06*Math.sin(4*a+i)),z]
    })
    const ice=p.add(root,'Ice ridges','soft').geometry
    const paint=ice.attributes.color
    for(let i=0; i<paint.count; i++) {
      const t=Math.min(1,ice.attributes.position.getY(i)*28)
      paint.setXYZ(i,.58+.42*t,.85+.14*t,1-.035*t)
    }
  })
}
