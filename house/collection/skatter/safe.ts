import { Part, model, pivot } from './parts'

const black = 0x212231, edge = 0x393844, gap = 0x10111a
const silver = 0xd8d4c9, shadow = 0x918f8d, ivory = 0xfff8da

// Inlaid strokes, so the buttons stay legible without a font or a canvas.
function numeral(p: Part, glyph: string, x: number, y: number, z: number, size: number) {
  const strokes: Record<string, string> = {
    '0':'abcdef','1':'bc','2':'abged','3':'abgcd','4':'fgbc','5':'afgcd',
    '6':'afgecd','7':'abc','8':'abcdefg','9':'afgbcd',
  }
  p.at([x,y,z],[0,0,0],() => {
    const w=size*.27, h=size*.5, t=size*.15
    if (glyph==='*' || glyph==='#') {
      for (const a of glyph==='*' ? [0,Math.PI/3,-Math.PI/3] : [-.14,1.48]) {
        for (const d of glyph==='*' ? [0] : [-.18,.18]) {
          p.box(ivory,[Math.cos(a)*d*size,Math.sin(a)*d*size,0],[t,size,.35],0,[0,0,a])
        }
      }
      return
    }
    for (const s of strokes[glyph]) {
      if ('agd'.includes(s)) p.box(ivory,[0,h*(1-'agd'.indexOf(s)),0],[2*w+t,t,.35])
      else p.box(ivory,['bc'.includes(s)?w:-w,'bf'.includes(s)?h/2:-h/2,0],[t,h,.35])
    }
  })
}

export const safe = model('Sparebøsse', root => {
  const body = new Part()
  // An open cabinet with a recessed floor, inner shadow and two real slots.
  body.box(black,[0,6,0],[140,12,126],3)
  body.box(gap,[0,12,-6],[129,2,111],.9)
  body.box(edge,[0,94,-59],[137,169,7],2)
  for (const d of [-1,1]) {
    body.box(black,[d*66,95,-6],[8,168,114],2)
    body.box(edge,[d*65.5,72,50],[8,119,3],1)
    body.box(black,[d*47,184,0],[46,12,126],2)
    for (const z of [-53,53]) {
      body.rod(gap,[d*58,189,z],[d*58,192,z],4,12)
      body.rod(edge,[d*58,191.8,z],[d*58,192.5,z],3.2,12)
    }
  }
  body.box(black,[0,184,-40],[48,12,46],1.4)
  body.box(black,[0,184,25],[48,12,76],1.4)
  body.box(gap,[0,180,-15],[49,1,5])
  body.box(edge,[0,190,32],[77,1.5,23],.7)
  body.box(gap,[0,191,40],[68,1,1.5])
  body.box(black,[0,142,56],[140,20,14],1.4)
  body.box(black,[0,170,56],[140,18,14],1.4)
  for (const s of [-1,1]) {
    body.box(black,[s*60,156,56],[20,13,14],1.4)
    body.box(edge,[0,156.5+5*s,63],[105,3,3],1)
    body.box(edge,[s*51,156.5,63],[3,11,3],1)
  }
  body.box(gap,[0,156,45],[104,16,2])
  body.box(shadow,[-23,142,63.3],[66,10,1],.4)
  for (let i=0; i<4; i++) {
    const x = -47+i*16, amount = ['50','100','200','500'][i]
    body.box(black,[x,142,64],[15.4,8.6,.8])
    Array.from(amount).forEach((v,j) => numeral(body,v,x+4*(j-(amount.length-1)/2),142,64.5,4.4))
  }
  body.plate(shadow,[[26,144],[37,148],[48,144],[46,133],[37,126],[28,133]],63.1,.7)
  body.plate(silver,[[28,143],[37,146],[46,143],[44,134],[37,129],[30,134]],64,.5)
  for (const a of [-.72,.72]) body.box(shadow,[37,138,64.7],[2,13,.55],0,[0,0,a])
  for (const y of [24,113]) body.rod(edge,[68,y-8,52],[68,y+8,52],3.4,10)
  body.add(root,'safe-body')

  // The right pivot opens toward the player (+Y rotation). The wheel turns in door space.
  const hinge = pivot(root,'safe-door',68,0,52)
  const door = new Part()
  door.at([-68,0,-52],[0,0,0],() => {
    door.box(black,[0,72,57],[135,117,10],2.3)
    door.box(edge,[0,73,51],[119,100,4],1.9)
    door.plate(silver,[
      [-68,42],[-68,128],[5,128],[24,114],[68,114],[68,29],
      [-8,29],[-17,42],
    ],62,4,1)
    door.box(gap,[31,71,67],[59,74,3],1.3)
    door.box(gap,[0,47,67],[23,15,3],1.3)
    door.rod(0x936243,[-5,47,68],[-5,47,69],3,12)
    door.oval(0xfbc577,[-5,47,69.1],[1.8,1.8,.85])
    for (let i=0; i<12; i++) {
      const x = 14+(i%3)*16.9, y = 96.5-17*Math.floor(i/3)
      door.box(0x86827c,[x,y,70],[13.7,13.8,5],1.9)
      numeral(door,'123456789*0#'[i],x,y,72.6,7.2)
    }
    for (const a of [-.78,.78]) door.box(0xeeeade,[-32,85,68],[8,72,5],1.5,[0,0,a])
    door.rod(shadow,[-32,85,66],[-32,85,72],26,32,25)
    door.ring(0xf8f0db,[-32,85,72],24,1.6,[0,0,0],[1,1,1],32)
    door.rod(gap,[-32,85,71],[-32,85,74],22.8,32)
    for (let i=0; i<9; i++) door.box(edge,[-49+i*4,28,62],[2,12,1],0,[0,0,.32])
  })
  door.add(hinge,'safe-keypad','metal')
  const wheel = pivot(hinge,'safe-knob',-100,85,22)
  const grip = new Part()
  grip.rod(black,[0,0,-1],[0,0,7],21.5,32,21)
  grip.ring(edge,[0,0,7],19.4,1.4,[0,0,0],[1,1,1],32)
  grip.box(gap,[0,0,10],[40,14,10],4.8)
  grip.box(edge,[0,2,14.9],[29,1,1],.4)
  grip.add(wheel,'safe-grip')
})
