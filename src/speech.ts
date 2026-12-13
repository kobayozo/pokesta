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
  return voices.find((voice) => /google/i.test(voice.name)) ?? voices[0]
}

export function stopSpeech(): void {
  ticket += 1
  nativeSpeech()?.stop()
  window.speechSynthesis?.cancel()
}

export function speak(text: string, lang: SpeakLang): void {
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
