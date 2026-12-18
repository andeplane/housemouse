import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { figure, outfit, poseFigure } from './figures.ts'
import type { Beat, ChapterFactory, Frame, Spawn } from './chapter.ts'
import type { Point } from './map.ts'
import { tr } from './i18n.ts'

const bed: Spawn = [1.075, 0, -5.955, Math.PI - 0.12, -0.08]
const shortKnock: Point = [1.048, 0, -5.886]
const longKnock: Point = [1.193, 0, -5.886]
const knockingArea: Point = [1.111, 0, -5.886]
const pianoFoot: Point = [0.735, 0, -4.976]
const pianoTop: Point = [0.492, 0.766, -4.976]
const ivoryKey: Point = [0.492, 0.766, -4.696]
const helmetTop: Point = [0.492, 0.766, -4.838]
const hallway: Point = [1.38, 0, -6.04]
const arch: Point = [1.108, 0, -5.683]
const brass = 0xedb352

function near({ player: p }: Frame, at: Point, reach = 0.09) {
  return Math.hypot(p.x - at[0], p.z - at[2]) < reach && Math.abs(p.y - at[1]) < 0.12
}

export const opening: ChapterFactory = (stage) => {
  const { audio, root } = stage
  const paint = (color: number, roughness = 0.61, metalness = 0) =>
    new T.MeshStandardMaterial({ color, roughness, metalness })
  const paper = paint(0xca9b60)
  const cardboard = paint(0x654732)
  const ivory = paint(0xffe7bd)
  const bottle = paint(0x275b58, 0.39)
  const plum = paint(0xb65245)
  const metal = paint(brass, 0.37, 0.46)
  const wood = paint(0xae733c)
  const dark = paint(0x26323b)
  const colorLight = (color: number) => new T.MeshBasicMaterial({ color })
  const amber = colorLight(0xffcc7b)
  const teal = colorLight(0x67ded0)
  const cold = colorLight(0x654d40)
  function slab(parent: T.Group, at: Point, size: Point, mat: T.Material, radius: number) {
    const part = new T.Mesh(new RoundedBoxGeometry(...size, 1, radius), mat)
    part.position.set(...at)
    parent.add(part)
    return part
  }
  function addSolid([x, y, z]: Point, [w, h, d]: Point) {
    const body = { x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2, z0: z - d / 2, z1: z + d / 2 }
    stage.solids.push(body)
    return body
  }

  // The real stair return forms the back of the skirting nook. The matchbox
  // has an open drawer with a folded blanket and a single match left inside.
  const home = new T.Group()
  home.name = tr('Fyrstikkeska', 'Matchbox')
  root.add(home)
  slab(home, [1.078, 0.003, -5.999], [0.236, 0.006, 0.204], paper, 0.002)
  slab(home, [1.078, 0.016, -6.107], [0.24, 0.03, 0.01], paper, 0.003)
  slab(home, [0.966, 0.019, -5.998], [0.012, 0.034, 0.206], cardboard, 0.004)
  slab(home, [1.19, 0.017, -5.998], [0.012, 0.034, 0.206], paper, 0.004)
  slab(home, [1.073, 0.018, -6.051], [0.112, 0.027, 0.106], plum, 0.009)
  slab(home, [1.073, 0.028, -6.083], [0.076, 0.026, 0.033], ivory, 0.007)
  for (const x of [1.028, 1.045, 1.102, 1.119]) {
    slab(home, [x, 0.031, -6.042], [0.003, 0.003, 0.046], paper, 0.001)
  }
  const match = new T.Group()
  match.position.set(1.16, 0.012, -6.017)
  match.rotation.y = -0.24
  home.add(match)
  slab(match, [0, 0, 0], [0.007, 0.006, 0.133], wood, 0.002)
  const tip = new T.Mesh(new T.SphereGeometry(0.007, 12, 8), plum)
  tip.position.z = 0.061
  tip.scale.set(1, 0.89, 1.8)
  match.add(tip)

  const entrance = new T.Group()
  entrance.name = tr('Skyvedøra', 'Sliding door')
  root.add(entrance)
  for (const x of [0.986, 1.236]) {
    const at: Point = [x, 0.139, -5.812]
    const size: Point = [0.032, 0.278, 0.043]
    slab(entrance, at, size, cardboard, 0.005)
    addSolid(at, size)
  }
  slab(entrance, [1.111, 0.267, -5.812], [0.281, 0.028, 0.045], paper, 0.004)
  slab(entrance, [1.111, 0.248, -5.813], [0.271, 0.013, 0.047], wood, 0.003)
  const door = new T.Group()
  entrance.add(door)
  door.position.set(1.111, 0, -5.811)
  slab(door, [0, 0.065, 0], [0.216, 0.129, 0.022], bottle, 0.008)
  slab(door, [0, 0.114, -0.012], [0.195, 0.011, 0.006], paper, 0.002)
  slab(door, [0, 0.018, -0.013], [0.194, 0.007, 0.004], paper, 0.002)
  for (const x of [-0.077, -0.039, 0, 0.039, 0.077]) {
    slab(door, [x, 0.063, -0.013], [0.0018, 0.074, 0.002], dark, 0.0007)
  }
  const doorBounds = addSolid([1.111, 0.0645, -5.811], [0.218, 0.129, 0.024])
  const striker = ([x]: Point, length: number) => {
    slab(door, [x - 1.111, 0.065, -0.017], [length + 0.016, 0.031, 0.012], dark, 0.004)
    return slab(door, [x - 1.111, 0.065, -0.025], [length, 0.018, 0.011], metal, 0.004)
  }
  const strikers = [striker(shortKnock, 0.017), striker(longKnock, 0.058)]
  const pattern = [0, 0, 1]
  const signals = pattern.map((kind, i) =>
    slab(door, [-0.05 + i * 0.045, 0.106, -0.018], [kind ? 0.034 : 0.011, 0.011, 0.008], cold, 0.004),
  )
  const rays = new T.Group()
  const cue = [0xb9edd8, 0xffe3aa, 0xffba5f]
  for (let i = 0; i < 3; i++) {
    slab(rays, [0, i * 0.026, 0], [0.007, 0.009, 0.072 + i * 0.017], colorLight(cue[i]), 0.003)
  }
  rays.position.set(0.554, 0.789, -4.144)
  root.add(rays)

  const crew = Array.from({ length: 6 }, (_, i) => {
    const worker = stage.borrow(figure({ ...outfit(1725 + i * 491), gear: 0 }))
    worker.scale.setScalar(i === 5 ? 0.91 : 1.08)
    root.add(worker)
    return worker
  })
  // Soft wood wedges and a brass roller skid underneath the piano. It
  // skitters back every time the rear carrier hits the same bass key.
  const skid = new T.Group()
  skid.name = tr('Pianoflytting', 'Moving the piano')
  root.add(skid)
  slab(skid, [0, 0.018, 0], [0.032, 0.014, 0.405], wood, 0.004)
  for (const z of [-0.17, 0, 0.17]) {
    const roller = new T.Mesh(new T.CylinderGeometry(0.009, 0.009, 0.047, 12), metal)
    roller.rotation.z = Math.PI / 2
    roller.position.set(0.003, 0.009, z)
    skid.add(roller)
  }
  const note = new T.Group()
  note.name = tr('Den gylne tangenten', 'The golden piano key')
  root.add(note)
  const noteLight = slab(note, [0.469, 0.769, ivoryKey[2]], [0.074, 0.003, 0.018], amber, 0.001)
  const noteGem = new T.Mesh(new T.OctahedronGeometry(0.015), amber)
  note.add(noteGem)

  const guide = stage.borrow(figure({ ...outfit(514), hat: 11, gear: 0 }))
  const hat = new T.Group()
  guide.add(hat)
  hat.position.set(0, 0.094, 0.004)
  const yellow = paint(0xffc528, 0.3)
  const shell = new T.Mesh(new T.SphereGeometry(0.019, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), yellow)
  shell.scale.set(1, 0.72, 1.12)
  hat.add(shell)
  slab(hat, [0, 0, 0.009], [0.042, 0.005, 0.049], yellow, 0.002)
  slab(hat, [0, 0.014, -0.001], [0.004, 0.003, 0.024], ivory, 0.001)
  root.add(guide)

  let progress = 0
  let receivedAt = -Infinity
  let previousPulse = -1
  let lastKnock = -Infinity
  let lastKind = 0
  let unlockedAt = -Infinity
  let bassCycle = -1
  let guidedAt = -Infinity
  let stageOneAt = -Infinity
  let passedDoor = false
  let hallCorner = false
  const doorOpeningHint = tr('Den skjulte døra glir opp.', 'The hidden door slides open.')
  function animate(frame: Frame) {
    const { step, time, player: p } = frame
    const slide = progress === pattern.length ? T.MathUtils.smoothstep(time - unlockedAt, 0.12, 0.88) : 0
    door.position.y = (step > 0 ? 1 : slide) * 0.137
    doorBounds.y0 = door.position.y
    doorBounds.y1 = door.position.y + 0.129
    const knockPattern = (time - receivedAt) % 4.3
    const pulse =
      knockPattern < 0.14
        ? 0
        : knockPattern >= 0.28 && knockPattern < 0.42
          ? 1
          : knockPattern >= 0.66 && knockPattern < 1.24
            ? 2
            : -1
    if (step === 0 && progress === 0 && pulse !== previousPulse) {
      if (pulse === 2) audio.piano(39)
      else if (pulse >= 0) audio.play('click')
      previousPulse = pulse
    }
    for (let i = 0; i < signals.length; i++) {
      signals[i].material = i < progress || (step === 0 && progress === 0 && pulse === i) ? amber : cold
    }
    const knockAge = time - lastKnock
    for (const [i, pad] of strikers.entries()) {
      pad.material = step === 0 && pattern[progress] === i ? amber : metal
      pad.position.z =
        -0.025 +
        (i === lastKind && knockAge < 0.29 ? Math.sin(knockAge * 19) * (0.006 - 0.021 * knockAge) : 0)
    }

    const local = time - stageOneAt
    const crewVisible = step > 0 && Math.hypot(p.x - 0.65, p.y, p.z + 4.65) < 2.15
    const cycle = Math.floor(local / 4.2)
    const beat = local % 4.2
    const pushing = crewVisible && step === 1 && beat < 2.02
    const recoil = crewVisible && step === 1 && beat >= 2.02 && beat < 2.58
    const push =
      step === 1
        ? Math.sin((T.MathUtils.clamp(beat / 2.02, 0, 1) * Math.PI) / 2) *
          (1 - T.MathUtils.smoothstep(beat, 2.02, 2.4))
        : 0
    skid.position.set(0.405 + push * 0.045, 0, -4.67)
    skid.rotation.z = recoil ? 0.1 * Math.sin((beat - 2.02) * 19) : 0
    skid.visible = crewVisible
    for (const [i, worker] of crew.entries()) {
      worker.visible = crewVisible
      if (!crewVisible) continue
      const rear = i === 5
      // The lightest carrier tries to lever the case from the top. The rest
      // stop and stare at the ceiling together after each accidental note.
      const jump =
        rear && step === 1 ? Math.sin(Math.PI * T.MathUtils.smoothstep(beat, 1.7, 2.31)) * 0.154 : 0
      worker.position.set(
        rear ? 0.502 : 0.584 + (i % 2) * 0.068 - push * 0.045,
        (rear ? 0.766 : 0) + jump,
        rear ? -4.144 : -4.475 - i * 0.088,
      )
      worker.rotation.y = rear
        ? Math.PI / 2
        : near(frame, pianoFoot, 0.36) && !pushing
          ? Math.atan2(p.x - worker.position.x, p.z - worker.position.z)
          : -Math.PI / 2
      worker.rotation.x = recoil && !rear ? -0.35 : 0
      worker.rotation.z = pushing ? Math.sin(beat * 10 + i) * 0.05 : 0
      poseFigure(worker, time, pushing ? 0.12 : 0, local * 0.15)
    }
    rays.visible = crewVisible && step === 1 && beat >= 2.02 && beat <= 2.61
    if (rays.visible) {
      rays.scale.setScalar(1 + (beat - 2.02) * 1.25)
      if (bassCycle !== cycle) {
        bassCycle = cycle
        audio.piano(36)
      }
    }
    note.visible = step === 1
    noteLight.material = Math.sin(time * 4.6) >= -0.1 ? amber : teal
    noteGem.position.set(0.49, 0.802 + Math.sin(time * 3.7) * 0.006, ivoryKey[2])
    noteGem.rotation.y = time * 2.8
    guide.visible = step >= 2
    if (step === 2) {
      guide.position.set(0.413, 0.778, helmetTop[2])
      guide.rotation.y = Math.PI / 2
      poseFigure(guide, time, 0, 0)
    } else if (step === 3) {
      const from = [
        new T.Vector3(0.412, 0.778, helmetTop[2]),
        new T.Vector3(...pianoTop),
        new T.Vector3(...pianoFoot),
        new T.Vector3(1.35, 0, -5.41),
        new T.Vector3(1.49, 0, -6.097),
      ]
      const travel = Math.max(0, (time - guidedAt) * 1.17)
      const leg = Math.min(3, Math.floor(travel))
      guide.position.lerpVectors(from[leg], from[leg + 1], Math.min(1, travel - leg))
      guide.rotation.y = Math.atan2(from[leg + 1].x - from[leg].x, from[leg + 1].z - from[leg].z)
      poseFigure(guide, time, travel < 4 ? 0.45 : 0, travel * 0.39)
    }
  }

  return {
    steps: 4,
    spawn(step): Spawn {
      if (step === 2) return [...ivoryKey, 0.34, -0.13]
      if (step === 3) return [...pianoFoot, -2.25, -0.06]
      return bed
    },
    update(frame): Beat {
      const { step, time, action, player: p } = frame
      if (!Number.isFinite(receivedAt)) receivedAt = time
      if (step > 0 && !Number.isFinite(stageOneAt)) stageOneAt = time
      if (step === 3 && !Number.isFinite(guidedAt)) guidedAt = time - 4
      animate(frame)
      if (step === 0) {
        if (progress === pattern.length) {
          const openingDoor = { hint: doorOpeningHint }
          return time - unlockedAt > 0.89
            ? { ...openingDoor, next: 1, message: tr('Noen strever på den andre siden.', 'Someone is struggling on the other side.') }
            : openingDoor
        }
        if (!near(frame, knockingArea, 0.18)) {
          return {
            hint: tr('Gå bort til den grønne døra for å banke.', 'Move closer to the green door to knock.'),
            goal: knockingArea,
          }
        }
        if (action) {
          const kind = pattern[progress]
          lastKnock = time
          lastKind = kind
          if (kind === 1) audio.piano(42)
          else audio.play('click')
          progress++
          if (progress === pattern.length) {
            unlockedAt = time
            return { hint: doorOpeningHint, usedAction: true }
          }
        }
        const instruction = frame.touch
          ? progress === 0
            ? tr('Trykk på gullknappen tre ganger.', 'Tap the gold button three times.')
            : tr('Trykk på gullknappen igjen.', 'Tap the gold button again.')
          : progress === 0
            ? tr('Trykk E tre ganger.', 'Press E three times.')
            : tr('Trykk E igjen.', 'Press E again.')
        return {
          hint: tr(
            `Bank på døra. ${instruction} To korte, ett langt. ${progress} av 3.`,
            `Knock on the door. ${instruction} Two short, one long. ${progress} of 3.`,
          ),
          goal: pattern[progress] === 0 ? shortKnock : longKnock,
          prompt: pattern[progress] === 0 ? tr('Bank kort', 'Short knock') : tr('Bank langt', 'Long knock'),
        }
      }
      if (step === 1) {
        passedDoor ||= p.z > -5.789 || Math.hypot(p.x - arch[0], p.z - arch[2]) > 0.36 || p.y > 0.05
        const onKeys = p.y >= 0.759 && p.x <= 0.55
        const onNote = near(frame, ivoryKey, 0.052)
        const beat: Beat = !passedDoor
          ? { hint: tr('Gå gjennom den skjulte døra.', 'Go through the hidden door.'), goal: arch }
          : !onKeys
            ? {
                hint: tr('Seks klossefolk prøver å flytte pianoet. Klatre stigen opp til tangentene.', 'Six toy figures are trying to move the piano. Climb the ladder to the keys.'),
                goal: pianoFoot,
              }
            : {
                hint: tr('Spill på den gylne tangenten, så hører du hvem som svarer.', 'Play the golden key and listen for a reply.'),
                goal: ivoryKey,
                prompt: onNote ? tr('Spill den gylne tangenten', 'Play the golden key') : undefined,
              }
        if (action && onNote) {
          audio.piano(76)
          audio.piano(44, 0.31)
          audio.piano(44, 0.54)
          audio.piano(37, 0.82)
          return { ...beat, next: 2, message: tr('Veggen svarer. To korte bank og ett langt.', 'The wall answers with two short knocks and one long knock.') }
        }
        return beat
      }
      if (step === 2) {
        const close = near(frame, helmetTop, 0.085)
        if (action && close) {
          audio.play('pickup')
          guidedAt = time
          return {
            hint: tr('Følg den gule hjelmen.', 'Follow the yellow helmet.'),
            next: 3,
            message: tr('«Jeg har en korkpistol til deg ved musegangen. Kom!»', '“I have a cork gun for you by the mouse passage. Come on!”'),
          }
        }
        return {
          hint: tr('Snakk med klossefyren med gul hjelm oppe på pianoet.', 'Talk to the toy in the yellow helmet on top of the piano.'),
          goal: p.y < 0.72 ? pianoFoot : helmetTop,
          prompt: close ? tr('Snakk med gul hjelm', 'Talk to the toy in the yellow helmet') : undefined,
        }
      }
      const close = near(frame, hallway, 0.125)
      hallCorner ||= p.x > 1.04 && p.z > -5.56
      const goal: Point =
        p.y > 0.18 && p.x < 0.72
          ? pianoTop
          : hallCorner || (p.x > 0.97 && p.z < -5.58)
            ? hallway
            : [1.35, 0, -5.41]
      return {
        hint: tr('Følg den gule hjelmen tilbake til musegangen. Korkpistolen ligger like innenfor.', 'Follow the yellow helmet back to the mouse passage. The cork gun is just inside.'),
        goal,
        prompt: close ? tr('Gå inn i musegangen', 'Enter the mouse passage') : undefined,
        done: close && action,
      }
    },
  }
}
