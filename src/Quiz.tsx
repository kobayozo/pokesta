import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Celebrate } from './Celebrate.tsx'
import { Mascot } from './Mascot.tsx'
import { BackHome } from './BackHome.tsx'
import { recordClear, type GameId, type Rank } from './storage.ts'
import { isSilent } from './settings.ts'
import { buzzQuestion, playSfx, playTone, speak, stopSpeech, vibrateOk, whenVoices, findVoice, type SpeakLang } from './speech.ts'

export type ChoiceView = {
  id: string
  label: string
  node: ReactNode
}

export type BoardApi = {
  answer: (id: string) => void
  shakeId: string | null
  popId: string | null
}

export type RoundView = {
  speak: string
  lang: SpeakLang
  prompt: ReactNode
  choices: ChoiceView[]
  answerId: string
  mascotColor?: string
  tone?: number
  choiceClass?: string
  board?: (api: BoardApi) => ReactNode
}

type Props = {
  gameId: GameId
  title: string
  lang: SpeakLang
  needsSpeech: boolean
  choiceClass?: string
  createRounds: (canSpeak: boolean) => RoundView[]
  onHome: () => void
}

function StarBurst() {
  return (
    <span className="stars" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <i key={i} style={{ ['--a' as string]: `${i * 45}deg` }} />
      ))}
    </span>
  )
}

export function Quiz({ gameId, title, lang, needsSpeech, choiceClass = '', createRounds, onHome }: Props) {
  const [ready, setReady] = useState(false)
  const [rounds, setRounds] = useState<RoundView[] | null>(null)
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<'ask' | 'done'>('ask')
  const [popId, setPopId] = useState<string | null>(null)
  const [shakeId, setShakeId] = useState<string | null>(null)
  const [nonce, setNonce] = useState(0)
  const canSpeakRef = useRef(true)
  const locked = useRef(false)
  const misses = useRef(0)
  const timer = useRef<number | null>(null)
  const [score, setScore] = useState<{ perfect: boolean; clears: number; title: Rank | null }>({
    perfect: false,
    clears: 0,
    title: null,
  })

  useEffect(() => {
    let cancel = false
    void (async () => {
      if (needsSpeech) await whenVoices()
      if (cancel) return
      const ok = needsSpeech ? findVoice(lang) : true
      canSpeakRef.current = ok
      setRounds(createRounds(ok && !isSilent()))
      setReady(true)
    })()
    return () => {
      cancel = true
    }
  }, [createRounds, lang, needsSpeech])

  useEffect(() => {
    if (!ready || !rounds || phase !== 'ask' || !isSilent()) return
    buzzQuestion()
  }, [ready, rounds, phase, index])

  useEffect(() => {
    if (!ready || !rounds || phase !== 'ask') {
      if (phase === 'done') stopSpeech()
      return
    }
    if (isSilent()) return
    speak(rounds[index].speak, rounds[index].lang)
    if (rounds[index].tone) playTone(rounds[index].tone)
  }, [ready, rounds, phase, index, nonce])

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    }
  }, [])

  function again() {
    if (timer.current !== null) window.clearTimeout(timer.current)
    locked.current = false
    misses.current = 0
    setPopId(null)
    setShakeId(null)
    setIndex(0)
    setRounds(createRounds(canSpeakRef.current && !isSilent()))
    setPhase('ask')
    setNonce((n) => n + 1)
  }

  function answer(id: string) {
    if (!rounds || phase !== 'ask' || locked.current) return
    const round = rounds[index]
    if (id !== round.answerId) {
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
    timer.current = window.setTimeout(() => {
      setPopId(null)
      locked.current = false
      if (index + 1 >= rounds.length) {
        setScore(recordClear(gameId, misses.current === 0))
        setPhase('done')
        playSfx('fanfare')
        return
      }
      setIndex(index + 1)
    }, 780)
  }

  if (!ready || !rounds) {
    return (
      <div className="stage">
        <p className="wait">ちょっと まってね</p>
      </div>
    )
  }

  if (phase === 'done') {
    return (
      <div className="stage">
        <Celebrate onAgain={again} onHome={onHome} perfect={score.perfect} clears={score.clears} title={score.title} />
      </div>
    )
  }

  const round = rounds[index]
  const mood = popId ? 'happy' : shakeId ? 'wiggle' : 'idle'
  const tint = popId && round.mascotColor ? round.mascotColor : undefined

  return (
    <div className="stage">
      <BackHome onHome={onHome} />
      <div className="play" data-round={index} data-total={rounds.length} data-game={title}>
        <section
          className="prompt"
          style={tint ? { background: `color-mix(in srgb, ${tint} 42%, white)` } : undefined}
        >
          <Mascot mood={mood} />
          <div className="prompt-body">{round.prompt}</div>
          <div className="dots" aria-hidden="true">
            {Array.from({ length: rounds.length }, (_, i) => (
              <span key={i} className={i < index ? 'dot on' : i === index ? 'dot now' : 'dot'} />
            ))}
          </div>
        </section>
        {round.board ? (
          <section className="choices board" key={round.answerId}>
            {round.board({ answer, shakeId, popId })}
          </section>
        ) : (
        <section className="choices" key={round.answerId}>
          {round.choices.map((choice) => {
            const pop = popId === choice.id
            const shake = shakeId === choice.id
            const face = round.choiceClass !== undefined ? round.choiceClass : choiceClass
            const className = ['choice', face, pop ? 'pop' : '', shake ? 'shake' : ''].filter(Boolean).join(' ')
            return (
              <button
                key={choice.id}
                type="button"
                className={className}
                data-correct={choice.id === round.answerId ? 'true' : 'false'}
                aria-label={choice.label}
                onClick={() => answer(choice.id)}
              >
                <span className="pop-face">{choice.node}</span>
                {pop ? <StarBurst /> : null}
              </button>
            )
          })}
        </section>
        )}
      </div>
    </div>
  )
}
