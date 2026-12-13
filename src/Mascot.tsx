const ART = {
  idle: 'mascot/idle.png',
  happy: 'mascot/happy.png',
  wiggle: 'mascot/wiggle.png',
  cheer: 'mascot/cheer.png',
} as const

type Mood = keyof typeof ART

export function Mascot({ mood = 'idle' }: { mood?: Mood }) {
  return (
    <span className={`mascot ${mood}`} aria-hidden="true">
      <img src={`${import.meta.env.BASE_URL}${ART[mood]}`} alt="" draggable={false} />
    </span>
  )
}
