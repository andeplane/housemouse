import type { Box, Ladder } from './movement.ts'
import { addFurnitureRoutes } from './furniture.ts'
import { outdoorLadderSpecs, outdoorPlatforms, outdoorSolids } from './outdoors.ts'

// Coordinates in this file follow the architect's plan. Depth grows into
// the house and becomes -Z in the game. Dimensions are in metres.
export function box(x0: number, x1: number, d0: number, d1: number, y0: number, y1: number): Box {
  return { x0, x1, y0, y1, z0: -d1, z1: -d0 }
}
export type Finish = 'paint' | 'wall' | 'oak' | 'trim' | 'dark' | 'brass' | 'teal' | 'red' | 'glow'
export type Panel = { bounds: Box; finish: Finish; bevel: number }
export type Point = [number, number, number]
export const start: Point = [1.38, 0, -6.04]
export const playhouseFootprint = { x0: 0.381, x1: 1.909, z0: 8.958, z1: 10.098 }
export const entryYaw = -Math.PI / 2
export const pickup: Point = [1.665, 0.047, -6.04]
export const targets: Point[] = [
  [2.22, 0.065, -6.04],
  [2.59, 0.18, -6.53],
  [2.609, 0.976, -5.975],
]
export const ladderHalfWidth = 0.043

// All measurements are in plan coordinates. The rail faces the approach,
// and the two top brackets run from the rail to the edge of the landing.
function houseLadder(
  axis: 'x' | 'depth',
  across: number,
  rail: number,
  base: number,
  top: number,
  grip: number,
  edge: number,
  exit: number,
  captureEdge = rail,
) {
  const alongX = axis === 'x'
  const away = Math.sign(grip - exit)
  const near = Math.min(captureEdge, grip + away * 0.056)
  const far = Math.max(captureEdge, grip + away * 0.056)
  const span = ladderHalfWidth + 0.014
  const [x, depth] = alongX ? [rail, across] : [across, rail]
  const route = {
    ...(alongX
      ? box(near, far, across - span, across + span, base, top)
      : box(across - span, across + span, near, far, base, top)),
    climbX: alongX ? grip : across,
    exitX: alongX ? exit : across,
    climbZ: alongX ? -across : -grip,
    exitZ: alongX ? undefined : -exit,
    rungs: { x, z: -depth, firstY: base + 0.012, spacing: 0.016, radius: 0.0025 },
  } satisfies Ladder
  return { axis, across, rail, edge, base, top, route }
}

export const houseLadders = {
  // The rails and feet clear the plinth. The mouse can still grab them from
  // the adjoining trim if it approaches along the worktop.
  sinkCounter: houseLadder('x', 7.35, 2.977, 0, 0.914, 2.991, 2.912, 2.87, 2.9),
  hobCounter: houseLadder('x', 6.115, 3.787, 0, 0.914, 3.772, 3.87, 3.92, 3.88),
  cupboard: houseLadder('x', 6.09, 2.704, 0.914, 1.538, 2.718, 2.654, 2.628),
  diningTable: houseLadder('x', 4.44, 2.462, 0, 0.759, 2.448, 2.48, 2.55),
  shipShelf: houseLadder('x', 8.93, 2.605, 2.56, 4.0645, 2.619, 2.5595, 2.543),
  toiletLid: houseLadder('depth', 2.574, 10.054, 0.006, 0.464, 10.04, 10.071, 10.13),
  cistern: houseLadder('depth', 2.684, 10.53, 0.464, 1.229, 10.516, 10.552, 10.598),
  vanity: houseLadder('depth', 3.14, 10.291, 0.006, 0.856, 10.277, 10.309, 10.335),
  primaryBed: houseLadder('depth', 3.08, 2.179, 2.56, 3.146, 2.193, 2.158, 2.127),
  guestBed: houseLadder('depth', 1.32, 13.119, 2.56, 3.1845, 13.105, 13.139, 13.181),
  guestShelf: houseLadder('depth', 1.27, 13.761, 3.1845, 4.1555, 13.747, 13.779, 13.828),
  guestUpperShelf: houseLadder('depth', 1.54, 13.761, 3.1845, 4.6245, 13.747, 13.779, 13.828),
  // Match the two edges in Upper.Lookout and keep the books and chair arms clear.
  lookoutChair: houseLadder('depth', 1.67, 1.314, 2.573, 3.101, 1.328, 1.279, 1.212),
  lookoutTable: houseLadder('depth', 1.172, 1.317, 2.573, 3.165, 1.303, 1.345, 1.399),
  // The marble console has a clear stretch between its near leg and the village.
  hallVillage: houseLadder('x', 6.854, 1.812, 2.56, 3.275, 1.798, 1.855, 1.909),
  // Two runs of miniature rungs share the open end of the real bunk ladder.
  lowerBunk: houseLadder('x', 7.91, 3.434, 2.56, 3.1524, 3.42, 3.537, 3.613),
  upperBunk: houseLadder('x', 8.116, 3.434, 2.56, 4.0744, 3.42, 3.537, 3.613),
}
export const ladderModels = [
  ...Object.values(houseLadders),
  ...Object.values(outdoorLadderSpecs).map(([axis, across, rail, base, top, grip, edge, exit]) =>
    houseLadder(axis, across, rail, base, top, grip, edge, exit),
  ),
]
export const ladders: Ladder[] = ladderModels.map(({ route }) => route)

function primaryDuvet([x0, x1, y0, y1, z0, z1]: number[]) {
  const quiltHeight = y0 > 2.7 && y1 > 3.125 && y1 < 3.32
  const quiltFootprint = x0 >= 2.48 && x1 <= 4.19 && z0 >= -2.24 && z1 <= -0.46
  return quiltHeight && quiltFootprint && (z1 <= -0.75 || y0 < 3.16)
}

export function buildMap(boxes: number[][]) {
  const solids: Box[] = boxes
    .filter((bounds) => !primaryDuvet(bounds))
    .map(([x0, x1, y0, y1, z0, z1]) => ({ x0, x1, y0, y1, z0, z1 }))
  // The fabric is a single connected shell in the model. Its bounding box
  // fills the drape over the foot of the bed. Follow the quilt's rise with
  // short bands so the mouse can walk from the hem to the bedding.
  for (const [x0, x1, hem] of [
    [2.52, 3.337, 2.158],
    [3.337, 4.16, 2.213],
  ]) {
    const edges = [0.57, 1.77, 1.82, 1.87, 1.92, 1.962, 2.004, 2.054, hem]
    for (let i = 0; i < edges.length - 1; i++)
      solids.push(box(x0, x1, edges[i], edges[i + 1], 3.04, 3.202 - i * 0.008))
  }
  // High fixed objects are omitted from the generic collision export.
  // Keep the upper guest shelf's original board available as a landing.
  solids.push(box(0.3965, 1.9655, 13.779, 14.047, 4.6055, 4.6245))
  const panels: Panel[] = []
  function panel(
    finish: Finish,
    x0: number,
    x1: number,
    d0: number,
    d1: number,
    y0: number,
    y1: number,
    bevel = 0.002,
    solid = true,
  ) {
    const bounds = box(x0, x1, d0, d1, y0, y1)
    if (solid) solids.push(bounds)
    panels.push({ bounds, finish, bevel })
  }
  solids.push(
    box(-0.14, 4.62, -0.14, 10.95, -0.16, 0),
    box(-0.01, 4.5, 0, 5.5, 2.38, 2.56),
    box(0.92, 4.48, 5.5, 8.14, 2.38, 2.56),
    box(0, 4.48, 8.14, 10.99, 2.38, 2.56),
    box(0, 2.17, 10.99, 14.08, 2.38, 2.56),
    box(0, 4.5, 0, 14.1, 4.94, 5.1),
  )
  // Match the open staircase in the packed house.
  const stairFront = 5.64
  const stairBack = 8.14
  const stairCount = 13
  const treadLeft = 0.06
  const treadRight = 0.878
  const landing = 2.56
  const ceiling = 2.38
  const pitch = (stairBack - stairFront) / stairCount
  const rise = landing / (stairCount + 1)
  for (let i = 0; i < stairCount; i++) {
    const front = stairFront + i * pitch
    const top = (i + 1) * rise
    const back = Math.min(front + pitch + 0.049, stairBack)
    solids.push({ ...box(treadLeft, treadRight, front, back, top - 0.036, top), stairTread: true })
  }
  solids.push(box(treadLeft, treadRight, stairBack, stairBack + 0.018, stairCount * rise, ceiling))

  // Short slices follow the sloped stringers and keep the space below open.
  const rake = rise / pitch
  const stringerTop = (depth: number) => Math.min(landing, (depth - stairFront) * rake + rise + 0.022)
  const toe = stairFront - 0.028
  const slices = Math.ceil((stairBack - toe) / 0.014)
  for (let i = 0; i < slices; i++) {
    const front = toe + ((stairBack - toe) * i) / slices
    const back = toe + ((stairBack - toe) * (i + 1)) / slices
    const bottom = Math.max(0, (front - stairFront - 0.058) * rake)
    const top = stringerTop(back)
    solids.push(
      box(0.001, treadLeft, front, back, bottom, top),
      box(treadRight, 0.92, front, back, bottom, top),
    )
  }
  const headerBottom = ceiling - 0.03
  for (let i = 0; i < 18; i++) {
    const depth = 5.866 + i * 0.116
    solids.push(box(0.881, 0.917, depth - 0.018, depth + 0.018, stringerTop(depth - 0.018), headerBottom))
  }
  const headerBack = stairFront + (headerBottom - rise - 0.022) / rake
  solids.push(box(treadRight, 0.92, 5.5, headerBack, headerBottom, ceiling))
  // The far end of the header joins the rake as its underside rises.
  const headerRun = (ceiling - headerBottom) / rake
  for (let i = 0; i < 3; i++) {
    const front = headerBack + (headerRun * i) / 3
    const back = headerBack + (headerRun * (i + 1)) / 3
    solids.push(box(treadRight, 0.92, front, back, stringerTop(front), ceiling))
  }
  // The deck and lawn meet at the same height. Keep the yard perimeter and filled beds solid.
  solids.push(
    box(-0.15, 4.62, -10.3, 0, -0.25, -0.09),
    box(-0.4, 0, -10.5, 0, -1, 2),
    box(4.48, 4.9, -10.5, 0, -1, 2),
    box(0, 4.48, -10.5, -10.17, -1, 2),
    box(0.44, 1.27, -5.15, -2.71, -0.09, 0.19),
    box(4.05, 4.48, -10.2, -3.84, -0.09, 1.6),
  )
  // Garden furniture dimensions use positive world Z.
  function gardenBox(x: number, y: number, z: number, width: number, height: number, depth: number) {
    solids.push(
      box(x - width / 2, x + width / 2, -z - depth / 2, -z + depth / 2, y - height / 2, y + height / 2),
    )
  }
  function gardenBrace(
    x: number,
    y: number,
    z: number,
    width: number,
    length: number,
    depth: number,
    tilt: number,
  ) {
    const cosine = Math.cos(tilt)
    const slope = Math.tan(tilt)
    const height = length * cosine + width * Math.abs(Math.sin(tilt))
    const slices = Math.ceil(height / 0.075)
    const slice = height / slices
    for (let i = 0; i < slices; i++) {
      const offset = (i + 0.5) * slice - height / 2
      gardenBox(x + slope * offset, y + offset, z, width / cosine + Math.abs(slope) * slice, slice, depth)
    }
  }

  // The sectional seats, table and chair have clear space between their supports.
  for (const [x, z, w, d] of [
    [3.431, 0.597, 1.94, 0.666],
    [4.089, 1.758, 0.624, 1.648],
  ]) {
    gardenBox(x, 0.324, z, w, 0.061, d)
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1])
        gardenBox(x + sx * (w / 2 - 0.018), 0.107, z + sz * (d / 2 - 0.018), 0.035, 0.394, 0.035)
    }
  }
  gardenBox(3.429, 0.593, 0.332, 1.937, 0.519, 0.121)
  gardenBox(4.324, 0.593, 1.607, 0.121, 0.519, 1.93)
  gardenBox(2.48, 0.599, 0.607, 0.036, 0.036, 0.654)
  gardenBox(4.084, 0.599, 2.56, 0.632, 0.036, 0.036)
  gardenBox(3.133, 0.639, 1.745, 0.833, 0.043, 1.539)
  for (const z of [1.184, 2.304]) {
    for (const x of [2.818, 3.448]) gardenBox(x, 0.27, z, 0.046, 0.716, 0.047)
    gardenBox(3.133, -0.067, z, 0.672, 0.046, 0.047)
  }
  for (const x of [2.836, 3.423]) {
    for (const z of [2.816, 3.37]) gardenBox(x, 0.213, z, 0.036, 0.606, 0.042)
    for (const y of [-0.074, 0.514]) gardenBox(x, y, 3.092, 0.042, 0.032, 0.592)
  }
  gardenBox(3.129, 0.326, 3.085, 0.578, 0.034, 0.566)
  gardenBox(3.129, 0.599, 3.45, 0.63, 0.599, 0.193)

  // The low screen behind the chair and the pots beside the side bench reach the deck.
  gardenBox(3.54, 0.3035, 3.553, 1.8, 0.774, 0.047)
  for (const x of [2.626, 4.431]) {
    gardenBox(x, 0.321, 3.553, 0.064, 0.822, 0.068)
    gardenBox(x, 0.099, 3.698, 0.039, 0.378, 0.234)
  }
  gardenBox(3.53, 0.318, 3.699, 1.858, 0.06, 0.26)
  for (const x of [3.08, 3.48, 4]) gardenBox(x, 0.044, 3.69, 0.258, 0.268, 0.258)

  // The folding bench has two crossed trestles and a low rail along its length.
  for (const z of [1.275, 2.534]) {
    for (const tilt of [-0.878, 0.878]) gardenBrace(0.916, 0.14, z, 0.045, 0.714, 0.038, tilt)
    gardenBrace(0.562, 0.597, z, 0.042, 0.738, 0.044, -0.316)
    gardenBox(0.92, 0.369, z, 0.564, 0.036, 0.035)
  }
  gardenBox(0.929, 0.402, 1.903, 0.538, 0.026, 1.465)
  gardenBrace(0.578, 0.677, 1.903, 0.028, 0.578, 1.465, -0.316)
  gardenBox(0.918, -0.066, 1.902, 0.067, 0.042, 1.3)
  // Keep the leaning retaining boards solid behind the opened bench.
  gardenBrace(0.306, 0.787, 1.9045, 0.049, 1.823, 1.471, -0.266)

  // Follow the lean of the apple trunk and raise the swing above the lawn.
  for (const [[x0, y0, z0, r0], [x1, y1, z1, r1]] of [
    [
      [0.581, -0.141, 8.301, 0.158],
      [0.858, 0.308, 8.28, 0.115],
    ],
    [
      [0.858, 0.308, 8.28, 0.115],
      [1.195, 1.277, 8.268, 0.098],
    ],
  ]) {
    const dx = x1 - x0
    const dy = y1 - y0
    const dz = z1 - z0
    for (let i = 0; i < 5; i++) {
      const t = (i + 0.5) / 5
      const diameter = 2 * (r0 + ((r1 - r0) * i) / 5)
      gardenBox(
        x0 + dx * t,
        y0 + dy * t,
        z0 + dz * t,
        diameter + Math.abs(dx) / 5,
        dy / 5,
        diameter + Math.abs(dz) / 5,
      )
    }
  }
  gardenBox(1.964, 0.235, 8.145, 0.477, 0.06, 0.248)
  for (const x of [1.745, 2.183]) gardenBox(x, 0.302, 8.145, 0.037, 0.182, 0.237)

  // The swung door clears the deck. Its two stiles extend past the panels.
  for (const z of [0.22, 0.828]) gardenBox(1.593, 1.064, z, 0.065, 1.985, 0.062)
  gardenBox(1.593, 0.316, 0.524, 0.065, 0.49, 0.565)
  gardenBox(1.593, 2.026, 0.524, 0.065, 0.062, 0.565)
  gardenBox(1.593, 1.278, 0.524, 0.02, 1.44, 0.555)

  // Keep the original playhouse shell and match the aperture cut into the
  // facade during packing. The open leaf projects out alongside the doorway.
  for (const x of [0.404, 1.886]) gardenBox(x, 0.535, 9.538, 0.046, 1.25, 1.119)
  gardenBox(1.145, 0.535, 10.059, 1.482, 1.25, 0.042)
  solids.push(
    box(0.404, 1.196, -9, -8.958, -0.09, 1.16),
    box(1.75, 1.886, -9, -8.958, -0.09, 1.16),
    box(1.196, 1.75, -9, -8.958, 1.121, 1.16),
  )
  gardenBox(1.186, 0.519, 8.652, 0.038, 1.204, 0.574)
  gardenBox(1.142, 0.536, 8.434, 0.05, 0.056, 0.056)
  for (const x of [1.171, 1.775]) gardenBox(x, 0.531, 8.901, 0.05, 1.228, 0.043)
  // A flush sill reaches the plank floor without a jump in either mode.
  panel('oak', 1.196, 1.75, -9.008, -8.916, -0.09, -0.083, 0.001)
  const innerLeft = 0.427
  const innerRight = 1.863
  const boardWidth = (innerRight - innerLeft) / 12
  solids.push(box(innerLeft, innerRight, -10.038, -9, -0.09, -0.083))
  for (let i = 0; i < 12; i++) {
    const x = innerLeft + i * boardWidth
    panel('oak', x + 0.0007, x + boardWidth - 0.0007, -10.038, -9, -0.09, -0.083, 0.0008, false)
  }
  for (const x of [1.191, 1.755]) panel('trim', x - 0.005, x + 0.005, -9, -8.916, -0.09, 1.121)
  panel('trim', 1.186, 1.76, -9, -8.916, 1.121, 1.139)

  // A cushioned bench and a low lantern sit against the sides, leaving the
  // doorway and centre of the room free to turn around.
  panel('oak', 0.447, 0.687, -9.996, -9.644, 0.039, 0.073, 0.009)
  for (const z of [9.668, 9.968]) panel('oak', 0.47, 0.653, -z - 0.015, -z + 0.015, -0.083, 0.039, 0.004)
  panel('teal', 0.456, 0.678, -9.985, -9.659, 0.073, 0.108, 0.013)
  panel('red', 0.457, 0.659, -9.989, -9.909, 0.108, 0.136, 0.012)

  panel('oak', 1.655, 1.823, -9.973, -9.775, 0.089, 0.112, 0.006)
  for (const x of [1.677, 1.801]) {
    for (const z of [9.802, 9.946]) panel('oak', x - 0.008, x + 0.008, -z - 0.008, -z + 0.008, -0.083, 0.089)
  }
  panel('brass', 1.699, 1.78, -9.917, -9.834, 0.112, 0.126, 0.004)
  panel('glow', 1.71, 1.769, -9.906, -9.845, 0.126, 0.198, 0.012)
  panel('dark', 1.698, 1.781, -9.918, -9.833, 0.198, 0.215, 0.008)

  // A framed cut-paper landscape and little pin lights face the doorway.
  function wallArt(finish: Finish, x0: number, x1: number, y0: number, y1: number, relief: number, bevel = 0.002) {
    panel(finish, x0, x1, -10.038, -10.038 + relief, y0, y1, bevel, false)
  }
  wallArt('oak', 0.867, 1.423, 0.185, 0.47, 0.019, 0.007)
  wallArt('paint', 0.884, 1.406, 0.2, 0.455, 0.022)
  wallArt('wall', 0.902, 1.388, 0.218, 0.437, 0.023)
  wallArt('brass', 1.295, 1.35, 0.357, 0.411, 0.026, 0.011)
  for (const [x0, x1, top] of [
    [0.915, 1.101, 0.303],
    [0.936, 1.077, 0.327],
    [0.961, 1.052, 0.352],
    [0.987, 1.031, 0.371],
  ]) wallArt('trim', x0, x1, 0.253, top, 0.026)
  wallArt('teal', 0.91, 1.38, 0.224, 0.266, 0.028)
  wallArt('teal', 0.91, 1.09, 0.266, 0.282, 0.028)
  wallArt('paint', 1.137, 1.257, 0.258, 0.327, 0.031)
  wallArt('red', 1.121, 1.273, 0.316, 0.336, 0.032)
  wallArt('red', 1.146, 1.248, 0.336, 0.354, 0.032)
  wallArt('oak', 1.181, 1.211, 0.258, 0.3, 0.033)
  for (let i = -3; i <= 3; i++) {
    const x = 1.145 + i * 0.12
    const y = 0.506 + 0.004 * i * i
    wallArt('brass', x - 0.011, x + 0.011, y - 0.011, y + 0.011, 0.013, 0.005)
    wallArt('glow', x - 0.007, x + 0.007, y - 0.007, y + 0.007, 0.018, 0.003)
  }

  // The roof and fascia are inclined boards. Close steps in the collision
  // surface stay below the motor's step height as it walks up a slope.
  const ridge = 1.145
  const roofAngle = 0.51
  const slope = Math.tan(roofAngle)
  for (const [length, thickness, z0, z1] of [
    [0.928, 0.052, 8.939, 10.119],
    [0.932, 0.096, 8.8875, 8.9365],
  ]) {
    const innerTop = 0.402 - (length / 2) * Math.cos(roofAngle) + (thickness / 2) * Math.sin(roofAngle)
    const outerTop = innerTop + length * Math.cos(roofAngle)
    const peak = 1.369 + (length / 2) * Math.sin(roofAngle) + (thickness / 2) * Math.cos(roofAngle)
    const count = Math.ceil(outerTop / 0.012)
    for (let i = 0; i < count; i++) {
      const a = i * outerTop / count
      const b = (i + 1) * outerTop / count
      const top = peak - Math.max(0, a - innerTop) * slope
      const bottom = peak - Math.max(0, b - innerTop) * slope - thickness / Math.cos(roofAngle)
      solids.push(box(ridge + a, ridge + b, -z1, -z0, bottom, top), box(ridge - b, ridge - a, -z1, -z0, bottom, top))
    }
  }
  for (let i = 0; i < 30; i++) {
    const a = 0.398 + i * 1.494 / 30
    const b = 0.398 + (i + 1) * 1.494 / 30
    const top = 1.58 - (0.426 / 0.747) * Math.max(0, a - ridge, ridge - b)
    if (top <= 1.16) continue
    for (const z of [8.979, 10.059]) solids.push(box(a, b, -z - 0.003, -z + 0.003, 1.154, top))
  }

  // The terrace is nine centimetres below the lounge. The steps span
  // the open door's clear width and meet the visible deck on the far side.
  const terraceEdge = 0.202
  panel('oak', 1.615, 2.282, -terraceEdge, 0.028, -0.018, 0)
  for (let i = 0; i < 8; i++) {
    const edge = terraceEdge + i * 0.055
    panel('oak', 1.615, 2.282, -edge - 0.055, -edge, -0.09, -(i + 1) * 0.01)
  }
  // Two mouseholes meet in the original pillar. The narrow stretch runs
  // under the dishwasher. The plinth and both decorative mouldings are split.
  panel('dark', 2.19, 4.53, 8.33, 8.43, 0, 2.38)
  panel('wall', 1.74, 2.4, 5.57, 5.67, 0.15, 2.38)
  for (const [a, b] of [
    [1.74, 2.01],
    [2.19, 2.4],
  ])
    panel('wall', a, b, 5.57, 5.67, 0, 0.15)
  for (const [a, b] of [
    [1.75, 2.01],
    [2.19, 2.98],
  ]) {
    panel('trim', a, b, 5.54, 5.57, 0, 0.084)
    panel('paint', a, b, 5.536, 5.57, 0.084, 0.093)
  }
  panel('wall', 1.99, 2.2, 5.67, 6.48, 0.15, 2.38)
  panel('wall', 1.99, 2.01, 5.67, 5.95, 0, 0.15)
  panel('wall', 2.19, 2.2, 5.67, 5.95, 0, 0.15)
  panel('wall', 1.99, 2.2, 6.13, 6.48, 0, 0.15)
  panel('wall', 2.2, 2.3, 5.67, 8.33, 0.15, 2.38)
  for (const [a, b] of [
    [5.67, 5.95],
    [6.13, 8.33],
  ])
    panel('wall', 2.2, 2.3, a, b, 0, 0.15)
  panel('oak', 2.3, 2.89, 5.95, 6.13, 0.064, 0.11)
  for (const [a, b] of [
    [5.67, 5.95],
    [6.13, 6.27],
  ])
    panel('dark', 2.3, 2.82, a, b, 0, 0.11)
  for (const [a, b] of [
    [5.63, 5.95],
    [6.13, 6.49],
  ]) {
    panel('trim', 1.954, 1.99, a, b, 0, 0.081)
    panel('paint', 1.947, 1.99, a, b, 0.081, 0.092, 0.004)
  }
  // Replace the model's two solid cabinet blocks with separate fronts
  // and one empty bay underneath the sink, retaining the real worktops.
  panel('trim', 2.31, 4.47, 8.307, 8.329, 0, 0.088)
  panel('dark', 2.31, 2.82, 6.27, 8.325, 0, 0.11)
  panel('dark', 3.96, 4.47, 5.67, 7.678, 0, 0.11)
  panel('dark', 3.9, 4.47, 5.67, 7.678, 0.11, 0.87)
  panel('dark', 2.3, 2.875, 5.67, 6.27, 0.11, 0.87)
  panel('dark', 2.3, 2.875, 6.97, 8.325, 0.11, 0.87)
  for (const [x, from, to, n] of [
    [2.876, 6.97, 7.685, 2],
    [2.876, 7.685, 8.325, 1],
    [3.88, 5.67, 6.18, 3],
    [3.88, 6.18, 6.71, 3],
    [3.88, 7.32, 7.678, 3],
  ]) {
    for (let i = 0; i < n; i++) {
      const h = 0.11 + (0.76 * i) / n,
        top = h + 0.76 / n
      panel('paint', x, x + 0.024, from + 0.003, to - 0.003, h, top - 0.013, 0.003)
      panel('brass', x, x + 0.024, from + 0.005, to - 0.005, top - 0.013, top - 0.007)
    }
  }
  panel('oak', 2.3, 2.9, 6.27, 6.97, 0.1, 0.119)
  panel('oak', 2.3, 2.34, 6.27, 6.97, 0.119, 0.87)
  panel('oak', 2.34, 2.89, 6.27, 6.97, 0.41, 0.43)
  panel('paint', 2.875, 2.9, 6.27, 6.97, 0.712, 0.865)
  // Swing the door about the back hinge. Thin slices follow the actual angle.
  for (let i = 0; i < 32; i++) {
    const u = (i + 0.5) / 32,
      x = 2.89 + 0.34 * u,
      d = 6.96 - 0.59 * u
    solids.push(box(x - 0.015, x + 0.015, d - 0.015, d + 0.015, 0.114, 0.71))
  }
  // A narrow walkable trim continues around the inside of the kitchen.
  panel('trim', 2.82, 2.954, 6.132, 8.31, 0.045, 0.08)
  panel('oak', 2.82, 2.963, 6.132, 8.31, 0.08, 0.092)
  panel('trim', 3.81, 3.96, 5.67, 7.68, 0.04, 0.08)
  panel('oak', 3.8, 3.96, 5.67, 7.68, 0.08, 0.092)
  // Continue the front face behind each ladder so nobody gets caught
  // on a drawer lip or beneath the worktop overhang on the way up.
  solids.push(box(2.88, 2.93, 7.24, 7.46, 0, 0.915), box(3.855, 3.93, 6.015, 6.215, 0, 0.915))
  for (const platform of outdoorPlatforms) {
    panels.push(platform)
    solids.push(platform.bounds)
  }
  solids.push(...outdoorSolids)
  addFurnitureRoutes(solids, panels)
  return { panels, solids }
}
