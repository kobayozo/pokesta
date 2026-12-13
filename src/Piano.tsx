const EDGES: [number, number][] = [
  [66, 233],
  [237, 400],
  [404, 566],
  [572, 733],
  [738, 900],
  [905, 1066],
  [1070, 1231],
]
const ORIGIN = 66
const SPAN = 1231 - 66

export const NOTES = [
  { id: 'do', name: 'ド', say: 'ド', freq: 261.63, index: 0 },
  { id: 're', name: 'レ', say: 'レ', freq: 293.66, index: 1 },
  { id: 'mi', name: 'ミ', say: 'ミ', freq: 329.63, index: 2 },
  { id: 'fa', name: 'ファ', say: 'ファ', freq: 349.23, index: 3 },
  { id: 'so', name: 'ソ', say: 'ソ', freq: 392, index: 4 },
  { id: 'la', name: 'ラ', say: 'ラ', freq: 440, index: 5 },
  { id: 'si', name: 'シ', say: 'シ', freq: 493.88, index: 6 },
]

export function PianoTap({
  answer,
  lit = false,
  shakeIndex = null,
  onPick,
}: {
  answer: number
  lit?: boolean
  shakeIndex?: number | null
  onPick: (index: number) => void
}) {
  const edge = EDGES[answer]
  return (
    <span className="piano piano-tap">
      <img src={`${import.meta.env.BASE_URL}piano.webp`} alt="" draggable={false} decoding="async" />
      {EDGES.map((key, index) => (
        <button
          key={index}
          type="button"
          className={shakeIndex === index ? 'key-hit shake' : 'key-hit'}
          data-correct={index === answer ? 'true' : 'false'}
          aria-label={NOTES[index].name}
          style={{
            left: `${((key[0] - ORIGIN) / SPAN) * 100}%`,
            width: `${((key[1] - key[0]) / SPAN) * 100}%`,
          }}
          onClick={() => onPick(index)}
        />
      ))}
      {lit && edge ? (
        <i
          className="key-glow"
          style={{
            left: `${((edge[0] - ORIGIN) / SPAN) * 100}%`,
            width: `${((edge[1] - edge[0]) / SPAN) * 100}%`,
          }}
        />
      ) : null}
    </span>
  )
}

export function Piano({ active = null }: { active?: number | null }) {
  const edge = active == null ? null : EDGES[active]
  return (
    <span className="piano">
      <img src={`${import.meta.env.BASE_URL}piano.webp`} alt="" draggable={false} decoding="async" />
      {edge ? (
        <i
          className="key-glow"
          style={{
            left: `${((edge[0] - ORIGIN) / SPAN) * 100}%`,
            width: `${((edge[1] - edge[0]) / SPAN) * 100}%`,
          }}
        />
      ) : null}
    </span>
  )
}
