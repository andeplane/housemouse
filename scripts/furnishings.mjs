import { BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from 'three'

export function lowerBathroomSill(name, material, positions, normals) {
  if (name !== 'Lower.Bath.Door' || !['Nedre bad | Treramme', 'Nedre bad | Børstet stål'].includes(material))
    return
  // Keep the oak and metal visible while reducing the 26.5 mm sill
  // below the mouse's 14 mm step limit.
  const scale = 0.45
  for (let i = 0; i < positions.length; i += 3) {
    positions[i + 1] *= scale
    const [x, y, z] = [normals[i], normals[i + 1] / scale, normals[i + 2]]
    const length = Math.hypot(x, y, z)
    normals[i] = x / length
    normals[i + 1] = y / length
    normals[i + 2] = z / length
  }
}

// Select complete triangles in the named Blender groups only. Adjacent
// fittings often use the same materials as the objects being replaced.
export function placeholder(name, material) {
  switch (name) {
    case 'Upper.Bunk.Maritime display':
      return (x, y) => y > 4.06 && x > 2.34 && x < 2.53
    case 'Upper.Bunk.Apollo print':
      return (x) => x < 4.4
    case 'Upper.Bunk.Window storage':
      return (_, y) => y > 3.54 && y < 3.79
    case 'Hall.Remote controls':
      return (x) => x > 0.4 // keep the TV remote
    case 'Hall.Loveseat':
      if (material === 'Hall Oatmeal') {
        // The flat corduroy ribs straddle the rounded seat fronts. Keep the
        // cushions and their piping without the sub-millimetre overlaps.
        return (x, y, z) => x > 0.29 && x < 1.8 && y > 0.363 && y < 0.433 && z > -9.837 && z < -9.831
      }
      break
    case 'Hall.Under stair storage':
      if (material === 'Hall Pale ash') return (x, y, z) => x < 0.39 && y > 0.942 && z < -7.43
      break
    case 'Kitchen.Worktop details':
      // Keep the near electronics, mug, soap and brush on the sink side.
      return (x, _, z) => x > 3 || z < -7.1
    case 'Kitchen.Fridge':
      // Preserve the drawer lips, liner, thin shelves, vent and light.
      if (material === 'DK | Cabinet inside') return (_, y) => y < 0.64
      return (x, y) => x > 4.03 && x < 4.33 && y > 0.65 && y < 1.96
    case 'Kitchen.Fridge door':
      // The bottles and jars sit between the gasket and the guard rails.
      return (x, _, z) => x > 3.915 && x < 3.985 && z > -8.215 && z < -7.772
  }
}

// Replace solid drawer cores with panels. Keep the original exterior fronts
// and pulls. Shelf heights match the collection's closed storage positions.
export function drawerPanels(name, material) {
  const panels = []
  function panel(x0, x1, y0, y1, z0, z1) {
    const g = new BoxGeometry(x1 - x0, y1 - y0, z1 - z0)
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    panels.push({ p: g.attributes.position.array, n: g.attributes.normal.array, indices: g.index.array })
  }
  if (name === 'Kitchen.Fridge' && material === 'DK | Cabinet inside') {
    for (const y of [0.16, 0.407]) {
      if (y > 0.16) panel(4.0125, 4.407, y - 0.007, y, -8.255, -7.739)
      panel(4.0125, 4.019, y, y + 0.226, -8.255, -7.739)
      for (const z of [-8.255, -7.745]) panel(4.019, 4.407, y, y + 0.226, z, z + 0.006)
    }
  }
  if (name === 'Hall.Under stair storage' && material === 'Hall Pale ash') {
    panel(0.0965, 0.3875, 0.943, 1.117, -7.8295, -7.4385)
    panel(0.0965, 0.3875, 1.187, 1.193, -7.8295, -7.4385)
    panel(0.0965, 0.1025, 1.117, 1.187, -7.8295, -7.4385)
    for (const z of [-7.8295, -7.7015, -7.5725, -7.4445]) panel(0.1025, 0.3875, 1.117, 1.187, z, z + 0.006)
  }
  return panels
}

export function lookoutShadeFittings(brass) {
  // Centre on the baked flex. The hoop meets the inward folds of the linen
  // near its upper edge, and the socket overlaps the neck of the opal bulb.
  const x = 1.07,
    z = -1.74,
    y = 4.685
  const shapes = [
    new TorusGeometry(0.244, 0.0037, 6, 64).rotateX(Math.PI / 2).translate(x, y, z),
    new CylinderGeometry(0.017, 0.021, 0.063, 12).translate(x, 4.659, z),
    new CylinderGeometry(0.011, 0.022, 0.025, 12).translate(x, y, z),
  ]
  const start = 0.016,
    end = 0.2465,
    centre = (start + end) / 2
  for (const fold of [0, 5, 11]) {
    const angle = ((fold + 0.5) * Math.PI) / 8
    shapes.push(
      new CylinderGeometry(0.0045, 0.0045, end - start, 6)
        .rotateZ(Math.PI / 2)
        .rotateY(-angle)
        .translate(x + centre * Math.cos(angle), y, z + centre * Math.sin(angle)),
    )
  }
  return shapes.map((shape) => ({
    material: brass,
    p: shape.attributes.position.array,
    n: shape.attributes.normal.array,
    indices: shape.index.array,
    renderOnly: true,
  }))
}

// Linear colours. Preserve the original depth contrast between shrubs,
// moss and fresh leaves, with a little variation inside each hedge.
const greens = {
  Busker: [0.072, 0.165, 0.046],
  'Mose.001': [0.155, 0.295, 0.065],
  Bladverk: [0.249, 0.396, 0.082],
}
const sprig = new SphereGeometry(1, 8, 4)
const shrub = new SphereGeometry(1, 12, 6)

export function foliage(name, material, bounds) {
  if (!['Garden.Lawn', 'Garden.AppleTree', 'Garden.Terrace'].includes(name)) return
  const green = greens[material.name]
  if (!green) return
  const leaves = []
  for (const [x0, x1, y0, y1, z0, z1] of bounds()) {
    // Even latitude counts and fourfold longitude keep all six extrema.
    // Scaling geometry also transforms the smooth normals by inverse scale.
    const shape = y1 - y0 > 0.3 ? shrub : sprig
    const g = shape.clone().scale((x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2)
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    const shade = 1 + 0.11 * Math.sin(31 * x0 + 43 * y0 + 17 * z0)
    const baseColorFactor = green.map((v) => v * shade)
    const pbrMetallicRoughness = { ...material.pbrMetallicRoughness, baseColorFactor }
    leaves.push({
      material: { ...material, pbrMetallicRoughness },
      p: g.attributes.position.array,
      n: g.attributes.normal.array,
      indices: g.index.array,
    })
  }
  return leaves
}
