import { tr } from './i18n.ts'
import * as T from 'three'
import { catalogue, deckVisit, positionItem, shipBoardingRoute } from '../house/collection/catalog.ts'
import type { Motor, Box, Ladder } from './movement.ts'
import { BRICK_SCALE, figure, outfit, poseFigure } from './figures.ts'

export const places = [
  [tr('Kjøkkenbenken', "Kitchen counter"), 2.865, 0.915, -7.4, Math.PI, -0.08],
  [tr('På dekk', "On deck"), ...deckVisit, Math.PI / 2 + 0.12, -0.12],
  [tr('Milos rom', "Milo’s room"), 3.07, 2.56, -8.96, 1.61, 1.12],
  [tr('Serviseskapet', "Dish cabinet"), 2.603, 1.538, -6.13, Math.PI, -0.19],
  [tr('Pianoet', "Piano"), 0.491, 0.766, -4.312, 0, -0.5],
  [tr('Musegangen', "Mouse tunnel"), 1.38, 0, -6.04, -Math.PI / 2, 0],
  [tr('Trappetoppen', "Top of the stairs"), 0.5, 2.56, -8.22, Math.PI, -0.5],
  [tr('Hagen', "Garden"), 2.55, -0.09, 5.08, Math.PI - 0.23, 0.15],
  [tr('Godteskapet', "Candy cupboard"), 2.617, 2.029, -7.839, 0, -0.55],
  [tr('Piratens skrivebord', "Pirate’s desk"), 2.852, 3.3345, -10.466, -0.5, -0.13],
  [tr('Ved den lille skuta', "By the little ship"), 3.595, 3.096, -10.405, -1.01, 0.015],
  [tr('Bokhylla i gangen', "Hallway bookshelf"), 1.511, 0, -6.872, -1.57, 0.296],
  [tr('Badet nede', "Downstairs bathroom"), 2.574, 0.006, -9.9, 0, 0.35],
  [tr('Soverommet', "Bedroom"), 3.08, 2.56, -2.333, Math.PI, 0.35],
  [tr('Gjesterommet', "Guest room"), 1.32, 2.56, -12.965, 0, 0.35],
  [tr('Dukkestua', "Garden playhouse"), 1.473, -0.09, 8.58, Math.PI, 0.26],
  [tr('Terrassen', "Play corner"), 2.32, -0.09, 2.54, -0.32, 0.47],
  ['Lekekroken', 1.12, 0, -8.41, 0.25, 0.34],
] as const

function addRotatedSolid(solids: Box[], local: T.Box3, world: T.Box3, matrix: T.Matrix4) {
  const { min, max } = world
  const along = max.x - min.x <= max.z - min.z ? 'x' : 'z'
  const across = along === 'x' ? 'z' : 'x'
  const span = max[along] - min[along]
  // Keep each strip narrower than the mouse's radius on small objects and
  // bound the extra work in the motor's broad phase.
  const count = Math.max(1, Math.min(12, Math.ceil(span / 0.018)))
  const corners = [
    [local.min.x, local.min.z],
    [local.max.x, local.min.z],
    [local.max.x, local.max.z],
    [local.min.x, local.max.z],
  ].map(([x, z]) => new T.Vector3(x, 0, z).applyMatrix4(matrix))
  const edges = corners.map((corner, i) => {
    const next = corners[(i + 1) % corners.length]
    return corner[along] <= next[along] ? [corner, next] : [next, corner]
  })
  for (let i = 0; i < count; i++) {
    const low = min[along] + (span * i) / count
    const high = i === count - 1 ? max[along] : min[along] + (span * (i + 1)) / count
    let near = Infinity
    let far = -Infinity
    // Clip each footprint edge to the strip, then enclose the clipped portion.
    // The resulting boxes cover the toy while leaving its empty corners open.
    for (const [a, b] of edges) {
      if (b[along] < low || a[along] > high) continue
      const at = (coordinate: number) =>
        a[across] + ((b[across] - a[across]) * (coordinate - a[along])) / (b[along] - a[along])
      const start = low > a[along] ? at(low) : a[across]
      const end = high < b[along] ? at(high) : b[across]
      near = Math.min(near, start, end)
      far = Math.max(far, start, end)
    }
    const y0 = min.y
    const y1 = max.y
    solids.push(
      along === 'x'
        ? { x0: low, x1: high, y0, y1, z0: near, z1: far }
        : { x0: near, x1: far, y0, y1, z0: low, z1: high },
    )
  }
}

export function furnish(scene: T.Scene, solids: Box[], routes?: Ladder[]) {
  const ship = catalogue.find((item) => item.id === 'black-pearl')!
  const existing = new Map<string, T.Group>()
  function create(item: typeof ship) {
    const group = positionItem(item)
    existing.set(item.id, group)
    scene.add(group)
    return group
  }
  // Keep collision independent of how aggressively the GPU culls the toys.
  for (const item of catalogue) {
    const yaw = item.yaw ?? 0
    const aligned = Math.abs(Math.sin(yaw) * Math.cos(yaw)) < 1e-8
    const matrix = new T.Matrix4().makeRotationY(yaw).setPosition(...item.at)
    for (const [x0, x1, y0, y1, z0, z1] of item.boxes ?? []) {
      const local = new T.Box3(new T.Vector3(x0, y0, z0), new T.Vector3(x1, y1, z1))
      const world = local.clone().applyMatrix4(matrix)
      if (aligned) {
        const { min: a, max: b } = world
        solids.push({ x0: a.x, x1: b.x, y0: a.y, y1: b.y, z0: a.z, z1: b.z })
      } else {
        addRotatedSolid(solids, local, world, matrix)
      }
    }
  }
  const hull = create(ship)
  routes?.push(shipBoardingRoute)
  // The adventure places the S7 on the active floor and controls its patrol.
  const locations = catalogue
    .filter((item) => item.id !== 'roborock-s7')
    .map((item) => {
      const library = item.id === 'library-books'
      const shelf = /^hyller-(billy|boker|bildeboker|hylleboker)$/.test(item.id)
      const far = item.id === 'overskap' ? 9 : item.id === 'black-pearl' ? 4 : 2.65
      return { item, place: new T.Vector3(...item.at), library, shelf, far }
    })
  function update(p: T.Vector3, seconds: number) {
    for (const { place, item, library, shelf, far } of locations) {
      // A shelf of books reads as one large surface from across the room. Let
      // normal mesh frustum culling handle its geometry, even across the stairs.
      const visible =
        library ||
        ((shelf || place.distanceToSquared(p) < far * far) && (place.y < 2.56 ? p.y < 2.48 : p.y > 2.15))
      let group = existing.get(item.id)
      if (!group && visible) group = create(item)
      if (!group) continue
      group.visible = visible
      if (visible && item.animate) item.animate(group.children[0] as T.Group, seconds)
    }
  }
  return { update, hull, existing }
}

// Each pair races along a different loop. Close to the player a toy stops
// to look at them. A crash scares the residents into running for a moment.
const routes = [
  [1.34, 0, 5.48, 0.3, 0.38],
  [1.556, 0, 6.61, 0.24, 0.38],
  [3.48, 0, 6.14, 0.15, 0.31],
  [3.53, 0, 7.59, 0.19, 0.32],
  [4.1, 0.915, 6.575, 0.167, 0.074],
  [2.69, 0.915, 7.37, 0.075, 0.11],
  [1.45, 0, 2.99, 0.53, 0.47],
  [1.93, 0, 3.7, 0.31, 0.4],
  [2.98, 2.56, 8.714, 0.278, 0.47],
  [3.11, 2.56, 9.42, 0.15, 0.37],
  [1.48, 2.56, 6.88, 0.18, 0.57],
  [1.13, 2.56, 9.24, 0.33, 0.47],
  [2.37, -0.09, -6.64, 0.84, 0.62],
  [1.85, -0.09, -4.74, 0.39, 0.6],
]
export function residents(scene: T.Scene, texture: T.Texture) {
  const members = routes.map(([x, y, d, w, l], i) => {
    const model = figure(outfit(42 + 137 * i), BRICK_SCALE)
    const shadow = new T.Mesh(
      new T.PlaneGeometry(0.078 * BRICK_SCALE, 0.062 * BRICK_SCALE),
      new T.MeshBasicMaterial({
        map: texture,
        transparent: true,
        color: 0x321208,
        opacity: 0.55,
        depthWrite: false,
      }),
    )
    shadow.rotation.x = -Math.PI / 2
    scene.add(shadow, model)
    model.position.set(x, y, -d)
    return { x, y, d, w, l, model, shadow, angle: i * 2.4, stride: 0 }
  })
  let alarm = 0
  return (dt: number, time: number, m: Motor, crash: boolean) => {
    if (crash) alarm = time + 3
    for (const [i, g] of members.entries()) {
      const pos = g.model.position
      const distance = Math.hypot(m.x - pos.x, m.z - pos.z, m.y - pos.y)
      g.model.visible = g.shadow.visible = distance < 2.55
      if (!g.model.visible) continue
      const stop = distance < 0.12 && time > alarm
      const speed = stop ? 0 : time < alarm || Math.sin(i + time * 0.85) > 0.61 ? 0.205 : 0.086
      const radius = Math.hypot(g.w * Math.sin(g.angle), g.l * Math.cos(g.angle))
      g.angle += (dt * speed) / radius
      const x = g.x + g.w * Math.cos(g.angle),
        z = -g.d + g.l * Math.sin(g.angle)
      const yaw = stop
        ? Math.atan2(m.x - x, m.z - z)
        : Math.atan2(-g.w * Math.sin(g.angle), g.l * Math.cos(g.angle))
      const turn = yaw - g.model.rotation.y
      g.model.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 10)
      g.stride += speed * dt
      pos.set(x, g.y, z)
      g.shadow.position.set(x, g.y + 0.001, z)
      poseFigure(g.model, time, speed, g.stride)
    }
  }
}

export function glider() {
  const plane = new T.Group()
  for (const s of [-1, 1]) {
    const paper = new T.BufferGeometry()
    paper.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [
          0,
          0.012,
          -0.119,
          0.004 * s,
          -0.016,
          0.038,
          0,
          0.012,
          0.033,
          0,
          0.012,
          -0.119,
          0,
          0.012,
          0.033,
          0.106 * s,
          0.017,
          0.057,
          0,
          0.012,
          -0.119,
          0.106 * s,
          0.017,
          0.057,
          0.108 * s,
          0.027,
          0.057,
        ],
        3,
      ),
    )
    paper.computeVertexNormals()
    plane.add(
      new T.Mesh(
        paper,
        new T.MeshStandardMaterial({ color: s === 1 ? 0xfff3c5 : 0xfff9e6, side: T.DoubleSide }),
      ),
    )
    const ribbon = new T.Mesh(
      new T.BoxGeometry(0.005, 0.0008, 0.072),
      new T.MeshBasicMaterial({ color: 0x1eb4b8 }),
    )
    ribbon.position.set(s * 0.032, 0.014, 0.003)
    ribbon.rotation.y = s * 0.49
    plane.add(ribbon)
  }
  return plane
}
