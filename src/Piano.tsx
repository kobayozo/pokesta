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
  { id: 'do', name: 'ド', freq: 261.63, index: 0 },
  { id: 're', name: 'レ', freq: 293.66, index: 1 },
  { id: 'mi', name: 'ミ', freq: 329.63, index: 2 },
  { id: 'fa', name: 'ファ', freq: 349.23, index: 3 },
  { id: 'so', name: 'ソ', freq: 392, index: 4 },
  { id: 'la', name: 'ラ', freq: 440, index: 5 },
  { id: 'si', name: 'シ', freq: 493.88, index: 6 },
]

export function Piano({ active = null }: { active?: number | null }) {
  const edge = active == null ? null : EDGES[active]
  return (
    <span className="piano">
      <img src={`${import.meta.env.BASE_URL}piano.png`} alt="" draggable={false} />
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
