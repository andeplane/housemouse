import * as THREE from 'three'
import { model, Parts } from './mesh'

const red = 0xb63726, coal = 0x302733, yellow = 0xffc630, ice = 0x6096b0
const white = 0xffefd3, grey = 0x827b75, blue = 0x364891

// The three linked brick builds on the bottom wall shelf.
export const brickLine = model(() => {
  const p = new Parts()
  function brick(x:number, y:number, z:number, w:number, h:number, d:number, colour:number, studs = false) {
    p.box(colour,[x,y+h/2,z],[w,h,d],w >= .065 ? .0008 : 0)
    if (!studs) return
    for (let i=0;i<Math.round(w/.01);i++) {
      for (const s of [-1,1]) {
        p.add(new THREE.CylinderGeometry(.003,.003,.002,7,1,true),colour,
          [x-w/2+.005+.01*i,y+h+.001,z+s*(d/2-.005)])
        p.add(new THREE.CircleGeometry(.003,7),colour,
          [x-w/2+.005+.01*i,y+h+.002,z+s*(d/2-.005)],[-Math.PI/2,0,0])
      }
    }
  }
  for (const [x,w] of [[-.238,.124],[-.035,.207],[.193,.215]]) {
    brick(x,.005,0,w,.009,.039,coal)
    for (const side of [-1,1]) {
      const axle = x+side*(w/2-.022)
      for (const z of [-.022,.022]) {
        p.add(new THREE.CylinderGeometry(.01,.01,.008,12),coal,[axle,.01,z],[Math.PI/2,0,0])
        p.add(new THREE.CylinderGeometry(.005,.005,.009,10),grey,[axle,.01,z],[Math.PI/2,0,0])
      }
    }
  }
  brick(-.157,.009,0,.068,.007,.012,coal)
  brick(.08,.01,0,.03,.005,.012,grey)
  brick(-.238,.014,0,.126,.009,.044,red)
  brick(-.235,.023,0,.087,.006,.045,white)
  brick(-.242,.029,0,.075,.013,.038,red)
  brick(-.264,.042,0,.069,.008,.05,coal,true)
  brick(-.195,.023,0,.028,.017,.035,red)
  brick(-.18,.04,0,.012,.005,.076,yellow,true)
  brick(-.29,.023,0,.02,.008,.023,yellow)
  brick(-.035,.014,0,.207,.006,.038,red)
  brick(-.089,.02,0,.092,.028,.044,coal)
  brick(-.087,.048,0,.081,.006,.044,grey,true)
  p.box(ice,[-.124,.052,0],[.044,.008,.047],.001,[0,0,.68])
  p.box(ice,[-.101,.05,.022],[.026,.025,.005],.001)
  for(let i=0;i<6;i++) brick(-.03+i*.016,.02,0,.014,.018,.036,[white,grey,coal,red,grey,coal][i])
  brick(.012,.038,0,.084,.006,.037,coal,true)
  brick(.191,.014,0,.21,.007,.046,grey)
  brick(.177,.021,0,.095,.021,.042,red)
  brick(.18,.042,0,.087,.006,.041,white)
  brick(.173,.048,0,.101,.006,.038,red,true)
  brick(.25,.021,0,.048,.017,.041,blue,true)
  brick(.282,.021,0,.025,.01,.04,white)
  for (const x of [-.071,.153,.197]) brick(x,.027,.022,.026,.011,.003,ice)
  return p.group()
})
