import type { Box } from './movement.ts'

type FurnitureFinish = 'oak' | 'teal' | 'brass'
type FurniturePanel = { bounds: Box; finish: FurnitureFinish; bevel: number }

export function addFurnitureRoutes(solids: Box[], panels: Pick<FurniturePanel[], 'push'>) {
  function timber(
    finish: FurnitureFinish,
    x0: number,
    x1: number,
    d0: number,
    d1: number,
    y0: number,
    y1: number,
    bevel = 0.002,
  ) {
    const bounds = { x0, x1, y0, y1, z0: -d1, z1: -d0 }
    panels.push({ bounds, finish, bevel })
    solids.push(bounds)
  }

  // The painted front apron is a visible vertical face to jump against.
  // The other three sides leave space between the legs.
  function stool(
    center: number,
    width: number,
    front: number,
    rear: number,
    top: number,
    riseFrom = 0,
    alongX = false,
  ) {
    const left = center - width / 2
    const right = center + width / 2
    const underside = top - 0.012
    function board(
      finish: FurnitureFinish,
      u0: number,
      u1: number,
      v0: number,
      v1: number,
      y0: number,
      y1: number,
      bevel?: number,
    ) {
      if (alongX) timber(finish, v0, v1, u0, u1, y0, y1, bevel)
      else timber(finish, u0, u1, v0, v1, y0, y1, bevel)
    }
    board('oak', left, right, front, rear, underside, top, 0.003)
    for (const legU of [left + 0.011, right - 0.011])
      for (const legV of [front + 0.01, rear - 0.01])
        board('teal', legU - 0.007, legU + 0.007, legV - 0.007, legV + 0.007, 0, underside)
    board('teal', left + 0.008, right - 0.008, front - 0.003, front + 0.013, riseFrom, underside)
    board('brass', left + 0.006, right - 0.006, front - 0.001, front + 0.003, top - 0.007, top)
  }

  // The small seats tuck under the play table. Approach them from the rug,
  // midway between their legs. The table's own treads reach its front lip
  // without closing the lower route through its legs.
  stool(0.338, 0.087, 8.928, 9.086, 0.135)
  stool(0.769, 0.105, 8.913, 9.069, 0.135)
  stool(0.55, 0.154, 8.703, 8.824, 0.147)
  stool(0.55, 0.154, 8.824, 8.988, 0.296, 0.147)
  // Short face boards attach the last tread to each overhanging seat or
  // table lip. They stop forward travel only at the jumping line.
  timber('teal', 0.308, 0.368, 9.092, 9.109, 0.135, 0.2495)
  timber('teal', 0.739, 0.799, 9.074, 9.111, 0.135, 0.2495)
  timber('teal', 0.512, 0.588, 8.984, 9.005, 0.296, 0.379)

  // The middle of the loveseat is clear of the two scatter cushions.
  stool(1.16, 0.18, 9.548, 9.66, 0.154)
  stool(1.16, 0.18, 9.66, 9.823, 0.323, 0.154)

  // Approach the round coffee table from the room side and the curved sofa
  // along its straight inner edge, below the cushion nearest the window.
  stool(1.82, 0.17, 1.967, 2.1, 0.137, 0, true)
  stool(1.82, 0.17, 2.1, 2.27, 0.282, 0.137, true)
  timber('teal', 2.266, 2.299, 1.786, 1.854, 0.282, 0.398)
  stool(1.31, 0.14, 3.125, 3.263, 0.158, 0, true)
  stool(1.31, 0.14, 3.263, 3.425, 0.318, 0.158, true)
}
