const ART = {
  idle: 'mascot/idle.webp',
  happy: 'mascot/happy.webp',
  wiggle: 'mascot/wiggle.webp',
  cheer: 'mascot/cheer.webp',
} as const

type Mood = keyof typeof ART

export function Mascot({ mood = 'idle' }: { mood?: Mood }) {
  return (
    <span className={`mascot ${mood}`} aria-hidden="true">
      <img src={`${import.meta.env.BASE_URL}${ART[mood]}`} alt="" draggable={false} decoding="async" />
    </span>
  )
}
