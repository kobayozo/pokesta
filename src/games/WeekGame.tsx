import type { RoundView } from '../Quiz.tsx'
import { Calendar, CalendarTap } from '../Calendar.tsx'
import { Quiz } from '../Quiz.tsx'
import { ROUND_COUNT, buildAnswers, withDecoys } from '../round.ts'

const DAYS = [
  { id: 'sun', name: 'にちようび', col: 0 },
  { id: 'mon', name: 'げつようび', col: 1 },
  { id: 'tue', name: 'かようび', col: 2 },
  { id: 'wed', name: 'すいようび', col: 3 },
  { id: 'thu', name: 'もくようび', col: 4 },
  { id: 'fri', name: 'きんようび', col: 5 },
  { id: 'sat', name: 'どようび', col: 6 },
]

type Day = (typeof DAYS)[number]

function createRounds(): RoundView[] {
  return buildAnswers(DAYS, ROUND_COUNT, (item) => item.id).map((day) => (Math.random() < 0.5 ? named(day) : which(day)))
}

function named(day: Day): RoundView {
  const options = withDecoys(DAYS, day, (item) => item.id)
  return {
    speak: 'これはなんようびかな？',
    lang: 'ja-JP',
    prompt: (
      <>
        <p className="hint">
          これは
          <br />
          なんようびかな？
        </p>
        <Calendar active={day.col} />
      </>
    ),
    answerId: day.id,
    choices: options.map((item) => ({
      id: item.id,
      label: item.name,
      node: <span className="phrase">{item.name}</span>,
    })),
  }
}

function which(day: Day): RoundView {
  return {
    speak: day.name,
    lang: 'ja-JP',
    prompt: (
      <>
        <p className="hint">どの ひ？</p>
        <p className="prompt-word">{day.name}</p>
      </>
    ),
    answerId: day.id,
    choices: [],
    board: (api) => (
      <CalendarTap
        answer={day.col}
        lit={api.popId === day.id}
        shakeCol={DAYS.find((item) => item.id === api.shakeId)?.col ?? null}
        onPick={(col) => api.answer(DAYS[col].id)}
      />
    ),
  }
}

export function WeekGame({ onHome }: { onHome: () => void }) {
  return <Quiz gameId="week" title="カレンダー・ようび" lang="ja-JP" needsSpeech={false} createRounds={createRounds} onHome={onHome} />
}
