import { BoxGeometry, CylinderGeometry } from 'three'

// Each run follows the core of an existing wall. The port side is relative
// to the run's narrow axis (+Z for a run along X, +X for a run along Z).
const passages = [
  {
    names: ['Lower.Bath.Shell', 'Lower.Bath.Tiles'],
    direction: 'x',
    center: -10.841,
    halfWidth: 0.048,
    floor: 0.008,
    ports: [[3.23, 1, -10.759], [4.17, 1, -10.756]],
    glow: [0.17, 0.72, 0.65],
  },
  {
    names: ['Upper.Partitions', 'Upper.Bath.Flisvegger'],
    direction: 'x',
    center: -4.45,
    halfWidth: 0.037,
    floor: 2.563,
    ports: [[2.62, 1, -4.381], [3.62, -1, -4.508]],
    glow: [0.32, 0.62, 0.93],
  },
  {
    names: ['Upper.Partitions'],
    direction: 'z',
    center: 2.225,
    halfWidth: 0.041,
    floor: 2.562,
    ports: [[-2.95, -1, 2.152], [-1.12, 1, 2.298]],
    glow: [0.48, 0.35, 0.91],
  },
  {
    names: ['Upper.North'],
    direction: 'x',
    center: -14.15,
    halfWidth: 0.049,
    floor: 4.1555,
    ports: [[1.052, 1, -14.08], [1.735, 1, -14.08]],
    glow: [1, 0.33, 0.16],
  },
]

const halfPort = 0.057
const clearHeight = 0.121

function position(passage, u, y, v) {
  return passage.direction === 'x' ? [u, y, v] : [v, y, u]
}

function bounds(passage, u0, u1, y0, y1, v0, v1) {
  const a = position(passage, u0, y0, v0)
  const b = position(passage, u1, y1, v1)
  return [a[0], b[0], a[1], b[1], a[2], b[2]]
}

function length(passage) {
  return [passage.ports[0][0] - 0.086, passage.ports.at(-1)[0] + 0.086]
}

const cuts = passages.map((passage) => {
  const [start, end] = length(passage)
  const { center, halfWidth, floor, ports, names } = passage
  const ceiling = floor + clearHeight
  const run = bounds(passage, start, end, floor - 0.006, ceiling, center - halfWidth, center + halfWidth)
  const mouths = ports.map(([u, side, face]) => {
    const outside = face + side * 0.021
    return bounds(passage, u - halfPort, u + halfPort, floor - 0.006, ceiling, Math.min(outside, center), Math.max(outside, center))
  })
  return { names, volumes: [run, ...mouths] }
})

export function passageCuts(name) {
  return cuts.filter(({ names }) => names.includes(name)).flatMap(({ volumes }) => volumes)
}

function intersects(a, b) {
  for (let axis = 0; axis < 6; axis += 2) {
    if (a[axis] >= b[axis + 1] || a[axis + 1] <= b[axis]) return false
  }
  return true
}

// Split each original collider against the same volumes as its visible faces.
// Keeping the original connected bounds first preserves existing door repairs.
export function carveBounds(original, volumes) {
  let pieces = [original]
  for (const cut of volumes) {
    pieces = pieces.flatMap((b) => {
      if (!intersects(b, cut)) return [b]
      const outside = []
      const overlap = b.slice()
      for (let i = 0; i < 6; i += 2) {
        if (overlap[i] < cut[i]) {
          const low = overlap.slice()
          low[i + 1] = overlap[i] = cut[i]
          outside.push(low)
        }
        if (overlap[i + 1] > cut[i + 1]) {
          const high = overlap.slice()
          high[i] = overlap[i + 1] = cut[i + 1]
          outside.push(high)
        }
      }
      return outside
    })
  }
  return pieces
}

function slicePolygon(vertices, axis, edge, sign) {
  const inside = [], outside = []
  let prior = vertices.at(-1)
  for (const current of vertices) {
    const a = sign * (prior[axis] - edge)
    const b = sign * (current[axis] - edge)
    if ((a >= 0) !== (b >= 0)) {
      const t = a / (a - b)
      const point = prior.map((value, i) => value + (current[i] - value) * t)
      point[axis] = edge
      inside.push(point)
      outside.push(point)
    }
    const side = b >= 0 ? inside : outside
    side.push(current)
    prior = current
  }
  return [inside, outside]
}

function polygonOutside(vertices, b) {
  const outside = []
  let overlap = vertices
  for (let i = 0; i < 6; i++) {
    const [inside, rest] = slicePolygon(overlap, i >> 1, b[i], i % 2 ? -1 : 1)
    if (inside.length < 3) return rest.length >= 3 ? [...outside, rest] : outside
    if (rest.length >= 3) outside.push(rest)
    overlap = inside
  }
  return outside
}

// Clip the few faces that cross a cut. Copy undecorated faces using their
// original indices so tile walls and their materials still batch as before.
export function carveFaces(p, n, kept, cuts) {
  if (!cuts.length) return { p, n, kept }
  const positions = Array.from(p)
  const normals = Array.from(n)
  const indices = []
  for (let i = 0; i < kept.length; i += 3) {
    const a = kept[i] * 3
    const b = kept[i + 1] * 3
    const c = kept[i + 2] * 3
    // Planar faces have zero depth. Allow a tiny padding for the overlap test.
    const triangle = [0, 1, 2].flatMap((d) => [
      Math.min(p[a + d], p[b + d], p[c + d]) - 1e-8,
      Math.max(p[a + d], p[b + d], p[c + d]) + 1e-8,
    ])
    const relevant = cuts.filter((cut) => intersects(triangle, cut))
    if (!relevant.length) {
      indices.push(kept[i], kept[i + 1], kept[i + 2])
      continue
    }
    let polygons = [[a, b, c].map((k) => [p[k], p[k + 1], p[k + 2], n[k], n[k + 1], n[k + 2]])]
    for (const cut of relevant) polygons = polygons.flatMap((vertices) => polygonOutside(vertices, cut))
    for (const polygon of polygons) {
      const start = positions.length / 3
      for (const [x, y, z, nx, ny, nz] of polygon) {
        positions.push(x, y, z)
        const scale = Math.hypot(nx, ny, nz) || 1
        normals.push(nx / scale, ny / scale, nz / scale)
      }
      for (let j = 1; j < polygon.length - 1; j++) indices.push(start, start + j, start + j + 1)
    }
  }
  return { p: positions, n: normals, kept: indices }
}

function finish(name, baseColorFactor, roughnessFactor, metallicFactor = 0, emissiveFactor) {
  return { name, pbrMetallicRoughness: { baseColorFactor, roughnessFactor, metallicFactor }, emissiveFactor }
}

const oak = finish('Passage oiled oak', [0.33, 0.155, 0.064], 0.62)
const dark = finish('Passage ink green', [0.067, 0.108, 0.11], 0.62)
const brass = finish('Passage antique brass', [0.61, 0.31, 0.087], 0.45, 0.58)

export function passageMeshes() {
  return passages.map((passage) => {
    const { center, halfWidth, floor, ports, glow } = passage
    const [start, end] = length(passage)
    const shell = []
    const pieces = []
    const lamp = finish('Passage lantern glass', glow, 0.49, 0, glow)
    function mesh(material, geometry) {
      pieces.push({ material, p: geometry.attributes.position.array, n: geometry.attributes.normal.array, indices: geometry.index.array })
    }
    function board(material, u0, u1, y0, y1, v0, v1, solid = false) {
      const b = bounds(passage, u0, u1, y0, y1, v0, v1)
      const geometry = new BoxGeometry(b[1] - b[0], b[3] - b[2], b[5] - b[4])
      geometry.translate((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[4] + b[5]) / 2)
      mesh(material, geometry)
      if (solid) shell.push(b)
    }
    const left = center - halfWidth, right = center + halfWidth
    const top = floor + clearHeight
    board(oak, start, end, floor - 0.009, floor, left, right, true)
    board(dark, start, end, top - 0.002, top + 0.005, left, right, true)
    board(dark, start, start + 0.003, floor, top, left, right, true)
    board(dark, end - 0.003, end, floor, top, left, right, true)

    for (const side of [-1, 1]) {
      const v = center + side * halfWidth
      const inner = v - side * 0.002
      let from = start
      function wall(to) {
        board(dark, from, to, floor - 0.002, top, Math.min(v, inner), Math.max(v, inner), true)
        for (let u = from + 0.029; u < to - 0.019; u += 0.10) {
          const rib = inner - side * 0.003
          board(oak, u - 0.004, u + 0.004, floor, top, Math.min(v, rib), Math.max(v, rib))
        }
        const edge = inner - side * 0.005
        for (let u = from + 0.034; u < to - 0.019; u += 0.125) {
          board(brass, u - 0.013, u + 0.013, floor + 0.04, floor + 0.061, Math.min(v, edge), Math.max(v, edge))
          const lit = edge - side * 0.001
          board(lamp, u - 0.009, u + 0.009, floor + 0.044, floor + 0.056, Math.min(lit, edge), Math.max(lit, edge))
        }
      }
      for (const [u, facing, face] of ports) {
        if (facing !== side) continue
        wall(u - halfPort)
        from = u + halfPort
        const outside = face + side * 0.012
        const lo = Math.min(v, outside), hi = Math.max(v, outside)
        board(oak, u - halfPort, u + halfPort, floor - 0.009, floor, lo, hi, true)
        board(dark, u - halfPort, u + halfPort, top - 0.002, top + 0.005, lo, hi, true)
        for (const sign of [-1, 1]) {
          const jamb = u + sign * halfPort
          const end = jamb + sign * 0.009
          board(oak, Math.min(jamb, end), Math.max(jamb, end), floor, top, lo, hi, true)
          const trim = outside + side * 0.003
          board(brass, Math.min(jamb, end), Math.max(jamb, end), floor + 0.005, top + 0.006, Math.min(face, trim), Math.max(face, trim))
        }
        board(oak, u - halfPort - 0.009, u + halfPort + 0.009, top, top + 0.026, Math.min(face, outside), Math.max(face, outside))
        const glass = new CylinderGeometry(0.009, 0.009, 0.004, 12).rotateX(Math.PI / 2)
        if (passage.direction === 'z') glass.rotateY(Math.PI / 2)
        glass.translate(...position(passage, u, top + 0.014, outside + side * 0.002))
        mesh(lamp, glass)
        // Low paired marker lights guide the view from the room or the shelf.
        const approach = outside + side * 0.026
        for (const sign of [-1, 1]) {
          const edge = u + sign * 0.038
          board(brass, edge - 0.009, edge + 0.009, floor, floor + 0.004, Math.min(outside, approach), Math.max(outside, approach))
          board(lamp, edge - 0.005, edge + 0.005, floor + 0.004, floor + 0.005, Math.min(outside, approach) + 0.004, Math.max(outside, approach) - 0.004)
        }
      }
      wall(end)
    }
    // The engraved floor bars are flush with the walking surface.
    for (let u = start + 0.048; u < end - 0.035; u += 0.077) {
      board(brass, u - 0.001, u + 0.001, floor, floor + 0.0006, left + 0.006, right - 0.006)
    }
    return { level: floor < 2 ? 0 : 1, pieces, shell }
  })
}
