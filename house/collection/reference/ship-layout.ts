// Ship measurements in millimetres, relative to the cradle. The bow points along +X.
type Bounds = [number, number, number, number, number, number]
export const shipAt = [2.436, 4.0645, -9.024] as const
export const shipYaw = -Math.PI / 2
export const deckHeight = 151
export const masts = [-252, -84, 109]
export const mastHeights = [477, 620, 544]
export const boarding = {
  x: -26,
  left: -51,
  right: 0,
  reach: -110,
  rungZ: -96,
  exit: -56,
  firstRung: 13,
  spacing: 18,
  rungCount: 8,
}
const [shipX, shelfY, shipZ] = shipAt
export const deckVisit = [shipX + 0.049, shelfY + deckHeight / 1000, shipZ - 0.127] as const
export const shipBoardingRoute = {
  x0: shipX + 0.094,
  x1: shipX + 0.119,
  y0: shelfY,
  y1: shelfY + deckHeight / 1000,
  z0: shipZ + (boarding.x - 9) / 1000,
  z1: shipZ + (boarding.x + 9) / 1000,
  climbX: shipX - boarding.reach / 1000,
  exitX: shipX - boarding.exit / 1000,
  climbZ: shipZ + boarding.x / 1000,
  rungs: {
    x: shipX - boarding.rungZ / 1000,
    z: shipZ + boarding.x / 1000,
    firstY: shelfY + boarding.firstRung / 1000,
    spacing: boarding.spacing / 1000,
    radius: 0.0025,
  },
}
export function beam(x: number) {
  return (
    79 - 64 * Math.pow(Math.max(0, (x - 95) / 130), 1.6) - 19 * Math.pow(Math.max(0, (-x - 197) / 133), 2)
  )
}
export function railTop(x: number) {
  return 174 + Math.max(0, -x - 135) * 0.28 + Math.max(0, x - 125) * 0.21
}

export const shipBoxes: Bounds[] = []
function box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
  shipBoxes.push([x0 / 1000, x1 / 1000, y0 / 1000, y1 / 1000, z0 / 1000, z1 / 1000])
}
// Match the strakes. A flat full-width bounding box leaves the forward deck
// unsupported and creates empty ledges off the sides of the taper.
for (const h of [0.25, 0.5, 0.75, 1]) {
  const stern = -288 - 41 * h
  const bow = stern + 421 + 130 * h
  const count = Math.ceil((bow - stern) / 12)
  for (let i = 0; i < count; i++) {
    const x0 = stern + ((bow - stern) * i) / count
    const x1 = stern + ((bow - stern) * (i + 1)) / count
    const width = Math.min(beam(x0), beam(x1)) * (0.25 + 0.75 * (1 - (1 - h) ** 3))
    box(x0, x1, 24 + 127 * (h - 0.25), 24 + 127 * h, -width, width)
  }
}
for (const [x0, x1, z] of [
  [-200.5, -181.5, 38],
  [97.5, 116.5, 38],
]) {
  box(x0, x1, 0, 54, -z - 8, -z + 8)
  box(x0, x1, 0, 54, z - 8, z + 8)
}
// The raised stern and its side panels leave the quarterdeck accessible.
box(-338.5, -207.5, 140, 164, -70, 70)
box(-320, -218, 193, 201, -62, 62)
box(-341, -223, 154, 227, -77, -62)
box(-341, -223, 154, 227, 62, 77)
box(-342.5, -335.5, 158.5, 204, -70.5, 70.5)
box(-309, -283, 175, 181, -43.5, 43.5)
// The wheel, mast timber and dinghy leave clear walks along the decks.
box(-185, -177, deckHeight, 194, -4, 4)
box(-179, -168, 165, 219, -27, 27)
box(-59, 71, deckHeight, 178, -31.5, 31.5)
for (const [i, x] of masts.entries()) box(x - 8.7, x + 8.7, 150, mastHeights[i], -8.7, 8.7)
box(-115, -53, 380, 397, -31, 31)
box(83, 135, 357, 374, -26, 26)
for (const [x, y, z] of [
  [-281, 201, -36],
  [-132, deckHeight, 45],
  [139, deckHeight, -39],
])
  box(x - 8, x + 8, y, y + 39, z - 6, z + 6)

export const railRuns = [
  { side: -1, from: -225, to: boarding.left },
  { side: -1, from: boarding.right, to: 215 },
  { side: 1, from: -225, to: 215 },
]
for (const { side, from, to } of railRuns) {
  const count = Math.ceil((to - from) / 12)
  for (let i = 0; i < count; i++) {
    const x0 = from + ((to - from) * i) / count
    const x1 = from + ((to - from) * (i + 1)) / count
    const z0 = side * (beam(x0) - 2)
    const z1 = side * (beam(x1) - 2)
    box(x0, x1, 149, Math.max(railTop(x0), railTop(x1)) + 3.7, Math.min(z0, z1) - 3.7, Math.max(z0, z1) + 3.7)
  }
}
