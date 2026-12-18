import { BufferGeometry, Float32BufferAttribute } from 'three'
import { model, Parts, type XYZ } from './mesh'

const charcoal = 0x322930, steel = 0xc7c8c3, bronze = 0x82623f

type Tile = [colour: number, min: XYZ, max: XYZ]

// Cut the foam body into cells at the tile boundaries and emit only its outside
// faces. Later tiles supply the colour where the handle and trim meet the body.
// Use millimetres for the shared edges and convert to metres in the mesh.
function pixelBody(parts: Parts, tiles: Tile[]) {
  const axes = [0, 1, 2] as const
  const planes = axes.map(axis => [...new Set(tiles.flatMap(([, min, max]) => [min[axis], max[axis]]))]
    .sort((a, b) => a - b))
  const cells = new Map<string, number>()
  for (const [colour, min, max] of tiles) {
    const [x0, y0, z0] = planes.map((edges, axis) => edges.indexOf(min[axis]))
    const [x1, y1, z1] = planes.map((edges, axis) => edges.indexOf(max[axis]))
    for (let x = x0; x < x1; x++)
      for (let y = y0; y < y1; y++)
        for (let z = z0; z < z1; z++) cells.set([x, y, z].join(','), colour)
  }

  const colours = new Map<number, number[]>()
  for (const [key, colour] of cells) {
    const cell = key.split(',').map(Number)
    let vertices = colours.get(colour)
    if (!vertices) colours.set(colour, vertices = [])
    for (const axis of axes) {
      const u = (axis + 1) % 3, v = (axis + 2) % 3
      for (const side of [-1, 1]) {
        const neighbour = cell.slice()
        neighbour[axis] += side
        if (cells.has(neighbour.join(','))) continue
        const low = cell.map((index, k) => planes[k][index] * .001)
        const high = cell.map((index, k) => planes[k][index + 1] * .001)
        if (side > 0) low[axis] = high[axis]
        const alongU = low.slice(), alongV = low.slice(), opposite = low.slice()
        opposite[u] = alongU[u] = high[u]
        opposite[v] = alongV[v] = high[v]
        const first = side > 0 ? alongU : alongV
        const last = side > 0 ? alongV : alongU
        vertices.push(...low, ...first, ...opposite, ...low, ...opposite, ...last)
      }
    }
  }
  for (const [colour, vertices] of colours) {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
    geometry.computeVertexNormals()
    parts.add(geometry, colour)
  }
}

// Staggered foam tiles, with the bright cutting edge inset into the dark backing.
export const pickaxe = model(() => {
  const p = new Parts()
  const tiles: Tile[] = [
    [charcoal, [-135, 1, -17], [215, 29, 17]],
    [bronze, [-117.5, 0, -8], [209.5, 30, 8]],
  ]
  for (let i = -4; i <= 4; i++) {
    const x = -177 + Math.floor(i * i * .23) * 23, z = i * 22
    tiles.push(
      [charcoal, [x - 36.5, 1, z - 11], [x + 36.5, 29, z + 11]],
      [steel, [x - 21.5, 0, z - 11], [x + 9.5, 30, z + 11]],
    )
  }
  pixelBody(p, tiles)
  return p.group()
})

export const sword = model(() => {
  const p = new Parts()
  const tiles: Tile[] = [
    [0x4f3d2e, [89, 0, -11.5], [221, 24, 11.5]],
    [0xb99c60, [195.5, 0, -18], [224.5, 24, 18]],
  ]
  for (let i = 0; i < 15; i++) {
    const x = -212 + 21 * i, half = i === 0 ? 11.5 : i === 1 ? 21.5 : 31.5
    tiles.push(
      [0x60543e, [x - 10.5, 0, -half], [x + 10.5, 24, half]],
      [i % 2 ? 0x938567 : 0xb8a682, [x - 10.5, 0, 8 - half], [x + 10.5, 25, half - 8]],
    )
  }
  for (let i = -2; i <= 2; i++) {
    const x = 94 + 18 * Math.abs(i), z = 21 * i
    tiles.push([bronze, [x - 19.5, 0, z - 10.5], [x + 19.5, 24, z + 10.5]])
  }
  pixelBody(p, tiles)
  p.bead(0xebc968,[.094,.022,0],.01)
  return p.group()
})

export const sabre = model(() => {
  const p = new Parts()
  p.rings(steel,16,10,(i,a) => {
    const t = i/15
    return [-.287+.43*t,.012+.006*Math.sin(a)*Math.max(.025,Math.min(1,t*8)),
      .022*Math.cos(a)*Math.max(.01,Math.min(1,t*6))-.033*(1-t)**4]
  })
  p.box(0x624338,[.212,.012,0],[.15,.024,.026],.009)
  p.oval(bronze,[.15,.012,0],[.012,.012,.042],14)
  p.cord(bronze,[[.15,.012,.035],[.19,.012,.04],[.261,.012,.029],[.276,.012,0]],.007)
  for(let i=0;i<5;i++) p.box(steel,[.17+i*.026,.012,0],[.006,.024,.027],.003)
  return p.group()
})

export const woodenSword = model(() => {
  const p = new Parts()
  p.box(0x43373a,[-.061,.012,0],[.274,.018,.036],.008)
  p.box(0xd0a065,[.076,.012,0],[.018,.024,.096],.005)
  p.box(0xecc88e,[.139,.012,0],[.124,.021,.027],.01)
  p.bead(bronze,[.076,.022,0],.002)
  return p.group()
})
