import { tr } from './i18n.ts'
import './input.css'

const gameKeys = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'KeyE',
  'Space',
  'ShiftLeft',
  'ShiftRight',
  'ControlLeft',
  'ControlRight',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
])

type Grip = { id: number; x: number; y: number }

function button(name: string, label: string, icon: string) {
  return `<button type="button" class="mg-${name}" aria-label="${label}">
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.5"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg>
  </button>`
}

export class Controls {
  yaw = 0
  pitch = 0
  forward = 0
  right = 0
  jump = false
  sprint = false
  crouch = false

  private active = false
  private locked = false
  private freeLook = false
  private touch = matchMedia('(pointer: coarse)').matches
  private keys = new Set<string>()
  private jumpQueued = false
  private action = false
  private drag: { x: number; y: number } | undefined
  private move: (Grip & { radius: number }) | undefined
  private look: Grip | undefined
  private jumpId: number | undefined
  private fireId: number | undefined
  private stickX = 0
  private stickY = 0
  private running = false
  private stick: HTMLElement
  private marker: HTMLElement
  private jumpButton: HTMLButtonElement
  private fireButton: HTMLButtonElement

  constructor(
    private canvas: HTMLCanvasElement,
    private ui: HTMLElement,
    onPause: () => void,
  ) {
    canvas.style.touchAction = 'none'
    ui.innerHTML = `
      <div class="mg-stick" aria-hidden="true"><i></i></div>
      <div class="mg-look" aria-hidden="true" hidden></div>
      ${button('jump', tr('Hopp', "Jump"), '<path d="M16 21V5m-9 9 9-9 9 9M6 27h20"/>')}
      ${button('fire', tr('Skyt', "Fire"), '<circle cx="16" cy="16" r="10"/><path d="M16 2v7m0 14v7M2 16h7m14 0h7"/><circle cx="16" cy="16" r="1"/>')}`
    this.stick = ui.querySelector('.mg-stick')!
    this.marker = ui.querySelector('.mg-look')!
    this.jumpButton = ui.querySelector('.mg-jump')!
    this.fireButton = ui.querySelector('.mg-fire')!

    const pause = () => {
      if (!this.active) return
      this.stop()
      onPause()
    }
    window.addEventListener('blur', pause)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pause()
    })
    document.addEventListener('pointerlockerror', () => {
      this.freeLook = this.active && !this.touch
    })
    document.addEventListener('pointerlockchange', () => {
      const lost = this.locked && document.pointerLockElement !== canvas
      this.locked = document.pointerLockElement === canvas
      this.drag = undefined
      if (lost) pause()
      if (this.locked && !this.active) document.exitPointerLock()
    })
    window.addEventListener('keydown', (e) => {
      if (!this.active || e.metaKey || e.altKey) return
      if (e.code === 'Escape') return pause()
      if (!gameKeys.has(e.code)) return
      e.preventDefault()
      if (e.repeat) return
      this.keys.add(e.code)
      if (e.code === 'Space') this.jumpQueued = true
      if (e.code === 'KeyE') this.action = true
    })
    window.addEventListener('keyup', (e) => this.keys.delete(e.code))
    canvas.addEventListener('mousedown', (e) => {
      if (!this.active || e.button !== 0) return
      e.preventDefault()
      if (document.pointerLockElement === canvas || this.freeLook) {
        this.action = true
      } else {
        this.drag = { x: e.clientX, y: e.clientY }
        void this.captureMouse()
      }
    })
    window.addEventListener('mouseup', () => {
      this.drag = undefined
    })
    window.addEventListener('mousemove', (e) => {
      if (!this.active) return
      if (document.pointerLockElement === canvas || this.freeLook) {
        this.turn(e.movementX, e.movementY, 0.0026)
      } else if (this.drag && e.buttons & 1) {
        this.turn(e.clientX - this.drag.x, e.clientY - this.drag.y, 0.004)
        this.drag = { x: e.clientX, y: e.clientY }
      }
    })
    for (const target of [canvas, ui]) {
      target.addEventListener('contextmenu', (e) => e.preventDefault())
      target.addEventListener(
        'touchstart',
        (e) => {
          if (!this.active) return
          e.preventDefault()
          this.touch = true
          ui.classList.add('mg-touch')
          // A new contact can reuse the ID of one lost to a system gesture.
          const added = Array.from(e.changedTouches)
          this.syncFingers(Array.from(e.touches).filter((t) => !added.some((a) => a.identifier === t.identifier)))
          for (const touch of added) this.press(touch)
        },
        { passive: false },
      )
    }
    for (const type of ['touchmove', 'touchend', 'touchcancel'] as const) {
      document.addEventListener(
        type,
        (e) => {
          if (this.active && this.touch) this.syncFingers(e.touches)
        },
        { passive: true, capture: true },
      )
    }
  }

  private async captureMouse() {
    try {
      if (!this.canvas.requestPointerLock) {
        this.freeLook = true
        return
      }
      await this.canvas.requestPointerLock()
    } catch {
      this.freeLook = true
    }
  }

  get isTouch() {
    return this.touch
  }

  start() {
    this.active = true
    this.ui.classList.toggle('mg-touch', this.touch)
    this.canvas.focus({ preventScroll: true })
    if (!this.touch) void this.captureMouse()
  }

  stop() {
    this.active = this.locked = this.freeLook = this.jumpQueued = this.action = false
    this.keys.clear()
    this.drag = undefined
    this.syncFingers([])
    this.update(0)
    this.ui.classList.remove('mg-touch')
    if (document.pointerLockElement === this.canvas) document.exitPointerLock()
  }

  consumeAction() {
    const fired = this.action
    this.action = false
    return fired
  }

  update(dt: number) {
    const key = (code: string) => Number(this.keys.has(code))
    const forward = key('KeyW') - key('KeyS') - this.stickY
    const right = key('KeyD') - key('KeyA') + this.stickX
    const length = Math.max(1, Math.hypot(forward, right))
    this.forward = forward / length
    this.right = right / length
    this.jump = this.jumpQueued || this.keys.has('Space') || this.jumpId !== undefined
    this.jumpQueued = false
    this.crouch = this.keys.has('ControlLeft') || this.keys.has('ControlRight')
    this.sprint = !this.crouch && (this.running || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight'))
    this.turn(key('ArrowRight') - key('ArrowLeft'), key('ArrowDown') - key('ArrowUp'), dt * 2)
  }

  private turn(dx: number, dy: number, sensitivity: number) {
    this.yaw -= dx * sensitivity
    this.pitch = Math.max(-1.49, Math.min(1.49, this.pitch - dy * sensitivity))
  }

  private press({ identifier: id, clientX: x, clientY: y, target }: Touch) {
    if (target === this.jumpButton) {
      this.jumpId = id
      this.jumpQueued = true
      this.jumpButton.classList.add('held')
    } else if (target === this.fireButton) {
      this.fireId = id
      this.action = true
      this.fireButton.classList.add('held')
    } else if (!this.move && x < innerWidth * 0.45 && y > innerHeight * 0.48) {
      this.move = { id, x, y, radius: this.stick.offsetWidth / 2 }
      this.stick.style.left = x + 'px'
      this.stick.style.top = y + 'px'
      this.stick.classList.add('held')
    } else if (!this.look) {
      this.look = { id, x, y }
      this.marker.hidden = false
      this.marker.style.left = x + 'px'
      this.marker.style.top = y + 'px'
    }
  }

  // Track real fingers, including when WebKit takes over a gesture and drops pointerup.
  private syncFingers(touches: ArrayLike<Touch>) {
    const fingers = Array.from(touches)
    if (this.move) {
      const { id, x, y, radius } = this.move
      const finger = fingers.find((t) => t.identifier === id)
      if (finger) {
        const dx = finger.clientX - x
        const dy = finger.clientY - y
        const length = Math.max(1, Math.hypot(dx, dy))
        const deflection = length / radius
        const strength = Math.min(1, Math.max(0, (deflection - 0.1) / 0.65))
        this.stickX = (dx / length) * strength
        this.stickY = (dy / length) * strength
        this.running = deflection >= (this.running ? 1 : 1.2)
        this.stick.classList.toggle('running', this.running)
        const scale = Math.min(1, (radius * 0.73) / length)
        this.stick.style.setProperty('--dx', dx * scale + 'px')
        this.stick.style.setProperty('--dy', dy * scale + 'px')
      } else {
        this.move = undefined
        this.running = false
        this.stickX = this.stickY = 0
        this.stick.classList.remove('held', 'running')
        this.stick.removeAttribute('style')
      }
    }
    if (this.look) {
      const { id, x, y } = this.look
      const finger = fingers.find((t) => t.identifier === id)
      if (finger) {
        this.turn(finger.clientX - x, finger.clientY - y, 0.008)
        this.look.x = finger.clientX
        this.look.y = finger.clientY
        this.marker.style.left = finger.clientX + 'px'
        this.marker.style.top = finger.clientY + 'px'
      } else {
        this.look = undefined
        this.marker.hidden = true
      }
    }
    if (this.jumpId !== undefined && !fingers.some((t) => t.identifier === this.jumpId)) {
      this.jumpId = undefined
      this.jumpButton.classList.remove('held')
    }
    if (this.fireId !== undefined && !fingers.some((t) => t.identifier === this.fireId)) {
      this.fireId = undefined
      this.fireButton.classList.remove('held')
    }
  }
}
