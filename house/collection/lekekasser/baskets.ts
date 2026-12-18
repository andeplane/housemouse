import * as THREE from 'three'
import { model, Parts } from './parts'
import { fillFigures } from './figures'

const half = .112
const lip = 0x494650

// One shared diamond cutout pattern for all the baskets.
function netting() {
  const bytes = new Uint8Array(16 * 16 * 4)
  for (let i=0; i<256; i++) {
    const edge = Math.abs(Math.abs(i%16-8) + Math.abs(Math.floor(i/16)-8) - 8)
    bytes.set([255,255,255,edge<2?255:0],4*i)
  }
  const map = new THREE.DataTexture(bytes,16,16)
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.generateMipmaps = true
  map.magFilter = THREE.LinearFilter
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.needsUpdate = true
  const material = new THREE.MeshStandardMaterial({color:0x413b42,map,alphaTest:.35,side:THREE.DoubleSide})
  const sides = new THREE.BoxGeometry(.256,.098,2*half)
  const uv = sides.getAttribute('uv')
  for(let i=0;i<uv.count;i++) {
    uv.setXY(i,uv.getX(i)*(i<8 ? half*250 : 32),uv.getY(i)*12)
  }
  // Remove top and bottom panels and keep both pairs of vertical sides.
  sides.setIndex([0,1,4,5].flatMap(side => [0,2,1,2,3,1].map(v => v+4*side)))
  sides.clearGroups()
  sides.translate(0,.051,0)
  return new THREE.Mesh(sides,material)
}

const net = netting()

function frame(p: Parts) {
  p.box([0,.003,0],[.26,.006,half*2+.004],lip,.003)
  for (const s of [-1,1]) {
    p.box([s*.128,.103,0],[.009,.011,2*half+.006],lip,.004)
    p.box([0,.103,s*half],[.264,.011,.009],lip,.004)
    // Runners reach the pine dividers on each side of the opening.
    p.box([s*.139,.104,0],[.014,.006,.218],0x514a4e,.0025)
    for(const d of [-1,1]) {
      p.bar([s*.128,.003,d*half],[s*.128,.101,d*half],.0026,lip)
    }
  }
}

function basket(fill: (p:Parts)=>void) {
  return model(() => {
    const p = new Parts()
    frame(p)
    fill(p)
    return new THREE.Group().add(p.mesh(),net.clone())
  })
}

export const figureBin = basket(fillFigures)
export const blocksBin = basket(p => {
  const colors = [0x566241,0x3a3a45,0xaea991,0x8e3832,0xded3b5,0x272932]
  for(let i=0; i<20; i++) {
    const x = .048*(i%5-2)
    const z = i%2 ? .076 : .036
    const y = .021 + Math.floor(i/5)*.021
    p.box([x,y,z],[.043,.023,.035],colors[i%6],.002,[.2*Math.sin(i),.13*Math.cos(i),0])
    p.bar([x,y+.009,z],[x,y+.017,z],.006,colors[i%6],.006,8)
  }
  for(let i=0; i<3; i++) {
    p.bar([-.074,.068,-.022+i*.021],[.039,.09,.023-i*.014],.005,0xece6ca)
  }
  p.box([0,.034,-.05],[.216,.062,.094],0x44574a,.008)
  p.box([-.032,.075,-.056],[.106,.021,.052],0xcdad79,.004,[0,.17,0])
})

// Four closed neighbours form a single prop with two draw calls.
export const partsBins = model(() => {
  const p = new Parts()
  const sides = new THREE.InstancedMesh(net.geometry,net.material,4)
  const palette = [0xc5422a,0x8eab42,0x247664,0x314972,0xe5a735,0x2a2732]
  for (let i=0; i<4; i++) {
    const x = (i%2-.5)*.308, y = i<2 ? 0 : .132
    const tray = new Parts()
    frame(tray)
    tray.box([0,.042,-.022],[.238,.075,.158],0x282634,.009)
    for (let j=0; j<11; j++) {
      const cx = (j%5-2)*.043
      const cy = .029+.029*Math.floor(j/5)
      const color = palette[(j*5+i)%palette.length]
      tray.box([cx,cy,.077],[.039,.024,.028],color,0,[.1,.13*Math.sin(j),j*.12+.4*i])
    }
    if (i===2) {
      tray.box([0,.084,.03],[.162,.023,.06],0xc5422a,.009)
      for(const s of [-1,1]) {
        tray.bar([s*.05,.078,.056],[s*.05,.078,.083],.022,0x1e1d25,.022,16)
        tray.bar([s*.05,.078,.083],[s*.05,.078,.084],.01,0xa2aab0)
      }
    } else {
      for (let j=0; j<5; j++) {
        tray.bar([-.1,.088,.053-j*.021],[.09,.093,.09-j*.032],.007,palette[(j+i)%6])
      }
    }
    p.part(tray.geometry(),0xffffff,[x,y,0])
    sides.setMatrixAt(i,new THREE.Matrix4().makeTranslation(x,y,0))
  }
  return new THREE.Group().add(p.mesh(),sides)
})
