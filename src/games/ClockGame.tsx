import type { RoundView } from '../Quiz.tsx'
import { ClockFace } from '../ClockFace.tsx'
import { Quiz } from '../Quiz.tsx'
import { ROUND_COUNT, buildAnswers, shuffle } from '../round.ts'

const HOURS = ['', 'いちじ', 'にじ', 'さんじ', 'よじ', 'ごじ', 'ろくじ', 'しちじ', 'はちじ', 'くじ', 'じゅうじ', 'じゅういちじ', 'じゅうにじ']

const MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]

const MINUTE_SAY: Record<number, string> = {
  0: 'ちょうど',
  5: 'ごふん',
  10: 'じゅっぷん',
  15: 'じゅうごふん',
  20: 'にじゅっぷん',
  25: 'にじゅうごふん',
  30: 'さんじゅっぷん',
  35: 'さんじゅうごふん',
  40: 'よんじゅっぷん',
  45: 'よんじゅうごふん',
  50: 'ごじゅっぷん',
  55: 'ごじゅうごふん',
}

type Time = { id: string; hour: number; minute: number; say: string }

const TIMES: Time[] = []
for (let hour = 1; hour <= 12; hour++) {
  for (const minute of MINUTES) {
    TIMES.push({
      id: `${hour}-${minute}`,
      hour,
      minute,
      say: `${HOURS[hour]}、${MINUTE_SAY[minute]}`,
    })
  }
}

function options(time: Time): Time[] {
  const others = TIMES.filter((item) => item.hour === time.hour && item.minute !== time.minute)
  return shuffle([time, ...shuffle(others).slice(0, 2)])
}

function timeLabel(time: Time) {
  return (
    <span className="phrase time-phrase">
      {HOURS[time.hour]}
      <br />
      {MINUTE_SAY[time.minute]}
    </span>
  )
}

function createRounds(): RoundView[] {
  return buildAnswers(TIMES, ROUND_COUNT, (item) => item.id).map((item) => (Math.random() < 0.5 ? readClock(item) : pickClock(item)))
}

function readClock(item: Time): RoundView {
  return {
    speak: 'なんじなんぷんかな',
    lang: 'ja-JP',
    prompt: (
      <>
        <p className="hint">なんじ なんぷん？</p>
        <ClockFace hour={item.hour} minute={item.minute} />
      </>
    ),
    answerId: item.id,
    choices: options(item).map((choice) => ({
      id: choice.id,
      label: choice.say,
      node: timeLabel(choice),
    })),
  }
}

function pickClock(item: Time): RoundView {
  return {
    speak: item.say,
    lang: 'ja-JP',
    prompt: (
      <>
        <p className="hint">どの とけい？</p>
        {timeLabel(item)}
      </>
    ),
    answerId: item.id,
    choices: options(item).map((choice) => ({
      id: choice.id,
      label: choice.say,
      node: <ClockFace hour={choice.hour} minute={choice.minute} />,
    })),
  }
}

export function ClockGame({ onHome }: { onHome: () => void }) {
  return <Quiz gameId="clock" title="とけい" lang="ja-JP" needsSpeech={false} createRounds={createRounds} onHome={onHome} />
}
