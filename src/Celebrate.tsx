import { Mascot } from './Mascot.tsx'

export function Celebrate({ onAgain, onHome }: { onAgain: () => void; onHome: () => void }) {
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
      <p className="yay">よくできたね</p>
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
