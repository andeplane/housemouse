import { tr } from './i18n.ts'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { figure, outfit, poseFigure } from './figures.ts'
import { animateRobot, robot } from './toys.ts'
import type { Beat, ChapterFactory, Frame, Spawn } from './chapter.ts'
import type { Point } from './map.ts'

const guardSpot: Point = [1.43, 0, -4.12]
const homePad: Point = [1.23, 0, -4.35]
const songPad: Point = [1.67, 0, -4.35]
const rampSpot: Point = [1.22, 0, -4.65]
const clothSpot: Point = [1.84, 0, -4.51]
const cradleSpot: Point = [1.86, 0, -4.93]
const dock: Point = [1.5, 0, -4.53]
const noteSpot: Point = [1.5, 0, -4.43]

const players = [
  { spot: [1.2, 0, -4.73], label: 'piano', name: tr('klossefolkene', 'the toy figures'), note: 64, colour: 0xffbc43 },
  { spot: [1.42, 0, -4.73], label: 'bass', name: tr('nattoget', 'the night train'), note: 48, colour: 0x65ddbb },
  { spot: [1.64, 0, -4.73], label: tr('tekopp', 'teacup'), name: tr('piratene', 'the pirates'), note: 67, colour: 0xff9367 },
  { spot: [1.86, 0, -4.73], label: tr('plopp', 'pop'), name: tr('badekarhavet', 'the bathtub sea'), note: 74, colour: 0x79bfff },
] satisfies { spot: Point; label: string; name: string; note: number; colour: number }[]
const phrases = [
  [0, 1, 0],
  [2, 3, 2],
]
const brass = 0xe9b455
const rose = 0xb44d61
const ivory = 0xffe8ba
const navy = 0x263543
const jade = 0x2a857f

function rounded(size: Point, radius = Math.min(...size) * 0.28) {
  return new RoundedBoxGeometry(...size, 1, radius)
}

function paint(parent: T.Group, geometry: T.BufferGeometry, colour: number, at: Point, glow = false) {
  const material = glow
    ? new T.MeshBasicMaterial({ color: colour, toneMapped: false })
    : new T.MeshStandardMaterial({ color: colour, roughness: 0.5 })
  const object = new T.Mesh(geometry, material)
  object.position.set(...at)
  parent.add(object)
  return object
}

function woodwork(parent: T.Group, parts: [Point, Point][], colour: number) {
  const geometry = mergeGeometries(parts.map(([size, at]) => rounded(size).translate(...at)))
  return paint(parent, geometry, colour, [0, 0, 0])
}

function ring(parent: T.Group, spot: Point, colour: number, radius: number) {
  const disc = paint(
    parent,
    new T.TorusGeometry(radius, 0.002, 5, 24),
    colour,
    [spot[0], spot[1] + 0.004, spot[2]],
    true,
  )
  disc.rotation.x = -Math.PI / 2
  return disc
}

function musicBox(root: T.Group) {
  const box = new T.Group()
  box.position.set(1.5, 0, -4.76)
  root.add(box)
  woodwork(
    box,
    [
      [
        [0.274, 0.023, 0.201],
        [0, 0.013, 0],
      ],
      [
        [0.26, 0.065, 0.021],
        [0, 0.049, -0.09],
      ],
      [
        [0.019, 0.061, 0.184],
        [-0.122, 0.047, 0],
      ],
      [
        [0.019, 0.061, 0.184],
        [0.122, 0.047, 0],
      ],
    ],
    0x6d4440,
  )
  woodwork(
    box,
    [
      [
        [0.246, 0.004, 0.008],
        [0, 0.027, 0.101],
      ],
      [
        [0.246, 0.007, 0.026],
        [0, 0.081, -0.09],
      ],
      [
        [0.009, 0.009, 0.188],
        [-0.122, 0.077, 0],
      ],
      [
        [0.009, 0.009, 0.188],
        [0.122, 0.077, 0],
      ],
    ],
    brass,
  )
  paint(box, rounded([0.216, 0.008, 0.16]), jade, [0, 0.026, 0])
  const lid = new T.Group()
  lid.position.set(0, 0.08, -0.095)
  box.add(lid)
  paint(lid, rounded([0.268, 0.015, 0.195]), 0x895342, [0, 0, 0.097])
  paint(lid, rounded([0.219, 0.005, 0.153]), navy, [0, -0.008, 0.097])
  const stars: [Point, Point][] = []
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.023
    const z = 0.1 + Math.sin(i * 2.4) * 0.048
    stars.push(
      [
        [0.005, 0.002, 0.01],
        [x, -0.011, z],
      ],
      [
        [0.01, 0.002, 0.005],
        [x, -0.011, z],
      ],
    )
  }
  woodwork(lid, stars, ivory)
  lid.rotation.x = -1.74
  const knob = paint(box, new T.TorusGeometry(0.02, 0.004, 6, 20), brass, [0.085, 0.044, 0.108])
  const orb = paint(box, new T.IcosahedronGeometry(0.015, 1), 0xffdf86, [0, 0.1, 0.069], true)
  return { box, knob, orb }
}

function cradle(root: T.Group) {
  const bed = new T.Group()
  root.add(bed)
  woodwork(
    bed,
    [
      [
        [0.095, 0.014, 0.052],
        [0, 0.012, 0],
      ],
      [
        [0.012, 0.038, 0.056],
        [-0.047, 0.026, 0],
      ],
      [
        [0.012, 0.032, 0.056],
        [0.047, 0.024, 0],
      ],
    ],
    ivory,
  )
  const runners = [-0.03, 0.03].map((z): [Point, Point] => [
    [0.112, 0.009, 0.009],
    [0, 0.009, z],
  ])
  woodwork(bed, runners, brass)
  paint(bed, rounded([0.078, 0.012, 0.044]), rose, [0, 0.023, 0])
  return bed
}

function instrument(root: T.Group, index: number) {
  const { spot, colour } = players[index]
  const stand = new T.Group()
  stand.position.set(spot[0], 0, spot[2] - 0.23)
  root.add(stand)
  paint(stand, rounded([0.142, 0.019, 0.11]), navy, [0, 0.01, 0])
  const player = new T.Group()
  stand.add(player)
  if (index === 0) {
    paint(player, rounded([0.123, 0.062, 0.05]), 0x453545, [0, 0.045, -0.022])
    const keys = Array.from({ length: 7 }, (_, i): [Point, Point] => [
      [0.014, 0.011, 0.041],
      [-0.051 + i * 0.017, 0.041, 0.013],
    ])
    woodwork(player, keys, ivory)
  } else if (index === 1) {
    woodwork(
      player,
      [
        [
          [0.123, 0.021, 0.068],
          [0, 0.034, 0],
        ],
        [
          [0.038, 0.066, 0.063],
          [-0.039, 0.062, 0],
        ],
      ],
      jade,
    )
    const wheels = [-0.041, 0.037].map((x) =>
      new T.CylinderGeometry(0.018, 0.018, 0.072, 12).rotateX(Math.PI / 2).translate(x, 0.029, 0),
    )
    paint(player, mergeGeometries(wheels), brass, [0, 0, 0])
    const line = paint(player, rounded([0.089, 0.004, 0.006]), colour, [0.009, 0.069, 0.027])
    line.rotation.z = -0.13
  } else if (index === 2) {
    const cup = new T.LatheGeometry(
      [
        new T.Vector2(0, 0),
        new T.Vector2(0.024, 0),
        new T.Vector2(0.035, 0.044),
        new T.Vector2(0.03, 0.044),
        new T.Vector2(0.021, 0.008),
        new T.Vector2(0, 0.008),
      ],
      16,
    )
    paint(player, cup, ivory, [0, 0.023, 0])
    paint(player, new T.TorusGeometry(0.013, 0.004, 6, 12), rose, [0.036, 0.051, 0])
    paint(player, rounded([0.063, 0.006, 0.006]), brass, [0.007, 0.075, 0.015]).rotation.z = 0.42
  } else {
    paint(player, rounded([0.114, 0.043, 0.065]), ivory, [0, 0.038, 0])
    paint(player, rounded([0.101, 0.006, 0.053]), 0x50a5cf, [0, 0.061, 0])
    paint(player, new T.SphereGeometry(0.014, 12, 8), brass, [-0.021, 0.074, 0.002])
    paint(player, new T.SphereGeometry(0.01, 12, 8), colour, [0.019, 0.089, -0.007], true)
  }
  const lamp = paint(stand, new T.SphereGeometry(0.008, 10, 6), colour, [0, 0.024, 0.044], true)
  const marker = ring(root, spot, colour, 0.049)
  return { stand, player, lamp, marker }
}

function near({ player }: Frame, at: Point, radius = 0.109) {
  return (
    player.grounded &&
    Math.abs(player.y - at[1]) < 0.053 &&
    Math.hypot(player.x - at[0], player.z - at[2]) <= radius
  )
}

function face(ground: Point, destination: Point): Spawn {
  return [...ground, Math.atan2(ground[0] - destination[0], ground[2] - destination[2]), -0.16]
}

const homeActions = [
  [
    rampSpot,
    tr('Hent treplanken til vugga.', 'Find the wooden plank for the cradle.'),
    tr('Ta treplanken', 'Pick up the plank'),
    tr('Den passer akkurat over kanten.', 'It fits right over the edge.'),
  ],
  [
    dock,
    tr('Bær planken til spilledåsen.', 'Carry the plank to the music box.'),
    tr('Legg planken som rampe', 'Set the plank down as a ramp'),
    tr('Nå kan vi trille vugga inn.', 'Now we can roll the cradle inside.'),
  ],
  [
    clothSpot,
    tr('Finn filtpleddet ved siden av spilledåsen.', 'Find the felt blanket beside the music box.'),
    tr('Ta filtpleddet', 'Pick up the felt blanket'),
    tr('Mykt nok for selv de minste tannhjulene.', 'Soft enough for even the tiniest gears.'),
  ],
  [
    dock,
    tr('Legg pleddet i spilledåsen.', 'Lay the blanket inside the music box.'),
    tr('Legg ut pleddet', 'Lay out the blanket'),
    tr('Storebror stryker ut den siste bretten.', 'Big Brother smooths out the last crease.'),
  ],
  [
    cradleSpot,
    tr('Gå til vugga. Den står på to meier.', 'Go to the cradle. It rests on two rockers.'),
    tr('Ta tak i vugga', 'Take hold of the cradle'),
    tr('Den lille sover fremdeles. Hysj.', 'The little one is still asleep. Shh.'),
  ],
  [
    dock,
    tr('Skyv vugga forsiktig fram til rampa.', 'Gently push the cradle up to the ramp.'),
    tr('Trill vugga inn', 'Roll the cradle inside'),
    tr('Storebror legger seg ved siden av.', 'Big Brother lies down beside him.'),
  ],
  [
    dock,
    tr('Trekk opp spilledåsen.', 'Wind up the music box.'),
    tr('Drei messingnøkkelen', 'Turn the brass key'),
    tr('Klikk, klikk … nå mangler bare én tone.', 'Click, click… only one note is missing.'),
  ],
] satisfies [Point, string, string, string][]

export const finale: ChapterFactory = ({ root, audio, borrow }) => {
  const { box, knob, orb } = musicBox(root)
  const bed = cradle(root)
  const guard = robot()
  const baby = robot()
  borrow(guard)
  borrow(baby)
  root.add(guard)
  bed.add(baby)
  guard.scale.setScalar(1.04)
  baby.scale.setScalar(0.46)
  baby.rotation.z = -Math.PI / 2
  baby.position.set(-0.031, 0.039, 0)
  const pianoPlayer = figure({ ...outfit(381), gear: 0, hat: 11 })
  const pirate = figure({ ...outfit(6621), gear: 0, hat: 3 })
  borrow(pianoPlayer)
  borrow(pirate)
  root.add(pianoPlayer, pirate)
  pianoPlayer.scale.setScalar(0.65)
  pirate.scale.setScalar(0.65)
  pianoPlayer.position.set(1.24, 0.019, -5.01)
  pirate.position.set(1.68, 0.019, -5.01)
  const ramp = paint(root, rounded([0.116, 0.008, 0.143]), 0xd8a879, [0, 0, 0])
  const felt = paint(root, rounded([0.128, 0.012, 0.123]), rose, [0, 0, 0])
  const blue = ring(root, songPad, 0x8de4db, 0.068)
  const gold = ring(root, homePad, 0xffcb73, 0.068)
  const builder = ring(root, guardSpot, 0xffcb73, 0.05)
  const last = ring(root, noteSpot, 0xffdf86, 0.063)
  const band = players.map((_, i) => instrument(root, i))
  const sparkle = new T.InstancedMesh(
    new T.OctahedronGeometry(0.008),
    new T.MeshBasicMaterial({ color: 0xffec9b, toneMapped: false }),
    18,
  )
  root.add(sparkle)
  const pose = new T.Object3D()
  let phraseStep = -1
  let phraseNote = 0
  let flashIndex = -1
  let flashAt = -10
  let finalAt = -10

  function scene(frame: Frame) {
    const { ending, step, time, player } = frame
    const home = ending === 'home'
    const song = ending === 'song'
    blue.visible = gold.visible = step === 1
    blue.scale.setScalar(1 + 0.12 * Math.sin(time * 5))
    gold.scale.setScalar(1 + 0.12 * Math.sin(time * 5 + 2))
    builder.visible = step === 0 || step === 8 || (home && step >= 2 && step <= 7)
    const buildGoal =
      step === 0 ? guardSpot : home && step <= 8 ? homeActions[Math.max(0, step - 2)][0] : dock
    builder.position.set(buildGoal[0], buildGoal[1] + 0.004, buildGoal[2])
    builder.scale.setScalar(1 + 0.1 * Math.sin(time * 6))
    last.visible = step >= 9
    last.scale.setScalar(1 + 0.09 * Math.sin(time * 6))
    box.visible = !song || step >= 8
    ramp.visible = home && step >= 2
    felt.visible = home && step >= 2
    // Carried pieces follow the player and settle into their sockets. All
    // settled transforms derive from the saved step, including after reload.
    ramp.position.set(1.21, 0.011, -4.78)
    ramp.rotation.set(0, -0.22, 0)
    if (step === 3) ramp.position.set(player.x + 0.062, player.y + 0.042, player.z - 0.072)
    if (step >= 4) {
      ramp.position.set(1.5, 0.015, -4.595)
      ramp.rotation.set(0.16, 0, 0)
    }
    felt.position.set(1.86, 0.016, -4.64)
    if (step < 4) felt.scale.set(0.65, 1.8, 0.54)
    else felt.scale.setScalar(1)
    if (step === 5) felt.position.set(player.x - 0.055, player.y + 0.044, player.z - 0.065)
    if (step >= 6) felt.position.set(1.526, 0.031, -4.762)
    knob.rotation.z = home && step >= 9 ? time * 2.3 : 0
    orb.visible = step >= 8
    orb.position.y = 0.112 + Math.sin(time * 3.2) * 0.011
    orb.rotation.y = time * 1.2
    guard.position.set(1.43, 0, -4.28)
    if (step >= 1) guard.position.set(1.49, 0, -4.46)
    const tucked = home ? step >= 8 : step >= 9
    if (tucked) guard.position.set(1.422, 0.035, -4.785)
    animateRobot(guard, time, false)
    guard.rotation.y = Math.atan2(player.x - guard.position.x, player.z - guard.position.z)
    guard.rotation.z = tucked ? -0.44 : 0.04 * Math.sin(time * 2.7)
    if (step === 1 || step === 3 || step === 5)
      guard.getObjectByName('arm1')!.rotation.x = -0.84 + 0.12 * Math.sin(time * 4)
    bed.position.set(1.565, 0, -4.27)
    if (step >= 2) bed.position.set(1.91, 0, song ? -5.17 : -5.032)
    if (home && step === 7) bed.position.set(player.x + 0.062, player.y + 0.021, player.z - 0.067)
    if (tucked) bed.position.set(1.54, 0.035, -4.755)
    bed.rotation.z = 0.035 * Math.sin(time * 2.6)
    animateRobot(baby, time * 0.24, false)

    for (const [i, part] of band.entries()) {
      part.stand.visible = song
      part.marker.visible = song && step >= 2 && step <= 7
      const active = step <= 5 ? step - 2 === i : step <= 7 && phrases[step - 6][phraseNote] === i
      const pulse = active ? 1 + 0.16 * Math.sin(time * 8) : 0.74
      const hit = flashIndex === i ? Math.max(0, 1 - (time - flashAt) * 3.3) : 0
      part.marker.scale.setScalar(pulse + hit * 0.5)
      part.player.rotation.z = hit * 0.2 * Math.sin((time - flashAt) * 28)
      part.player.position.y = hit * 0.013
      part.lamp.visible = step > i + 2 || active
      part.lamp.scale.setScalar(1 + 0.56 * hit)
      const actor = i === 0 ? pianoPlayer : i === 2 ? pirate : undefined
      if (actor) {
        actor.visible = song && step >= i + 2
        poseFigure(actor, time, 0, 0)
        actor.rotation.z = hit * 0.24
      }
    }
    sparkle.visible = step === 10
    if (sparkle.visible) {
      const rise = Math.min(1, Math.max(0.1, (time - finalAt) * 0.48))
      for (let i = 0; i < sparkle.count; i++) {
        const angle = i * 2.399 + time * 0.5
        const radius = (0.04 + (i % 6) * 0.023) * rise
        pose.position.set(
          1.5 + Math.cos(angle) * radius,
          0.1 + (i % 9) * 0.013 + rise * 0.13,
          -4.7 + Math.sin(angle) * radius,
        )
        pose.rotation.set(time + i, time * 1.7 + i, 0)
        pose.scale.setScalar(0.68 + Math.sin(time * 5 + i) * 0.32)
        pose.updateMatrix()
        sparkle.setMatrixAt(i, pose.matrix)
      }
      sparkle.instanceMatrix.needsUpdate = true
    }
  }

  function interact(
    frame: Frame,
    goal: Point,
    hint: string,
    prompt: string,
    onAction: () => Partial<Beat>,
  ): Beat {
    const close = near(frame, goal)
    return { goal, hint, prompt: close ? prompt : undefined, ...(close && frame.action ? onAction() : {}) }
  }

  function play(index: number, time: number) {
    flashIndex = index
    flashAt = time
    audio.piano(players[index].note)
    if (index === 2 || index === 3) audio.play(index === 2 ? 'click' : 'land')
  }

  return {
    steps: 11,
    spawn(step) {
      // Branch steps can resume at the shared work area before the saved
      // choice has been supplied to update.
      if (step === 0) return face(guardSpot, [1.43, 0, -4.28])
      if (step === 1) return face([1.45, 0, -4.15], [1.45, 0, -4.45])
      if (step >= 9) return face(noteSpot, [1.5, 0, -4.76])
      return face([1.48, 0, -4.43], [1.5, 0, -4.76])
    },
    update(frame) {
      const { step, ending, time } = frame
      if (step !== phraseStep) {
        phraseStep = step
        phraseNote = 0
      }
      scene(frame)
      if (step === 0)
        return interact(frame, guardSpot, tr('Snakk med storebroren ved pianoet.', 'Talk to Big Brother by the piano.'), tr('Spør om den lille', 'Ask about the little one'), () => ({
          next: 1,
          message:
            tr(
              '«Han våkner når det blir stille. Jeg lånte den fineste tonen. De andre låste dåsen så jeg skulle rekke hjem.»',
              '“He wakes up when it gets quiet. I borrowed the sweetest note. The others locked the box so I could get home in time.”',
            ),
        }))
      if (step === 1) {
        const song = near(frame, songPad)
        return interact(
          frame,
          song ? songPad : homePad,
          tr(
            'Venstre: bygg et hjem i spilledåsen. Høyre: lag en sang med husorkesteret.',
            'Left: make a home in the music box. Right: write a song with the house band.',
          ),
          song ? tr('Samle husorkesteret', 'Gather the house band') : tr('Bygg et hjem i spilledåsen', 'Make a home in the music box'),
          () => ({
            next: 2,
            ending: song ? 'song' : 'home',
            message: song
              ? tr(
                '«Jeg henter alle som kan lage en lyd,» sier storebror.',
                '“I’ll get everyone who can make a sound,” says Big Brother.',
              )
              : tr(
                '«To soveplasser?» spør storebror. «Da blir jeg hos ham.»',
                '“Room for two?” asks Big Brother. “Then I can stay with him.”',
              ),
          }),
        )
      }
      if (step >= 2 && step <= 8 && ending !== 'song') {
        const [spot, hint, prompt, message] = homeActions[step - 2]
        return interact(frame, spot, hint, prompt, () => {
          if (step === 8) {
            for (const [i, note] of [60, 64, 67, 64].entries()) audio.piano(note, 0.23 * i)
          } else audio.play(step % 2 === 0 ? 'pickup' : 'click')
          return { next: step + 1, message }
        })
      }
      if (step >= 2 && step <= 5) {
        const i = step - 2
        const { spot, label, name } = players[i]
        const replies = [
          tr('Klossefolkene prøver én forsiktig tangent.', 'The toy figures try one soft piano note.'),
          tr('Strikken på nattoget synger en dyp tone.', 'The night train’s rubber band hums a low note.'),
          tr('Piratene banker på tekoppen med en liten skje.', 'The pirates tap the teacup with a tiny spoon.'),
          tr('Fra badekarhavet kommer et høyt, lite plopp.', 'A little pop rings out from the bathtub sea.'),
        ]
        return interact(frame, spot, tr(`Gå bort til ${name}.`, `Go to ${name}.`), tr('Be om ', 'Ask for ') + label, () => {
          play(i, time)
          return { next: step + 1, message: replies[i] }
        })
      }
      if (step === 6 || step === 7) {
        const phrase = phrases[step - 6]
        const goal = players[phrase[phraseNote]].spot
        const i = players.findIndex(({ spot }) => near(frame, spot, 0.105))
        const hint = phrase
          .map((n, index) => (index === phraseNote ? '› ' : '') + players[n].label)
          .join(' · ')
        const beat: Beat = {
          hint: tr('Spill: ', 'Play: ') + hint,
          goal,
          prompt: i >= 0 ? tr('Spill ', 'Play ') + players[i].label : undefined,
        }
        if (i < 0 || !frame.action) return beat
        play(i, time)
        if (i !== phrase[phraseNote])
          return {
            ...beat,
            message: tr(
              `Den får også være med. Prøv ${players[phrase[phraseNote]].label} nå.`,
              `That one can join in too. Try ${players[phrase[phraseNote]].label} now.`,
            ),
          }
        phraseNote++
        if (phraseNote === phrase.length)
          return {
            ...beat,
            next: step + 1,
            message:
              step === 6 ? tr('Nå svarer tekoppen og badekarhavet.', 'Now the teacup and the bathtub sea answer.') : tr('Huset har funnet sin egen vuggesang.', 'The house has found its own lullaby.'),
          }
        return beat
      }
      if (step === 8)
        return interact(frame, dock, tr('Gå til storebror ved spilledåsen.', 'Go to Big Brother at the music box.'), tr('Legg den lille til rette', 'Tuck the little one in'), () => ({
          next: 9,
          message: tr(
            '«Hørte du?» hvisker storebror. «Det er plass til én tone til.»',
            '“Did you hear that?” whispers Big Brother. “There’s room for one more note.”',
          ),
        }))
      if (step === 9)
        return interact(
          frame,
          noteSpot,
          tr('Gå til den lysende tonen ved spilledåsen.', 'Go to the glowing note beside the music box.'),
          tr('Spill den siste tonen', 'Play the final note'),
          () => {
            finalAt = time
            audio.piano(72)
            return {
              next: 10,
              message:
                ending === 'song'
                  ? tr(
                    'Hele huset holder pusten. Nå sover den lille.',
                    'The whole house holds its breath. The little one is asleep.',
                  )
                  : tr('To små hoder under samme pledd. Nå sover de.', 'Two little heads share one blanket. Both are asleep.'),
            }
          },
        )
      return interact(frame, noteSpot, tr('Vent på morgenen ved spilledåsen.', 'Wait for morning by the music box.'), tr('La morgenen komme', 'Let morning come'), () => ({
        done: true,
      }))
    },
  }
}
