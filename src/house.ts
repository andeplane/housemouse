import * as T from 'three'
import { MeshoptDecoder } from 'meshoptimizer'
import type { Box } from './movement.ts'
import { buildMap } from './map.ts'

type Range = [number, number]
type Chunk = { count: number; length: number; vertex: Range; index: Range; level: number; stairwell?: boolean }

// The contact field is drawn once, even on phones with no shadow-map budget.
// Each floor uses its own mask. Furniture above a mouse casts a softer shadow.
function contactMap(solids: Box[]) {
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = 2048
  const c = canvas.getContext('2d')!
  c.fillStyle = '#fff'
  c.fillRect(0, 0, 1536, 2048)
  c.fillStyle = '#413443'
  for (let i = 0; i < 2; i++) {
    const floor = 2.56 * i
    for (const b of solids) {
      const h = b.y0 - floor
      if (b.y1 < floor + 0.02 || h > 0.36 || b.z1 > 0 || h < -0.02) continue
      c.shadowColor = 'rgba(33,18,26,.78)'
      c.shadowBlur = 8 + Math.max(0, h) * 150
      c.globalAlpha = 0.78 / (1 + 8 * Math.max(0, h))
      c.fillRect(i * 768 + 70 + b.x0 * 140, 26 - b.z1 * 140, (b.x1 - b.x0) * 140, (b.z1 - b.z0) * 140)
    }
  }
  const texture = new T.CanvasTexture(canvas)
  texture.flipY = false
  return texture
}

function grain() {
  const size = 512
  const data = new Uint8Array(size * size)
  let state = 218
  function random() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
  const base = Array.from({ length: size }, () => random() * 0.45)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const f = (Math.PI * 2) / size
      const u = x + 2 * Math.sin(f * y + 0.6 * Math.sin(x * f * 5)) + 4 * Math.cos(f * (y + x))
      const fibers = 0.14 * Math.sin(f * 49 * u + Math.sin(9 * u * f) * 5) + 0.08 * Math.sin(f * 83 * u)
      data[y * size + x] = Math.max(
        0,
        Math.min(255, 255 * (0.21 + fibers + base[(Math.round(u) + size) % size] + 0.19 * random())),
      )
    }
  const texture = new T.DataTexture(data, size, size, T.RedFormat)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.generateMipmaps = true
  texture.minFilter = T.LinearMipMapLinearFilter
  texture.magFilter = T.LinearFilter
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

// All house pieces share one PBR shader. World-space timber detail makes
// the otherwise solid-colour Blender boards readable from 7 cm away.
function surface(solids: Box[]) {
  const material = new T.MeshStandardMaterial({ vertexColors: true })
  const contact = contactMap(solids),
    fiber = grain()
  material.onBeforeCompile = (s) => {
    s.uniforms.contact = { value: contact }
    s.uniforms.fiber = { value: fiber }
    const varying = 'varying vec3 locationM; varying vec4 finishData;\n'
    s.vertexShader =
      varying +
      'attribute vec2 surfaceData;attribute float lit;attribute float wood;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        locationM=position;
        finishData=vec4(surfaceData,lit,wood);`,
      )
    s.fragmentShader =
      varying +
      'uniform sampler2D contact;uniform sampler2D fiber;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
        diffuseColor.rgb *= vColor.rgb * vColor.rgb;
        float upper = step(2.5,locationM.y);
        vec2 uvFloor = vec2((upper*768.+70.+locationM.x*140.)/1536.,(26.-locationM.z*140.)/2048.);
        float aboveFloor = locationM.y - 2.56*upper;
        float occlusion = texture2D(contact,uvFloor).r;
        float board=floor(locationM.x/.16);
        float grain = texture2D(fiber,vec2(locationM.x/0.28,(locationM.z+board*.43)/1.48)).r-.5;
        diffuseColor.rgb *= 1. + grain*finishData.w*.52;
        diffuseColor.rgb *= mix(vec3(1.),vec3(.96,.74,.55),finishData.w*.60);
        diffuseColor.rgb *= mix(occlusion,1.,smoothstep(.001,.16,aboveFloor));
        diffuseColor.rgb *= .73 + .27*smoothstep(0.,.08,aboveFloor);
      `,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          'float roughnessFactor = max(.28, finishData.x + grain*finishData.w*.32);',
        )
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = finishData.y*.72;')
        .replace(
          '#include <emissivemap_fragment>',
          'totalEmissiveRadiance += diffuseColor.rgb * finishData.z * 2.2;',
        )
  }
  return material
}

function decode(c: Chunk, file: Uint8Array) {
  const bytes = new Uint8Array(c.count * 16)
  const indices = new Uint32Array(c.length)
  const part = ([offset, size]: Range) => file.subarray(offset, offset + size)
  MeshoptDecoder.decodeVertexBuffer(bytes, c.count, 16, part(c.vertex))
  MeshoptDecoder.decodeIndexBuffer(new Uint8Array(indices.buffer), c.length, 4, part(c.index))
  const geometry = new T.BufferGeometry()
  const p = new Int16Array(bytes.buffer)
  const positions = new Float32Array(c.count * 3)
  for (let i = 0; i < c.count; i++) for (let k = 0; k < 3; k++) positions[3 * i + k] = p[8 * i + k] / 2048
  geometry.setAttribute('position', new T.BufferAttribute(positions, 3))
  const packed = new T.InterleavedBuffer(bytes, 16)
  const normals = new T.InterleavedBuffer(new Int8Array(bytes.buffer), 16)
  geometry.setAttribute('normal', new T.InterleavedBufferAttribute(normals, 3, 8, true))
  geometry.setAttribute('surfaceData', new T.InterleavedBufferAttribute(packed, 2, 6, true))
  geometry.setAttribute('wood', new T.InterleavedBufferAttribute(packed, 1, 11, true))
  geometry.setAttribute('color', new T.InterleavedBufferAttribute(packed, 3, 12, true))
  geometry.setAttribute('lit', new T.InterleavedBufferAttribute(packed, 1, 15, true))
  geometry.setIndex(new T.BufferAttribute(indices, 1))
  geometry.computeBoundingSphere()
  return geometry
}

export async function loadHouse(scene: T.Scene) {
  const [manifest, binary] = await Promise.all(
    ['house.json', 'house.bin'].map(async (file) => {
      const response = await fetch(import.meta.env.BASE_URL + file)
      if (!response.ok) throw Error(file + ' ' + response.status)
      return response
    }),
  )
  const { chunks, boxes }: { chunks: Chunk[]; boxes: number[][] } = await manifest.json()
  const { solids, panels } = buildMap(boxes)
  const file = new Uint8Array(await binary.arrayBuffer())
  await MeshoptDecoder.ready
  const material = surface(solids)
  const down = new T.Group(),
    up = new T.Group(),
    stairwell = new T.Group(),
    garden = new T.Group()
  scene.add(up, down, stairwell, garden)
  for (const chunk of chunks) {
    const mesh = new T.Mesh(decode(chunk, file), material)
    mesh.matrixAutoUpdate = false
    const layer = chunk.stairwell ? stairwell : chunk.level === 0 ? down : chunk.level === 1 ? up : garden
    layer.add(mesh)
  }
  // Match the open flight in the slab, so the upper wall, railing and ceiling
  // remain visible through the opening from the floor below.
  const aperture = new T.Box3(new T.Vector3(0, 2.38, -8.14), new T.Vector3(0.92, 2.56, -5.5))
  const view = new T.Frustum()
  const projection = new T.Matrix4()
  function cull(camera: T.PerspectiveCamera) {
    const { y, z } = camera.position
    up.visible = y > 0.55 || z > -2
    down.visible = y < 3.05 || z > -1
    garden.visible = z > -4.6
    stairwell.visible = up.visible
    if (!up.visible) {
      camera.updateMatrixWorld()
      view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
      stairwell.visible = view.intersectsBox(aperture)
    }
  }
  function showing() {
    return { downstairs: down.visible, upstairs: up.visible, stairwell: stairwell.visible }
  }
  return { solids, panels, cull, showing }
}
