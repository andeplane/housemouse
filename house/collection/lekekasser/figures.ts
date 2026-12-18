import * as THREE from 'three'
import { model, Parts, type XYZ } from './parts'

const gold = 0xffcb3a, ink = 0x232132, blue = 0x335991, red = 0xbf3b34
const ivory = 0xfff4d7, green = 0x277958, plum = 0x863e72, brown = 0x723f2d
const coats = [red, green, ivory, blue, plum, 0x8eb5d2, 0xdbc194, ink]
const tiny = new THREE.SphereGeometry(1, 6, 4)
const hand = new THREE.TorusGeometry(.0019,.00085,4,8,4.8)
type Costume = 'pirate' | 'wizard' | 'banana' | 'crew'

function figure(costume: Costume, n: number) {
  const p = new Parts()
  const hero = costume === 'pirate'
  const fruit = costume === 'banana'
  const shirt = fruit ? gold : coats[n % coats.length]
  const pants = hero || fruit ? ink : coats[(n * 3 + 2) % coats.length]
  for (const s of [-1,1]) {
    const x = .0038 * s
    p.box([x,.007,0],[.0072,.014,.008],pants,hero ? .001 : 0)
    p.box([x,.002,.0052],[.0072,.004,.0024],hero ? brown : pants)
    p.bar([s*.008,.024,0],[s*.012,.017,.004],.0034,shirt,.0027,7)
    p.part(hand,gold,[s*.012,.015,.005],[0,0,s===1?-1.7:-.1])
  }
  p.box([0,.02,0],[.015,.013,.01],shirt,hero ? .0015 : 0)
  p.box([0,.015,.005],[.015,.0025,.001],ink)
  p.box([0,.015,.0056],[.003,.0025,.001],gold)
  p.bar([0,.026,0],[0,.037,0],.0062,gold,.0062,hero?16:9)
  p.bar([0,.037,0],[0,.039,0],.0025,gold,.0025,8)
  if (fruit) {
    p.cord([[0,.015,0],[0,.03,-.002],[0,.042,-.001],[0,.051,.004]],.0072,0xffe542)
    p.oval([0,.05,.004],[.0071,.005,.0071],0xffe542)
    p.bar([0,.052,.004],[0,.058,.007],.0029,brown,.0023)
    p.oval([0,.032,.004],[.0054,.0054,.0026],0xffed98)
    p.oval([0,.015,0],[.0072,.0072,.0072],0xffe542)
  }
  if (costume==='wizard') {
    p.bar([0,.036,0],[0,.038,0],.011,plum)
    p.bar([0,.038,0],[.003,.051,-.003],.007,plum,.0008)
    p.bar([.0004,.039,-.0004],[.00065,.0405,-.00065],.0068,gold,.0061)
    p.bar([-.006,.026,.005],[.005,.018,.005],.001,0xd89541,.001,6)
    p.part(tiny,gold,[.001,.022,.006],[0,0,0],[.002,.002,.001])
  }
  if (hero) {
    p.box([0,.022,.005],[.004,.009,.001],ivory)
    p.bar([-.007,.025,.005],[.006,.016,.006],.001,brown)
    p.bar([0,.035,0],[0,.037,0],.0066,red)
    p.oval([0,.037,0],[.012,.0016,.008],ink)
    p.oval([0,.038,0],[.008,.006,.007],ink)
    for (const s of [-1,1]) {
      p.oval([s*.007,.039,.005],[.006,.002,.002],ink,[0,0,s*.28])
      p.oval([s*.00065,.04,.0068],[.0004,.0004,.0004],ink)
    }
    p.oval([0,.04,.006],[.0019,.0019,.0008],ivory)
    p.oval([-.0024,.032,.0059],[.002,.0018,.0007],ink)
    p.cord([[-.0058,.034,.0025],[-.0024,.032,.006],[.002,.035,.006],[.005,.036,.004]],.00038,ink)
    p.part(new THREE.TorusGeometry(.0015,.00045,5,10),gold,[.0065,.029,.001])
    p.bar([.012,.012,.005],[.012,.02,.005],.001,brown)
    p.bar([.008,.019,.005],[.016,.019,.005],.001,gold)
    p.cord([[.012,.019,.005],[.013,.03,.005],[.016,.036,.005]],.0011,0xb7cbd2)
  } else if (costume==='crew') {
    if (n%2) p.bar([0,.035,0],[0,.04,0],.007,n%3?brown:blue,.005,8)
    if (n%3===0) {
      p.box([0,.023,.005],[.014,.002,.001],ivory)
      p.box([0,.019,.005],[.014,.002,.001],ivory)
    } else {
      p.bar([-.006,.026,.005],[.005,.017,.005],.001,n%2?brown:ink,.001,6)
      p.box([.004,.022,.005],[.003,.002,.0015],gold)
    }
  }
  for (const s of [-1,1]) {
    if (!hero || s===1) p.part(tiny,ink,[s*.0023,.032,.006],[0,0,0],[.00077,.001,.0008])
  }
  p.cord([[-.002,.03,.006],[0,.029,.00645],[.002,.03,.006]],.00035,ink,4)
  return p.geometry()
}

function character(costume: Costume, n: number) {
  return model(() => {
    const p = new Parts()
    p.part(figure(costume,n),0xffffff)
    return new THREE.Group().add(p.mesh())
  })
}

export const pirate = character('pirate', 0)
export const banana = character('banana', 0)
export const wizard = character('wizard', 4)
export const sailor = character('crew', 3)

// One baked pile, with simple lower layers seen only through the dark mesh.
export function fillFigures(p: Parts) {
  const crew = coats.map((_,i) => figure('crew', i))
  const turn = new THREE.Euler()
  const rot = new THREE.Quaternion()
  const down = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2,0,0))
  for (let i=0; i<27; i++) {
    const x = (i%9-4)*.028
    const z = Math.floor(i/9)*.061-.061
    const a = Math.sin(i*16.8)*.61 + (i%3===0?Math.PI:0)
    const shape = i===14?figure('banana',0):i===16?figure('wizard',4):crew[(i*5)%8]
    rot.setFromEuler(turn.set(.22*Math.sin(i),a,.31*Math.cos(i))).multiply(down)
    const center: XYZ = [x+.02*Math.sin(a),.095+.003*Math.cos(3*i),z+.02*Math.cos(a)+.009*Math.sin(2*i)]
    p.part(shape,0xffffff,center,rot)
  }
  p.box([0,.04,0],[.229,.069,.164],0x343143,.011)
  for(let i=0; i<30; i++) {
    const x = (i%10-4.5)*.023
    const z = (Math.floor(i/10)-1)*.061+.025*Math.cos(i*4)
    const a = i*2.4
    p.box([x,.079,z],[.014,.011,.029],coats[(i*5+2)%8],0,[.11,a,.33])
    p.part(tiny,i%3?gold:ink,[x+.018*Math.sin(a),.081,z+.018*Math.cos(a)],
      [0,0,0],[.006,.006,.006])
  }
  for (let i=0; i<54; i++) {
    const front = i<36
    const x = front ? (i%12-5.5)*.020 : i%2?.119:-.119
    const z = front ? .093 : ((Math.floor(i/2)%9)-4)*.020
    const y = front ? .020+.024*Math.floor(i/12) : .053+.022*Math.cos(i)
    p.box([x,y,z],[.015,.021,.014],coats[(i*3)%8],0,[.12*i,.2*i,.33*i])
    p.part(tiny,i%3?gold:ink,[x,y+.011,z],[0,0,0],[.006,.006,.006])
  }
}
