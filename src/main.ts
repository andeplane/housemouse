import { tr } from './i18n.ts'
import { localizeMarkup } from './localize-markup.ts'
import * as T from 'three'
import './style.css'
import { Controls } from './input.ts'
import { MINI_SPRINT_SPEED, MINI_WALK_SPEED, MOUSE_SPRINT_SPEED, MOUSE_WALK_SPEED, Motor } from './movement.ts'
import { Sound } from './sound.ts'
import { Adventure } from './adventure.ts'
import { Campaign, CHAPTER_IDS, CHAPTER_STEPS, type ChapterId } from './campaign.ts'
import type { Beat, Spawn } from './chapter.ts'
import { loadHouse } from './house.ts'
import { entryYaw, ladders, start } from './map.ts'
import { meadow, scenery, softTexture } from './scenery.ts'
import { playthings } from './playthings.ts'
import { terraceHeat } from './heat.ts'
import { shipPlay } from './shipplay.ts'
import { piano } from './piano.ts'
import { tumble } from './tumble.ts'
import { toySelector, follower, type Choice } from './cast.ts'
import { furnish, glider, places, residents } from './exploration.ts'
import { BRICK_SCALE, mitts } from './figures.ts'
import { blaster, paws } from './toys.ts'
import { opening } from './opening.ts'
import { kitchen } from './kitchen.ts'
import { train } from './train.ts'
import { pirates } from './pirates.ts'
import { bath } from './bath.ts'
import { createDrainRide } from './drain.ts'
import { garden } from './garden.ts'
import { finale } from './finale.ts'
import { morning } from './morning.ts'
import { createStoryUI, duckLetter, storyEndings, storyScenes } from './storyui.ts'

const el = (id: string) => document.getElementById(id)!
const canvas = el('scene') as HTMLCanvasElement
const help = el('instructions') as HTMLDialogElement
localizeMarkup()
const ui = createStoryUI()
const audio = new Sound()
let muted = false
el('audio').onclick = () => {
  muted = !muted
  audio.setMuted(muted)
  audio.start()
  audio.play('click')
  el('audio').setAttribute('aria-pressed', String(muted))
  el('audio').setAttribute('aria-label', muted ? tr('Slå på lyd', "Unmute sound") : tr('Slå av lyd', "Mute sound"))
}
el('help').onclick = () => help.showModal()
el('close').onclick = () => help.close()
async function boot() {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false,
  })
  renderer.autoClear = false
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.16
  const scene = new T.Scene()
  const background = new T.Color(0x6788ad)
  const sunset = new T.Color(0xffca9a)
  const sun = new T.Color(0xffe7ba)
  scene.background = background
  scene.fog = new T.FogExp2(0x41698a, 0.139)
  const camera = new T.PerspectiveCamera(74, 1, 0.003, 23)
  const world = await loadHouse(scene)
  const routes = [...ladders]
  const dust = scenery(scene, world.panels, world.solids)
  const collection = furnish(scene, world.solids, routes)
  const useProp = playthings(scene, collection.existing, audio)
  const heat = terraceHeat(scene, () => audio.play('heat'))
  const interactShip = shipPlay(collection.hull, audio)
  const drainRide = createDrainRide(scene, audio)
  const updatePiano = piano(scene, world.solids, routes, audio)
  const shadow = softTexture()
  const villagers = residents(scene, shadow)
  const footShadow = new T.Mesh(
    new T.PlaneGeometry(0.098, 0.084),
    new T.MeshBasicMaterial({
      color: 0x321208,
      map: shadow,
      depthWrite: false,
      transparent: true,
      opacity: 0.78,
    }),
  )
  footShadow.rotation.x = -Math.PI / 2
  scene.add(footShadow)
  const frameToy = follower(scene, world.solids)
  let crash = false
  const pushCup = tumble(scene, world.solids, audio, () => {
    crash = true
  })
  const player = new Motor(world.solids, routes)
  const quest = new Adventure(scene, world.solids, audio)
  const campaign = new Campaign({
    steps: CHAPTER_STEPS,
    factories: { opening, keys: kitchen, train, pirates, bath, garden, finale, morning },
    world: scene,
    solids: world.solids,
    ladders: routes,
    audio,
  })
  const controls = new Controls(canvas, el('controls'), pause)
  const moon = new T.DirectionalLight(0x93d7ff, 0.77)
  moon.position.set(-3, 5, 2)
  const sky = new T.HemisphereLight(0xaad6ff, 0xbd9381, 0.72)
  scene.add(moon, sky)
  let lawn: T.Group | undefined
  function lamp(x: number, y: number, z: number, color: number, intensity: number, range: number) {
    const light = new T.PointLight(color, intensity, range)
    light.position.set(x, y, z)
    scene.add(light)
    return light
  }
  lamp(1.885, 0.154, -6.033, 0xffb862, 0.105, 0.86)
  lamp(1.6, 0.71, -6.884, 0xffd6a3, 0.685, 1.42)
  lamp(2.52, 0.045, -6.04, 0xff9b40, 0.019, 0.48)
  lamp(2.6, 0.348, -6.625, 0xffb553, 0.147, 0.67)
  lamp(3.435, 1.74, -6.54, 0xffdeb0, 3.2, 3)
  lamp(2.33, 1.25, -6.17, 0xffc164, 0.366, 1.6)
  lamp(2.726, 1.73, -5.93, 0xffc06b, 0.095, 0.9)
  lamp(2.85, 4.49, -9.201, 0xffc581, 0.745, 1.57)
  lamp(2.84, 2.225, -8.034, 0xffdf97, 0.25, 0.85)
  const bounce = lamp(0, 0, 0, 0xffda92, 1.25, 3.75)
  const torch = lamp(0, 0, 0, 0xffdfb3, 0.015, 0.45)

  // Render the paws in a separate pass. Walls never clip through the hands.
  const hands = new T.Scene(),
    firstPerson = new T.PerspectiveCamera(64, 1, 0.002, 0.35)
  const light = new T.DirectionalLight(0xffedc3, 2.2)
  light.position.set(-1, 2, 0.6)
  const feet = paws(),
    gun = blaster()
  hands.add(feet, gun, light, new T.HemisphereLight(0xf4ffff, 0xdbc19c, 1.7))
  const plane = glider()
  plane.position.set(0, -0.06, -0.115)
  hands.add(plane)
  let choice: Choice | undefined,
    exploring = false,
    follow = true,
    flying = false,
    speed = 0
  let skipMotor = false,
    hideHands = false,
    rideView: ReturnType<typeof drainRide.view>,
    kitchenShown = false,
    storyMessage = '',
    storyMessageUntil = 0
  let gloves = new T.Group()
  const view = el('view')
  function setFollowCamera(enabled: boolean) {
    follow = enabled
    view.setAttribute('aria-pressed', String(!follow))
  }
  view.onclick = () => {
    if (running && exploring && choice && !help.open) setFollowCamera(!follow)
  }
  const flight = el('flight')
  function canGlide() {
    if (exploring) return !skipMotor
    const { chapter, step } = campaign.state
    return CHAPTER_IDS.indexOf(chapter) >= CHAPTER_IDS.indexOf('bath') || (chapter === 'pirates' && (step & 15) === 15)
  }
  function glide(hold: boolean) {
    flying = hold
    flight.classList.toggle('held', hold)
  }
  window.addEventListener('keydown', (e) => {
    if (!running || help.open || e.repeat || e.isComposing || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey)
      return
    if ((e.code === 'KeyC' || e.code === 'KeyV') && exploring && choice) {
      e.preventDefault()
      setFollowCamera(!follow)
    }
    if (e.code === 'KeyF' && canGlide()) glide(true)
  })
  window.addEventListener('keyup', (e) => {
    if (e.code === 'KeyF') glide(false)
  })
  flight.onpointerdown = (e) => {
    flight.setPointerCapture(e.pointerId)
    glide(true)
  }
  flight.onlostpointercapture = () => glide(false)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let running = false,
    time = 0,
    prev = 0,
    footsteps = 0,
    climbSteps = 0,
    bob = 0,
    level = 1,
    slow = 0
  function warp([x, y, z, yaw, pitch]: Spawn) {
    player.reset(x, y, z)
    footsteps = climbSteps = bob = speed = 0
    controls.yaw = yaw
    controls.pitch = pitch
  }
  function spawnExploration() {
    drainRide.reset()
    skipMotor = hideHands = false
    player.mini = choice?.id === 'brick'
    if (choice) {
      const [, x, y, z, yaw, pitch] = places[choice.place]
      warp([x, y, z, yaw, pitch])
    } else warp([...start, entryYaw, -0.018])
  }
  function mountStory(resetVacuum = false) {
    drainRide.reset()
    player.mini = false
    const { chapter, keys } = campaign.state
    const patrol = chapter === 'train' || chapter === 'pirates' || chapter === 'bath'
    quest.enter(chapter === 'keys' ? 'keys' : patrol ? 'patrol' : 'quiet', campaign.state, resetVacuum)
    warp(campaign.mount())
    skipMotor = hideHands = false
    storyMessage = ''
    storyMessageUntil = 0
    kitchenShown = keys.length > 1
    glide(false)
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    const ratio = Math.min(1.85, window.devicePixelRatio, Math.sqrt(1960000 / (w * h))) * level
    renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false)
    firstPerson.aspect = camera.aspect = w / h
    camera.fov = camera.aspect < 1 ? 93 : camera.aspect > 2 ? 66 : 74
    camera.updateProjectionMatrix()
    firstPerson.updateProjectionMatrix()
    if (!running) render(0)
  }
  function render(bob: number, dt = 0) {
    const { x, y, z, eyeHeight } = player
    camera.position.set(x, y + eyeHeight + bob, z)
    camera.rotation.set(controls.pitch, controls.yaw, bob * 1.25, 'YXZ')
    rideView = drainRide.view(camera)
    if (rideView && choice) choice.model.visible = false
    if (rideView === 'pipe') {
      renderer.clear()
      renderer.render(drainRide.scene, camera)
      return
    }
    const third = !rideView && choice && frameToy(choice, player, camera, time, dt, speed, footsteps, follow)
    footShadow.visible = !!third && player.grounded
    footShadow.scale.setScalar(player.mini ? BRICK_SCALE : 1)
    footShadow.position.set(x, y + 0.0015, z)
    collection.update(camera.position, time)
    world.cull(camera)
    const outside = T.MathUtils.smoothstep(z, 0, 3.72)
    const daylight = exploring ? campaign.progress.complete : campaign.state.chapter === 'morning'
    if (!lawn && z > -2) scene.add((lawn = meadow()))
    if (lawn) lawn.visible = z > -2
    sky.intensity = 0.72 + outside * 0.83 + (daylight ? 0.44 : 0)
    moon.intensity = 0.77 + outside * 0.85 + (daylight ? 0.27 : 0)
    moon.color.setHex(0x93d7ff).lerp(sun, daylight ? 0.87 : outside)
    background.setHex(daylight ? 0xa8d6ed : 0x6788ad).lerp(sunset, daylight ? outside * 0.27 : outside)
    bounce.position.set(x, y + 1.51, z + 0.2)
    bounce.intensity = z > 0 ? 3.9 : y < 0.2 && x < 2.3 && z < -5.5 ? 0.34 : 1.5
    torch.position.set(x, y + eyeHeight, z)
    torch.intensity = player.crouched ? 0.004 : 0.012
    dust.position.y = Math.sin(time * 0.5) * 0.025
    renderer.clear()
    renderer.render(scene, camera)
    if (rideView || hideHands || (third && !player.gliding)) return
    renderer.clearDepth()
    const portrait = Math.min(1, camera.aspect)
    plane.visible = player.gliding
    gloves.visible = !player.gliding && choice?.id === 'brick'
    gloves.position.set(0, -0.046 + bob, -0.074)
    gloves.scale.x = portrait
    feet.visible = !player.gliding && !quest.armed && !gloves.visible
    gun.visible = quest.armed
    feet.scale.x = portrait
    feet.position.set(0, -0.047 + bob, -0.071)
    feet.rotation.x = 0.11 + bob * 12
    gun.position.set(0.057 * portrait, -0.068 + bob, -0.084 + quest.recoil * 0.011)
    gun.rotation.set(0.038 + quest.recoil * 0.2, 0.19 * portrait, -0.09)
    renderer.render(hands, firstPerson)
  }
  function updateHUD(beat: Beat, propHint: string, heatWarning?: string) {
    const { chapter } = campaign.state
    const [keyGoal, keyHint] = quest.guidance(player, controls.isTouch)
    const goal = beat.goal ?? keyGoal
    const nearLadder = routes.some(
      (b) =>
        player.y >= b.y0 - 0.02 &&
        player.y <= b.y1 + 0.02 &&
        player.z > b.z0 - 0.035 &&
        player.z < b.z1 + 0.035 &&
        player.x > b.x0 - 0.08 &&
        player.x < b.x1 + 0.08,
    )
    const climbHint = player.climbing
      ? tr('Se opp eller ned og gå · Stopp for å henge', "Look up or down and move · Stop to hang on")
      : nearLadder
        ? tr('Gå mot stigen · Se opp eller ned', "Move toward the ladder · Look up or down")
        : ''
    ui.update({
      chapter: exploring ? (choice?.name ?? tr('Fri utforsking', "Free exploration")) : storyScenes[chapter].chapter,
      chapterId: exploring ? 'free' : chapter,
      progress: exploring ? '' : chapterProgress(chapter),
      keys: chapter === 'keys' && !exploring ? quest.score : undefined,
      health: quest.hasHealth ? quest.health : undefined,
      armed: quest.armed,
      hurt: quest.hurt,
      message: quest.message || (time < storyMessageUntil ? storyMessage : ''),
      hint: heatWarning || climbHint || propHint || beat.hint || keyHint,
      prompt: quest.vacuumPrompt || beat.prompt || (quest.armed && controls.isTouch ? tr('Skyt en kork', "Fire a cork") : ''),
      guideAngle: goal ? Math.atan2(goal[0] - player.x, player.z - goal[2]) + controls.yaw : undefined,
      free: exploring,
    })
  }

  function tick(now: number) {
    if (!running) return
    const elapsed = (now - prev) / 1000,
      dt = Math.min(0.085, Math.max(0, elapsed))
    prev = now
    time += dt
    // Protect fill rate on phones, without changing motion or touch sensitivity.
    slow = elapsed > 0.037 ? slow + 1 : Math.max(0, slow - 1)
    if (slow >= 45 && level > 0.65) {
      level = Math.max(0.65, level - 0.125)
      slow = 0
      resize()
    }
    controls.update(dt)
    quest.prepareVacuum(dt, player)
    const { grounded, x, y, z } = player
    if (!skipMotor)
      player.step(dt, controls.yaw, {
        forward: controls.forward,
        right: controls.right,
        sprint: controls.sprint,
        jump: controls.jump,
        pitch: controls.pitch,
        crouch: controls.crouch,
        autoCrouch: controls.isTouch,
        glide: canGlide() && flying,
      })
    if (player.y < -0.9) {
      if (exploring) spawnExploration()
      else mountStory()
      render(0)
      requestAnimationFrame(tick)
      return
    }
    updatePiano(player)
    const cupHint = pushCup(dt, player)
    if (crash) quest.distractGuards(time)
    villagers(dt, time, player, crash)
    crash = false
    const travel = skipMotor ? 0 : Math.hypot(x - player.x, z - player.z)
    const scale = player.mini ? BRICK_SCALE : 1
    const walkSpeed = player.mini ? MINI_WALK_SPEED : MOUSE_WALK_SPEED
    const sprintSpeed = player.mini ? MINI_SPRINT_SPEED : MOUSE_SPRINT_SPEED
    speed = dt > 0 ? travel / dt : 0
    if (!skipMotor && !player.climbing && grounded && !player.grounded && player.y > y) audio.play('jump')
    if (!skipMotor && !grounded && player.grounded && !player.climbing) audio.play('land')
    let bobTarget = 0
    if (!skipMotor && player.climbing) {
      const climbTravel = Math.hypot(travel, player.y - y)
      const previous = climbSteps
      climbSteps += climbTravel / (player.mini ? 0.037 : 0.18)
      if (Math.floor(climbSteps) > Math.floor(previous)) audio.play('climb')
      const effort = dt > 0 ? T.MathUtils.clamp(climbTravel / (dt * 0.3 * scale), 0, 1) : 0
      bobTarget = -Math.cos(climbSteps * 2 * Math.PI) * 0.0007 * scale * effort
    } else if (player.grounded) {
      // One phase drives the shoes, footstep sounds and first-person bob.
      // Looking around or holding movement into a wall does not advance it.
      const previous = footsteps
      const run = T.MathUtils.smoothstep(speed, walkSpeed, sprintSpeed)
      const stepLength = T.MathUtils.lerp(0.055, 0.125, run) * scale * (player.crouched ? 0.8 : 1)
      footsteps += travel / stepLength
      if (Math.floor(footsteps) > Math.floor(previous)) audio.play('step')
      const effort = Math.min(1, speed / walkSpeed)
      bobTarget = -Math.cos(footsteps * 2 * Math.PI) * (0.0012 + 0.00035 * run) * scale * effort
    }
    bob = reduced ? 0 : T.MathUtils.damp(bob, bobTarget, 42, dt)
    const heatWarning = heat.update(dt, time, player, reduced)
    camera.position.set(player.x, player.y + player.eyeHeight + bob, player.z)
    camera.rotation.set(controls.pitch, controls.yaw, 0, 'YXZ')
    const action = controls.consumeAction()
    const touch = controls.isTouch
    const before = campaign.state
    let beat: Beat = drainRide.update(dt, time, player, {
      active: exploring,
      action,
      right: controls.right,
      jump: controls.jump,
      touch,
      reduced,
    })
    const propAction = exploring && action && !beat.usedAction && !beat.lock && !beat.prompt
    const shipPrompt = interactShip(dt, player, propAction)
    if (exploring) {
      if (beat.lock && flying) glide(false)
      if (!beat.prompt && !beat.lock) beat.prompt = shipPrompt || useProp(dt, player, propAction)
    } else {
      quest.update(dt, time, player, camera, action, touch, (available) => {
        if (quest.health <= 0) return false
        beat = campaign.update({
          dt,
          time,
          player,
          camera,
          action: available,
          touch,
          jump: controls.jump,
          forward: controls.forward,
          right: controls.right,
        })
        return available && !beat.usedAction && !beat.prompt
      })
      if (before.chapter === 'keys') campaign.recordKeyHunt(quest.collected, quest.armed)
    }
    if (beat.warp) warp(beat.warp)
    skipMotor = !!beat.lock
    hideHands = !!beat.hideHands
    if (beat.message) {
      storyMessage = beat.message
      storyMessageUntil = time + 2.6
    }
    if (!exploring) {
      if (quest.health <= 0) {
        showCaught()
      } else if (beat.done || (before.chapter === 'keys' && quest.score === 3)) {
        finishChapter()
      } else if (before.chapter === 'opening' && before.step === 0 && campaign.state.step === 1) {
        showIntro('piano')
      } else if (before.chapter === 'train' && before.step < 2 && campaign.state.step >= 2) {
        showIntro('train')
      } else if (before.chapter === 'keys' && !before.keys.length && quest.score) {
        showIntro('firstKey')
      } else if (
        before.chapter === 'keys' &&
        !kitchenShown &&
        quest.score > 0 &&
        (quest.score > 1 || (player.x >= 2.98 && player.z < -6.15))
      ) {
        kitchenShown = true
        showIntro('kitchen')
      }
    }
    render(bob, dt)
    updateHUD(beat, cupHint, heatWarning)
    flight.hidden = !running || !canGlide()
    if (running) requestAnimationFrame(tick)
  }

  function resume() {
    if (running) return
    audio.start()
    audio.play('click')
    ui.hide()
    running = true
    controls.start()
    flight.hidden = !canGlide()
    view.hidden = !choice
    prev = performance.now()
    requestAnimationFrame(tick)
  }

  function stop() {
    running = false
    controls.stop()
    audio.stopVacuum()
    glide(false)
    flight.hidden = view.hidden = true
  }

  function removeChoice() {
    if (choice) scene.remove(choice.model)
    choice = undefined
    hands.remove(gloves)
  }

  function enterExploration() {
    campaign.unmount()
    quest.enter('free', campaign.state)
    skipMotor = hideHands = false
    exploring = true
    setFollowCamera(true)
    storyMessageUntil = 0
  }

  const openStudio = toySelector((next) => {
    removeChoice()
    enterExploration()
    choice = next
    gloves = mitts(next.style)
    hands.add(gloves)
    spawnExploration()
    resume()
  })
  const chooseToy = { label: tr('Fri utforsking', "Free exploration"), run: openStudio }

  function chapterProgress(chapter: ChapterId) {
    const index = CHAPTER_IDS.indexOf(chapter) + 1
    const total = CHAPTER_IDS.length
    const replay = campaign.isReplay ? tr('Omspill · ', 'Replay · ') : ''
    return replay + tr(`${index} av ${total}`, `${index} of ${total}`)
  }

  function showIntro(scene: keyof typeof storyScenes) {
    stop()
    ui.show({
      ...storyScenes[scene],
      type: 'intro',
      primary: { label: tr('Fortsett', "Continue"), run: resume },
      progress: chapterProgress(campaign.state.chapter),
      story: campaign.isReplay ? rejoinStory : undefined,
    })
  }

  function showHome() {
    const state = campaign.progress
    const scene = state.chapter === 'opening' && state.step > 0 ? 'piano' : state.chapter
    ui.show({
      type: 'home',
      title: 'Housemouse',
      description: state.complete
        ? tr('Milo har våknet, og klossefolka har satt seg til frokost. Spill en del av historien igjen, eller finn på noe nytt i huset.', "Milo is awake, and the toy figures are having breakfast. Replay a chapter or find something new to do around the house.")
        : storyScenes[scene].description,
      progress:
        state.chapter !== 'opening' || state.step > 0
          ? storyScenes[scene].title + ' · ' + chapterProgress(state.chapter)
          : undefined,
      primary: state.complete
        ? { label: tr('Se slutten', "Watch the ending"), run: showCredits }
        : {
            label: state.chapter === 'opening' && state.step === 0 ? tr('Spill', "Play") : tr('Fortsett historien', "Continue story"),
            run: resume,
          },
      free: chooseToy,
      restart: state.chapter === 'opening' && state.step === 0 ? undefined : restart,
      chapters: chapterChoices(),
    })
  }

  function finishChapter() {
    const previous = campaign.state.chapter
    const result = campaign.advance()
    if (result === 'credits') {
      showCredits()
    } else if (result === 'finish-replay') {
      stop()
      ui.show({
        type: 'intro',
        title: tr('Kapittelet er ferdig', "Chapter complete"),
        description: tr('Fortsett fra lagringspunktet ditt eller spill et annet kapittel på nytt.', "Continue from your checkpoint or replay another chapter."),
        chapter: storyScenes[previous].chapter,
        progress: chapterProgress(previous),
        primary: { label: tr('Tilbake til historien', "Back to the story"), run: rejoinStory },
        chapters: chapterChoices(),
      })
    } else if (result === 'next') {
      mountStory()
      showIntro(previous === 'keys' ? 'threeKeys' : campaign.state.chapter)
    }
  }

  function restart() {
    removeChoice()
    exploring = false
    campaign.restart()
    mountStory(true)
    showIntro('opening')
    render(0)
  }

  function rejoinStory() {
    removeChoice()
    exploring = false
    campaign.resumeStory()
    mountStory()
    if (campaign.state.complete) showCredits()
    else resume()
  }

  function checkpointReturn() {
    if (exploring) spawnExploration()
    else mountStory()
    resume()
  }

  function chapterChoices() {
    const furthest = CHAPTER_IDS.indexOf(campaign.progress.furthest)
    const available = campaign.progress.complete ? furthest + 1 : furthest
    return CHAPTER_IDS.slice(0, available).map((id) => ({
      id,
      label: storyScenes[id].title,
      run: () => {
        if (!campaign.replay(id)) return
        exploring = false
        removeChoice()
        mountStory()
        showIntro(id === 'train' ? 'threeKeys' : id)
        render(0)
      },
    }))
  }

  function showCredits() {
    stop()
    ui.show({
      ...storyEndings[campaign.state.ending ?? 'home'],
      type: 'credits',
      progress: campaign.isReplay ? chapterProgress(campaign.state.chapter) : undefined,
      primary: campaign.isReplay
        ? { label: tr('Tilbake til historien', "Back to the story"), run: rejoinStory }
        : {
            label: tr('Fortsett som mus', "Continue as the mouse"),
            run: () => {
              enterExploration()
              resume()
            },
          },
      free: chooseToy,
      restart,
      chapters: chapterChoices(),
      letter: () => {
        ui.show({
          ...duckLetter,
          type: 'letter',
          primary: { label: tr('Tilbake', "Back"), run: showCredits },
        })
      },
    })
  }

  function showCaught() {
    stop()
    ui.show({
      type: 'caught',
      title: tr('Tatt på fersken!', "Caught!"),
      description: quest.caughtByVacuum
        ? tr('Roborock tok deg. Prøv å hoppe over den eller smett unna. Du fortsetter fra siste lagringspunkt med tre nye liv.', "The robot vacuum caught you. Try jumping over it or slipping past. You’ll restart at the last checkpoint with three lives.")
        : tr('Blikkvaktene fant deg. Du fortsetter fra siste lagringspunkt med tre nye liv.', "The tin guards found you. You’ll restart at the last checkpoint with three lives."),
      chapter: storyScenes[campaign.state.chapter].chapter,
      progress: chapterProgress(campaign.state.chapter),
      illustration: quest.caughtByVacuum ? 'robot' : 'key',
      primary: { label: tr('Prøv igjen', "Try again"), run: checkpointReturn },
      free: chooseToy,
    })
  }

  function pause() {
    if (!running) return
    stop()
    const scene = storyScenes[campaign.state.chapter]
    ui.show({
      type: 'pause',
      title: 'Pause',
      description: exploring
        ? tr('Velg en annen leke, eller gå tilbake til historien.', "Choose another toy or go back to the story.")
        : campaign.state.chapter === 'keys'
          ? tr(`Du har funnet ${quest.score} av 3 nøkler.`, `You found ${quest.score} of 3 keys.`)
          : scene.title,
      chapter: exploring ? tr('Fri utforsking', "Free exploration") : scene.chapter,
      progress: exploring ? undefined : chapterProgress(campaign.state.chapter),
      primary: { label: tr('Fortsett', "Continue"), run: resume },
      free: exploring && choice ? { label: tr('Bytt leke eller sted', "Change toy or location"), run: openStudio } : chooseToy,
      restart: exploring ? undefined : restart,
      returnToCheckpoint: checkpointReturn,
      story: exploring || campaign.isReplay ? rejoinStory : undefined,
      chapters: exploring ? undefined : chapterChoices(),
    })
  }

  el('pause').onclick = pause
  // The screenshot harness defines this flag in its own build.
  if (import.meta.env.HOUSEMOUSE_TOUR === true) {
    Object.assign(window, {
      housemouseTour: {
        pose(spawn: Spawn) {
          if (!running) throw new Error('Start gameplay before posing the player.')
          drainRide.reset()
          skipMotor = hideHands = false
          glide(false)
          warp(spawn)
          render(0)
        },
        look(yaw: number, pitch: number) {
          if (!running) throw new Error('Start gameplay before posing the camera.')
          controls.yaw = yaw
          controls.pitch = pitch
          render(0)
        },
        itemVisible(id: string) {
          return collection.existing.get(id)?.visible
        },
        state() {
          return {
            x: player.x,
            y: player.y,
            z: player.z,
            yaw: controls.yaw,
            pitch: controls.pitch,
            grounded: player.grounded,
            climbing: player.climbing,
            crouched: player.crouched,
            eyeHeight: player.eyeHeight,
            mini: player.mini,
            verticalSpeed: player.verticalSpeed,
            thirdPerson: choice?.model.visible ?? false,
            drain: rideView,
            visibleFloorBatches: world.showing(),
          }
        },
      },
    })
  }
  window.addEventListener('resize', resize)
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    stop()
    ui.show({
      type: 'error',
      title: tr('Grafikken ble avbrutt', "Graphics interrupted"),
      description: tr('Last inn spillet på nytt for å fortsette.', "Reload the game to continue."),
      primary: { label: tr('Last på nytt', "Reload"), run: () => location.reload() },
    })
  })
  mountStory(true)
  updateHUD({ hint: '' }, '')
  resize()
  showHome()
}

boot().catch((error) => {
  console.error(error)
  ui.show({
    type: 'error',
    title: tr('Kunne ikke laste huset', "Couldn’t load the house"),
    description: tr('Sjekk at nettleseren støtter WebGL 2.', "Check that your browser supports WebGL 2."),
    primary: { label: tr('Prøv igjen', "Try again"), run: () => location.reload() },
  })
})
