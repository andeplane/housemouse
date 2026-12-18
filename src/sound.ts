type Cue =
  | 'jump'
  | 'land'
  | 'step'
  | 'climb'
  | 'collect'
  | 'win'
  | 'pickup'
  | 'fire'
  | 'stun'
  | 'hit'
  | 'click'
  | 'smash'
  | 'drainDive'
  | 'splash'
  | 'heat'

export class Sound {
  private audio?: { ctx: AudioContext; master: GainNode; noise: AudioBuffer }
  private muted = false
  private nextStep = 0
  private strings?: PeriodicWave
  private motor?: ReturnType<Sound['startMotor']>
  private airNoise?: AudioBuffer

  // Create or resume only during a gesture, including after an iOS interruption.
  start() {
    if (typeof window === 'undefined' || !window.AudioContext) return
    try {
      if (!this.audio || this.audio.ctx.state === 'closed') {
        const ctx = new window.AudioContext()
        const master = ctx.createGain()
        master.gain.value = this.muted ? 0 : 0.22
        master.connect(ctx.destination)
        const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.1), ctx.sampleRate)
        const data = noise.getChannelData(0)
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
        this.audio = { ctx, master, noise }
        this.strings = undefined
        this.motor = undefined
        this.airNoise = undefined
        this.nextStep = 0
      }
      const { ctx } = this.audio
      if (ctx.state !== 'running') void ctx.resume().catch(() => {})
    } catch {
      // Audio may be disabled by the browser. Gameplay remains available.
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted
    if (muted) this.stopVacuum()
    if (!this.audio) return
    const { master, ctx } = this.audio
    master.gain.setTargetAtTime(muted ? 0 : 0.22, ctx.currentTime, 0.008)
  }

  private startMotor(ctx: AudioContext, master: GainNode) {
    const volume = ctx.createGain()
    volume.gain.value = 0
    const panner = ctx.createStereoPanner?.()
    if (panner) volume.connect(panner).connect(master)
    else volume.connect(master)

    // A slightly detuned upper harmonic carries the whirr on phone speakers.
    const rotor = ctx.createOscillator()
    const whine = ctx.createOscillator()
    const upper = ctx.createGain()
    rotor.frequency.value = 148
    whine.frequency.value = 297
    upper.gain.value = 0.46
    rotor.connect(volume)
    whine.connect(upper).connect(volume)

    // A longer noise loop than the one-shot taps avoids a rhythmic buzz.
    if (!this.airNoise) {
      this.airNoise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 1.7), ctx.sampleRate)
      const samples = this.airNoise.getChannelData(0)
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    }
    const air = ctx.createBufferSource()
    air.buffer = this.airNoise
    air.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 1100
    filter.Q.value = 0.67
    air.connect(filter).connect(volume)
    rotor.start()
    whine.start()
    air.start()
    return { volume, panner, rotor, whine, air, filter, updateAt: 0, warnAt: ctx.currentTime + 0.25 }
  }

  // Distance in metres, pan in listener coordinates (-1 left to +1 right).
  vacuum(distance: number, pan: number) {
    if (this.muted || !this.audio || this.audio.ctx.state !== 'running') return
    const { ctx, master } = this.audio
    const now = ctx.currentTime
    const m = (this.motor ??= this.startMotor(ctx, master))
    if (now < m.updateAt) return
    m.updateAt = now + 1 / 36
    const d = Number.isFinite(distance) ? Math.max(0, distance) : Infinity
    const proximity = 1 / (1 + (d / 1.45) ** 2)
    const rpm = 148 + 19 * proximity + 2.1 * Math.sin(now * 4.3) + 0.9 * Math.sin(now * 13.8)
    m.rotor.frequency.setTargetAtTime(rpm, now, 0.045)
    m.whine.frequency.setTargetAtTime(rpm * 2.006, now, 0.045)
    m.filter.frequency.setTargetAtTime(820 + 1050 * proximity, now, 0.06)
    m.volume.gain.setTargetAtTime(0.19 * proximity, now, 0.065)
    m.panner?.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan || 0)), now, 0.035)

    if (d < 0.72 && now >= m.warnAt) {
      m.warnAt = now + 0.9 + d * 1.5
      const chirp = ctx.createOscillator()
      const envelope = ctx.createGain()
      chirp.frequency.setValueAtTime(860, now)
      chirp.frequency.exponentialRampToValueAtTime(1340, now + 0.087)
      envelope.gain.setValueAtTime(0, now)
      envelope.gain.linearRampToValueAtTime(0.7, now + 0.014)
      envelope.gain.exponentialRampToValueAtTime(0.001, now + 0.17)
      chirp.connect(envelope).connect(m.volume)
      chirp.start(now)
      chirp.stop(now + 0.18)
    }
  }

  stopVacuum() {
    if (!this.motor || !this.audio) return
    const m = this.motor
    this.motor = undefined
    const { ctx } = this.audio
    const now = ctx.currentTime
    m.volume.gain.setTargetAtTime(0, now, 0.008)
    if (ctx.state !== 'running') m.volume.disconnect()
    m.rotor.onended = () => {
      m.volume.disconnect()
      m.panner?.disconnect()
    }
    for (const voice of [m.rotor, m.whine, m.air]) voice.stop(now + 0.065)
  }

  // One band-limited voice per key keeps a fast glissando inexpensive. The
  // upper partials keep the low end audible on a small phone loudspeaker.
  piano(midi: number, delay = 0) {
    if (this.muted || !this.audio || this.audio.ctx.state !== 'running') return
    const { ctx, master } = this.audio
    const t = ctx.currentTime + delay
    const voice = ctx.createOscillator()
    this.strings ??= ctx.createPeriodicWave(
      new Float32Array(9),
      new Float32Array([0, 1, 0.63, 0.44, 0.34, 0.15, 0.09, 0.05, 0.035]),
    )
    voice.setPeriodicWave(this.strings)
    voice.frequency.value = 440 * 2 ** ((midi - 69) / 12)
    const amp = ctx.createGain()
    const volume = midi > 84 ? 0.2 : 0.35
    amp.gain.setValueAtTime(0, t)
    amp.gain.linearRampToValueAtTime(volume, t + 0.004)
    amp.gain.exponentialRampToValueAtTime(volume * 0.25, t + 0.091)
    amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.64)
    voice.connect(amp).connect(master)
    voice.start(t)
    voice.stop(t + 0.65)
  }

  play(event: Cue) {
    if (this.muted || !this.audio || this.audio.ctx.state !== 'running') return
    const { ctx, master, noise } = this.audio
    const now = ctx.currentTime
    const envelope = (
      source: AudioScheduledSourceNode,
      output: AudioNode,
      time: number,
      duration: number,
      volume: number,
    ) => {
      const amp = ctx.createGain()
      amp.gain.setValueAtTime(0, time)
      amp.gain.linearRampToValueAtTime(volume, time + 0.003)
      amp.gain.exponentialRampToValueAtTime(0.0001, time + duration)
      output.connect(amp).connect(master)
      source.start(time)
      source.stop(time + duration)
    }
    const tone = (from: number, to: number, duration: number, volume: number, delay = 0) => {
      const voice = ctx.createOscillator()
      voice.frequency.setValueAtTime(from, now + delay)
      voice.frequency.exponentialRampToValueAtTime(to, now + delay + duration)
      envelope(voice, voice, now + delay, duration, volume)
    }
    const tap = (hz: number, volume: number, delay = 0) => {
      const source = ctx.createBufferSource()
      source.buffer = noise
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = hz
      envelope(source, source.connect(filter), now + delay, 0.065, volume)
    }

    switch (event) {
      case 'step':
      case 'climb': {
        if (now < this.nextStep) return
        this.nextStep = now + 0.075
        const pitch = (event === 'step' ? 340 : 520) * (0.9 + Math.random() * 0.2)
        tone(pitch, pitch * 0.7, 0.054, 0.13)
        tap(pitch * 4, 0.12)
        break
      }
      case 'jump':
        tap(1300, 0.16)
        tone(365, 930, 0.19, 0.17)
        break
      case 'land':
        tone(264, 125, 0.12, 0.29)
        tap(920, 0.26, 0.022)
        break
      case 'drainDive':
        tap(1250, 0.2)
        tone(730, 320, 0.16, 0.24)
        tone(365, 635, 0.095, 0.16, 0.085)
        tone(300, 470, 0.13, 0.15, 0.19)
        break
      case 'splash':
        tap(950, 0.32)
        tap(2850, 0.31, 0.024)
        tap(4100, 0.2, 0.076)
        tone(230, 103, 0.18, 0.27)
        tone(550, 870, 0.075, 0.14, 0.092)
        tone(820, 1320, 0.078, 0.11, 0.15)
        break
      case 'heat':
        tap(3700, 0.3)
        tap(5600, 0.22, 0.027)
        tap(2800, 0.12, 0.075)
        tone(380, 760, 0.11, 0.19, 0.018)
        break
      case 'click':
        tap(2400, 0.23)
        tone(840, 530, 0.052, 0.17)
        break
      case 'fire':
        tap(1900, 0.35)
        tone(730, 104, 0.105, 0.62, 0.008)
        tone(395, 1080, 0.13, 0.17, 0.037)
        break
      case 'hit':
        tone(390, 125, 0.32, 0.38)
        tone(247, 110, 0.22, 0.25, 0.105)
        break
      case 'smash':
        tone(360, 118, 0.13, 0.58)
        tap(1240, 0.7)
        tap(4280, 0.65, 0.017)
        for (const [i, hz] of [1790, 2730, 1430, 3570, 2190, 3260, 2637].entries()) {
          const t = 0.01 + 0.011 * i * i
          tap(hz, 0.34 / (1 + 0.4 * i), t)
          tone(hz, hz * 0.996, 0.33, 0.22 / (1 + 0.38 * i), t)
        }
        break
      case 'stun':
        for (let i = 0; i < 3; i++) tone(1270 - i * 210, 610, 0.14, 0.24, i * 0.07)
        break
      case 'pickup':
      case 'collect':
      case 'win': {
        const notes =
          event === 'win'
            ? [523, 659, 784, 1047, 988, 784, 1047, 1568]
            : event === 'collect'
              ? [784, 1047, 1319]
              : [523, 784]
        notes.forEach((hz, i) => {
          const t = i * (event === 'win' ? 0.14 : 0.085)
          tap(3200, 0.14, t)
          tone(hz, hz, 0.78, 0.26, t)
          tone(hz * 2.71, hz * 2.71, 0.19, 0.053, t)
        })
      }
    }
  }
}
