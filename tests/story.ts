import * as T from 'three'
import { Adventure } from '../src/adventure.ts'
import { bath } from '../src/bath.ts'
import { Campaign, CHAPTER_STEPS, SAVE_KEY, type ChapterId, type Checkpoint } from '../src/campaign.ts'
import type { Beat, Ending, Spawn } from '../src/chapter.ts'
import { furnish } from '../src/exploration.ts'
import { finale } from '../src/finale.ts'
import { garden } from '../src/garden.ts'
import { kitchen } from '../src/kitchen.ts'
import { buildMap, ladders, type Point } from '../src/map.ts'
import { morning } from '../src/morning.ts'
import { Motor, MOUSE_WALK_SPEED, type Motion } from '../src/movement.ts'
import { opening } from '../src/opening.ts'
import { piano } from '../src/piano.ts'
import { pirates } from '../src/pirates.ts'
import { scenery } from '../src/scenery.ts'
import { Sound } from '../src/sound.ts'
import { train } from '../src/train.ts'

function check(condition: unknown, description: string): asserts condition {
  if (!condition) throw new Error(description)
}

const idle: Motion = { forward: 0, right: 0, jump: false, sprint: false, crouch: false }
const frameSeconds = 1 / 60
type Travel = 'crawl' | 'hop' | 'hold'

// Use the same generated colliders, furniture, motor and chapter factories as
// the game. This test entry lives outside the app and never ships with Vite.
export function walkStory(boxes: number[][]) {
  const scene = new T.Scene()
  const { solids, panels } = buildMap(boxes)
  const grips = [...ladders]
  const audio = new Sound()
  scenery(scene, panels, solids)
  furnish(scene, solids, grips)
  const pianoFrame = piano(scene, solids, grips, audio)
  const player = new Motor(solids, grips)
  const camera = new T.PerspectiveCamera()
  const quest = new Adventure(scene, solids, audio)
  const vacuum = scene.getObjectByName('roborock-s7')
  check(vacuum, 'The house has no Roborock model')
  const upstairsVacuum = vacuum
  const memory = new Map<string, string>()
  const storage = {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => void memory.set(key, value),
  }
  const options = {
    steps: CHAPTER_STEPS,
    factories: { opening, keys: kitchen, train, pirates, bath, garden, finale, morning },
    world: scene,
    solids,
    ladders: grips,
    audio,
    storage,
  }
  let story = new Campaign(options)
  let beat: Beat = { hint: '' }
  let time = 0
  let yaw = 0
  let pitch = 0
  const snapshots: Partial<Record<ChapterId, Checkpoint>> = {}
  const visited: string[] = []

  function at([x, y, z, heading = yaw, tilt = pitch]: Spawn | Point) {
    player.reset(x, y, z)
    yaw = heading
    pitch = tilt
  }

  function checkpoint() {
    const raw = storage.getItem(SAVE_KEY)
    check(raw, 'Progress was never written to storage')
    return JSON.parse(raw) as Checkpoint
  }

  function state() {
    const { chapter, step } = story.state
    return `${chapter}/${step}`
  }

  function position() {
    return [player.x, player.y, player.z].map((coordinate) => coordinate.toFixed(3)).join(', ')
  }

  function frame(input: Partial<Motion> = {}, action = false) {
    const motion = { ...idle, ...input, pitch }
    const keys = story.state.chapter === 'keys'
    quest.prepareVacuum(frameSeconds, player)
    if (!beat?.lock) player.step(frameSeconds, yaw, motion)
    pianoFrame(player)
    camera.position.set(player.x, player.y + player.eyeHeight, player.z)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    time += frameSeconds
    quest.update(frameSeconds, time, player, camera, action, false, (available) => {
      beat = story.update({
        dt: frameSeconds,
        time,
        player,
        camera,
        action: available,
        jump: motion.jump,
        forward: motion.forward,
        right: motion.right,
        touch: false,
      })
      return available && !beat.usedAction && !beat.prompt
    })
    if (beat.warp) at(beat.warp)
    if (keys) story.recordKeyHunt(quest.collected, quest.armed)
    if (quest.hasHealth) check(quest.health > 0, `Ran out of hearts at ${state()} (${position()})`)
    return beat
  }

  function mount(resetVacuum = false) {
    const spawn = story.mount()
    check(
      scene.children.filter((child) => child.name.startsWith('Story / ')).length === 1,
      'Duplicate story stages',
    )
    const { chapter } = story.state
    const patrol = chapter === 'train' || chapter === 'pirates' || chapter === 'bath'
    quest.enter(chapter === 'keys' ? 'keys' : patrol ? 'patrol' : 'quiet', story.state, resetVacuum)
    at(spawn)
    beat = { hint: '' }
    frame()
    check(beat.hint || story.state.chapter === 'keys', `No objective at ${state()}`)
  }

  function reload() {
    const saved = checkpoint()
    story.unmount()
    story = new Campaign(options)
    check(state() === `${saved.chapter}/${saved.step}`, `Could not restore ${saved.chapter}/${saved.step}`)
    check(story.state.ending === saved.ending, 'The ending choice was lost on reload')
    check(
      story.state.keys.join() === saved.keys.join() && story.state.armed === saved.armed,
      'Lost inventory on reload',
    )
    mount(true)
    check(
      player.y > -0.2 && !player.crouched,
      `Checkpoint spawned the player in a barrier at ${state()} (${position()})`,
    )
  }

  function waitFor(condition: () => boolean, description: string, seconds = 12) {
    for (let i = 0; i < seconds * 60 && !condition(); i++) frame()
    check(
      condition(),
      `${state()} at (${position()}) never reached ${description}. Hint: ${beat.hint}. Prompt: ${beat.prompt}`,
    )
  }

  function walk(x: number, z: number, mode?: Travel) {
    const transitSeconds = Math.hypot(x - player.x, z - player.z) / MOUSE_WALK_SPEED
    for (let i = 0; i < (6 + 1.6 * transitSeconds) / frameSeconds; i++) {
      const dx = x - player.x
      const dz = z - player.z
      const remaining = Math.hypot(dx, dz)
      if (remaining < 0.009) return
      yaw = Math.atan2(-dx, -dz)
      frame({
        forward: Math.min(1, remaining / (MOUSE_WALK_SPEED * frameSeconds)),
        crouch: mode === 'crawl',
        jump: mode === 'hold' || (mode === 'hop' && i === 0),
      })
    }
    throw new Error(`Blocked at ${state()} (${position()}) walking to (${x}, ${z})`)
  }

  function walkTo(point: Point, mode?: Travel) {
    walk(point[0], point[2], mode)
    check(
      Math.abs(player.y - point[1]) < 0.17,
      `Wrong floor for ${state()} at (${position()}) on the way to ${point}`,
    )
  }

  function act(expected?: RegExp) {
    frame()
    const prompt = quest.vacuumPrompt || beat.prompt
    check(
      prompt && (!expected || expected.test(prompt)),
      `Unexpected action at ${state()} (${position()}), expected ${expected ?? 'a prompt'}, saw ${prompt}. Hint: ${beat.hint}`,
    )
    frame({}, true)
    visited.push(prompt)
  }

  function actAt(point: Point, expected: RegExp) {
    walkTo(point)
    act(expected)
  }

  function actOnGoal(expected?: RegExp) {
    frame()
    check(beat.goal, `No guide point at ${state()} for ${expected ?? 'current action'}`)
    walkTo(beat.goal)
    act(expected)
  }

  function advance(to: ChapterId) {
    check(
      beat.done || (story.state.chapter === 'keys' && story.state.keys.length === 3),
      `${state()} did not finish`,
    )
    story.advance()
    check(story.state.chapter === to, `Did not advance from ${state()} to ${to}`)
    check(checkpoint().chapter === to, `The ${to} checkpoint was not saved`)
    snapshots[to] = checkpoint()
    mount()
  }

  function climb(heading: number, tilt: number, floor: number) {
    yaw = heading
    pitch = tilt
    let onLadder = false
    for (let i = 0; i < 300; i++) {
      frame({ forward: 1 })
      onLadder ||= player.climbing
      if (player.grounded && !player.climbing && Math.abs(player.y - floor) < 0.004) break
    }
    check(
      onLadder && player.grounded && Math.abs(player.y - floor) < 0.004,
      `Missed ladder landing at (${position()})`,
    )
    pitch = 0
  }

  function collectKeys() {
    walk(1.665, -6.04)
    check(story.state.armed, 'Could not pick up the cork gun')
    walk(2.22, -6.04)
    check(story.state.keys.join() === '0', 'Could not reach key 1')
    reload()
    check(quest.score === 1 && quest.armed, 'The key hunt did not restore its inventory')
    walk(2.22, -6.04)
    walk(3.04, -6.04, 'crawl')
    walk(3.04, -6.53)
    walk(2.99, -6.53)
    walk(2.59, -6.53, 'hop')
    check(story.state.keys.join() === '0,1', 'Could not reach key 2')
    walk(3.04, -6.53)
    walk(3.04, -6.27)
    walk(3.33, -6.27)
    walk(3.33, -7.35)
    walk(3.02, -7.35)
    climb(Math.PI / 2, 0.4, 0.914)
    walk(2.865, -6.985)
    actAt([2.77, 0.914, -6.985], /Legg ut øsebrua/)
    for (let i = 0; i < 40; i++) frame()
    walk(2.69, -6.985)
    walkTo([2.69, 0.914, -6.29])
    walk(2.865, -6.29)
    actAt([2.865, 0.914, -6.48], /Åpne krana/)
    act(/Steng krana/)
    walk(2.865, -5.975)
    walk(2.609, -5.975)
    check(story.state.keys.join() === '0,1,2', 'Could not reach key 3')
    advance('train')
  }

  function openDoor() {
    mount()
    check(!story.replay('garden'), 'The garden was unlocked before the story started')
    check(/Trykk E tre ganger/.test(beat.hint), 'The first objective does not say how to knock')
    act(/Bank kort/)
    act(/Bank kort/)
    check(/2 av 3/.test(beat.hint), 'The knock progress does not reflect the two short knocks')
    act(/Bank langt/)
    waitFor(() => story.state.step === 1, 'the concealed door to open')
    reload()
    walk(1.108, -5.683)
    walk(1.108, -5.38)
    walk(0.735, -5.38)
    walk(0.735, -4.976)
    climb(Math.PI / 2, 0.4, 0.766)
    actAt([0.492, 0.766, -4.696], /Spill den gylne tangenten/)
    actAt([0.492, 0.766, -4.838], /Snakk med gul hjelm/)
    walk(0.492, -4.976)
    climb(-Math.PI / 2, -0.7, 0)
    walk(0.735, -5.39)
    walk(1.38, -5.39)
    actAt([1.38, 0, -6.04], /Gå inn i musegangen/)
    advance('keys')
  }

  function rideTrain() {
    actOnGoal(/Vri.*nøkkel/i)
    act(/Vri.*nøkkel/i)
    act(/Vri.*nøkkel/i)
    waitFor(() => story.state.step === 1, 'the tune to finish')
    walk(1.263, -5.55)
    actAt([0.47, 0, -5.53], /Undersøk fotsporene/)
    actAt([0.34, 0, -5.39], /Ta teipen/)
    actAt([0.81, 0, -5.18], /Ta strikken/)
    actOnGoal(/Teip sammen drivremmen/)
    reload()
    actOnGoal(/Trekk strikken/)
    waitFor(() => !!beat.prompt?.includes('Fest strikken'), 'the stretched rubber band')
    act(/Fest strikken/)
    act(/Gå om bord/)
    waitFor(() => story.state.step === 5, 'the train to arrive upstairs')
    check(Math.abs(player.y - 2.56) < 0.015, `The train did not reach the landing (${position()})`)
    actAt([0.9, 2.56, -8.39], /Se etter Roborock/)
    check(
      upstairsVacuum.visible && upstairsVacuum.position.y > 2.5,
      'Roborock did not appear upstairs after the key hunt',
    )
    const vacuumStart = upstairsVacuum.position.clone()
    waitFor(
      () => upstairsVacuum.position.distanceTo(vacuumStart) > 0.18,
      'Roborock to patrol upstairs with all keys',
    )
    walk(1.19, -8.39)
    actAt([1.32, 2.56, -7.8], /Mat Roborock med sokken/)
    check(quest.message.includes('Sokken ligger klar'), 'Roborock did not accept the sock distraction')
    walk(1.34, -8.12)
    actAt([2.44, 2.56, -8.18], /Gå inn til Milo/)
    advance('pirates')
  }

  function searchPiratePockets() {
    function ride(point: Point, prompt: RegExp) {
      actAt(point, prompt)
      waitFor(() => !beat.lock, 'the winch to come to a stop')
    }
    function backToDoor() {
      walk(3.39, -9.86)
      walk(3.11, -9.4)
      walk(2.78, -8.93)
      walk(2.75, -8.12)
      walk(1.8, -8.12)
      walk(1.8, -4.97)
      walk(2.22, -4.97)
    }
    const down = /Vinsj deg ned på gulvet/
    ride([2.78, 2.56, -8.93], /Vinsj deg om bord/)
    act(/Let i de røde dekkbuksene/)
    ride([2.489, 4.2155, -9.214], down)
    walk(3.11, -9.4)
    walk(3.39, -9.86)
    ride([2.94, 2.56, -10.17], /Vinsj deg opp på skrivebordet/)
    act(/Let i de blå skrivebuksene/)
    reload()
    ride([2.99, 3.3025, -10.33], down)
    ride([3.72, 2.56, -10.22], /Vinsj deg opp til lekekassene/)
    act(/Let i de gule kassebuksene/)
    ride([4.071, 3.543, -10.341], down)
    actAt([3.9, 2.56, -9.96], /Let i de grønne landbuksene/)
    check((story.state.step & 15) === 15, 'The last pair of pants failed to unlock the map')
    backToDoor()
    act(/Følg blikkvakta inn på badet/)
    advance('bath')
  }

  function sailBath() {
    act(/Sett i proppen/)
    actAt([4.026, 2.712, -5.773], /Dra i snora til krana/)
    for (let i = 0; i < 20; i++) frame()
    act(/Steng krana/)
    waitFor(() => beat.hint.includes('Åpne krana igjen'), 'the water to stop rising')
    act(/Åpne krana/)
    waitFor(() => player.y >= 3.045 && beat.hint.includes('hopp om bord'), 'the water to lift the duck')
    actAt([4.185, 3.05, -5.744], /Hopp om bord på anda/)
    reload()
    for (let i = 0; i < 24; i++) frame({ right: 1, forward: 1 })
    act(/Sprut vann/)
    for (let i = 0; i < 380 && beat.prompt !== 'Grip såpekoppen'; i++) frame({ forward: 1 })
    act(/Grip såpekoppen/)
    act(/Ta imot byltet/)
    waitFor(() => story.state.step === 5, 'the magpie to steal the bundle')
    actAt([4.224, 3.05, -4.989], /Vipp såpa i vannet/)
    reload()
    const bubbles: Point[] = [
      [4.287, 3.178, -5.087],
      [4.296, 3.312, -5.205],
      [4.283, 3.446, -5.323],
    ]
    for (const [x, y, z] of bubbles) {
      walk(x, z, 'hold')
      waitFor(() => player.grounded && Math.abs(player.y - y) < 0.015, `a landing on the bubble at y=${y}`, 1)
    }
    act(/Rist ut resten av såpa/)
    act(/Fly opp med anda/)
    waitFor(() => story.state.step === 8, 'the duck to reach the ceiling')
    reload()
    act(/La anda dale ned/)
    waitFor(() => !beat.lock, 'the duck to land')
    actAt([2.452, 2.563, -4.967], /Følg skjæra til hagen/)
    advance('garden')
  }

  function crossStream() {
    walk(1.98, 4.08)
    walk(1.98, 5.22)
    walk(1.98, 6.08, 'hold')
    waitFor(() => player.grounded, 'the bank on the far side of the stream')
  }

  function findCradle() {
    actOnGoal(/Undersøk teskjea/)
    actOnGoal(/Løft vugga forsiktig/)
  }

  function reachNest() {
    crossStream()
    actAt([1.94, -0.09, 6.17], /Plukk opp sabelen/)
    actAt([2.87, -0.09, 6.88], /Hold sabelen opp mot sola/)
    waitFor(() => story.state.step === 2, 'the magpie to land in the nest')
    reload()
    findCradle()
    advance('finale')
  }

  function tryNestShortcuts() {
    const save = storage.getItem(SAVE_KEY)
    for (const route of ['catapult', 'ladders']) {
      check(story.replay('garden'), 'The visited garden was locked for replay')
      mount()
      crossStream()
      if (route === 'catapult') {
        actAt([3.56, -0.09, 7.31], /Sett deg i strikkatapulten/)
        waitFor(() => beat.prompt === 'Slipp strikken', 'the catapult to load')
        act(/Slipp strikken/)
      } else {
        walk(3.36, 7.31)
        walk(3.36, 8.105)
        climb(Math.PI / 2, 0.4, 0.49)
        walk(3.04, 8.247)
        climb(Math.PI / 2, 0.4, 1.075)
        walk(2.84, 8.473)
        climb(Math.PI / 2, 0.4, 1.735)
      }
      waitFor(() => story.state.step === 2, `the ${route} route to reach the nest`)
      findCradle()
      check(beat.done && story.advance() === 'finish-replay', `The ${route} replay advanced past its chapter`)
      check(storage.getItem(SAVE_KEY) === save, `The ${route} replay modified the primary save`)
    }
    story.resumeStory()
    mount()
  }

  function finishLullaby(ending: Ending) {
    actOnGoal(/Spør om den lille/)
    if (ending === 'home') actAt([1.23, 0, -4.35], /Bygg et hjem/)
    else actAt([1.67, 0, -4.35], /Samle husorkesteret/)
    check(story.state.ending === ending, `The ${ending} choice was not recorded`)
    reload()
    if (ending === 'home') {
      for (let step = 2; step <= 8; step++) {
        check(story.state.step === step, `Missed the next assembly step at ${state()}`)
        actOnGoal()
      }
    } else {
      for (const sound of ['piano', 'bass', 'tekopp', 'plopp']) actOnGoal(new RegExp(`Be om ${sound}`))
      // A wrong note and an interrupted phrase must be recoverable.
      actAt([1.86, 0, -4.73], /Spill plopp/)
      check(story.state.step === 6, 'A wrong note completed the phrase')
      actOnGoal(/Spill piano/)
      reload()
      for (const sound of ['piano', 'bass', 'piano', 'tekopp', 'plopp', 'tekopp']) {
        actOnGoal(new RegExp(`Spill ${sound}`))
      }
      actOnGoal(/Legg den lille til rette/)
    }
    actOnGoal(/Spill den siste tonen/)
    reload()
    actOnGoal(/La morgenen komme/)
    advance('morning')
  }

  function breakfast(rescue: boolean) {
    actOnGoal(/Plukk opp stoppskiltet/)
    actOnGoal(/Sett skiltet på Roborock/)
    walk(3.325, -3.55)
    walk(3.325, -4.44)
    walk(2.1, -4.44)
    walk(2.1, -5.18)
    walk(2.1, -5.466)
    actAt([2.1, 0, -5.74], /Spis frokost med klossefolkene/)
    actOnGoal(/Åpne brevet fra badeanda/)
    if (rescue) {
      actAt([2.21, 0, -5.43], /Gå til badet og hjelp badeanda/)
      actOnGoal(/Sveiv ned kurven/)
      walk(3.48, -5.13)
      waitFor(() => beat.prompt === 'Hjelp badeanda ut', 'the basket to reach the bath')
      act(/Hjelp badeanda ut/)
      act(/Vink til badeanda/)
    } else actAt([1.97, 0, -5.43], /Legg brevet i lomma/)
    check(beat.done, 'Morning never completed')
    story.advance()
    check(checkpoint().complete, 'Morning completion did not persist')
  }

  openDoor()
  collectKeys()
  rideTrain()
  searchPiratePockets()
  sailBath()
  reachNest()
  tryNestShortcuts()
  const fork = checkpoint()
  finishLullaby('home')
  breakfast(false)
  const home = checkpoint()
  storage.setItem(SAVE_KEY, JSON.stringify(fork))
  reload()
  finishLullaby('song')
  breakfast(true)
  const song = checkpoint()
  check(story.replay('garden'), 'The visited garden was locked after finishing the story')
  mount()
  check(story.state.chapter === 'garden' && story.state.step === 0, 'Replay did not start a new visit')
  check(checkpoint().complete && checkpoint().ending === 'song', 'Replay overwrote the primary save')
  story.resumeStory()
  reload()
  check(state().startsWith('morning/') && story.state.complete, 'Reload did not resume the completed story')

  return { snapshots, visited, saveKey: SAVE_KEY, endings: { home, song } }
}
