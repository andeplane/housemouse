import * as THREE from 'three'
import { model, Parts, type XYZ } from './parts'

const paper = 0xfff5df, charcoal = 0x292536, gold = 0xda9c4d, coral = 0xe55f4e
const blue = 0x345c8d, mint = 0x3d9b7f, steel = 0xb0b8c6, cocoa = 0x704433

// Repeating house shapes on the sheet underneath the pirate toys.
export const pirateKit = model(() => {
  const p = new Parts()
  p.box([0,.0007,0],[.216,.0014,.172],paper,.0006)
  for (let i=0; i<5; i++) {
    const x = i*.036-.064
    p.cord([[x-.012,.0015,.056],[x,.0015,.046],[x+.012,.0015,.056],
      [x+.012,.0015,.073],[x-.012,.0015,.073],[x-.012,.0015,.056]],.00075,blue,12)
    p.box([x,.0016,.065],[.006,.0006,.009],blue)
  }
  // Rounded black toy pistol and a paper eye patch.
  p.bar([-.062,.012,-.009],[.087,.012,-.009],.01,charcoal,.008,14)
  p.bar([.08,.012,-.009],[.087,.012,-.009],.0093,coral)
  p.bar([-.048,.012,-.009],[-.087,.013,.039],.01,charcoal,.0125)
  p.oval([-.086,.013,.039],[.014,.011,.014],charcoal)
  p.part(new THREE.TorusGeometry(.012,.0023,5,14),charcoal,[-.034,.011,.006],[Math.PI/2,0,0])
  p.oval([-.052,.022,-.007],[.01,.0025,.007],steel)
  p.box([-.006,.022,-.009],[.019,.002,.004],steel,.0008)
  p.box([-.054,.005,-.053],[.083,.007,.047],charcoal,.003)
  p.box([-.054,.009,-.053],[.072,.001,.039],paper)
  for (let i=0;i<4;i++) {
    const x = -.08+.017*i
    p.oval([x,.01,-.057],[.006,.001,.008],charcoal,[0,.35,0])
  }
  p.oval([.057,.006,-.054],[.031,.004,.022],charcoal)
  p.cord([[.03,.006,-.052],[.007,.004,-.031],[.064,.004,-.029],[.099,.004,-.064],[.085,.006,-.056]],.0016,charcoal)
  return new THREE.Group().add(p.mesh())
})

export const paperRolls = model(() => {
  const p = new Parts()
  const corners: XYZ[] = [[-.115,.012,-.047],[.106,.012,-.058],[.087,.012,.064],[-.115,.012,-.047]]
  for (let i=0; i<3; i++) {
    const a = new THREE.Vector3(...corners[i]), b = new THREE.Vector3(...corners[i+1])
    p.bar(a.toArray(),b.toArray(),.012,paper,.007,16)
    const direction = b.clone().sub(a).normalize()
    for (const t of [.24,.68]) {
      const center = a.clone().lerp(b,t)
      p.bar(center.toArray(),center.addScaledVector(direction,.003).toArray(),.0123-.005*t,0xb4a8a2)
    }
  }
  for (let i=0;i<4;i++) {
    const x = i*.011-.05
    p.cord([[x-.038,.003,.034],[x+.006,.008,.017],[x-.024,.005,.003],
      [x-.032,.008,.027],[x+.028,.009,.054]],.0017,steel)
  }
  return new THREE.Group().add(p.mesh())
})

export const partsBag = model(() => {
  const p = new Parts()
  p.box([0,.0015,0],[.226,.003,.122],0xf7d6c9,.001)
  for (let i=0;i<21;i++) {
    const x = (i%7-3)*.028, z = (Math.floor(i/7)-1)*.031
    const c = [0xe5ad51,mint,0x9f6385,paper,blue,cocoa,coral,0x6a8eaa][i%8]
    p.box([x,.011,z],[.023,.015,.018],c,0,[.16,i*.71,.08])
    p.bar([x,.018,z],[x,.021,z],.005,c,.005,8)
  }
  p.box([0,.013,-.056],[.224,.022,.009],0xe68f98,.004)
  p.box([0,.022,-.056],[.218,.005,.004],0xf6bcc2,.002)
  const film = new THREE.Mesh(new THREE.SphereGeometry(1,16,10,0,Math.PI*2,0,Math.PI/2),
    new THREE.MeshStandardMaterial({color:0xffebd9, transparent:true, opacity:.24, depthWrite:false, roughness:.35}))
  film.position.y=.002
  film.scale.set(.124,.046,.072)
  return new THREE.Group().add(p.mesh(),film)
})

export const island = model(() => {
  const p = new Parts()
  p.box([0,.003,0],[.206,.006,.19],0x3466a0,.0028)
  p.box([.006,.009,.003],[.148,.007,.121],0x659654,.003)
  p.box([-.02,.016,.006],[.093,.008,.084],mint,.003)
  for (let i=0;i<9;i++) {
    const a = i*2.4
    const x = .047*Math.cos(a)-.019, z = .042*Math.sin(a)
    p.box([x,.029,z],[.026,.018+i*.002,.02],i%3?0x585564:charcoal,.004,[0,a,0])
    p.bar([x,.036+.001*i,z],[x,.041+.001*i,z],.005,0x777789,.005,8)
  }
  p.bar([.048,.012,-.033],[.058,.095,-.045],.009,cocoa,.006)
  for(let i=0; i<7; i++) {
    const a = i*Math.PI*2/7
    p.oval([.058+.022*Math.sin(a),.091,-.045+.022*Math.cos(a)],[.01,.004,.032],
      i%2?0x287855:0x54994d,[0,a,0])
  }
  p.box([.041,.024,.036],[.036,.025,.029],cocoa,.003)
  p.bar([.023,.037,.036],[.059,.037,.036],.014,0x995333)
  p.box([.041,.034,.051],[.01,.012,.003],gold,.001)
  return new THREE.Group().add(p.mesh())
})

// Three illustrated sheets.
export const wallArt = model(() => {
  const p = new Parts()
  for (const i of [-1,0,1]) {
    const x = i*.171
    p.box([x,.112,0],[.159,.224,.0018],paper,.0008)
    p.box([x,.218,.001],[.046,.012,.001],0xe8d9b4)
    if (i===0) {
      p.bar([0,.128,.001],[0,.128,.002],.061,0xffd064,.061,32)
      for (let j=0;j<7;j++) {
        const a = (j-3)*.43
        p.oval([.043*Math.sin(a),.065+.054*Math.cos(a),.003],[.014,.038,.0005],
          j%2?mint:0x70aa66,[0,0,-a])
      }
      p.bar([0,.066,.003],[0,.066,.004],.017,coral,.017,16)
    } else {
      p.box([x,.111,.0012],[.15,.211,.0004],i<0?0x608dbc:0x7ba2be)
      p.bar([x-.035,.162,.0015],[x-.035,.162,.0019],.019,0xffdc78,.019,22)
      for (let j=0;j<3;j++) {
        const dx = x+(j-1)*.036
        const h = .087+.018*Math.sin(j*4+i), z = .002+j*.0006
        p.box([dx,.069,z],[.053,.053,.0005],j%2?blue:0x416e88,0,[0,0,Math.PI/4])
        p.cord([[dx-.02,h-.018,z+.0005],[dx,h,z+.0005],[dx+.02,h-.018,z+.0005]],.003,paper,6)
      }
      p.box([x,.026,.004],[.15,.041,.0006],paper)
      const flake = new THREE.OctahedronGeometry(.002)
      for (let j=0;j<15;j++) {
        p.part(flake,paper,[x+.065*Math.sin(j*5),.118+.083*Math.abs(Math.sin(j)),.0024])
      }
    }
  }
  return new THREE.Group().add(p.mesh())
})
