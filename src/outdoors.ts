import type { Box } from './movement.ts'

type LadderSpec = [
  axis: 'x' | 'depth',
  across: number,
  rail: number,
  base: number,
  top: number,
  grip: number,
  edge: number,
  exit: number,
]

// Measurements match the packed garden geometry. Ladder depths use
// the same plan convention as the other house ladders.
const terrace = -0.09
const sofaSeat = 0.3545
const sofaRail = 0.868
const heaterWalk = 2.16
const roofPlate = 1.19
const branchPlate = 1.583

export const outdoorLadderSpecs: Record<string, LadderSpec> = {
  bench: ['x', -1.512, 1.212, terrace, 0.415, 1.226, 1.198, 1.158],
  table: ['x', -1.82, 2.7025, terrace, 0.6605, 2.6885, 2.7165, 2.765],
  sectional: ['depth', 2.62, -0.944, terrace, sofaSeat, -0.958, -0.93, -0.884],
  sectionalBack: ['depth', 2.62, -0.409, sofaSeat, sofaRail, -0.423, -0.304, -0.286],
  heater: ['depth', 2.62, -0.276, sofaRail, heaterWalk, -0.29, -0.253, -0.22],
  swing: ['depth', 1.964, -8.007, terrace, 0.265, -7.993, -8.021, -8.065],
  appleTree: ['depth', 1.676, -8.073, terrace, branchPlate, -8.059, -8.101, -8.14],
  playhouse: ['x', -9.55, 2.006, terrace, roofPlate, 2.02, 1.98, 1.954],
}

// The existing sectional's top rail is a narrow metal tube with a flat
// upper face. It supports the transition between the two upper ladders.
export const outdoorSolids: Box[] = [
  { x0: 2.46, x1: 4.4, y0: 0.832, y1: sofaRail, z0: 0.268, z1: 0.304 },
  // Match the wall-mounted casing, then the reflector and exposed coils.
  { x0: 2.82, x1: 3.54, y0: 2.181, y1: 2.283, z0: 0.252, z1: 0.36 },
  { x0: 2.923, x1: 3.437, y0: 2.1855, y1: 2.2505, z0: 0.356, z1: 0.391 },
]
// Follow the top of the existing eight-sided limb up to its bend, stopping
// before the separate branch rests built by the garden chapter.
for (let i = 0; i < 12; i++) {
  const x0 = 1.614 + (0.709 * i) / 12
  const x1 = 1.614 + (0.709 * (i + 1)) / 12
  const radius = 0.059 - (0.013 * (i + 0.5)) / 12
  const y = 1.521 + (0.001 * (i + 0.5)) / 12
  outdoorSolids.push({
    x0,
    x1,
    y0: y,
    y1: y + radius * 0.958,
    z0: 8.145 - radius * 0.25,
    z1: 8.145 + radius * 0.25,
  })
}

function plank(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  finish: 'oak' | 'brass' | 'dark' = 'oak',
): { bounds: Box; bevel: number; finish: typeof finish } {
  return { bounds: { x0, x1, y0, y1, z0, z1 }, bevel: 0.002, finish }
}

const grateLeft = 2.47
const grateRight = 3.83
const grateBars = 80
const grateSpacing = (grateRight - grateLeft) / grateBars
const grateHalfBar = 0.001875

export const outdoorPlatforms = [
  // The wall-side landing reaches the grate along its end, outside the heat.
  plank(2.47, 2.735, 2.143, heaterWalk, 0.185, 0.253),
  plank(2.47, 2.54, 2.143, heaterWalk, 0.253, 0.41),
  // Support the bars from below, leaving the side nearest the reflector
  // open so the glowing element can be seen from the terrace.
  plank(grateLeft, grateRight, 2.139, 2.154, 0.502, 0.512, 'dark'),
  plank(grateLeft, grateRight, 2.139, 2.154, 0.702, 0.71, 'dark'),
  plank(2.49, 2.515, 2.123, 2.143, 0.181, 0.64, 'brass'),
  plank(3.68, 3.705, 2.123, 2.143, 0.181, 0.64, 'brass'),
  plank(2.49, 2.515, 2.062, 2.143, 0.18, 0.192, 'brass'),
  plank(3.68, 3.705, 2.062, 2.143, 0.18, 0.192, 'brass'),
  // A small footboard meets the east eave and gives both figures a flat
  // spot to turn around before following the pitch up to the ridge.
  plank(1.939, 1.98, 1.164, roofPlate, 9.485, 9.615),
  plank(1.61, 1.742, 1.56, branchPlate, 8.101, 8.182),
]
// The visible bars support the smaller figure even when it overhangs
// the open edge while pressing against the reflector.
for (let i = 0; i < grateBars; i++) {
  const x = grateLeft + (i + 0.5) * grateSpacing
  outdoorPlatforms.push(plank(x - grateHalfBar, x + grateHalfBar, 2.152, heaterWalk, 0.41, 0.71, 'dark'))
}
