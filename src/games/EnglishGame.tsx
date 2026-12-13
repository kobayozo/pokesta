import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { BackHome } from '../BackHome.tsx'
import { Celebrate } from '../Celebrate.tsx'
import { Mascot } from '../Mascot.tsx'
import { shuffle, withDecoys } from '../round.ts'
import { recordClear, type Rank } from '../storage.ts'
import { isSilent } from '../settings.ts'
import { buzzQuestion, playSfx, speak, stopSpeech, vibrateOk } from '../speech.ts'

const WORDS = [
  { id: 'apple', say: 'apple', ja: 'りんご', emoji: '🍎' },
  { id: 'dog', say: 'dog', ja: 'いぬ', emoji: '🐕' },
  { id: 'cat', say: 'cat', ja: 'ねこ', emoji: '🐈' },
  { id: 'ball', say: 'ball', ja: 'ぼーる', emoji: '⚽' },
  { id: 'book', say: 'book', ja: 'ほん', emoji: '📖' },
  { id: 'sun', say: 'sun', ja: 'たいよう', emoji: '☀️' },
  { id: 'fish', say: 'fish', ja: 'さかな', emoji: '🐟' },
  { id: 'bird', say: 'bird', ja: 'とり', emoji: '🐦' },
  { id: 'car', say: 'car', ja: 'くるま', emoji: '🚗' },
  { id: 'star', say: 'star', ja: 'ほし', emoji: '⭐' },
  { id: 'flower', say: 'flower', ja: 'はな', emoji: '🌸' },
  { id: 'milk', say: 'milk', ja: 'みるく', emoji: '🥛' },
  { id: 'moon', say: 'moon', ja: 'つき', emoji: '🌙' },
  { id: 'tree', say: 'tree', ja: 'き', emoji: '🌳' },
  { id: 'rain', say: 'rain', ja: 'あめ', emoji: '🌧️' },
  { id: 'hat', say: 'hat', ja: 'ぼうし', emoji: '👒' },
  { id: 'cup', say: 'cup', ja: 'コップ', emoji: '☕' },
  { id: 'bear', say: 'bear', ja: 'くま', emoji: '🐻' },
  { id: 'duck', say: 'duck', ja: 'あひる', emoji: '🦆' },
  { id: 'frog', say: 'frog', ja: 'かえる', emoji: '🐸' },
  { id: 'bus', say: 'bus', ja: 'バス', emoji: '🚌' },
  { id: 'egg', say: 'egg', ja: 'たまご', emoji: '🥚' },
  { id: 'cake', say: 'cake', ja: 'ケーキ', emoji: '🎂' },
  { id: 'house', say: 'house', ja: 'いえ', emoji: '🏠' },
  { id: 'shoe', say: 'shoe', ja: 'くつ', emoji: '👟' },
  { id: 'bed', say: 'bed', ja: 'ベッド', emoji: '🛏️' },
  { id: 'pig', say: 'pig', ja: 'ぶた', emoji: '🐷' },
]

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((letter) => ({ id: letter, say: letter }))

type Word = (typeof WORDS)[number]
type Letter = (typeof ALPHABET)[number]

type Step =
  | { kind: 'word'; word: Word; choices: Word[]; ask: 'picture' | 'spell' }
  | { kind: 'letter'; letter: Letter; choices: Letter[] }

function buildSteps(): Step[] {
  const silent = isSilent()
  const words = shuffle(WORDS)
    .slice(0, silent ? 10 : 5)
    .map((word) => ({
      kind: 'word' as const,
      word,
      choices: withDecoys(WORDS, word, (item) => item.id),
      ask: Math.random() < 0.5 ? ('picture' as const) : ('spell' as const),
    }))
  if (silent) return words
  const letters = shuffle(ALPHABET)
    .slice(0, 5)
    .map((letter) => ({
      kind: 'letter' as const,
      letter,
      choices: withDecoys(ALPHABET, letter, (item) => item.id),
    }))
  return shuffle([...words, ...letters])
}

export function EnglishGame({ onHome }: { onHome: () => void }) {
  const [steps, setSteps] = useState(buildSteps)
  const [index, setIndex] = useState(0)
  const [taught, setTaught] = useState(false)
  const [phase, setPhase] = useState<'ask' | 'done'>('ask')
  const [popId, setPopId] = useState<string | null>(null)
  const [shakeId, setShakeId] = useState<string | null>(null)
  const [nonce, setNonce] = useState(0)
  const locked = useRef(false)
  const misses = useRef(0)
  const timer = useRef<number | null>(null)
  const [score, setScore] = useState<{ perfect: boolean; clears: number; title: Rank | null }>({
    perfect: false,
    clears: 0,
    title: null,
  })
  const step = steps[index]

  useEffect(() => {
    if (phase !== 'ask' || !isSilent()) return
    buzzQuestion()
  }, [phase, index])

  useEffect(() => {
    if (phase !== 'ask') {
      stopSpeech()
      return
    }
    speak(step.kind === 'letter' ? step.letter.say : step.word.say, 'en-US')
  }, [phase, index, nonce, taught, step])

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    }
  }, [])

  function goNext() {
    timer.current = window.setTimeout(() => {
      setPopId(null)
      locked.current = false
      if (index + 1 >= steps.length) {
        setScore(recordClear('english', misses.current === 0))
        setPhase('done')
        playSfx('fanfare')
        return
      }
      setTaught(false)
      setIndex(index + 1)
    }, 700)
  }

  function again() {
    if (timer.current !== null) window.clearTimeout(timer.current)
    locked.current = false
    misses.current = 0
    setPopId(null)
    setShakeId(null)
    setSteps(buildSteps())
    setIndex(0)
    setTaught(false)
    setPhase('ask')
    setNonce((n) => n + 1)
  }

  function succeed(id: string) {
    if (locked.current) return
    locked.current = true
    stopSpeech()
    playSfx('correct')
    vibrateOk()
    setPopId(id)
    setShakeId(null)
    goNext()
  }

  function look() {
    if (locked.current || step.kind !== 'word' || taught) return
    setTaught(true)
  }

  function pick(id: string) {
    if (phase !== 'ask' || locked.current || (step.kind === 'word' && !taught)) return
    const answer = step.kind === 'letter' ? step.letter.id : step.word.id
    if (id !== answer) {
      misses.current += 1
      playSfx('wrong')
      setShakeId(null)
      requestAnimationFrame(() => setShakeId(id))
      setNonce((n) => n + 1)
      return
    }
    succeed(id)
  }

  if (phase === 'done') {
    return (
      <div className="stage">
        <Celebrate onAgain={again} onHome={onHome} perfect={score.perfect} clears={score.clears} title={score.title} />
      </div>
    )
  }

  let board: ReactNode
  if (step.kind === 'word' && !taught) {
    board = (
      <button type="button" className="picture-card" onClick={look}>
        <span className="pop-face">
          <span className="pic">{step.word.emoji}</span>
          <span className="en-word">{step.word.say}</span>
          <span className="ja-gloss">{step.word.ja}</span>
        </span>
      </button>
    )
  } else if (step.kind === 'letter') {
    board = (
      <section className="choices">
        {step.choices.map((choice) => {
          const pop = popId === choice.id
          const shake = shakeId === choice.id
          const className = ['choice', pop ? 'pop' : '', shake ? 'shake' : ''].filter(Boolean).join(' ')
          return (
            <button
              key={choice.id}
              type="button"
              className={className}
              data-correct={choice.id === step.letter.id ? 'true' : 'false'}
              aria-label={choice.say}
              onClick={() => pick(choice.id)}
            >
              <span className="pop-face">
                <span className="spell big-letter">{choice.say}</span>
              </span>
              {pop ? <StarBits /> : null}
            </button>
          )
        })}
      </section>
    )
  } else {
    board = (
      <section className="choices">
        {step.choices.map((choice) => {
          const pop = popId === choice.id
          const shake = shakeId === choice.id
          const className = ['choice', 'pic-choice', pop ? 'pop' : '', shake ? 'shake' : ''].filter(Boolean).join(' ')
          return (
            <button
              key={choice.id}
              type="button"
              className={className}
              data-correct={choice.id === step.word.id ? 'true' : 'false'}
              aria-label={choice.say}
              onClick={() => pick(choice.id)}
            >
              <span className="pop-face">
                {step.kind === 'word' && step.ask === 'spell' ? (
                  <span className="spell">{choice.say}</span>
                ) : (
                  <span className="pic">{choice.emoji}</span>
                )}
              </span>
              {pop ? <StarBits /> : null}
            </button>
          )
        })}
      </section>
    )
  }

  return (
    <div className="stage">
      <BackHome onHome={onHome} />
      <div className={step.kind === 'word' && !taught ? 'play teach' : 'play'} data-round={index} data-total={steps.length} data-game="えいご">
        <section className="prompt">
          <Mascot mood={popId ? 'happy' : shakeId ? 'wiggle' : 'idle'} />
          {step.kind === 'letter' ? (
            <p className="hint">アルファベットを きいて</p>
          ) : !taught ? (
            <>
              <p className="en-word">{step.word.say}</p>
              <p className="hint">みて おして</p>
            </>
          ) : step.ask === 'spell' ? (
            <>
              <p className="pic">{step.word.emoji}</p>
              <p className="ja-gloss">{step.word.ja}</p>
              <p className="hint">えいごは どれかな</p>
            </>
          ) : (
            <>
              <p className="en-word">{step.word.say}</p>
              <p className="hint">どれかな</p>
            </>
          )}
          <div className="dots" aria-hidden="true">
            {Array.from({ length: steps.length }, (_, i) => (
              <span key={i} className={i < index ? 'dot on' : i === index ? 'dot now' : 'dot'} />
            ))}
          </div>
        </section>
        {board}
      </div>
    </div>
  )
}

function StarBits() {
  return (
    <span className="stars" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <i key={i} style={{ ['--a' as string]: `${i * 45}deg` }} />
      ))}
    </span>
  )
}
