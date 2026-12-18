import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { HouseItem } from '../catalog'
import { paper, plates, printLibrary, size } from './print'

// Dimensions in mm. +Z faces the hall and +X runs to the reader's right.
interface Volume {
  x: number
  bottom: number
  front: number
  thickness: number
  height: number
  depth: number
  edition: number
  flat?: boolean
  reversed?: boolean
}

function arrange() {
  const books: Volume[] = []
  const row = (bottom: number, start: number, end: number, first: number) => {
    const widths = [46, 36, 28, 51, 34, 43, 30, 29, 45, 35, 39]
    const heights = [246, 217, 231, 262, 219, 246, 228, 202, 255, 233, 209]
    let cursor = start
    for (let i = 0; ; i++) {
      const index = (first + i) % widths.length
      const thickness = widths[index]
      if (cursor + thickness > end) break
      const height = heights[index] - (bottom > 1600 ? 46 : 0)
      books.push({
        x: 6924 - cursor - thickness / 2,
        bottom, thickness, height,
        front: 118 - (index * 17) % 27,
        depth: Math.round(height * .74),
        edition: (first + i) % 20,
      })
      cursor += thickness + 2
    }
  }
  const stack = (bottom: number, centre: number, count: number, first: number) => {
    for (let i = 0; i < count; i++) {
      const thickness = 37 - i * 3
      books.push({
        x: 6924 - centre + (i % 2 ? 3 : -2),
        front: 98 - i * 5, bottom, thickness,
        height: (count === 1 ? 131 : 224) - i * 7, depth: count === 1 ? 106 : 180 - i * 7,
        edition: (first + i) % 20, flat: true, reversed: i === 1,
      })
      bottom += thickness
    }
  }

  // Preserve the two display shelves and the space for the cup on shelf four.
  row(0, 6550, 6868, 0)
  stack(0, 7020, 3, 11)
  row(0, 7141, 7301, 16)
  row(315, 6550, 7301, 7)
  row(630, 6550, 7301, 14)
  stack(945, 6709, 1, 17)
  row(945, 6793, 7301, 2)
  row(1764, 6550, 6835, 9)
  stack(1764, 7018, 2, 5)
  row(1764, 7140, 7301, 3)
  row(2016, 6550, 6723, 13)
  stack(2016, 6871, 4, 0)
  row(2016, 7009, 7180, 10)
  return books
}

const volumes = arrange()

function binding(book: Volume, bow: number) {
  const { thickness, height, edition } = book
  const radius = thickness / 2
  const [x, y, w, h] = plates(edition).spine
  const points: number[] = [], uv: number[] = [], index: number[] = []
  const segments = 12
  const rows = [[0, -.85], [1.3, 0]]
  if (edition % 3 === 0) {
    // Raised cords under the four bands on the tooled leather editions.
    for (const band of [429, 363, 132, 35]) {
      const centre = height * (1 - band / h)
      rows.push([centre - 2, 0], [centre, 1.2], [centre + 2, 0])
    }
  }
  rows.push([height - 1.3, 0], [height, -.85])
  function arch(level: number, relief: number) {
    for (let i = 0; i <= segments; i++) {
      const a = Math.PI * (i / segments - .5)
      points.push(radius * Math.sin(a), level, -bow + (bow + relief) * Math.cos(a))
      uv.push((x + w * i / segments) / size, 1 - (y + h * (1 - level / height)) / size)
    }
  }
  rows.forEach(([level, relief], row) => {
    const start = points.length / 3
    arch(level, relief)
    if (row === 0) return
    for (let i = 0; i < segments; i++) {
      const top = start + i, bottom = top - segments - 1
      index.push(bottom, bottom + 1, top, top, bottom + 1, top + 1)
    }
  })
  // Separate normals on the two folded end caps.
  for (const level of [0, height]) {
    const start = points.length / 3
    arch(level, -.85)
    for (let i = 1; i < segments; i++) {
      if (level) index.push(start, start + i, start + i + 1)
      else index.push(start, start + i + 1, start + i)
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry.toNonIndexed()
}

function bookParts(book: Volume) {
  const { height, thickness, depth, edition } = book
  const soft = thickness <= 30 && edition % 3 !== 0
  const board = soft ? .85 : 2.6
  const inset = soft ? .65 : 3.1
  const bow = soft ? 2.4 : thickness * .21
  const parts = [binding(book, bow)]
  const [left, top, cw, ch] = plates(edition).case
  // Fold the cloth back across the gap between the spine and the paper.
  const lining = new T.PlaneGeometry(thickness, height)
  for (let i = 0; i < 4; i++) lining.attributes.uv.setXY(i, (left + 14) / size, 1 - (top + 80) / size)
  parts.push(lining.rotateY(Math.PI).translate(0, height / 2, -bow).toNonIndexed())

  // Use the length of the sheets for U and the thickness of the block for V,
  // wrapping the ruled paper continuously around head, fore-edge and tail.
  const width = thickness - board * 2
  const pages = new T.BoxGeometry(width, height - 2 * inset, depth - bow - inset)
  const p = pages.attributes.position
  const [u, v, w, h] = paper
  for (let i = 0; i < p.count; i++) {
    const length = pages.attributes.normal.getZ(i) ? p.getY(i) / height : p.getZ(i) / depth
    pages.attributes.uv.setXY(i, (u + w * (.5 + length)) / size, 1 - (v + h * (.5 + p.getX(i) / width)) / size)
  }
  parts.push(pages.translate(0, height / 2, -(depth + bow - inset) / 2).toNonIndexed())

  for (const side of [-1, 1]) {
    const length = depth - bow
    const cover = new RoundedBoxGeometry(board, height, length, 1, board * .32)
    const { position, uv } = cover.attributes
    for (let i = 0; i < position.count; i++) {
      // Keep the print on the outer face. A UV seam along its rounded edge
      // prevents a sliver of the illustration stretching across the board.
      const face = Math.floor(i * 6 / position.count)
      const outside = face === (side === 1 ? 0 : 1)
      const s = outside ? .5 - position.getZ(i) / length : .045
      const t = outside ? .5 - position.getY(i) / height : .5
      uv.setXY(i, (left + s * cw) / size, 1 - (top + t * ch) / size)
    }
    parts.push(cover.translate(side * (thickness - board) / 2, height / 2, -(depth + bow) / 2))
  }
  for (const part of parts) {
    if (book.flat) part.rotateZ(Math.PI / 2).translate(height / 2, thickness / 2, 0)
    if (book.reversed) part.rotateY(Math.PI).translate(0, 0, -depth)
    part.translate(book.x, book.bottom, book.front)
  }
  return parts
}

let template: T.Group | undefined

function make() {
  if (template) return template.clone()
  const group = new T.Group()
  const geometry = mergeGeometries(volumes.flatMap(bookParts)).scale(.001, .001, .001)
  const material = new T.MeshStandardMaterial({ map: printLibrary(), roughness: .61 })
  group.add(new T.Mesh(geometry, material))
  template = group
  return template.clone()
}

export const items: HouseItem[] = [{
  id: 'library-books',
  label: 'Bøkene i gangen',
  at: [2.042, .0765, -6.924],
  yaw: -Math.PI / 2,
  make,
  boxes: volumes.map(({x, bottom, front, thickness, height, depth, flat}) => {
    const half = (flat ? height : thickness) / 2
    return [(x - half) / 1000, (x + half) / 1000, bottom / 1000,
      (bottom + (flat ? thickness : height)) / 1000, (front - depth) / 1000, front / 1000]
  }),
}]
