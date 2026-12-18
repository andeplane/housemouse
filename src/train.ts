import { tr } from './i18n.ts'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { figure, outfit, poseFigure } from './figures.ts'
import type { Beat, ChapterFactory, Frame, Spawn } from './chapter.ts'
import type { Point } from './map.ts'

const boxAt: Point = [1.11, 0, -5.38]
const boxApproach: Point = [1.29, 0, -5.38]
const closedBoxView: Spawn = [1.442, 0, -5.38, 1.45, -0.075]
const openBoxView: Spawn = [1.442, 0, -5.38, Math.PI / 2, 0.12]
const prints: Point = [0.47, 0, -5.53]
const tapeAt: Point = [0.34, 0, -5.39]
const elasticAt: Point = [0.81, 0, -5.18]
const bench: Point = [0.55, 0, -5.43]
const boarding: Point = [0.9, 2.56, -8.39]
const landing: Spawn = [0.71, 2.56, -8.3, -1.47, -0.1]
const bedroom: Point = [2.44, 2.56, -8.18]
const tune = [64, 69, 72, 71, 69, 64]
const launch = new T.Vector3(0.71, 0.032, -5.43)
const track = new T.CatmullRomCurve3([
  launch,
  new T.Vector3(0.71, 0.162, -5.605),
  new T.Vector3(0.71, 0.328, -5.76),
  new T.Vector3(0.71, 2.441, -7.985),
  new T.Vector3(0.71, 2.596, -8.163),
  new T.Vector3(0.71, 2.596, -8.327),
])

function close({ player: { x, y, z } }: Frame, at: Point, reach = 0.13, height = 0.14) {
  return Math.hypot(x - at[0], z - at[2]) < reach && Math.abs(y - at[1]) < height
}

export const train: ChapterFactory = (stage) => {
  const { root, audio } = stage
  const finish = (color: number, roughness = 0.57, metalness = 0) =>
    new T.MeshStandardMaterial({ color, roughness, metalness })
  const dark = finish(0x2b2528)
  const walnut = finish(0x573129)
  const oak = finish(0xba794c)
  const cream = finish(0xffe5ad)
  const brass = finish(0xc99a51, 0.35, 0.54)
  const nickel = finish(0x8d96a0, 0.37, 0.38)
  const thread = finish(0x5db2a1, 0.82)
  const blue = finish(0x3d83a5, 0.46)
  const red = finish(0xc27a55)
  const hot = new T.MeshBasicMaterial({ color: 0xffbf6e })
  const green = new T.MeshBasicMaterial({ color: 0x70e3ba })
  const milk = new T.MeshBasicMaterial({ color: 0xffecc3 })

  function part(
    parent: T.Group,
    geometry: T.BufferGeometry,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const mesh = new T.Mesh(geometry, mat)
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  function slab(parent: T.Group, at: Point, size: Point, mat: T.Material, radius: number) {
    return part(parent, new RoundedBoxGeometry(...size, 1, radius), mat, ...at)
  }
  function axle(parent: T.Group, at: Point, radius: number, width: number, mat: T.Material) {
    const cylinder = new T.CylinderGeometry(radius, radius, width, 18)
    return part(parent, cylinder.rotateZ(Math.PI / 2), mat, ...at)
  }
  function toneMarker(parent: T.Group, at: Point, mat: T.Material) {
    return part(parent, new T.OctahedronGeometry(0.013), mat, ...at)
  }

  const music = new T.Group()
  music.name = 'Spilledåsen'
  music.position.set(...boxAt)
  root.add(music)
  const caseWood = finish(0x693e2d, 0.45)
  const caseInset = finish(0x895437, 0.49)
  const brassRim = finish(0xe8b369, 0.28, 0.46)
  const brassPatina = finish(0x8c603c, 0.42, 0.38)
  part(music, new RoundedBoxGeometry(0.214, 0.099, 0.242, 3, 0.011), caseWood, 0, 0.056, 0)
  part(music, new RoundedBoxGeometry(0.229, 0.021, 0.257, 3, 0.006), oak, 0, 0.012, 0)
  slab(music, [0, 0.102, 0], [0.203, 0.012, 0.234], dark, 0.003)
  slab(music, [0.105, 0.06, 0], [0.006, 0.077, 0.227], caseInset, 0.0024)
  for (const y of [0.023, 0.096]) {
    slab(music, [0.109, y, 0], [0.002, 0.0015, 0.209], brassPatina, 0.0006)
  }
  const lid = new T.Group()
  lid.position.set(-0.108, 0.11, 0)
  music.add(lid)
  part(lid, new RoundedBoxGeometry(0.222, 0.025, 0.247, 3, 0.007), oak, 0.108, 0.006, 0)
  slab(lid, [0.108, 0.02, 0], [0.182, 0.003, 0.204], walnut, 0.001)
  slab(lid, [0.108, -0.007, 0], [0.174, 0.003, 0.196], caseInset, 0.001)
  const inlay = new T.Mesh(new T.TorusGeometry(0.039, 0.0022, 8, 32).rotateX(Math.PI / 2), brass)
  inlay.position.set(0.107, 0.023, 0)
  lid.add(inlay)
  part(lid, new T.SphereGeometry(0.011, 12, 8), brass, 0.109, 0.023, 0).scale.y = 0.17
  const drum = new T.Group()
  drum.position.set(-0.014, 0.111, 0)
  music.add(drum)
  const barrel = new T.CylinderGeometry(0.031, 0.031, 0.151, 20).rotateX(Math.PI / 2)
  part(drum, barrel, brass, 0, 0, 0)
  for (let i = 0; i < 14; i++) {
    const angle = i * 1.71
    part(
      drum,
      new T.SphereGeometry(0.0038, 8, 6),
      cream,
      Math.sin(angle) * 0.032,
      Math.cos(angle) * 0.032,
      (i - 6.5) * 0.009,
    )
  }
  for (let i = 0; i < 7; i++) {
    slab(music, [0.049, 0.122, (i - 3) * 0.017], [0.051 - 0.004 * i, 0.003, 0.007], nickel, 0.001)
  }
  const rosette = new T.LatheGeometry(
    [
      [0, -0.002],
      [0.0158, -0.002],
      [0.0172, -0.0015],
      [0.018, -0.0003],
      [0.018, 0.0015],
      [0.0172, 0.003],
      [0.0157, 0.0041],
      [0.0134, 0.0044],
      [0, 0.0044],
    ].map(([r, x]) => new T.Vector2(r, x)),
    48,
  ).rotateZ(-Math.PI / 2)
  const groove = new T.TorusGeometry(0.014, 0.0007, 8, 40).rotateY(Math.PI / 2)
  const screw = new T.SphereGeometry(1, 18, 12)
  const wing = new T.TorusGeometry(0.0072, 0.0023, 12, 36).rotateY(Math.PI / 2)
  const spindle = new T.CylinderGeometry(0.0042, 0.0048, 0.022, 32).rotateZ(-Math.PI / 2)
  const glass = new T.SphereGeometry(1, 20, 12)
  const locks = [-0.074, 0, 0.074].map((z, i) => {
    part(music, rosette, brass, 0.111, 0.058, z)
    part(music, groove, brassRim, 0.1156, 0.058, z)
    for (const side of [-1, 1]) {
      const at: Point = [0.11, 0.058 + side * 0.009, z + side * 0.023]
      part(music, screw, brassPatina, ...at).scale.set(0.0018, 0.0038, 0.0038)
      slab(music, [0.112, at[1], at[2]], [0.001, 0.0011, 0.0047], dark, 0.0004).rotation.x = side * 0.45
    }
    part(music, glass, brassRim, 0.11, 0.086, z).scale.set(0.0038, 0.0061, 0.0061)
    const indicator = part(music, glass, dark, 0.113, 0.086, z)
    indicator.scale.set(0.0029, 0.0042, 0.0042)
    indicator.material = i === 0 ? hot : dark
    const handle = new T.Group()
    handle.position.set(0.119, 0.058, z)
    const restAngle = [-0.25, 0.13, -0.11][i]
    handle.rotation.x = restAngle
    music.add(handle)
    part(handle, spindle, brassPatina, 0.011, 0, 0)
    for (const side of [-1, 1]) {
      const loop = part(handle, wing, brassRim, 0.021, 0, side * 0.011)
      loop.scale.z = 1.18
    }
    part(handle, glass, brass, 0.023, 0, 0).scale.set(0.004, 0.0054, 0.0048)
    return { handle, indicator, restAngle }
  })
  const floatingNotes = Array.from({ length: tune.length }, (_, i) => {
    const mesh = toneMarker(music, [0.064, 0.15, (i - 2.5) * 0.031], i % 2 === 0 ? hot : green)
    mesh.visible = false
    return mesh
  })
  stage.solids.push({ x0: 0.995, x1: 1.225, y0: 0, y1: 0.104, z0: -5.509, z1: -5.251 })

  const trail = new T.Group()
  root.add(trail)
  function print(at: Point, angle: number) {
    const footprint = new T.Group()
    footprint.position.set(...at)
    footprint.rotation.y = angle
    trail.add(footprint)
    const oval = new T.SphereGeometry(1, 11, 7)
    part(footprint, oval, hot, 0, 0, 0.005).scale.set(0.012, 0.0015, 0.019)
    for (const [x, z] of [
      [-0.009, -0.013],
      [0, -0.018],
      [0.009, -0.014],
    ]) {
      part(footprint, oval, hot, x, 0, z).scale.set(0.004, 0.0015, 0.0054)
    }
  }
  print([0.475, 0.0018, -5.556], -0.34)
  print([0.529, 2.56 / 14 + 0.002, -5.7], 0.3)
  print([0.618, 0.0018, -5.551], 0.92)

  const rails = new T.Group()
  rails.name = 'Skinner av knappenåler'
  root.add(rails)
  const plot = new T.Vector3()
  const direction = new T.Vector3()
  const rail = new T.CylinderGeometry(0.0034, 0.0034, 1, 8)
  const tie = new RoundedBoxGeometry(0.132, 0.009, 0.026, 1, 0.002)
  const railCount = 32
  const slats = new T.InstancedMesh(tie, walnut, railCount + 1)
  const lines = new T.InstancedMesh(rail, brass, railCount * 2)
  rails.add(slats, lines)
  const transform = new T.Object3D()
  const last = new T.Vector3()
  const up = new T.Vector3(0, 1, 0)
  for (let i = 0; i <= railCount; i++) {
    track.getPointAt(i / railCount, plot)
    track.getTangentAt(i / railCount, direction)
    transform.position.copy(plot).y -= 0.007
    transform.rotation.set(Math.atan2(direction.y, -direction.z), 0, 0)
    transform.scale.setScalar(1)
    transform.updateMatrix()
    slats.setMatrixAt(i, transform.matrix)
    if (i > 0) {
      direction.copy(plot).sub(last)
      transform.quaternion.setFromUnitVectors(up, direction.clone().normalize())
      transform.scale.set(1, direction.length() + 0.004, 1)
      for (let side = 0; side < 2; side++) {
        transform.position.copy(plot).lerp(last, 0.5).x += side === 0 ? -0.046 : 0.046
        transform.updateMatrix()
        lines.setMatrixAt((i - 1) * 2 + side, transform.matrix)
      }
    }
    last.copy(plot)
  }

  const loco = new T.Group()
  loco.name = 'Nattoget'
  root.add(loco)
  slab(loco, [0, 0.051, 0.01], [0.124, 0.018, 0.23], blue, 0.005)
  slab(loco, [0, 0.066, 0.044], [0.102, 0.012, 0.111], cream, 0.004)
  for (const x of [-0.055, 0.055]) {
    slab(loco, [x, 0.079, 0.062], [0.012, 0.052, 0.089], blue, 0.005)
    slab(loco, [x, 0.105, 0.062], [0.015, 0.007, 0.092], brass, 0.003)
  }
  axle(loco, [0, 0.073, -0.046], 0.035, 0.078, thread)
  const ridge = new T.TorusGeometry(0.034, 0.0015, 6, 18).rotateY(Math.PI / 2)
  for (let i = 0; i < 9; i++) part(loco, ridge, thread, (i - 4) * 0.0078, 0.073, -0.046)
  for (const x of [-0.043, 0.043]) axle(loco, [x, 0.073, -0.046], 0.043, 0.011, oak)
  part(loco, new T.CylinderGeometry(0.012, 0.009, 0.047, 14), walnut, 0, 0.123, -0.072)
  part(loco, new T.CylinderGeometry(0.016, 0.013, 0.008, 16), brass, 0, 0.148, -0.072)
  const lamp = part(loco, new T.SphereGeometry(0.013, 12, 8), hot, 0, 0.078, -0.101)
  lamp.scale.z = 0.45
  const wheels = [-0.061, 0.077].flatMap((z) =>
    [-0.051, 0.051].map((x) => {
      const wheel = new T.Group()
      wheel.position.set(x, 0.03, z)
      loco.add(wheel)
      axle(wheel, [0, 0, 0], 0.03, 0.017, oak)
      axle(wheel, [Math.sign(x) * 0.009, 0, 0], 0.023, 0.006, brass)
      axle(wheel, [Math.sign(x) * 0.013, 0.011, 0], 0.003, 0.003, dark)
      return wheel
    }),
  )
  const tornBelt = new T.Group()
  loco.add(tornBelt)
  for (const z of [-0.046, 0.051]) {
    slab(tornBelt, [-0.061, 0.039, z], [0.006, 0.007, 0.054], red, 0.002).rotation.x = z < 0 ? -0.09 : 0.28
  }
  const belt = slab(loco, [-0.061, 0.039, 0.005], [0.006, 0.009, 0.122], red, 0.002)
  const patch = slab(loco, [-0.066, 0.04, 0.005], [0.003, 0.016, 0.023], cream, 0.001)
  const rubberDrive = part(
    loco,
    new T.TorusGeometry(0.027, 0.0028, 8, 32).rotateY(Math.PI / 2),
    red,
    -0.069,
    0.026,
    0.006,
  )
  const dial = new T.Group()
  dial.position.set(-0.068, 0.106, 0.036)
  loco.add(dial)
  slab(dial, [0, 0, 0], [0.01, 0.042, 0.12], dark, 0.005)
  slab(dial, [-0.006, 0, 0.008], [0.005, 0.012, 0.055], green, 0.002)
  const pointer = slab(dial, [-0.01, 0, -0.051], [0.006, 0.026, 0.006], milk, 0.001)

  const tape = new T.Group()
  tape.name = 'Teiprullen'
  tape.position.set(tapeAt[0], 0.02, tapeAt[2])
  tape.rotation.y = 0.25
  root.add(tape)
  const roll = part(tape, new T.TorusGeometry(0.029, 0.011, 12, 28).rotateY(Math.PI / 2), cream, 0, 0.018, 0)
  roll.scale.x = 1.4
  part(tape, new T.TorusGeometry(0.019, 0.0045, 8, 22).rotateY(Math.PI / 2), oak, -0.011, 0.018, 0)
  slab(tape, [-0.025, -0.012, 0.018], [0.023, 0.004, 0.064], cream, 0.002).rotation.y = -0.36
  const tapeBeacon = toneMarker(tape, [0, 0.079, 0], hot)
  const elastic = new T.Group()
  elastic.name = 'Strikken'
  elastic.position.set(...elasticAt)
  root.add(elastic)
  const spare = part(
    elastic,
    new T.TorusGeometry(0.043, 0.0035, 8, 28).rotateX(Math.PI / 2),
    red,
    0,
    0.007,
    0,
  )
  spare.scale.set(0.72, 1, 1.2)
  const elasticBeacon = toneMarker(elastic, [0, 0.045, 0], hot)

  const conductor = stage.borrow(figure({ ...outfit(1592), hat: 5, gear: 0 }))
  root.add(conductor)
  const sign = new T.Group()
  sign.name = 'Holdeplassen på loftstrappa'
  sign.position.set(boarding[0] - 0.012, 2.56, boarding[2] + 0.012)
  root.add(sign)
  slab(sign, [0, 0.009, 0], [0.078, 0.016, 0.073], walnut, 0.005)
  slab(sign, [0, 0.083, 0], [0.012, 0.148, 0.013], brass, 0.003)
  slab(sign, [0.008, 0.124, 0], [0.015, 0.055, 0.109], blue, 0.006)
  part(sign, new T.TorusGeometry(0.013, 0.003, 8, 18).rotateY(Math.PI / 2), milk, 0.018, 0.124, 0.015)
  slab(sign, [0.018, 0.124, -0.018], [0.004, 0.005, 0.031], milk, 0.002)

  let keysTurned = 0
  let melodyAt = Infinity
  let tapePacked = false
  let elasticPacked = false
  let tensionAt = -Infinity
  let repaired = false
  let departedAt = -Infinity
  const at = new T.Vector3()
  const tangent = new T.Vector3()
  const turn = new T.Vector3()
  const boarded = () => Number.isFinite(departedAt)
  function animate({ dt, time, player: p, step }: Frame) {
    const musicAge = time - melodyAt
    const musicOpen = step > 0 ? 1 : T.MathUtils.smoothstep(musicAge, 0, 0.51)
    music.visible = p.y < 1.2 && Math.hypot(p.x - boxAt[0], p.z - boxAt[2]) < 3.3
    lid.rotation.z = musicOpen * 1.72
    drum.rotation.z = Math.max(0, Math.min(musicAge, 2.1)) * -4.2
    locks.forEach(({ handle, indicator, restAngle }, i) => {
      const turned = i < keysTurned || step > 0
      const target = turned ? restAngle - Math.PI / 2 : restAngle
      handle.rotation.x = T.MathUtils.damp(handle.rotation.x, target, 18, dt)
      indicator.material = turned ? green : i === keysTurned ? hot : dark
    })
    floatingNotes.forEach((mark, i) => {
      const age = musicAge - (i * 0.24 + 0.32)
      mark.visible = step === 0 && age > 0 && age < 0.91
      mark.position.y = 0.18 + Math.max(0, Math.min(age, 1)) * 0.19
      mark.rotation.y = time * 3.4 + i
      mark.scale.setScalar(T.MathUtils.clamp(1.16 - age * 0.94, 0.1, 1.16))
    })

    trail.visible = step === 1 || step === 2
    rails.visible = step >= 1
    const rideProgress = boarded() ? T.MathUtils.smoothstep(time - departedAt, 0, 5.4) : 0
    track.getPointAt(rideProgress, at)
    track.getTangentAt(rideProgress, tangent)
    loco.visible = step >= 2
    loco.position.copy(at)
    loco.rotation.x = Math.atan2(tangent.y, -tangent.z)
    for (const wheel of wheels) wheel.rotation.x = -rideProgress * 125
    tape.visible = step === 2 && !tapePacked
    elastic.visible = step === 2 && !elasticPacked
    for (const beacon of [tapeBeacon, elasticBeacon]) {
      beacon.rotation.y = time * 2.7
      beacon.scale.setScalar(0.84 + 0.16 * Math.sin(time * 6))
    }
    tornBelt.visible = step < 4
    belt.visible = patch.visible = step >= 4
    lamp.material = repaired ? green : hot
    dial.visible = step === 4 && Number.isFinite(tensionAt) && !repaired
    const stretch = T.MathUtils.clamp((time - tensionAt) / 1.55, 0, 1)
    rubberDrive.visible = repaired || dial.visible
    rubberDrive.scale.z = repaired ? 2.75 : 0.92 + 2.24 * stretch
    if (dial.visible) pointer.position.z = -0.052 + stretch * 0.111

    conductor.visible = step >= 2 && (p.y < 0.5 || boarded())
    if (boarded()) {
      turn.set(0, 0.071, -0.004).applyEuler(loco.rotation)
      conductor.position.copy(at).add(turn)
      conductor.position.x += 0.021
      conductor.rotation.y = Math.PI
    } else {
      conductor.position.set(0.527, 0, -5.502)
      conductor.rotation.y = Math.atan2(p.x - conductor.position.x, p.z - conductor.position.z)
    }
    poseFigure(conductor, time, 0, 0)
    sign.visible = step >= 5
    return rideProgress
  }

  return {
    steps: 7,
    spawn(step): Spawn {
      if (step === 0) return closedBoxView
      if (step === 1) return openBoxView
      if (step === 2) return [...prints, 0.2, -0.11]
      if (step < 5) return [...bench, -1.52, -0.2]
      return landing
    },
    update(frame): Beat {
      const { time, step, action, player: p } = frame
      const ride = animate(frame)
      if (step === 0) {
        if (time >= melodyAt + 2.15) {
          audio.piano(81)
          return {
            hint: tr('Følg lyden mot trappa.', 'Follow the sound toward the stairs.'),
            next: 1,
            message: tr('Siste tone mangler. Nå nynner noen den ovenpå.', 'The last note is missing. Someone upstairs is humming it now.'),
          }
        }
        if (keysTurned === locks.length) return { hint: tr('Lytt når spilledåsen spiller.', 'Listen to the music box play.') }
        const ready = close(frame, boxApproach, 0.16) && p.x >= 1.234
        const prompt = tr(`Vri nøkkel ${keysTurned + 1}`, `Turn key ${keysTurned + 1}`)
        if (ready && action) {
          keysTurned++
          audio.play('click')
          if (keysTurned === locks.length) {
            melodyAt = time
            tune.forEach((pitch, i) => audio.piano(pitch, 0.32 + i * 0.24))
            return { hint: tr('Lytt når spilledåsen spiller.', 'Listen to the music box play.') }
          }
        }
        return {
          hint: tr(`Vri om de tre nøklene i spilledåsen. ${keysTurned} av 3.`, `Turn the three keys in the music box. ${keysTurned} of 3.`),
          goal: boxApproach,
          prompt: ready ? prompt : undefined,
        }
      }
      if (step === 1) {
        const inspect = close(frame, prints, 0.149, 0.22)
        if ((action && inspect) || (p.y > 0.35 && p.x < 0.88 && p.z < -5.74)) {
          audio.play('pickup')
          return {
            hint: tr('Finn teip og strikk til toget, eller hopp opp trappa.', 'Find tape and a rubber band for the train, or jump up the stairs.'),
            next: 2,
            message: tr('Messingstøv! Sporene fortsetter forbi et lite tog.', 'Brass dust! The tracks lead past a little train.'),
          }
        }
        const aroundBox = p.x > 1.22 && p.z > -5.532
        return {
          hint: tr('Følg den svake tonen. Se etter spor i messingstøvet nederst i trappa.', 'Follow the faint note. Look for tracks in the brass dust at the foot of the stairs.'),
          goal: aroundBox ? [1.263, 0, -5.55] : prints,
          prompt: inspect ? tr('Undersøk fotsporene', 'Inspect the footprints') : undefined,
        }
      }
      if (step < 5 && !boarded() && p.grounded && p.y >= 2.55 && p.z < -8.14) {
        audio.play('collect')
        return {
          hint: tr('Finn holdeplassen og se etter Roborock.', 'Find the train stop and look for Roborock.'),
          next: 5,
          message: tr('Du kom opp trappa til fots.', 'You climbed the stairs on foot.'),
        }
      }
      if (step === 2) {
        const takeTape = !tapePacked && close(frame, tapeAt)
        const takeElastic = !elasticPacked && close(frame, elasticAt)
        if (action && (takeTape || takeElastic)) {
          tapePacked ||= takeTape
          elasticPacked ||= takeElastic
          audio.play('pickup')
          if (tapePacked && elasticPacked)
            return {
              hint: tr('Gå til siden av toget og skjøt drivremmen.', 'Go to the side of the train and join the drive belt.'),
              next: 3,
              message: tr('Du har både teip og strikk.', 'You have both the tape and the rubber band.'),
            }
        }
        return {
          hint: tr(`Finn teip og strikk til toget. ${Number(tapePacked) + Number(elasticPacked)} av 2. Du kan også hoppe opp trappa.`, `Find tape and a rubber band for the train. ${Number(tapePacked) + Number(elasticPacked)} of 2. You can also jump up the stairs.`),
          goal: tapePacked ? elasticAt : tapeAt,
          prompt: takeTape ? tr('Ta teipen', 'Take the tape') : takeElastic ? tr('Ta strikken', 'Take the rubber band') : undefined,
        }
      }
      const byTrain = close(frame, bench, 0.16)
      if (step === 3) {
        if (action && byTrain) {
          audio.play('pickup')
          return {
            hint: tr('Trekk strikken og fest den i det grønne feltet.', 'Pull the rubber band and fasten it in the green zone.'),
            next: 4,
            message: tr('Teipen holder de to endene sammen.', 'The tape is holding the two ends together.'),
          }
        }
        return {
          hint: tr('Skjøt drivremmen med teip ved siden av toget.', 'Tape the drive belt together beside the train.'),
          goal: bench,
          prompt: byTrain ? tr('Teip sammen drivremmen', 'Tape the drive belt together') : undefined,
        }
      }
      if (step === 4) {
        if (boarded()) {
          if (ride >= 1) {
            audio.play('collect')
            return {
              hint: tr('Finn holdeplassen og se etter Roborock.', 'Find the train stop and look for Roborock.'),
              next: 5,
              warp: landing,
              message: tr('Neste stopp: andre etasje.', 'Next stop: upstairs.'),
            }
          }
          turn.set(0, 0.079, 0.041).applyEuler(loco.rotation).add(at)
          p.reset(turn.x, turn.y, turn.z)
          return { hint: tr('Nattoget tøffer opp langs trappa.', 'The night train chugs up the stairs.'), lock: true }
        }
        if (repaired) {
          if (action && byTrain) {
            departedAt = time
            audio.piano(57)
            audio.piano(69, 0.14)
            return {
              hint: tr('Nattoget tøffer opp langs trappa.', 'The night train chugs up the stairs.'),
              lock: true,
              warp: [launch.x, launch.y + 0.079, launch.z + 0.041, 0, 0.11],
            }
          }
          return {
            hint: tr('Toget er klart. Gå om bord fra siden.', 'The train is ready. Board from the side.'),
            goal: bench,
            prompt: byTrain ? tr('Gå om bord', 'Board the train') : undefined,
          }
        }
        const tension = time - tensionAt
        const pulling = tension <= 1.55
        const secure = tension >= 0.48 && tension <= 1.25
        let message: string | undefined
        if (action && byTrain) {
          if (secure) {
            repaired = true
            audio.play('collect')
            return { hint: tr('Strikken sitter. Gå om bord!', 'The rubber band is secure. All aboard!'), goal: bench, prompt: tr('Gå om bord', 'Board the train') }
          }
          if (!pulling) {
            tensionAt = time
            audio.play('climb')
          } else {
            tensionAt = -Infinity
            message = tr('For lite strekk. Dra igjen, og fest når markøren er i det grønne.', 'Too loose. Pull again and fasten it when the marker reaches the green zone.')
          }
        }
        return {
          hint:
            pulling || time === tensionAt
              ? tr('Fest når markøren går inn i det grønne feltet.', 'Fasten it when the marker reaches the green zone.')
              : tr('Trekk strikken og fest den i det grønne feltet.', 'Pull the rubber band and fasten it in the green zone.'),
          goal: bench,
          prompt: byTrain ? (secure ? tr('Fest strikken', 'Fasten the rubber band') : pulling ? undefined : tr('Trekk strikken', 'Pull the rubber band')) : undefined,
          message,
        }
      }
      const atDoor = close(frame, bedroom, 0.147)
      if (atDoor && action) return { hint: tr('Sjørøverskuta står inne på rommet.', 'The pirate ship is inside the room.'), done: true }
      if (step === 5) {
        const atSign = close(frame, boarding, 0.158)
        if ((atSign && action) || (p.x > 1.36 && p.y >= 2.55)) {
          return {
            hint: tr('Hopp opp på Roborock når den snur, eller gå til Milos rom.', 'Jump onto Roborock when it turns, or head to Milo’s room.'),
            next: 6,
            message: tr('Roborock kjører fra dobbeltsenga og snur like før trappa.', 'Roborock drives out from under the bed and turns just before the stairs.'),
          }
        }
        return {
          hint: tr('Se etter Roborock ved holdeplassen oppe på trappa.', 'Look for Roborock by the train stop at the top of the stairs.'),
          goal: boarding,
          prompt: atSign ? tr('Se etter Roborock', 'Look for Roborock') : undefined,
        }
      }
      return {
        hint: tr('Hopp opp på Roborock når den snur, eller gå bort til Milos rom.', 'Jump onto Roborock when it turns, or head to Milo’s room.'),
        goal: bedroom,
        prompt: atDoor ? tr('Gå inn til Milo', 'Enter Milo’s room') : undefined,
      }
    },
  }
}
