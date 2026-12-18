import * as THREE from 'three'
import { model, Parts } from './parts'

const cream = 0xfff3cc
const yellow = 0xffd939
const black = 0x262938
const steel = 0x888b8c
const blue = 0x3c6396

// Nose points along +Z. The struts meet the wing spars above the wheel axles.
export const plane = model(() => {
  const body = new Parts()
  body.box([0,.057,-.004],[.029,.012,.168],cream,.004,[-.035,0,0])
  body.box([0,.068,-.023],[.028,.014,.126],black,.004)
  body.box([0,.073,.06],[.033,.022,.054],black,.006)
  body.box([0,.08,.008],[.041,.012,.057],blue,.005)
  body.box([0,.086,-.005],[.032,.018,.011],black,.004)
  body.box([0,.091,.026],[.035,.018,.006],0x80b8c1,.002,[.28,0,0])
  body.box([0,.063,-.083],[.082,.006,.032],cream,.0028)
  body.box([0,.078,-.084],[.007,.034,.021],cream,.003,[-.32,0,0])
  body.bar([0,.055,-.081],[0,.009,-.095],.0038,steel)
  body.bar([-.005,.009,-.095],[.005,.009,-.095],.009,black)
  for (const s of [-1,1]) {
    body.bar([s*.003,.079,-.085],[s*.004,.079,-.085],.005,0xc84234)
    body.bar([s*.004,.079,-.085],[s*.0045,.079,-.085],.003,cream)
    body.bar([s*.0045,.079,-.085],[s*.005,.079,-.085],.0018,blue)
    body.bar([s*.011,.055,-.075],[s*.01,.036,.009],.0038,black)
    body.bar([s*.01,.036,.009],[s*.012,.055,.044],.0038,black)
    body.cord([[s*.014,.077,.045],[s*.018,.086,.071],[s*.009,.083,.085]],.003,yellow,7)
    body.box([s*.016,.078,.065],[.009,.013,.04],yellow,.004,[.08,0,0])
    body.box([s*.075,.09,.012],[.111,.008,.044],cream,.0038,[0,0,s*.035])
    body.box([s*.13,.092,.012],[.013,.008,.043],yellow,.0036)
    body.bar([s*.012,.052,.032],[s*.093,.088,.011],.004,black)
    body.bar([s*.012,.054,.037],[s*.041,.018,.045],.004,black)
    body.bar([s*.032,.018,.045],[s*.053,.018,.045],.004,steel)
    body.part(new THREE.TorusGeometry(.0125,.0055,8,20),black,[s*.046,.018,.045],[0,Math.PI/2,0])
    body.bar([s*.041,.018,.045],[s*.052,.018,.045],.0098,yellow,.0098,20)
    body.bar([s*.052,.018,.045],[s*.053,.018,.045],.004,steel)
    for (let i=0; i<10; i++) {
      const x = s*(.028+i*.0105)
      const h = .09 + .035*(Math.abs(x)-.075)
      body.bar([x,h,.034],[x,h,.0345],.0029,0x847358,.0029,8)
      body.bar([x,h+.004,.007],[x,h+.0055,.007],.0031,cream,.0031,8)
      body.bar([s*.014,.067,-.078+.011*i],[s*.015,.067,-.078+.011*i],.0035,i%3?steel:blue,.0035,8)
    }
  }
  body.bar([0,.069,.083],[0,.069,.099],.009,steel,.006)
  const rotor = new Parts()
  for(let i=0; i<3; i++) {
    const a = Math.PI*2*i/3
    rotor.oval([-.025*Math.sin(a),.025*Math.cos(a),0],[.0055,.025,.0024],steel,[0,.22,a])
  }
  rotor.bar([0,0,-.003],[0,0,.005],.007,black,.005)
  rotor.oval([0,0,.005],[.004,.004,.003],yellow)
  const propeller = rotor.mesh()
  propeller.name = 'propeller'
  propeller.position.set(0,.069,.097)
  const seat = new THREE.Group()
  seat.name = 'pilot-seat'
  seat.position.set(0,.086,.009)
  return new THREE.Group().add(body.mesh(),propeller,seat)
})

export function spinPropeller(group: THREE.Group, seconds: number) {
  const propeller = group.getObjectByName('propeller')
  if (propeller) propeller.rotation.z = -seconds * 2.2
}

export const sunglasses = model(() => {
  const p = new Parts()
  p.box([0,.032,.048],[.136,.006,.007],0x191724,.002)
  for (const s of [-1,1]) {
    p.box([s*.063,.019,0],[.005,.005,.105],black,.002,[-.24,0,0])
    p.bar([s*.063,.007,-.049],[s*.063,.0025,-.06],.0025,black)
    for (let row=0; row<5; row++) {
      const x = s*.034
      const y = .027-row*.006
      p.box([x,y,.048],[.06 - .006*row,.006,.005],0x191724)
      if (row<4) for (const offset of [-.006,.005]) {
        p.box([x+.009+offset-.005*row,y,.0507],[.005,.006,.001],cream)
      }
    }
  }
  return new THREE.Group().add(p.mesh())
})
