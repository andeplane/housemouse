import { enamel, model, Parts, tau } from './mesh'

const gold = 0xebad39, light = 0xffe09b, emerald = 0x108349, jade = 0x0d663d

/** The dark green enamel continues in one curve from the rump up into the neck. */
export const camel = model(() => {
  const p = new Parts()
  // x, y, radius perpendicular to the spine, half breadth.
  const back = [
    [.034, .033, .0003, .0003], [.032, .033, .0055, .005],
    [.028, .033, .008, .007], [.018, .032, .009, .0095],
    [.009, .031, .009, .009], [.002, .03, .0077, .007],
    [-.006, .029, .0058, .0052], [-.013, .0285, .0047, .0042],
    [-.019, .031, .0044, .004], [-.023, .036, .004, .0037],
    [-.0245, .043, .0036, .0033], [-.025, .049, .0031, .003],
  ]
  p.rings(emerald, back.length, 12, (i, a) => {
    const [x, y, r, w] = back[i]
    const [x0, y0] = back[Math.max(0, i - 1)]
    const [x1, y1] = back[Math.min(back.length - 1, i + 1)]
    const s = r * Math.cos(a) / Math.hypot(x1 - x0, y1 - y0)
    return [x + (y1 - y0) * s, y - (x1 - x0) * s, w * Math.sin(a)]
  })
  p.oval(jade, [-.028, .049, 0], [.0069, .0048, .0044], 12)
  p.oval(emerald, [-.036, .0478, 0], [.0049, .0035, .0034], 12)
  p.oval(gold, [-.0364, .0457, 0], [.0037, .0016, .0026])
  for (const side of [-1, 1]) {
    // Hocks and wrists alternate, so the four gold slippers sit in a walking pose.
    for (const rear of [false, true]) {
      const hip = rear ? .027 : .001
      const ankle = hip + (rear ? .002 : -.004) + side * (rear ? .0035 : -.0028)
      const knee = (hip + ankle) / 2 + (rear ? .0032 : -.0015)
      const leg = [
        [.0025, ankle, .0016], [.0054, ankle, .0021], [.012, knee, .0019],
        [.014, knee, .0027], [.016, knee, .0025], [.023, hip, .0034],
        [.028, hip, .0044], [.032, hip, .0036], [.034, hip, .0002],
      ]
      p.rings(side === 1 ? emerald : jade, leg.length, 8, (i, a) => {
        const [y, x, r] = leg[i]
        return [x + r * Math.cos(a), y, side * (.007 - .08 * y) + r * Math.sin(a)]
      })
      p.oval(gold, [ankle - .0016, .0019, side * .0068], [.0046, .0019, .0027], 8)
      p.oval(light, [ankle, .0042, side * .0066], [.00235, .0008, .00235], 8)
    }
    p.oval(gold, [-.023, .052, side * .0028], [.002, .0013, .0012], 8, [0, 0, .65])
    p.oval(light, [-.029, .05, side * .0042], [.0016, .0016, .00065], 8)
    p.oval(0x1d1123, [-.0293, .0501, side * .0047], [.001, .001, .0005], 8)
    p.bead(0xfff7d7, [-.0297, .0505, side * .0051], .00036)
    p.bead(0x143729, [-.039, .0484, side * .00255], .00065)
    const z = side * .0036
    p.cord(gold, [[-.033, .049, z], [-.024, .047, z], [-.023, .05, z]], .00057, 6)
    p.cord(gold, [[-.033, .047, z], [-.032, .031, z], [-.027, .022, z],
      [-.019, .022, z], [-.013, .029, z]], .00063, 14)
    p.bead(0xdb4832, [-.033, .047, z], .0014)
  }
  p.cord(light, [[-.034, .045, -.0028], [-.034, .051, 0], [-.034, .045, .0028]], .0007, 8)
  p.cord(jade, [[.031, .035, 0], [.036, .031, 0], [.036, .022, .002]], .0013)
  p.oval(gold, [.036, .021, .002], [.0016, .0031, .0016], 8)

  // Domed saddle with a scalloped gold edge and staggered rows of cut stones.
  p.rings(gold, 7, 20, (i, a) => {
    const t = i * (Math.PI / 2 - .02) / 6
    return [.014 + .0175 * Math.cos(t) * Math.cos(a),
      .0342 + .0147 * Math.sin(t) + (i === 0 ? .0007 * Math.cos(10 * a) : 0),
      .0118 * Math.cos(t) * Math.sin(a)]
  })
  for (const [row, count] of [22, 21, 18, 14, 9].entries()) {
    const t = .05 + row * .285
    for (let j = 0; j < count; ++j) {
      const a = tau * (j + row * .5) / count
      p.bead(row === 0 || j % 3 === 1 ? light : j % 2 ? 0xfff8ed : 0xd9edff,
        [.014 + .0175 * Math.cos(t) * Math.cos(a), .0345 + .0147 * Math.sin(t),
          .0118 * Math.cos(t) * Math.sin(a)], row === 0 ? .00115 : .00185)
    }
  }
  p.oval(0xb34126, [.014, .0489, 0], [.0042, .0012, .0037])
  p.oval(0xbf163b, [.014, .0497, 0], [.0027, .0019, .0025], 8)
  p.bead(light, [.013, .051, .001], .00085)
  return p.group(enamel)
})
