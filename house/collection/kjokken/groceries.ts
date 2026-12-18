import { type Form, cream, ink, steel, gold, bone, copper, ochre, sage, cocoa, wood } from './form'

// Small illustrated labels instead of bitmap textures. The roundels and sprigs
// remain visible even at the mouse camera's close clipping distance.
export function bottle(p: Form,x: number,z: number,r: number,h: number,c: number,
                       paper=cream,cap=ink,fruit=copper) {
  p.turn(c,x,0,z,[[0,0],[r*.86,0],[r,.026*h],[r,.61*h],[r*.93,.67*h],
    [r*.52,.74*h],[r*.41,.78*h],[r*.41,.94*h],[0,.94*h]])
  p.tin(cap,x,.907*h,z,r*.51,h*.093,12)
  p.tin(gold,x,h*.883,z,r*.46,.003,12)
  p.turn(paper,x,h*.16,z,[[r*1.016,0],[r*1.016,h*.38]])
  p.tin(paper,x,h*.156,z,r*1.025,.0025)
  p.ball(fruit,x,h*.314,z+r,r*.53,.074*h,r*.102)
  p.ball(sage,x+r*.21,h*.396,z+r,r*.25,.014*h,r*.07,8)
  p.slab(gold,x,h*.46,z+r,.82*r,.012*h,.002)
  p.cord(0xfbe9c8,.0009,[[x-r*.76,h*.62,z+r*.65],[x-r*.67,h*.677,z+r*.63],[x-r*.37,h*.735,z+r*.43]])
}

export function jar(p: Form,x: number,z: number,r: number,h: number,c: number,cap=ink,paper=cream) {
  p.turn(c,x,0,z,[[0,0],[r*.84,0],[r,.07*h],[r,.74*h],[r*.89,.83*h],[r*.86,.91*h],[0,.91*h]],12)
  p.tin(cap,x,.825*h,z,r*1.016,h*.175,12)
  p.turn(paper,x,h*.2,z,[[r*1.015,0],[r*1.015,h*.41]],12)
  p.ball(c,x,h*.405,z+r,r*.46,h*.141,.002,8)
  p.slab(gold,x,h*.42,z+r+.002,.53*r,.003,.001)
}

export function carton(p: Form,x: number,z: number,w: number,h: number,d: number,c: number,seal=cream) {
  p.slab(c,x,0,z,w,h,d,.002)
  p.slab(seal,x,.075*h,z+d/2,w*.98,.13*h,.001)
  p.slab(seal,x,.838*h,z+d/2,w*.98,.036*h,.001)
  p.ball(seal,x,h*.535,z+d/2,w*.345,.21*h,.0018,10)
  p.ball(c,x,h*.525,z+d/2+.0018,w*.147,.115*h,.0013,8)
  p.slab(c,x,.13*h,z+d/2+.0006,w*.42,.02*h,.001)
  p.slab(seal,x,h,z,w*.88,.0007,.002)
}

export function packet(p: Form,x: number,z: number,w: number,h: number,c: number,seal=cream) {
  const r = w*.5
  p.turn(c,x,0,z,[[0,0],[r*.87,0],[r,h*.12],[r*.94,h*.64],[r*.78,h*.91],[0,h*.98]],10,.51)
  p.slab(c,x,h*.9,z,w*.96,h*.1,.006)
  p.slab(seal,x,h*.937,z,w*.93,h*.02,.007)
  p.ball(seal,x,h*.43,z+r*.46,w*.3,h*.185,.005)
  p.ball(c,x,h*.44,z+r*.48+.004,w*.14,h*.08,.002,8)
}

export function can(p: Form,x: number,z: number,r: number,h: number,c: number) {
  p.tin(c,x,0,z,r,h)
  p.tin(steel,x,h-.003,z,r,.004)
  for (const y of [.004,h]) p.loop(cream,x,y,z,r,r,.0015,8)
  p.loop(steel,x,h+.001,z+r*.21,r*.21,r*.35,.002,8)
  p.loop(0x909a9b,x,h+.001,z,r*.76,r*.76,.001,8)
  p.ball(cream,x,.52*h,z+r,r*.62,.28*h,.003,8)
  p.ball(copper,x,.52*h,z+r+.003,r*.27,r*.28,.002,8)
}

export function bowl(p: Form,x: number,z: number,r: number,h: number,c: number) {
  p.turn(c,x,0,z,[[0,0],[r*.47,0],[r*.55,h*.057],[r*.79,h*.31],
    [r*.95,h*.67],[r,h*.94],[r*.99,h],[r*.945,h],[r*.905,h*.69],[r*.75,h*.377],
    [r*.47,h*.123],[0,h*.12]],20)
}

export function mug(p: Form,x: number,z: number,r: number,h: number,c: number,flowers=false) {
  p.turn(c,x,0,z,[[0,0],[r*.69,0],[r*.84,h*.105],[r,h*.95],[r,h],[r*.91,h],
    [r*.81,h*.18],[r*.62,h*.11],[0,h*.10]])
  p.cord(c,.0037,[[x+r*.9,h*.85,z],[x+r*1.43,h*.86,z],[x+r*1.53,h*.58,z],
    [x+r*1.26,h*.38,z],[x+r*.83,h*.32,z]])
  if (flowers) {
    for (let i=0;i<6;i++) {
      const a=i*Math.PI/3
      p.ball(ink,x+r*.25*Math.cos(a),h*.69+r*.25*Math.sin(a),z+r*.923,r*.15,r*.15,.0016,8)
    }
    p.ball(ochre,x,h*.69,z+r*.963,r*.14,r*.14,.0015,8)
    p.loop(gold,x,h,z,r*.964,r*.964,.001,10)
  }
}

export function lunchBox(p: Form,x: number,z: number,w: number,h: number,d: number,c: number,lid=bone) {
  p.slab(c,x,0,z,w*.965,h-.009,d*.96,.015)
  p.slab(lid,x,h-.011,z,w,.011,d,.015)
  p.slab(lid,x,h-.018,z+d*.492,w*.34,.015,.005)
  p.slab(0xfff6de,x,h,z,w*.5,.0008,d*.29,.005)
}

export function scoop(p: Form,x: number,z: number,y: number) {
  p.ball(steel,x,y+.008,z,.016,.009,.015)
  p.cord(steel,.0028,[[x,y+.012,z],[x+.063,y+.011,z],[x+.088,y+.007,z]])
  p.ball(wood,x+.092,y+.007,z,.014,.004,.006)
}

export function moka(p: Form,x: number,z: number,h: number) {
  p.turn(steel,x,0,z,[[0,0],[.041,0],[.043,h*.04],[.028,h*.42],[.038,h*.47],
    [.032,h*.5],[.037,h*.93],[.041,h*.96],[0,h]],12)
  p.tin(ink,x,h,z,.009,.009)
  p.tin(cocoa,x,h*.434,z,.033,.005)
  p.cord(ink,.007,[[x+.032,.89*h,z],[x+.056,.88*h,z],[x+.06,.64*h,z],[x+.052,h*.53,z]])
  p.cord(steel,.008,[[x-.025,.65*h,z],[x-.036,.78*h,z],[x-.052,.93*h,z]])
}
