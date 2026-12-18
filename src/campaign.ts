import { Group, InstancedMesh, Texture } from 'three'
import type { Material, Object3D, BufferGeometry } from 'three'
import type { Beat, Chapter, ChapterFactory, Ending, Frame, Spawn } from './chapter.ts'
import type { Box, Ladder } from './movement.ts'
import type { Sound } from './sound.ts'

// Keep the existing storage key so previously saved games still load.
export const SAVE_KEY = 'listelusk.story.v1'
export const CHAPTER_IDS = [
  'opening',
  'keys',
  'train',
  'pirates',
  'bath',
  'garden',
  'finale',
  'morning',
] as const
export type ChapterId = (typeof CHAPTER_IDS)[number]

export const CHAPTER_STEPS: Readonly<Record<ChapterId, number>> = {
  opening: 4,
  keys: 1,
  train: 7,
  pirates: 128,
  bath: 9,
  garden: 4,
  finale: 11,
  morning: 8,
}

export type Checkpoint = {
  version: 1
  chapter: ChapterId
  step: number
  keys: readonly number[]
  armed: boolean
  ending?: Ending
  complete: boolean
  furthest: ChapterId
}

type StorageAccess = Pick<Storage, 'getItem' | 'setItem'>
const finaleChoiceStep = 1

function canFinishMorning(step: number) {
  return step === 4 || step === 7
}

export function freshCheckpoint(): Checkpoint {
  return {
    version: 1,
    chapter: 'opening',
    step: 0,
    keys: [],
    armed: false,
    complete: false,
    furthest: 'opening',
  }
}

function chapterId(value: unknown): value is ChapterId {
  return CHAPTER_IDS.some((id) => id === value)
}

export function validateCheckpoint(
  value: unknown,
  steps: Readonly<Record<ChapterId, number>>,
): Checkpoint | undefined {
  if (typeof value !== 'object' || !value) return
  const { version, chapter, step, keys, armed, ending, complete, furthest } = value as Partial<Checkpoint>
  if (
    version !== 1 ||
    !chapterId(chapter) ||
    !chapterId(furthest) ||
    CHAPTER_IDS.indexOf(furthest) < CHAPTER_IDS.indexOf(chapter) ||
    typeof step !== 'number' ||
    !Number.isInteger(step) ||
    step < 0 ||
    step >= steps[chapter] ||
    !Array.isArray(keys) ||
    keys.some((key) => !Number.isInteger(key) || key < 0 || key > 2) ||
    new Set(keys).size !== keys.length ||
    typeof armed !== 'boolean' ||
    typeof complete !== 'boolean'
  )
    return
  if (chapter === 'opening' && (keys.length > 0 || armed)) return
  if (CHAPTER_IDS.indexOf(chapter) > CHAPTER_IDS.indexOf('keys') && keys.length !== 3) return
  if (ending !== undefined && ending !== 'home' && ending !== 'song') return
  if (chapter !== 'finale' && chapter !== 'morning' && ending !== undefined) return
  if (complete && chapter !== 'morning') return
  const checkpoint: Checkpoint = {
    version,
    chapter,
    step,
    keys: [...keys],
    armed,
    ending,
    complete,
    furthest: chapter,
  }
  if (!ending && (chapter === 'morning' || (chapter === 'finale' && step > finaleChoiceStep))) {
    return { ...checkpoint, chapter: 'finale', step: finaleChoiceStep, complete: false, furthest: 'finale' }
  }
  if (complete && !canFinishMorning(step)) return { ...checkpoint, complete: false }
  return checkpoint
}

export function loadCheckpoint(
  steps: Readonly<Record<ChapterId, number>>,
  storage?: StorageAccess,
): Checkpoint {
  try {
    const entry = (storage ?? globalThis.localStorage).getItem(SAVE_KEY)
    if (entry) return validateCheckpoint(JSON.parse(entry), steps) ?? freshCheckpoint()
  } catch {
    // Games can continue here even when storage is blocked.
  }
  return freshCheckpoint()
}

export function saveCheckpoint(value: Checkpoint, storage?: StorageAccess) {
  try {
    ;(storage ?? globalThis.localStorage).setItem(SAVE_KEY, JSON.stringify(value))
  } catch {
    // Keep the session's in-memory checkpoint when storage is unavailable.
  }
}

type Resource = Material | BufferGeometry | Texture | InstancedMesh
function resources(root: Object3D, collect: (resource: Resource) => void) {
  root.traverse((object) => {
    if (object instanceof InstancedMesh) collect(object)
    const { geometry, material } = object as Object3D & {
      geometry?: BufferGeometry
      material?: Material | Material[]
    }
    if (geometry) collect(geometry)
    if (!material) return
    for (const finish of Array.isArray(material) ? material : [material]) {
      collect(finish)
      for (const property of Object.values(finish)) {
        if (property instanceof Texture) collect(property)
      }
    }
  })
}

type CampaignOptions = {
  steps: Readonly<Record<ChapterId, number>>
  factories: Readonly<Record<ChapterId, ChapterFactory>>
  world: Object3D
  solids: Box[]
  ladders: Ladder[]
  audio: Sound
  storage?: StorageAccess
}

type ActiveStage = {
  root: Group
  chapter: Chapter
  owned: Set<Resource>
  solids: Box[]
  ladders: Ladder[]
}

export class Campaign {
  private readonly options: CampaignOptions
  private saved: Checkpoint
  private playback?: Checkpoint
  private active?: ActiveStage

  constructor(options: CampaignOptions) {
    this.options = options
    this.saved = loadCheckpoint(options.steps, options.storage)
  }

  get state() {
    return this.playback ?? this.saved
  }

  get progress() {
    return this.saved
  }

  get isReplay() {
    return !!this.playback
  }

  private write(next: Checkpoint) {
    if (this.playback) {
      this.playback = next
    } else {
      this.saved = next
      saveCheckpoint(next, this.options.storage)
    }
  }

  recordKeyHunt(keys: readonly number[], armed: boolean) {
    if (
      this.state.chapter !== 'keys' ||
      (keys.length === this.state.keys.length && armed === this.state.armed)
    ) {
      return
    }
    this.write({ ...this.state, keys: [...keys], armed })
  }

  mount(): Spawn {
    this.unmount()
    const root = new Group()
    root.name = 'Story / ' + this.state.chapter
    const solids: Box[] = []
    const ladders: Ladder[] = []
    const borrowed = new Set<Resource>()
    const borrow = <T extends Object3D>(object: T): T => {
      resources(object, (resource) => borrowed.add(resource))
      return object
    }
    const chapter = this.options.factories[this.state.chapter]({
      root,
      solids,
      ladders,
      borrow,
      audio: this.options.audio,
    })
    if (this.state.step >= chapter.steps) this.write({ ...this.state, step: 0 })
    // Capture owned models at construction. Animating shared figures can
    // swap in other pooled materials after the stage starts.
    const owned = new Set<Resource>()
    resources(root, (resource) => {
      if (!borrowed.has(resource)) owned.add(resource)
    })
    this.active = { root, solids, ladders, chapter, owned }
    this.options.world.add(root)
    this.options.solids.push(...solids)
    this.options.ladders.push(...ladders)
    return chapter.spawn(this.state.step)
  }

  unmount() {
    const stage = this.active
    if (!stage) return
    stage.root.removeFromParent()
    for (const resource of stage.owned) resource.dispose()
    stage.root.clear()
    for (const solid of stage.solids) {
      const i = this.options.solids.indexOf(solid)
      if (i >= 0) this.options.solids.splice(i, 1)
    }
    for (const ladder of stage.ladders) {
      const i = this.options.ladders.indexOf(ladder)
      if (i >= 0) this.options.ladders.splice(i, 1)
    }
    this.active = undefined
  }

  update(frame: Omit<Frame, 'step' | 'ending'>): Beat {
    if (!this.active) return { hint: '' }
    const state = this.state
    const { chapter } = this.active
    const beat = chapter.update({ ...frame, step: state.step, ending: state.ending })
    const ending = state.chapter === 'finale' ? (beat.ending ?? state.ending) : state.ending
    const finalStepAllowed = state.chapter !== 'finale' || !!ending || (beat.next ?? 0) <= finaleChoiceStep
    const step =
      beat.next !== undefined &&
      Number.isInteger(beat.next) &&
      beat.next >= 0 &&
      beat.next < chapter.steps &&
      finalStepAllowed
        ? beat.next
        : state.step
    if (state.step !== step || state.ending !== ending) this.write({ ...state, step, ending })
    return beat
  }

  advance() {
    const state = this.state
    const chapter = CHAPTER_IDS[CHAPTER_IDS.indexOf(state.chapter) + 1] as ChapterId | undefined
    if (!chapter) {
      if (!state.ending || !canFinishMorning(state.step)) return 'blocked'
      if (!state.complete) this.write({ ...state, complete: true })
      return 'credits'
    }
    if ((state.chapter === 'keys' && state.keys.length !== 3) || (chapter === 'morning' && !state.ending))
      return 'blocked'
    if (this.isReplay) return state.chapter === 'finale' ? 'credits' : 'finish-replay'
    const furthest =
      CHAPTER_IDS.indexOf(chapter) > CHAPTER_IDS.indexOf(state.furthest) ? chapter : state.furthest
    this.write({ ...state, chapter, step: 0, furthest })
    return 'next'
  }

  replay(chapter: ChapterId) {
    if (CHAPTER_IDS.indexOf(chapter) > CHAPTER_IDS.indexOf(this.saved.furthest)) return false
    this.playback = {
      ...freshCheckpoint(),
      chapter,
      furthest: this.saved.furthest,
      keys: CHAPTER_IDS.indexOf(chapter) > CHAPTER_IDS.indexOf('keys') ? [0, 1, 2] : [],
      ending: chapter === 'morning' ? this.saved.ending : undefined,
    }
    return true
  }

  resumeStory() {
    this.playback = undefined
  }

  restart() {
    this.resumeStory()
    this.write(freshCheckpoint())
  }
}
