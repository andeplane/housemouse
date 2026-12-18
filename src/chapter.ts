import type { Group, Object3D, PerspectiveCamera } from 'three'
import type { Motor, Box, Ladder } from './movement.ts'
import type { Sound } from './sound.ts'
import type { Point } from './map.ts'

// Feet in house coordinates, then yaw and pitch in radians.
export type Spawn = readonly [number, number, number, number, number]
export type Ending = 'home' | 'song'
export type Stage = {
  root: Group // Parent owns visibility, lifetime and clearing.
  solids: Box[] // Append temporary surfaces during construction only.
  ladders: Ladder[]
  audio: Sound
  borrow: <T extends Object3D>(object: T) => T // Preserve model resources shared with the house.
}
export type Frame = {
  dt: number
  time: number
  step: number // Persistent, zero-based. Every step must work after reload.
  player: Motor
  camera: PerspectiveCamera
  action: boolean // E, click or touch action button
  jump: boolean
  forward: number
  right: number
  touch: boolean
  ending?: Ending
}
export type Beat = {
  hint: string // Persistent short objective in the current language.
  goal?: Point // Guide arrow. Prefer feet at a reachable interaction point.
  prompt?: string // Action button appears for this interaction.
  usedAction?: boolean // The chapter consumed the action, even if its prompt changed.
  message?: string // One-shot toast, omitted on subsequent frames.
  next?: number // Persist a new step. For chapter transitions use done.
  done?: boolean
  ending?: Ending
  warp?: Spawn // Reposition now, e.g. when arriving at the end of a ride.
  lock?: boolean // Skip normal motor integration next frame (e.g. riding).
  hideHands?: boolean
}
export type Chapter = {
  steps: number
  spawn: (step: number) => Spawn // Safe resume point at each step.
  update: (frame: Frame) => Beat
}
export type ChapterFactory = (stage: Stage) => Chapter
