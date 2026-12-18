import * as THREE from 'three'
import { model, Parts } from './parts'

// Paint on the sphere in 3D to keep both poles and the longitude seam clean.
function lunarSurface() {
  const shape = new THREE.SphereGeometry(.078, 72, 44)
  const pos = shape.getAttribute('position')
  const colors = new THREE.BufferAttribute(new Float32Array(pos.count * 3), 3)
  const p = new THREE.Vector3()
  const tint = new THREE.Color()
  const ochre = new THREE.Color(0xeeb345)
  const light = new THREE.Color(0xfffc98)
  const {sin, cos} = Math
  const craters = Array.from({length: 31}, (_, i) => ({
    axis: new THREE.Vector3().setFromSphericalCoords(1, Math.acos((i - 15) / 16), i * 2.4),
    radius: .09 + .19 * cos(i * 4) ** 4,
  }))
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i).normalize()
    const {x, y, z} = p
    const dust = sin(47 * x + 9 * z) * cos(41 * y - 15 * z)
    const seas = sin(7 * x + 2 * cos(y * 8)) * cos(6 * z + sin(11 * y)) + .23 * dust
    let pale = .86 + .12 * y + .10 * dust + .42 * Math.min(0, seas)
    let relief = 0
    for (const {axis, radius} of craters) {
      const r2 = p.distanceToSquared(axis) / (radius * radius)
      if (r2 > 1.55) continue
      const rim = Math.max(0, 1 - Math.abs(1 - r2) * 2)
      const pit = Math.max(0, 1 - r2)
      pale += .23 * rim - .27 * pit
      relief += .0008 * rim - .0012 * pit
    }
    tint.lerpColors(ochre, light, THREE.MathUtils.clamp(pale, 0, 1))
    colors.setXYZ(i, tint.r, tint.g, tint.b)
    p.multiplyScalar(.078 + relief + .00022 * dust)
    pos.setXYZ(i, p.x, p.y, p.z)
  }
  shape.setAttribute('color', colors)
  return new THREE.Mesh(shape, new THREE.MeshBasicMaterial({vertexColors: true, toneMapped: false}))
}

// A soft halo without another dynamic light or a browser canvas.
function halo() {
  const pixels = new Uint8Array(64 * 64 * 4)
  for (let i = 0; i < 4096; i++) {
    const r = Math.hypot(i % 64 - 31.5, Math.floor(i / 64) - 31.5) / 32
    pixels.set([255, 205, 70, 145 * Math.max(0, 1 - r) ** 2], i * 4)
  }
  const map = new THREE.DataTexture(pixels, 64, 64)
  map.magFilter = THREE.LinearFilter
  map.needsUpdate = true
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  }))
  sprite.scale.setScalar(.255)
  return sprite
}

export const moon = model(() => {
  const base = new Parts()
  base.box([0,.018,0], [.153,.036,.153], 0x56382e, .009)
  base.box([0,.035,0], [.152,.005,.152], 0x99613a, .0024)
  for (let i = 0; i < 10; i++) {
    const z = .012 * (i - 4.5)
    base.cord([[-.071,.03745,z],[0,.03745,z + .003 * Math.sin(i)],[.071,.03745,z-.004]], .00035, 0xb37b49, 6)
  }
  base.bar([0,.0375,0],[0,.0382,0],.026,0x68402a,.025,32)
  base.bar([.04,.018,.074],[.04,.018,.091],.005,0x211e28)
  base.cord([[.04,.018,.09],[.048,.01,.118],[.08,.0035,.127],[.133,.0035,.12]],.0026,0x282330)
  const lamp = new THREE.Group()
  const globe = lunarSurface()
  const glow = halo()
  globe.name = 'lunar-globe'
  glow.name = 'moon-glow'
  globe.position.y = glow.position.y = .131
  lamp.add(base.mesh(), globe, glow)
  return lamp
})

export function spinMoon(group: THREE.Group, seconds: number) {
  const globe = group.getObjectByName('lunar-globe')
  const glow = group.getObjectByName('moon-glow')
  if (!globe || !glow) return
  globe.rotation.y = seconds * .32
  globe.position.y = glow.position.y = .131 + .0015 * Math.sin(seconds * 1.75)
}
