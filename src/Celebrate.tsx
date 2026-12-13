import { useEffect, useState } from 'react'
import { Mascot } from './Mascot.tsx'
import { TitleIcon } from './TitleIcon.tsx'
import { freshMedal, type Rank } from './storage.ts'

export function Celebrate({
  onAgain,
  onHome,
  perfect = false,
  clears = 0,
  title = null,
}: {
  onAgain: () => void
  onHome: () => void
  perfect?: boolean
  clears?: number
  title?: Rank | null
}) {
  const medal = freshMedal(clears)
  const niji = medal === 'にじメダル'
  return (
    <div className={niji ? 'done niji' : 'done'}>
      {title ? <TitleFanfare rank={title} /> : null}
      <div className="sky" aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => (
          <i
            key={i}
            style={{
              ['--a' as string]: `${i * (360 / 16)}deg`,
              ['--d' as string]: `${(i % 5) * 0.06}s`,
            }}
          />
        ))}
      </div>
      <Mascot mood="cheer" />
      <p className="yay">{perfect ? 'はなまる！' : 'よくできたね'}</p>
      {medal ? <p className={niji ? 'medal-line niji' : 'medal-line'}>{medal}！</p> : null}
      {perfect ? <p className="hint">ぜんもん せいかい</p> : null}
      <div className="done-actions">
        <button type="button" className="text-btn again" onClick={onAgain}>
          もういっかい
        </button>
        <button type="button" className="text-btn home-btn" onClick={onHome}>
          えらぶ
        </button>
      </div>
    </div>
  )
}

function TitleFanfare({ rank }: { rank: Rank }) {
  const [on, setOn] = useState(true)
  useEffect(() => {
    const timer = window.setTimeout(() => setOn(false), 3400)
    return () => window.clearTimeout(timer)
  }, [])
  if (!on) return null
  return (
    <button type="button" className="title-fanfare" onClick={() => setOn(false)}>
      <span className="rays" />
      <span className="fanfare-badge">
        <TitleIcon id={rank.id} />
      </span>
      <p className="cheer-word">おめでとう</p>
      <p className="medal-line">{rank.name}</p>
    </button>
  )
}
