const DAY_NAMES = ['にちようび', 'げつようび', 'かようび', 'すいようび', 'もくようび', 'きんようび', 'どようび']

export function CalendarTap({
  answer,
  lit = false,
  shakeCol = null,
  onPick,
}: {
  answer: number
  lit?: boolean
  shakeCol?: number | null
  onPick: (col: number) => void
}) {
  return (
    <span className="calendar calendar-tap">
      <img src={`${import.meta.env.BASE_URL}calendar.webp`} alt="" draggable={false} decoding="async" />
      {DAY_NAMES.map((name, col) => (
        <button
          key={name}
          type="button"
          className={shakeCol === col ? 'day-hit shake' : 'day-hit'}
          data-correct={col === answer ? 'true' : 'false'}
          aria-label={name}
          style={{ left: `${(col * 100) / 7}%` }}
          onClick={() => onPick(col)}
        />
      ))}
      {lit ? <i className="day-glow" style={{ left: `${(answer * 100) / 7}%` }} /> : null}
    </span>
  )
}

export function Calendar({ active = null }: { active?: number | null }) {
  return (
    <span className="calendar">
      <img src={`${import.meta.env.BASE_URL}calendar.webp`} alt="" draggable={false} decoding="async" />
      {active == null ? null : <i className="day-glow" style={{ left: `${(active * 100) / 7}%` }} />}
    </span>
  )
}
