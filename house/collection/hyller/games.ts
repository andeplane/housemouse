import * as THREE from 'three'
import { model, Parts } from './mesh'

const red = 0xbf3936, blue = 0x254b86, ivory = 0xfff1cf, sun = 0xffc053, ink = 0x30273c

// Lift-off lids, with a contrasting reveal at the bottom.
function carton(p: Parts, x:number, y:number, z:number, w:number, h:number, d:number, c:number) {
  p.box(ivory, [x,y+h*.16,z], [w-.003,h*.32,d-.003], .001)
  p.box(c, [x,y+h*.65,z], [w,h*.7,d], .002)
}
export const diamond = model(() => {
  const p = new Parts()
  p.box(red, [0,.138,0], [.428,.276,.066], .004)
  p.box(blue, [0,.182,.033], [.29,.063,.002], .001)
  // Original treasure trail with a faceted gem and a chain of checkpoints.
  p.box(0x86bfd3, [0,.083,.033], [.203,.13,.002], .001)
  p.print(0xeacd84,[0,.083,.0342],[[-.077,.025],[-.059,.054],[.018,.055],[.036,.033],
    [.076,.019],[.056,-.002],[.02,-.048],[-.004,-.057],[-.026,-.013],[-.063,-.006]])
  p.cord(0x664638, Array.from({length:15},(_,i): [number,number,number] =>
    [.056*Math.sin(i*.55),.04+i*.007,.035]),.0011,26)
  for(let i=0;i<5;i++) {
    const x = -.061 + .008*i
    p.print(0x689460,[x,.117,.0346],[[-.006,0],[0,.013],[.006,0]])
  }
  p.oval(sun,[-.083,.039,.035],[.009,.009,.001])
  p.print(ivory,[.07,.051,.035],[[-.009,0],[.009,0],[0,.015]])
  for (let i=0;i<15;i++) p.oval(i%4 ? red : sun, [.056*Math.sin(i*.55),.04+i*.007,.036], [.005,.005,.001],8)
  for (const s of [-1,1]) p.bead(ivory,[s*.17,.052,.033],.013)
  for (let i=-2;i<=2;i++) p.bead(i ? 0x7de9eb : ivory,[i*.045,.185,.034],i ? .013 : .023)
  return p.group()
})

function puzzles(right:boolean) {
  return model(() => {
    const p = new Parts()
    let y = 0
    const colors = right ? [0xc3b06d,ivory,0xcd9182,ivory] : [0x93bddc,ivory,ivory,ivory,0x98502e,ivory]
    colors.forEach((color,i) => {
      const w = (right ? .291 : .337) - .014*i
      const h = right ? .051 : .036
      const d = w * .72
      const x = .006*Math.cos(i*4), z = .105-d/2 + .004*Math.sin(i*5)
      carton(p,x,y,z,w,h,d,color)
      const front = z+d/2+.0008
      p.box(blue,[x-w*.4,y+h*.65,front],[w*.196,h*.67,.002])
      p.box(i===4 ? sun : 0xd9bcb0,[x+.004,y+h*.65,front],[w*.34,.012,.002],.0009)
      for(let j=0;j<3;j++) p.oval([red,blue,sun][j],[x+w*.25+j*.017,y+h*.62,front],[.006,.007,.001],8)
      if (i===colors.length-1) {
        const top = y+h+.0004
        p.box(right ? 0x678966 : 0x6898b8,[x,top,z],[w*.94,.001,d*.9])
        p.oval(sun,[x-.07,top+.001,z-.04],[.021,.001,.021],14)
        for (let k=0;k<3;k++) {
          p.print([0x457d7f,0x2c5658,0x539367][k],[x-.05+k*.05,top+.0016+k*.0002,z],
            [[-.061,-.06],[.003,.05+.011*k],[.061,-.06]],[-Math.PI/2,0,0])
        }
        for (const pos of [-.05,.038]) {
          p.box(ink,[x+pos,top+.002,z],[.001,.001,d*.9])
          p.box(ink,[x,top+.002,z+pos],[w*.94,.001,.001])
          p.oval(ink,[x+pos,top+.002,z-.022],[.009,.0008,.009])
        }
      }
      y+=h
    })
    if(right) p.cord(ink,[[-.05,y-.002,.051],[-.053,y+.009,.117],[0,y-.025,.128],[.03,y,.067]],.003)
    return p.group()
  })
}
export const puzzlesLeft = puzzles(false)
export const puzzlesRight = puzzles(true)

export const cards = model(() => {
  const p = new Parts()
  for(let i=0;i<5;i++){
    p.box(red, [0,.012+i*.024,0], [.068,.024,.094],.002)
    p.box(ivory, [0,.012+i*.024,.047], [.054,.017,.001])
    p.bead(blue,[0,.012+i*.024,.048],.004)
  }
  p.box(ivory,[0,.12,0],[.061,.001,.088])
  p.oval(blue,[0,.121,.004],[.013,.001,.013])
  for(const s of [-1,1]) p.oval(blue,[s*.009,.121,-.004],[.009,.001,.009])
  p.box(blue,[0,.121,-.015],[.005,.001,.013])
  return p.group()
})

export const diceGames = model(() => {
  const p = new Parts()
  p.box(ivory,[0,.074,-.026],[.186,.148,.133],.003)
  p.box(ink,[0,.072,.06],[.177,.144,.038],.005)
  p.cord(red,[[-.038,.144,.06],[-.027,.155,.06],[.029,.155,.06],[.038,.144,.06]],.004)
  for(let i=0;i<5;i++) p.oval(0x776373,[-.063+.031*i,.073+.022*Math.sin(i*2),.079],[.012,.015,.003])
  carton(p,0,.148,-.023,.193,.036,.163,0xdc6839)
  for(const s of [-1,1]){
    const x = s*.034
    p.box(ivory,[x,.184,-.02],[.06,.002,.06],.001)
    for(const a of [-1,1]) for(const b of [-1,1]) p.oval(ink,[x+a*.017,.185,-.02+b*.017],[.004,.001,.004],8)
    if(s>0) p.oval(ink,[x,.185,-.02],[.004,.001,.004],8)
  }
  return p.group()
})

export const planeGame = model(() => {
  const p = new Parts()
  p.box(ivory,[0,.109,0],[.23,.218,.067],.004)
  p.oval(0x8cd5ef,[0,.107,.034],[.104,.094,.002],16)
  for (const side of [-1,1]) {
    for(let j=0;j<3;j++) p.oval(ivory,[side*.051+.014*j,.15+.018*side+.006*(j%2),.036],[.014,.009,.001])
  }
  p.box(red,[0,.105,.038],[.146,.021,.006],.003,[0,0,.29])
  p.box(red,[-.023,.125,.04],[.097,.014,.006],.003,[0,0,.29])
  p.oval(red,[.064,.133,.039],[.011,.023,.004],10,[0,0,-.42])
  for(const x of [-.038,.022]) {
    p.box(ink,[x,.097+.295*x,.042],[.004,.059,.003],0,[0,0,.29])
    p.oval(ink,[x+.008,.07+.295*x,.042],[.009,.009,.003])
  }
  p.oval(sun,[0,.106,.046],[.022,.038,.013])
  p.oval(blue,[0,.106,.058],[.038,.006,.003],12,[0,0,-.45])
  return p.group()
})

export const puzzlePiece = model(() => {
  const outline = new THREE.Shape()
  outline.moveTo(-.014,-.012)
  outline.lineTo(-.003,-.012)
  outline.bezierCurveTo(-.009,-.003,.009,-.003,.003,-.012)
  outline.lineTo(.014,-.012)
  outline.lineTo(.014,-.003)
  outline.bezierCurveTo(.023,-.009,.023,.009,.014,.003)
  outline.lineTo(.014,.012)
  outline.lineTo(.003,.012)
  outline.bezierCurveTo(.009,.021,-.009,.021,-.003,.012)
  outline.lineTo(-.014,.012)
  outline.lineTo(-.014,.003)
  outline.bezierCurveTo(-.005,.009,-.005,-.009,-.014,-.003)
  outline.closePath()
  const p = new Parts()
  p.add(new THREE.ExtrudeGeometry(outline, {depth:.002,curveSegments:8,
    bevelSegments:1,bevelSize:.0003,bevelThickness:.0003}),ink,[0,.0003,0],[-Math.PI/2,0,.23])
  return p.group()
})

export const keepsake = model(() => {
  const p = new Parts()
  p.box(0x952e32,[0,.018,0],[.055,.036,.041],.002)
  p.box(0xcd5035,[0,.036,0],[.056,.006,.043],.001)
  p.oval(ivory,[-.008,.019,.021],[.013,.013,.001],14)
  p.bead(sun,[-.008,.019,.022],.007)
  p.box(0x278262,[.009,.046,0],[.014,.014,.014],.002)
  for(const i of [-1,0,1]) p.oval(ivory,[.009+i*.003,.046+i*.003,.007],[.001,.001,.0005],8)
  return p.group()
})
