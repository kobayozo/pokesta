import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Celebrate } from '../Celebrate.tsx'
import { Mascot } from '../Mascot.tsx'
import { ROUND_COUNT, buildAnswers, withDecoys } from '../round.ts'
import { addClear, readClears } from '../storage.ts'
import { playSfx, speak, stopSpeech, vibrateOk } from '../speech.ts'

const NUMBERS = [
  { id: '1', name: 'いち', digit: '1', count: 1 },
  { id: '2', name: 'に', digit: '2', count: 2 },
  { id: '3', name: 'さん', digit: '3', count: 3 },
  { id: '4', name: 'よん', digit: '4', count: 4 },
  { id: '5', name: 'ご', digit: '5', count: 5 },
  { id: '6', name: 'ろく', digit: '6', count: 6 },
  { id: '7', name: 'なな', digit: '7', count: 7 },
  { id: '8', name: 'はち', digit: '8', count: 8 },
  { id: '9', name: 'きゅう', digit: '9', count: 9 },
  { id: '10', name: 'じゅう', digit: '10', count: 10 },
]

type Num = (typeof NUMBERS)[number]

type Round =
  | { kind: 'count'; item: Num }
  | { kind: 'pick'; item: Num; options: Num[] }
  | { kind: 'group'; item: Num; options: Num[] }
  | { kind: 'digit'; item: Num; options: Num[] }
  | { kind: 'read'; item: Num; options: Num[] }

function createRounds(): Round[] {
  const small = NUMBERS.filter((item) => item.count <= 6)
  return buildAnswers(NUMBERS, ROUND_COUNT, (item) => item.id).map((item) => {
    const roll = Math.random()
    if (item.count <= 5) {
      if (roll < 0.34) return { kind: 'count', item }
      if (roll < 0.67) return { kind: 'pick', item, options: withDecoys(small, item, (entry) => entry.id) }
      return { kind: 'group', item, options: withDecoys(small, item, (entry) => entry.id) }
    }
    const options = withDecoys(NUMBERS, item, (entry) => entry.id)
    return roll < 0.5 ? { kind: 'digit', item, options } : { kind: 'read', item, options }
  })
}

function Apples({ count, className }: { count: number; className: string }) {
  return (
    <span className={className} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i}>🍎</span>
      ))}
    </span>
  )
}

export function NumberGame({ onHome }: { onHome: () => void }) {
  const [rounds, setRounds] = useState(createRounds)
  const [index, setIndex] = useState(0)
  const [taps, setTaps] = useState(0)
  const [phase, setPhase] = useState<'ask' | 'done'>('ask')
  const [popId, setPopId] = useState<string | null>(null)
  const [shakeId, setShakeId] = useState<string | null>(null)
  const [nonce, setNonce] = useState(0)
  const locked = useRef(false)
  const misses = useRef(0)
  const tapsRef = useRef(0)
  const [score, setScore] = useState({ perfect: false, clears: 0 })
  const timer = useRef<number | null>(null)
  const round = rounds[index]

  useEffect(() => {
    if (phase !== 'ask') {
      stopSpeech()
      return
    }
    speak(round.item.name, 'ja-JP')
  }, [phase, index, nonce, round])

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    }
  }, [])

  function again() {
    if (timer.current !== null) window.clearTimeout(timer.current)
    locked.current = false
    misses.current = 0
    tapsRef.current = 0
    setTaps(0)
    setPopId(null)
    setShakeId(null)
    setRounds(createRounds())
    setIndex(0)
    setPhase('ask')
    setNonce((n) => n + 1)
  }

  function finishRound() {
    timer.current = window.setTimeout(() => {
      tapsRef.current = 0
      setTaps(0)
      setPopId(null)
      locked.current = false
      if (index + 1 >= rounds.length) {
        addClear('number')
        setScore({ perfect: misses.current === 0, clears: readClears().number })
        setPhase('done')
        playSfx('fanfare')
        return
      }
      setIndex(index + 1)
    }, 640)
  }

  function tapApple() {
    if (locked.current || phase !== 'ask' || round.kind !== 'count') return
    tapsRef.current += 1
    const next = tapsRef.current
    setTaps(next)
    setPopId('apple')
    window.setTimeout(() => setPopId(null), 180)
    playSfx('correct')
    vibrateOk()
    if (next < round.item.count) return
    locked.current = true
    stopSpeech()
    finishRound()
  }

  function pick(id: string) {
    if (locked.current || phase !== 'ask' || round.kind === 'count') return
    if (id !== round.item.id) {
      misses.current += 1
      playSfx('wrong')
      setShakeId(null)
      requestAnimationFrame(() => setShakeId(id))
      setNonce((n) => n + 1)
      return
    }
    locked.current = true
    stopSpeech()
    playSfx('correct')
    vibrateOk()
    setPopId(id)
    setShakeId(null)
    finishRound()
  }

  if (phase === 'done') {
    return (
      <div className="stage">
        <Celebrate onAgain={again} onHome={onHome} perfect={score.perfect} clears={score.clears} />
      </div>
    )
  }

  let board: ReactNode
  if (round.kind === 'count') {
    board = (
      <button type="button" className={popId ? 'apple-tap pop' : 'apple-tap'} onClick={tapApple}>
        <span className="pop-face">
          <span className="big-apple">🍎</span>
          <span className="tap-hint">おして</span>
        </span>
      </button>
    )
  } else {
    board = (
      <section className="choices">
        {round.options.map((option) => {
          const pop = popId === option.id
          const shake = shakeId === option.id
          const className = ['choice', pop ? 'pop' : '', shake ? 'shake' : ''].filter(Boolean).join(' ')
          return (
            <button
              key={option.id}
              type="button"
              className={className}
              data-correct={option.id === round.item.id ? 'true' : 'false'}
              aria-label={option.name}
              onClick={() => pick(option.id)}
            >
              <span className="pop-face">
                {round.kind === 'group' ? (
                  <Apples count={option.count} className="mini-apples" />
                ) : round.kind === 'read' ? (
                  <span className="word-choice">{option.name}</span>
                ) : (
                  <span className="prompt-digit">{option.digit}</span>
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
      <div
        className="play"
        data-round={index}
        data-total={rounds.length}
        data-need={round.kind === 'count' ? round.item.count : undefined}
        data-game="かず"
      >
        <section className="prompt">
          <Mascot mood={popId ? 'happy' : shakeId ? 'wiggle' : taps > 0 ? 'happy' : 'idle'} />
          {round.kind === 'group' || round.kind === 'read' ? (
            <>
              <p className="hint">この かずは</p>
              <p className="prompt-digit">{round.item.digit}</p>
            </>
          ) : round.kind === 'pick' ? (
            <>
              <p className="hint">なんこかな</p>
              <Apples count={round.item.count} className="prompt-apples" />
            </>
          ) : round.kind === 'digit' ? (
            <>
              <p className="hint">すうじは どれ</p>
              <p className="prompt-word">{round.item.name}</p>
            </>
          ) : (
            <>
              <p className="prompt-word">{round.item.name}</p>
              <p className="prompt-digit">{round.item.digit}</p>
              <div className="slots" aria-hidden="true">
                {Array.from({ length: round.item.count }, (_, i) => (
                  <span key={i} className={i < taps ? 'slot filled' : 'slot'} />
                ))}
              </div>
            </>
          )}
          <div className="dots" aria-hidden="true">
            {Array.from({ length: rounds.length }, (_, i) => (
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
