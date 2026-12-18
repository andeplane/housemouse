// Make an iPhone-sized derivative. The Blender export is already in metres,
// Y up, world transforms baked. Never publish the Blender file or metadata.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { drawerPanels, foliage, lookoutShadeFittings, lowerBathroomSill, placeholder } from './furnishings.mjs'
import { carveBounds, carveFaces, passageCuts, passageMeshes } from './passages.mjs'
import { MeshoptEncoder } from 'meshoptimizer'

const model = new URL('../house/model/Home.glb', import.meta.url)
if (!existsSync(model)) {
  throw new Error('Place the source model at house/model/Home.glb before regenerating the packed house.')
}
const file = readFileSync(model)
const end = file.readUInt32LE(12) + 20
const gltf = JSON.parse(file.toString('utf8', 20, end))
const data = file.byteOffset + end + 8
function array(i) {
  const a = gltf.accessors[i],
    v = gltf.bufferViews[a.bufferView]
  const Type = { 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType]
  if (!Type || v.byteStride || !['VEC3', 'SCALAR'].includes(a.type)) throw Error('Unexpected house layout')
  return new Type(
    file.buffer,
    data + (v.byteOffset ?? 0) + (a.byteOffset ?? 0),
    a.count * (a.type === 'VEC3' ? 3 : 1),
  )
}

function meshComponents(p, indices, remap, weld = true) {
  const parent = new Int32Array(p.length / 3)
  const seams = new Map()
  for (let i = 0; i < parent.length; i++) {
    if (remap && remap[i] < 0) continue
    if (!weld) {
      parent[i] = i
      continue
    }
    // Weld duplicates across sharp normals, within a material.
    const k = p[i * 3] + ',' + p[i * 3 + 1] + ',' + p[i * 3 + 2]
    parent[i] = seams.get(k) ?? i
    seams.set(k, parent[i])
  }
  function root(i) {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]]
    return i
  }
  for (let i = 0; i < indices.length; i += 3) {
    const a = root(indices[i])
    parent[root(indices[i + 1])] = a
    parent[root(indices[i + 2])] = a
  }
  const pieces = new Map()
  for (let i = 0; i < parent.length; i++) {
    if (remap && remap[i] < 0) continue
    const a = root(i)
    let b = pieces.get(a)
    if (!b) pieces.set(a, (b = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity]))
    for (let j = 0; j < 3; j++) {
      const v = p[i * 3 + j]
      b[2 * j] = Math.min(v, b[2 * j])
      b[2 * j + 1] = Math.max(v, b[2 * j + 1])
    }
  }
  return { root, pieces }
}

function terraceSill(p, indices) {
  // The sill and jambs touch in world space but remain separate in the
  // Blender export's topology. Keep the jambs and use the oak passage floor.
  const { root, pieces } = meshComponents(p, indices, undefined, false)
  for (const [id, [x0, x1, y0, y1]] of pieces) {
    if (Math.abs(x0 - 1.554) < 0.001 && Math.abs(x1 - 2.343) < 0.001 && y0 < 0.001 && y1 < 0.071)
      return (i) => root(i) === id
  }
}

// A welded header joins the two jambs of these visibly open passages.
// Preserve the side walls and lintel when the resulting AABB spans the gap.
const doorOpenings = {
  '06.Alkove': { axis: 4, min: -9.942, max: -9.168, head: 2.06 },
  '07.Terrassevegg': { axis: 0, min: 1.612, max: 2.285, head: 2.055 },
  'Upper.Bath.Flisvegger': { axis: 4, min: -5.33, max: -4.58, head: 4.74 },
}

function splitAtDoor(b, opening) {
  if (!opening) return [b]
  const { axis, min, max, head } = opening
  if (b[axis] >= max || b[axis + 1] <= min || b[2] >= head) return [b]
  const pieces = []
  if (b[axis] < min) {
    const left = b.slice()
    left[axis + 1] = min
    pieces.push(left)
  }
  if (b[axis + 1] > max) {
    const right = b.slice()
    right[axis] = max
    pieces.push(right)
  }
  if (b[3] > head) {
    const lintel = b.slice()
    lintel[axis] = Math.max(min, b[axis])
    lintel[axis + 1] = Math.min(max, b[axis + 1])
    lintel[2] = head
    pieces.push(lintel)
  }
  return pieces
}

function tubBowl([x0, x1, y0, y1, z0, z1]) {
  // The porcelain is one component, but the room has a walkable hollow
  // between the sloped sides. Preserve the underside and rim.
  const bottom = 2.712
  const x = (x0 + x1) / 2
  const z = (z0 + z1) / 2
  const pieces = [[x0, x1, y0, bottom, z0, z1]]
  for (const [width, depth, height] of [
    [0.235, 0.594, 2.8],
    [0.267, 0.69, 2.96],
    [0.299, 0.757, y1],
  ]) {
    pieces.push(
      [x0, x - width, bottom, height, z0, z1],
      [x + width, x1, bottom, height, z0, z1],
      [x - width, x + width, bottom, height, z0, z - depth],
      [x - width, x + width, bottom, height, z + depth, z1],
    )
  }
  return pieces
}

function showerCorner([x0, x1, y0, y1, z0, z1]) {
  // Matching eight-millimetre wall tiles share vertices at the corner.
  // Retain each leg of the corner without filling the shower floor.
  return [
    [x0, x1, y0, y1, z0, z0 + 0.008],
    [x1 - 0.008, x1, y0, y1, z0, z1],
  ]
}

function collisionSlices(name, material, b) {
  // The curve of the lounge suite and the round table must leave their
  // surrounding floor clear to approach from different sides.
  if (name === 'Lounge.Sofa' && b[5] - b[4] > 2.4) return [2, 0.055]
  if (name === 'Lounge.Coffee table' && b[1] - b[0] > 0.75 && b[5] - b[4] > 0.75) return [2, 0.04]
  if (name === 'West.Chair' && material === 'West | Chair frame' && b[3] < 0.03) return [2, 0.035]
  if (name === 'Upper.Entry.GuestDoor' && material === 'Landing | Silk white' && b[3] - b[2] > 1.8)
    return [2, 0.03]
  if (name === 'Lounge.Tripod lamp' && material === 'Lounge / Smoked oak') return [1, 0.08]
  if (name === 'Upper.Entry.Lamp' && material === 'Landing | Brushed nickel' && b[2] < 2.57) return [1, 0.035]
}

// Intersect triangle edges with each slice before measuring its bounds.
// Bounding the whole sweep of a tilted leg blocks its open floor space.
function sliceBounds(p, triangles, b, [axis, width]) {
  const min = b[2 * axis]
  const max = b[2 * axis + 1]
  const count = Math.ceil((max - min) / width)
  const slices = Array.from({ length: count }, () => [
    Infinity,
    -Infinity,
    Infinity,
    -Infinity,
    Infinity,
    -Infinity,
  ])
  for (let i = 0; i < triangles.length; i += 3) {
    for (let j = 0; j < 3; j++) {
      const a = triangles[i + j] * 3
      const end = triangles[i + ((j + 1) % 3)] * 3
      const from = p[a + axis] <= p[end + axis] ? a : end
      const to = from === a ? end : a
      const start = p[from + axis]
      const finish = p[to + axis]
      const span = finish - start
      const first = Math.min(count - 1, Math.floor((start - min) / width))
      const last = Math.min(count - 1, Math.floor((finish - min) / width))
      for (let k = first; k <= last; k++) {
        const bounds = slices[k]
        const low = span ? Math.max(0, (min + k * width - start) / span) : 0
        const high = span ? Math.min(1, (min + (k + 1) * width - start) / span) : 1
        for (let d = 0; d < 3; d++) {
          const origin = p[from + d]
          const delta = p[to + d] - origin
          const u = origin + low * delta
          const v = origin + high * delta
          bounds[2 * d] = Math.min(bounds[2 * d], u, v)
          bounds[2 * d + 1] = Math.max(bounds[2 * d + 1], u, v)
        }
      }
    }
  }
  return slices.filter(([x0, x1, y0, y1, z0, z1]) => x1 > x0 && y1 > y0 && z1 > z0)
}

// Keep the many separate pieces in each piece of furniture distinct for
// collision. Joining the bounds of a whole dining chair would block its legs.
const boxes = []
function components(p, indices, name, remap, material, cuts) {
  if (
    /^(01|02|Stair\.|Upper\.(Birch|Slab|Threshold|Fascia)|Garden\.|Hall\.Woven|Lounge\.Rug|West\.Hide|Kitchen\.Casework)/.test(
      name,
    )
  )
    return
  const { root, pieces: connected } = meshComponents(p, indices, remap)
  for (const [id, b] of connected) {
    const [x0, x1, y0, y1, z0, z1] = b
    if (name === 'Kitchen.Open partition' && y1 < 0.1 && x0 < 3) continue
    if (y0 > 4.3 || y1 < 0.001 || (y0 > 1.65 && y1 < 2.38)) continue
    if (Math.max(x1 - x0, y1 - y0, z1 - z0) < 0.05 || (x1 - x0) * (y1 - y0) * (z1 - z0) < 0.000005) continue
    if (name.startsWith('Upper.Hall.Balustrade') && y0 > 2.85) continue
    const slice = collisionSlices(name, material, b)
    let pieces
    if (slice) {
      const triangles = indices.filter((vertex) => root(vertex) === id)
      pieces = sliceBounds(p, triangles, b, slice)
    } else if (name === 'Upper.Bath.Badekar' && material === 'Bad | Porselen') {
      pieces = tubBowl(b)
    } else if (
      name === 'Lower.Bath.Tiles' &&
      material === 'Nedre bad | Kalkstein 2' &&
      x0 > 3.91 &&
      x0 < 3.92 &&
      x1 > 4.47 &&
      z0 < -10.76 &&
      z1 > -10.19 &&
      y0 < 0.002 &&
      y1 > 0.59
    ) {
      pieces = showerCorner(b)
    } else {
      pieces = splitAtDoor(b, doorOpenings[name])
    }
    for (const piece of pieces) {
      for (const carved of carveBounds(piece, cuts)) boxes.push(carved.map((v) => Number(v.toFixed(4))))
    }
  }
}

const lampShades = new Map([
  ['Upper.Ceiling.Lookout', ['Milk glass lamp']],
  ['Upper.Ceiling.Stars', ['Bunk • Milk glass']],
  ['Upper.Primary.Pendant', ['Solitaire • flax veil', 'Solitaire • inner veil']],
])

function shadeBacking(name, material, p, n, indices) {
  if (!material.doubleSided || !lampShades.get(name)?.includes(material.name)) return
  // Preserve the inside of the open cloth and paper shades while the packed
  // house keeps a single front-sided material. Invert both winding and normals.
  const reversed = indices.slice()
  for (let i = 0; i < indices.length; i += 3) {
    reversed[i + 1] = indices[i + 2]
    reversed[i + 2] = indices[i + 1]
  }
  return { material, p, n: n.map((value) => -value), indices: reversed, renderOnly: true }
}

const playhouseOpening = [1.196, 1.75, -0.091, 1.121, 8.9575, 9.0005]

function swingPlayhouseDoor(p, n, indices) {
  const { root, pieces } = meshComponents(p, indices)
  const leaf = new Set()
  for (const [id, [x0, x1, , y1, z0, z1]] of pieces) {
    // The leaf, round window and handle sit in front of the continuous
    // facade. Select complete components to leave the two jambs fixed.
    if (x0 >= 1.185 && x1 <= 1.761 && y1 <= 1.122 && z0 >= 8.869 && z1 <= 8.9581) leaf.add(id)
  }
  const hingeX = 1.186
  const hingeZ = 8.939
  for (let i = 0; i < p.length; i += 3) {
    if (!leaf.has(root(i / 3))) continue
    const x = p[i]
    p[i] = hingeX + p[i + 2] - hingeZ
    p[i + 2] = hingeZ - x + hingeX
    const nx = n[i]
    n[i] = n[i + 2]
    n[i + 2] = -nx
  }
}

await MeshoptEncoder.ready
const output = [],
  chunks = []
let bytes = 0
function append(stream) {
  output.push(stream)
  const start = bytes
  bytes += stream.length
  return [start, stream.length]
}
const replaced = new Set(['05.Skillevegg', 'Kitchen.Casework', 'Upper.Bunk.Billy', 'Hall.Books'])
const stairwellShell = new Set([
  'Upper.Ceiling.Hall',
  'Upper.Ceiling.Main',
  'Upper.Fascia',
  'Upper.Hall.Balustrade',
  'Upper.Hall.Freezer closet',
  'Upper.Hall.Panel',
  'Upper.Partitions',
  'Upper.Slab',
  'Upper.Threshold',
  'Upper.West',
])
for (const node of gltf.nodes) {
  if (node.translation || node.rotation || node.scale || node.matrix)
    throw Error('Expected world coordinates')
  if (replaced.delete(node.name)) continue
  const pieces = []
  for (const a of gltf.meshes[node.mesh].primitives) {
    const material = gltf.materials[a.material]
    if (node.name === 'Kitchen.Sink bench' && material.name === 'DK | Soft white lacquer') continue
    const p = array(a.attributes.POSITION)
    const n = array(a.attributes.NORMAL)
    lowerBathroomSill(node.name, material.name, p, n)
    // Leave room for the S7 on top of the woven rug. Keep the recessed
    // feet grounded and move the upholstery only in the game derivative.
    if (node.name === 'Lounge.Sofa' && material.name !== 'Lounge / Soft black') {
      for (let j = 1; j < p.length; j += 3) p[j] += 0.016
    }
    const indices = array(a.indices)
    if (node.name === 'Garden.Playhouse') swingPlayhouseDoor(p, n, indices)
    const leaves = foliage(node.name, material, () => meshComponents(p, indices).pieces.values())
    if (leaves) {
      pieces.push(...leaves)
      continue
    }
    pieces.push({
      material,
      p,
      n,
      indices,
      remove: placeholder(node.name, material.name),
    })
    const backing = shadeBacking(node.name, material, p, n, indices)
    if (backing) pieces.push(backing)
    if (node.name === 'Upper.Ceiling.Lookout' && material.name === 'Aged brass')
      pieces.push(...lookoutShadeFittings(material))
    for (const panel of drawerPanels(node.name, material.name)) pieces.push({ material, ...panel })
  }
  const level = node.name.startsWith('Upper.') ? 1 : node.name.startsWith('Garden.') ? -1 : 0
  pack(node.name, pieces, level)
}
if (replaced.size) throw Error('Missing replacement groups: ' + [...replaced].join(', '))
for (const { level, pieces, shell } of passageMeshes()) {
  boxes.push(...shell)
  pack('', pieces, level)
}

function pack(name, pieces, level) {
  const cuts = name === 'Garden.Playhouse' ? [playhouseOpening] : passageCuts(name)
  const packed = []
  for (const { material, p, n, indices, remove, renderOnly } of pieces) {
    const piano =
      name === 'West.Piano' &&
      ['West | Ebonised lid', 'West | Burgundy', 'West | Porcelain', 'West | Champagne'].includes(material.name)
    const isSill = name === '07.Terrassevegg' && material.name === 'Utforing' ? terraceSill(p, indices) : undefined
    const kept = []
    for (let i = 0; i < indices.length; i += 3) {
      // Split the skirting around the second entrance in the game layer.
      if (name === 'Kitchen.Open partition' && p[indices[i] * 3] < 3 && p[indices[i] * 3 + 1] < 0.1)
        continue
      if (piano && p[indices[i] * 3] > 0.29 && p[indices[i] * 3 + 1] < 0.84) continue
      if (isSill?.(indices[i])) continue
      if (remove && indices.subarray(i, i + 3).every((j) => remove(p[j * 3], p[j * 3 + 1], p[j * 3 + 2])))
        continue
      kept.push(indices[i], indices[i + 1], indices[i + 2])
    }
    if (!kept.length) continue
    if (name && !renderOnly) {
      const remap = new Int32Array(p.length / 3).fill(-1)
      for (const i of kept) remap[i] = 0
      components(p, kept, name, remap, material.name, cuts)
    }
    packed.push({ material, ...carveFaces(p, n, kept, cuts) })
  }
  const count = packed.reduce((n, a) => n + a.p.length / 3, 0)
  const vertices = new Uint8Array(count * 16)
  const view = new DataView(vertices.buffer)
  const triangles = new Uint32Array(packed.reduce((n, a) => n + a.kept.length, 0))
  let offset = 0,
    t = 0
  for (const { material, p, n, kept } of packed) {
    const {
      baseColorFactor: rgb = [1, 1, 1],
      metallicFactor: metal = 1,
      roughnessFactor: rough = 1,
    } = material.pbrMetallicRoughness
    const wood = /^(Ask\d|Birch \d)|oak|valnøtt|wood|maple|walnut|teak|oiled ash|elm veneer|platting/i.test(
      material.name,
    )
    const glow = material.emissiveFactor?.some((x) => x > 0.1)
    // Only referenced vertices enter the packed stream.
    const remap = new Int32Array(p.length / 3).fill(-1)
    for (const i of kept) remap[i] = 0
    for (let i = 0; i < p.length; i += 3) {
      if (remap[i / 3] < 0) continue
      remap[i / 3] = offset
      const j = 16 * offset++
      for (let k = 0; k < 3; k++) {
        if (Math.abs(p[i + k]) >= 16) throw Error('House out of range')
        view.setInt16(j + 2 * k, Math.round(p[i + k] * 2048), true)
        view.setInt8(j + 8 + k, Math.round(n[i + k] * 127))
        vertices[j + 12 + k] = Math.round(Math.sqrt(rgb[k]) * 255)
      }
      vertices[j + 6] = Math.round(rough * 255)
      vertices[j + 7] = Math.round(metal * 255)
      vertices[j + 11] = wood ? 255 : 0
      vertices[j + 15] = glow ? 255 : 0
    }
    for (const i of kept) triangles[t++] = remap[i]
  }
  if (!t) return
  chunks.push({
    level,
    ...(stairwellShell.has(name) ? { stairwell: true } : {}),
    count: offset,
    length: t,
    vertex: append(MeshoptEncoder.encodeVertexBuffer(vertices.subarray(0, offset * 16), offset, 16)),
    index: append(MeshoptEncoder.encodeIndexBuffer(new Uint8Array(triangles.buffer, 0, t * 4), t, 4)),
  })
}
writeFileSync(new URL('../public/house.bin', import.meta.url), Buffer.concat(output))
writeFileSync(new URL('../public/house.json', import.meta.url), JSON.stringify({ chunks, boxes }))
console.log('House:', chunks.length, 'meshes,', boxes.length, 'colliders,', bytes, 'bytes')
