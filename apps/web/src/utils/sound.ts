import type { HeroId } from '../components/FighterCharacter.vue'

let audioCtx: AudioContext | null = null
let noiseBuffer: AudioBuffer | null = null

const PENTATONIC_HZ = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext
    if (Ctx) audioCtx = new Ctx()
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    void audioCtx.resume()
  }
  return audioCtx
}

function playTone(
  freq: number,
  endFreq: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number,
  enabled: boolean,
) {
  if (!enabled) return
  const ctx = getContext()
  if (!ctx) return

  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(freq, now)
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration)

  gain.gain.setValueAtTime(0.001, now)
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + duration)
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer
  }
  const length = Math.floor(ctx.sampleRate * 0.5)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1
  }
  noiseBuffer = buffer
  return buffer
}

function playNoiseBurst(
  startFreq: number,
  endFreq: number,
  duration: number,
  filterType: BiquadFilterType,
  q: number,
  gainPeak: number,
  enabled: boolean,
) {
  if (!enabled) return
  const ctx = getContext()
  if (!ctx) return

  const now = ctx.currentTime
  const source = ctx.createBufferSource()
  source.buffer = getNoiseBuffer(ctx)

  const filter = ctx.createBiquadFilter()
  filter.type = filterType
  filter.Q.setValueAtTime(q, now)
  filter.frequency.setValueAtTime(startFreq, now)
  filter.frequency.exponentialRampToValueAtTime(Math.max(80, endFreq), now + duration)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.001, now)
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.002)
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration)

  source.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  source.start(now)
  source.stop(now + duration)
}

function playGunshotSfx(enabled: boolean, isFever: boolean, combo: number) {
  const jitter = 0.94 + ((combo % 5) * 0.03)
  playTone(
    (isFever ? 255 : 210) * jitter,
    42,
    0.055,
    'triangle',
    isFever ? 0.13 : 0.1,
    enabled,
  )
  playNoiseBurst(
    (isFever ? 2600 : 2200) * jitter,
    850,
    0.075,
    'bandpass',
    1.1,
    isFever ? 0.17 : 0.135,
    enabled,
  )
  playNoiseBurst(
    3400 * jitter,
    1800,
    0.024,
    'highpass',
    0.7,
    isFever ? 0.085 : 0.06,
    enabled,
  )
}

function playGunFinisherSfx(enabled: boolean, isFever: boolean) {
  playTone(isFever ? 290 : 230, 34, 0.13, 'sawtooth', isFever ? 0.13 : 0.1, enabled)
  playTone(isFever ? 175 : 145, 36, 0.14, 'triangle', isFever ? 0.15 : 0.12, enabled)
  playNoiseBurst(
    isFever ? 4600 : 3800,
    360,
    0.19,
    'lowpass',
    0.9,
    isFever ? 0.22 : 0.18,
    enabled,
  )
  setTimeout(() => {
    playNoiseBurst(4200, 2400, 0.04, 'bandpass', 2.4, isFever ? 0.08 : 0.055, enabled)
    if (isFever) {
      playTone(1380, 920, 0.065, 'sine', 0.06, enabled)
    }
  }, 65)
}

export function playHitSfx(
  enabled: boolean,
  isFever: boolean,
  combo = 0,
  heroId: HeroId = 'ronin',
) {
  if (heroId === 'gunslinger') {
    playGunshotSfx(enabled, isFever, combo)
    return
  }
  const note = PENTATONIC_HZ[combo % PENTATONIC_HZ.length] ?? 523.25
  const freq = isFever ? note * 1.25 : note * 0.85
  playTone(freq, freq * 0.65, 0.055, 'triangle', isFever ? 0.095 : 0.075, enabled)
}

export function playFinisherSfx(
  enabled: boolean,
  isFever: boolean,
  heroId: HeroId = 'ronin',
) {
  if (heroId === 'gunslinger') {
    playGunFinisherSfx(enabled, isFever)
    return
  }
  playTone(isFever ? 660 : 440, isFever ? 1320 : 880, 0.12, 'triangle', 0.13, enabled)
  setTimeout(() => {
    playTone(isFever ? 988 : 659, isFever ? 1568 : 1046, 0.11, 'sine', 0.1, enabled)
  }, 35)
}

export function playMissSfx(enabled: boolean) {
  playTone(165, 105, 0.09, 'sawtooth', 0.055, enabled)
}

export function playStageClearSfx(enabled: boolean) {
  const notes = [523.25, 659.25, 783.99, 1046.5]
  notes.forEach((n, idx) => {
    setTimeout(() => {
      playTone(n, n * 1.03, 0.15, 'triangle', 0.11, enabled)
    }, idx * 65)
  })
}
