import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { BackHome } from '../BackHome.tsx'
import { Celebrate } from '../Celebrate.tsx'
import { Mascot } from '../Mascot.tsx'
import { ROUND_COUNT, buildAnswers, shuffle, withDecoys } from '../round.ts'
import { recordClear, type Rank } from '../storage.ts'
import { isSilent } from '../settings.ts'
import { buzzQuestion, playSfx, speak, stopSpeech, vibrateOk } from '../speech.ts'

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
  | { kind: 'count'; item: Num; emoji: string }
  | { kind: 'pick'; item: Num; emoji: string; options: Num[] }
  | { kind: 'group'; item: Num; emoji: string; options: Num[] }
  | { kind: 'digit'; item: Num; options: Num[] }
  | { kind: 'read'; item: Num; options: Num[] }
  | { kind: 'more'; emoji: string; left: number; right: number; answer: 'left' | 'same' | 'right' }
  | { kind: 'add'; a: number; b: number; answer: number; options: number[] }
  | { kind: 'sub'; a: number; b: number; answer: number; options: number[] }

const MARKS = ['🍎', '⭐', '🐟', '🌸', '🍊', '🍀']

const SPOKEN = ['ぜろ', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう', 'じゅう']

const KAI = ['', 'いっかい', 'にかい', 'さんかい', 'よんかい', 'ごかい', 'ろっかい', 'ななかい', 'はっかい', 'きゅうかい', 'じゅっかい']

function mathRound(kind: 'add' | 'sub', a: number, b: number): Round {
  const answer = kind === 'add' ? a + b : a - b
  const options = shuffle([answer, ...shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => n !== answer)).slice(0, 2)])
  if (kind === 'add') return { kind: 'add', a, b, answer, options }
  return { kind: 'sub', a, b, answer, options }
}

function allMath(kind: 'add' | 'sub'): Round[] {
  const rounds: Round[] = []
  if (kind === 'add') {
    for (let a = 1; a <= 5; a++) {
      for (let b = 1; b <= 5; b++) if (a + b <= 10) rounds.push(mathRound('add', a, b))
    }
  } else {
    for (let a = 2; a <= 10; a++) {
      for (let b = 1; b < a; b++) rounds.push(mathRound('sub', a, b))
    }
  }
  return rounds
}

function mark(): string {
  return MARKS[Math.floor(Math.random() * MARKS.length)]
}

function moreRound(): Round {
  const left = 1 + Math.floor(Math.random() * 5)
  const right = 1 + Math.floor(Math.random() * 5)
  const answer = left === right ? 'same' : left > right ? 'left' : 'right'
  return { kind: 'more', emoji: mark(), left, right, answer }
}

function spoken(round: Round): string {
  if (round.kind === 'add') return `${SPOKEN[round.a]}、たす、${SPOKEN[round.b]}`
  if (round.kind === 'sub') return `${SPOKEN[round.a]}、ひく、${SPOKEN[round.b]}`
  if (round.kind === 'more') return 'どっちがおおい'
  if (round.kind === 'pick') return 'なんこかな'
  if (round.kind === 'read') return 'このかずは'
  if (round.kind === 'group') return `このかずは、${round.item.name}`
  if (round.kind === 'digit') return `すうじはどれ、${round.item.name}`
  return `${KAI[round.item.count]}、おしてね`
}

function createRounds(): Round[] {
  const small = NUMBERS.filter((item) => item.count <= 6)
  const plain = buildAnswers(NUMBERS, ROUND_COUNT - 4, (item) => item.id).map((item): Round => {
    const roll = Math.random()
    const emoji = mark()
    if (item.count <= 5) {
      if (roll < 0.22) return { kind: 'count', item, emoji }
      if (roll < 0.44) return { kind: 'pick', item, emoji, options: withDecoys(small, item, (entry) => entry.id) }
      if (roll < 0.66) return { kind: 'group', item, emoji, options: withDecoys(small, item, (entry) => entry.id) }
      return moreRound()
    }
    const options = withDecoys(NUMBERS, item, (entry) => entry.id)
    return roll < 0.5 ? { kind: 'digit', item, options } : { kind: 'read', item, options }
  })
  return shuffle([...shuffle(allMath('add')).slice(0, 2), ...shuffle(allMath('sub')).slice(0, 2), ...plain])
}

function Marks({ count, emoji, className }: { count: number; emoji: string; className: string }) {
  return (
    <span className={className} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i}>{emoji}</span>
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
  const [score, setScore] = useState<{ perfect: boolean; clears: number; title: Rank | null }>({
    perfect: false,
    clears: 0,
    title: null,
  })
  const timer = useRef<number | null>(null)
  const round = rounds[index]

  useEffect(() => {
    if (phase !== 'ask' || !isSilent()) return
    buzzQuestion()
  }, [phase, index])

  useEffect(() => {
    if (phase !== 'ask') {
      stopSpeech()
      return
    }
    speak(spoken(round), 'ja-JP')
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
        setScore(recordClear('number', misses.current === 0))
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
    const correct =
      round.kind === 'add' || round.kind === 'sub' ? String(round.answer) : round.kind === 'more' ? round.answer : round.item.id
    if (id !== correct) {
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
        <Celebrate onAgain={again} onHome={onHome} perfect={score.perfect} clears={score.clears} title={score.title} />
      </div>
    )
  }

  let board: ReactNode
  if (round.kind === 'count') {
    board = (
      <button type="button" className={popId ? 'apple-tap pop' : 'apple-tap'} onClick={tapApple}>
        <span className="pop-face">
          <span className="big-apple">{round.emoji}</span>
          <span className="tap-hint">おして</span>
        </span>
      </button>
    )
  } else if (round.kind === 'more') {
    const sides = [
      { id: 'left', label: 'ひだり' },
      { id: 'same', label: 'おなじ' },
      { id: 'right', label: 'みぎ' },
    ]
    board = (
      <section className="choices">
        {sides.map((side) => {
          const pop = popId === side.id
          const shake = shakeId === side.id
          const className = ['choice', pop ? 'pop' : '', shake ? 'shake' : ''].filter(Boolean).join(' ')
          return (
            <button
              key={side.id}
              type="button"
              className={className}
              data-correct={side.id === round.answer ? 'true' : 'false'}
              aria-label={side.label}
              onClick={() => pick(side.id)}
            >
              <span className="pop-face">
                <span className="word-choice">{side.label}</span>
              </span>
              {pop ? <StarBits /> : null}
            </button>
          )
        })}
      </section>
    )
  } else if (round.kind === 'add' || round.kind === 'sub') {
    board = (
      <section className="choices">
        {round.options.map((option) => {
          const id = String(option)
          const pop = popId === id
          const shake = shakeId === id
          const className = ['choice', pop ? 'pop' : '', shake ? 'shake' : ''].filter(Boolean).join(' ')
          return (
            <button
              key={id}
              type="button"
              className={className}
              data-correct={option === round.answer ? 'true' : 'false'}
              aria-label={SPOKEN[option]}
              onClick={() => pick(id)}
            >
              <span className="pop-face">
                <span className="prompt-digit">{option}</span>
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
                  <Marks count={option.count} emoji={round.emoji} className="mini-apples" />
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
      <BackHome onHome={onHome} />
      <div
        className="play"
        data-round={index}
        data-total={rounds.length}
        data-need={round.kind === 'count' ? round.item.count : undefined}
        data-game="かず"
      >
        <section className="prompt">
          <Mascot mood={popId ? 'happy' : shakeId ? 'wiggle' : taps > 0 ? 'happy' : 'idle'} />
          {round.kind === 'add' || round.kind === 'sub' ? (
            <>
              <p className="hint">{round.kind === 'add' ? 'たしざん' : 'ひきざん'}</p>
              <p className="math-line">
                {round.a} {round.kind === 'add' ? '+' : '−'} {round.b}
              </p>
            </>
          ) : round.kind === 'group' || round.kind === 'read' ? (
            <>
              <p className="hint">この かずは</p>
              <p className="prompt-digit">{round.item.digit}</p>
            </>
          ) : round.kind === 'more' ? (
            <>
              <p className="hint">どっちが おおい</p>
              <div className="versus">
                <div className="pile">
                  <Marks count={round.left} emoji={round.emoji} className="prompt-apples" />
                  <span className="pile-name">ひだり</span>
                </div>
                <div className="pile">
                  <Marks count={round.right} emoji={round.emoji} className="prompt-apples" />
                  <span className="pile-name">みぎ</span>
                </div>
              </div>
            </>
          ) : round.kind === 'pick' ? (
            <>
              <p className="hint">なんこかな</p>
              <Marks count={round.item.count} emoji={round.emoji} className="prompt-apples" />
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
