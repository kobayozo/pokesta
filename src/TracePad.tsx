import { useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { KANA_STROKES } from './kanaStrokes.ts'

const NEAR = 16

function apart(a: number[], b: number[]) {
  return Math.hypot(a[0] - b[0], a[1] - b[1])
}

function nearest(samples: number[][], x: number, y: number) {
  let best = Infinity
  let index = 0
  samples.forEach((point, i) => {
    const distance = Math.hypot(point[0] - x, point[1] - y)
    if (distance < best) {
      best = distance
      index = i
    }
  })
  return { distance: best, index }
}

export function TracePad({
  char,
  shake,
  onDone,
  onMiss,
}: {
  char: string
  shake: boolean
  onDone: () => void
  onMiss: () => void
}) {
  const strokes = KANA_STROKES[char]
  const [step, setStep] = useState(0)
  const drawing = useRef(false)
  const progress = useRef(0)
  const done = useRef(false)
  const svgRef = useRef<SVGSVGElement>(null)
  const inkRef = useRef<SVGPathElement>(null)
  const ink = useRef<number[][]>([])

  function paint() {
    const node = inkRef.current
    if (!node) return
    const points = ink.current
    node.setAttribute(
      'd',
      points.length ? `M${points.map((point) => `${point[0].toFixed(1)} ${point[1].toFixed(1)}`).join('L')}` : '',
    )
  }

  function locate(event: ReactPointerEvent) {
    const svg = svgRef.current
    if (!svg) return null
    const box = svg.getBoundingClientRect()
    if (!box.width || !box.height) return null
    return [((event.clientX - box.left) / box.width) * 109, ((event.clientY - box.top) / box.height) * 109]
  }

  function down(event: ReactPointerEvent<SVGSVGElement>) {
    if (done.current || step >= strokes.length) return
    const point = locate(event)
    if (!point) return
    const samples = strokes[step].samples
    const start = samples[0]
    const end = samples[samples.length - 1]
    const startD = apart(point, start)
    if (startD <= NEAR + 4) {
      drawing.current = true
      progress.current = 0
      ink.current = [point]
      paint()
      event.currentTarget.setPointerCapture(event.pointerId)
      return
    }
    const endD = apart(point, end)
    const otherStart = strokes.some((stroke, index) => index !== step && apart(point, stroke.samples[0]) <= NEAR + 2)
    if ((endD + 6 < startD && endD <= NEAR + 8) || otherStart) onMiss()
  }

  function move(event: ReactPointerEvent<SVGSVGElement>) {
    if (!drawing.current) return
    const point = locate(event)
    if (!point) return
    const samples = strokes[step].samples
    const hit = nearest(samples, point[0], point[1])
    if (hit.distance > NEAR + 4) return
    if (hit.index + 2 < progress.current) return
    progress.current = Math.max(progress.current, hit.index)
    ink.current.push(point)
    paint()
  }

  function up() {
    if (!drawing.current) return
    drawing.current = false
    const samples = strokes[step].samples
    const reached = progress.current >= samples.length - 2
    ink.current = []
    paint()
    if (!reached) return
    if (step + 1 >= strokes.length) {
      done.current = true
      onDone()
      return
    }
    setStep(step + 1)
  }

  return (
    <svg
      ref={svgRef}
      className={shake ? 'trace-pad shake' : 'trace-pad'}
      viewBox="0 0 109 109"
      data-samples={JSON.stringify(strokes.map((stroke) => stroke.samples))}
      aria-label={char}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      {strokes.map((stroke, index) => (
        <path
          key={stroke.d}
          d={stroke.d}
          className={index < step ? 'trace-done' : index === step ? 'trace-now' : 'trace-wait'}
        />
      ))}
      <path ref={inkRef} className="trace-ink" d="" />
      {strokes.map((stroke, index) => {
        const [x, y] = stroke.samples[0]
        const nx = Math.min(96, Math.max(10, x - 8))
        const ny = Math.min(104, Math.max(9, y - 2))
        return (
          <g key={index} opacity={index < step ? 0.35 : 1}>
            <circle className="trace-start" cx={x} cy={y} r={index === step ? 3.6 : 2.4} />
            <text className="trace-num" x={nx} y={ny}>
              {index + 1}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
