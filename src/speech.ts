import { isSilent } from './settings.ts'

export type SpeakLang = 'ja-JP' | 'en-US'

const SOUNDS = ['correct', 'wrong', 'fanfare'] as const
export type SoundName = (typeof SOUNDS)[number]

type NativeSpeech = {
  speak: (text: string, lang: string) => void
  stop: () => void
}

let ctx: AudioContext | null = null
let loading: Promise<void> | null = null
const buffers = new Map<SoundName, AudioBuffer>()
let ticket = 0

function nativeSpeech(): NativeSpeech | null {
  const bridge = (window as Window & { PocketSpeech?: NativeSpeech }).PocketSpeech
  if (!bridge || typeof bridge.speak !== 'function') return null
  return bridge
}

function onAndroid(): boolean {
  return /Android/i.test(navigator.userAgent)
}

export function prepareAudio(): Promise<void> {
  if (!ctx) ctx = new AudioContext()
  if (loading) return loading
  const context = ctx
  loading = (async () => {
    if (context.state === 'suspended') await context.resume()
    await Promise.all(
      SOUNDS.map(async (name) => {
        if (buffers.has(name)) return
        const response = await fetch(`${import.meta.env.BASE_URL}sfx/${name}.wav`)
        const raw = await response.arrayBuffer()
        buffers.set(name, await context.decodeAudioData(raw))
      }),
    )
  })()
  return loading
}

export function playSfx(name: SoundName): void {
  if (isSilent() && name === 'wrong') {
    if (typeof navigator.vibrate === 'function') navigator.vibrate([28, 50, 28])
    return
  }
  const buffer = buffers.get(name)
  if (!ctx || !buffer) return
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.connect(ctx.destination)
  source.start()
}

function matchingVoices(lang: SpeakLang): SpeechSynthesisVoice[] {
  const synth = window.speechSynthesis
  if (!synth) return []
  const prefix = lang.slice(0, 2).toLowerCase()
  return synth.getVoices().filter((voice) => voice.lang.toLowerCase().replace('_', '-').startsWith(prefix))
}

export function findVoice(lang: SpeakLang): boolean {
  if (nativeSpeech() || onAndroid()) return true
  return matchingVoices(lang).length > 0
}

export function whenVoices(): Promise<void> {
  if (nativeSpeech() || onAndroid()) return Promise.resolve()
  const synth = window.speechSynthesis
  if (!synth) return Promise.resolve()
  if (synth.getVoices().length > 0) return Promise.resolve()
  return new Promise((resolve) => {
    const finish = () => resolve()
    synth.addEventListener('voiceschanged', finish, { once: true })
    window.setTimeout(finish, 800)
  })
}

function pickVoice(lang: SpeakLang): SpeechSynthesisVoice | undefined {
  const voices = matchingVoices(lang)
  const offline = voices.filter((voice) => voice.localService)
  const pool = offline.length > 0 ? offline : voices
  return pool.find((voice) => /google/i.test(voice.name)) ?? pool[0]
}

const liveTones: OscillatorNode[] = []

export function stopTone(): void {
  for (const osc of liveTones) {
    try {
      osc.stop()
    } catch {
      /* already stopped */
    }
  }
  liveTones.length = 0
}

export function playTone(freq: number): void {
  if (isSilent()) return
  void (async () => {
    await prepareAudio()
    if (!ctx) return
    stopTone()
    const now = ctx.currentTime
    const master = ctx.createGain()
    master.gain.setValueAtTime(0.0001, now)
    master.gain.exponentialRampToValueAtTime(0.28, now + 0.03)
    master.gain.exponentialRampToValueAtTime(0.0001, now + 1.15)
    master.connect(ctx.destination)
    const partials = [1, 2, 3, 4]
    const levels = [1, 0.32, 0.14, 0.06]
    partials.forEach((harmonic, index) => {
      const osc = ctx!.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = freq * harmonic
      const gain = ctx!.createGain()
      gain.gain.value = levels[index]
      osc.connect(gain)
      gain.connect(master)
      osc.start(now)
      osc.stop(now + 1.25)
      liveTones.push(osc)
    })
  })()
}

export function stopSpeech(): void {
  ticket += 1
  stopTone()
  nativeSpeech()?.stop()
  window.speechSynthesis?.cancel()
}

export function speak(text: string, lang: SpeakLang): void {
  if (isSilent() || !text.trim()) return
  const mine = ++ticket
  const say = (attempt: number) => {
    if (mine !== ticket) return
    const bridge = nativeSpeech()
    if (bridge) {
      bridge.speak(text, lang)
      return
    }
    if (onAndroid() && attempt < 20) {
      window.setTimeout(() => say(attempt + 1), 80)
      return
    }
    const synth = window.speechSynthesis
    if (!synth) return
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang
    utterance.rate = 0.82
    utterance.pitch = 1.2
    const voice = pickVoice(lang)
    if (voice) utterance.voice = voice
    synth.cancel()
    synth.speak(utterance)
  }
  window.setTimeout(() => say(0), 30)
}

export function vibrateOk(): void {
  if (typeof navigator.vibrate === 'function') navigator.vibrate(30)
}

export function buzzQuestion(): void {
  if (!isSilent() || typeof navigator.vibrate !== 'function') return
  navigator.vibrate(18)
}
