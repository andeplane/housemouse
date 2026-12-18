import * as THREE from 'three'
import { model, Parts } from './parts'

const amber = 0xe9a92b, dark = 0x342637, ivory = 0xfff4d8, wine = 0x7b302e

// Small brick arch with a yellow ornament and a pale four-legged piece.
export const arch = model(() => {
  const p = new Parts()
  p.box([0,.003,0],[.088,.006,.074],amber,.002)
  p.box([0,.009,-.01],[.068,.007,.037],wine,.002)
  for (const s of [-1,1]) {
    p.box([s*.023,.033,-.01],[.013,.045,.02],wine,.0015)
    p.box([s*.023,.052,-.01],[.017,.01,.023],0x94372c,.002)
    p.bar([s*.008,.065,-.01],[s*.008,.077,-.01],.0027,amber)
    p.bar([s*.013,.067,-.01],[s*.013,.075,-.01],.002,dark)
  }
  p.box([0,.058,-.01],[.075,.012,.025],wine,.002)
  p.oval([0,.081,-.01],[.014,.009,.008],amber)
  p.oval([0,.077,-.005],[.009,.006,.005],dark)
  for(let i=0;i<5;i++) p.bar([-.032+i*.016,.006,.027],[-.032+i*.016,.009,.027],.004,amber,.004,8)
  p.box([.009,.021,.016],[.022,.014,.014],ivory,.002)
  for(const x of [.002,.016]) for(const z of [.012,.021]) p.box([x,.012,z],[.005,.012,.005],ivory)
  p.box([.023,.03,.017],[.013,.013,.014],ivory,.002)
  p.box([.028,.029,.024],[.004,.003,.002],dark)
  return new THREE.Group().add(p.mesh())
})

// A green base and dark raised tile, interpreted as a pocket-sized vehicle.
export const littleCart = model(() => {
  const p = new Parts()
  p.box([0,.009,0],[.021,.011,.042],0x327352,.002)
  p.bar([0,.014,-.011],[0,.027,-.011],.0026,dark)
  p.box([0,.028,-.011],[.023,.004,.02],0x273445,.0015)
  p.box([0,.0302,-.011],[.012,.001,.009],0x516079)
  for(const s of [-1,1]) {
    p.bar([s*.006,.014,.012],[s*.006,.017,.012],.0032,0x549666,.0032,8)
    for(const z of [-.012,.012]) p.bar([s*.009,.005,z],[s*.012,.005,z],.005,dark)
  }
  return new THREE.Group().add(p.mesh())
})
