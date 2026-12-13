import { mkdirSync, writeFileSync } from 'node:fs'

const sampleRate = 22050

function writeWav(path, samples) {
  const dataSize = samples.length * 2
  const buffer = Buffer.alloc(44 + dataSize)
  buffer.write('RIFF', 0)
  buffer.writeUInt32LE(36 + dataSize, 4)
  buffer.write('WAVE', 8)
  buffer.write('fmt ', 12)
  buffer.writeUInt32LE(16, 16)
  buffer.writeUInt16LE(1, 20)
  buffer.writeUInt16LE(1, 22)
  buffer.writeUInt32LE(sampleRate, 24)
  buffer.writeUInt32LE(sampleRate * 2, 28)
  buffer.writeUInt16LE(2, 32)
  buffer.writeUInt16LE(16, 34)
  buffer.write('data', 36)
  buffer.writeUInt32LE(dataSize, 40)
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]))
    buffer.writeInt16LE(clamped < 0 ? Math.ceil(clamped * 32768) : Math.floor(clamped * 32767), 44 + i * 2)
  }
  writeFileSync(path, buffer)
}

function tone(samples, freq, startSec, durSec, amp) {
  const start = Math.floor(startSec * sampleRate)
  const count = Math.floor(durSec * sampleRate)
  const attack = Math.floor(0.012 * sampleRate)
  const release = Math.floor(0.05 * sampleRate)
  for (let i = 0; i < count; i++) {
    const index = start + i
    if (index >= samples.length) break
    let env = 1
    if (i < attack) env = i / attack
    else if (i > count - release) env = Math.max(0, (count - i) / release)
    samples[index] += Math.sin((2 * Math.PI * freq * i) / sampleRate) * amp * env
  }
}

mkdirSync(new URL('../public/sfx/', import.meta.url), { recursive: true })

const correct = new Float64Array(Math.floor(0.28 * sampleRate))
tone(correct, 523.25, 0, 0.12, 0.45)
tone(correct, 659.25, 0.1, 0.16, 0.4)

const wrong = new Float64Array(Math.floor(0.2 * sampleRate))
tone(wrong, 392, 0, 0.1, 0.26)
tone(wrong, 311.13, 0.08, 0.12, 0.2)

const fanfare = new Float64Array(Math.floor(0.48 * sampleRate))
tone(fanfare, 523.25, 0, 0.14, 0.34)
tone(fanfare, 659.25, 0.1, 0.14, 0.34)
tone(fanfare, 783.99, 0.2, 0.14, 0.34)
tone(fanfare, 1046.5, 0.3, 0.18, 0.3)

const dir = new URL('../public/sfx/', import.meta.url)
writeWav(new URL('correct.wav', dir), correct)
writeWav(new URL('wrong.wav', dir), wrong)
writeWav(new URL('fanfare.wav', dir), fanfare)
