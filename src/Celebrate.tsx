import { Mascot } from './Mascot.tsx'
import { freshMedal } from './storage.ts'

export function Celebrate({
  onAgain,
  onHome,
  perfect = false,
  clears = 0,
}: {
  onAgain: () => void
  onHome: () => void
  perfect?: boolean
  clears?: number
}) {
  const medal = freshMedal(clears)
  return (
    <div className="done">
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
      {medal ? <p className="medal-line">{medal}メダル！</p> : null}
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
