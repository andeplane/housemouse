import * as THREE from 'three'
import { model, Parts, plastic } from './form'

const lilac = 0xb4a7d9, peach = 0xffb591, milk = 0xffe9c9, green = 0xb8ce52
const ink = 0x46352c

// A cream knit print wrapped around the barrel. Each cell is a little V stitch.
function knitPrint() {
  const width = 384, height = 256
  const rgb = new Uint8Array(width * height * 4)
  for (let y = 0; y < height; ++y) {
    for (let x = 0; x < width; ++x) {
      const i = Math.floor(x / 4), j = Math.floor(y / 4)
      const u = Math.abs(i % 12 - 6), v = Math.abs(j % 16 - 8)
      const star = (u === 0 || v === 0 || u === v) && u + v < 7
      const rim = Math.min(j, 63 - j)
      const pattern = rim < 15 ? star || u + v === 6 : j % 8 === 0 && i % 2 === 0 || u + v === 7
      const stitch = y % 4 <= 2 && (x % 4 === 1 || x % 4 === 2 || y % 4 > 0)
      const light = pattern && stitch
      const k = 4 * (width * y + x)
      rgb[k] = light ? 255 : 230
      rgb[k + 1] = light ? 233 : 123
      rgb[k + 2] = light ? 201 : 83
      rgb[k + 3] = 255
    }
  }
  const map = new THREE.DataTexture(rgb, width, height)
  map.colorSpace = THREE.SRGBColorSpace
  map.generateMipmaps = true
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.magFilter = THREE.LinearFilter
  map.wrapS = THREE.RepeatWrapping
  map.needsUpdate = true
  return map
}

export const makeBottle = model('Vannflasken', () => {
  const p = new Parts()
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(.035, .035, .148, 48, 1, true).translate(0, .078, 0),
    new THREE.MeshStandardMaterial({ roughness: .53, map: knitPrint() }),
  )
  p.loft(milk, [
    [0, 0, 0], [0, .032, .032], [.002, .035, .035], [.005, .0354, .0354], [.006, 0, 0],
  ], 32)
  p.loft(peach, [
    [.15, 0, 0], [.151, .036, .036], [.154, .0365, .0365], [.159, .0365, .0365],
    [.17, .034, .034], [.18, .034, .034], [.182, 0, 0],
  ], 32)
  p.loft(lilac, [
    [.177, 0, 0], [.178, .034, .034], [.182, .035, .035],
    [.193, .032, .032], [.196, .028, .028], [.197, 0, 0],
  ], 32)
  // Oval release, split drinking cover and lavender carry loop.
  p.oval(0xd76a54, [0, .179, .033], [.013, .009, .004])
  p.oval(0xf5784e, [0, .179, .034], [.012, .008, .004])
  for (const s of [-1, 1]) {
    p.oval(0xffca83, [0, .196, s*.011], [.021, .006, .011])
    p.cord(lilac, .003, [[s*.03,.187,0],[s*.029,.191,-.03],[s*.024,.2,-.046]], 8)
  }
  p.cord(lilac, .005, [[-.031,.184,-.009],[-.029,.193,-.038],[-.021,.201,-.052],
    [0,.205,-.058],[.021,.201,-.052],[.029,.193,-.038],[.031,.184,-.009]], 22, 10)

  // Small wrapped print derived from the same hat, face and boots as the toy.
  p.drape(x => Math.sqrt(Math.max(0, .035**2-x*x)), () => {
    for (const s of [-1, 1]) {
      p.oval(0xc34228, [s*.017,.077,.0004], [.004,.013,.001], [0,0,s*.54], 12)
      p.oval(milk, [s*.023,.067,.0007], [.005,.002,.001], [0,0,s*.54], 10)
      p.oval(green, [s*.024,.064,.0005], [.003,.004,.001], undefined, 10)
      p.oval(green, [s*.007,.049,.0003], [.0025,.014,.001])
      p.oval(0xbf3f26, [s*.009,.037,.0003], [.006,.002,.001])
    }
    p.oval(0xc34228, [0,.073,.0004], [.018,.022,.001], undefined, 16, -.27)
    p.oval(milk, [0,.057,.001], [.019,.003,.001])
    p.oval(milk, [0,.087,.001], [.012,.004,.001], undefined, 12)
    p.oval(milk, [.013,.114,.001], [.003,.003,.001], undefined, 10)
    p.oval(green, [0,.099,.001], [.016,.013,.001], undefined, 18, -.32)
    p.oval(0xc34228, [.002,.113,.001], [.011,.008,.001], [0,0,-.4])
    p.oval(milk, [0,.109,.0015], [.012,.002,.001])
    for (const s of [-1,1]) p.oval(ink, [s*.005,.101,.002], [.0026,.001,.0005], [0,0,s*.25], 8)
    p.cord(ink, .0006, [[-.01,.098,.002],[0,.093,.002],[.01,.098,.002]])
  })
  return [barrel, p.mesh(plastic)]
})
