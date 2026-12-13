import type { RankId } from './storage.ts'

const RIM: Record<RankId, [string, string, string]> = {
  hiyoko: ['#ffe28a', '#f0a202', '#8a5a00'],
  risu: ['#ffc49a', '#e06a2c', '#7a3010'],
  usagi: ['#ffd0dc', '#e45b86', '#7a2048'],
  lion: ['#ffe7a0', '#e2a100', '#6a3b00'],
  ou: ['#e6d4ff', '#7a45d6', '#2c1460'],
}

export function TitleIcon({ id }: { id: RankId }) {
  const [light, mid, deep] = RIM[id]
  const grad = `rim-${id}`
  const face = `face-${id}`
  return (
    <svg className="title-icon" viewBox="0 0 72 72" aria-hidden="true">
      <defs>
        <linearGradient id={grad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="0.45" stopColor={mid} />
          <stop offset="1" stopColor={deep} />
        </linearGradient>
        <radialGradient id={face} cx="38%" cy="32%" r="70%">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor={light} />
        </radialGradient>
      </defs>
      <path d="M22 46 L16 68 L30 58 Z" fill={deep} />
      <path d="M50 46 L56 68 L42 58 Z" fill={mid} />
      <circle cx="36" cy="32" r="26" fill={`url(#${grad})`} />
      <circle cx="36" cy="32" r="20" fill="#1c140c" />
      <circle cx="36" cy="32" r="17" fill={`url(#${face})`} />
      <Emblem id={id} />
      <path d="M24 20 a16 16 0 0 1 20-6" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.75" />
    </svg>
  )
}

function Emblem({ id }: { id: RankId }) {
  if (id === 'hiyoko') {
    return (
      <g fill="#8a5a00">
        <circle cx="36" cy="34" r="7" />
        <path d="M29 34 Q24 28 28 24" fill="none" stroke="#8a5a00" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M42 32 L50 34 L42 37 Z" fill="#e4572e" />
        <circle cx="33.5" cy="32" r="1.2" fill="#1c140c" />
      </g>
    )
  }
  if (id === 'risu') {
    return (
      <g fill="#7a3010">
        <path d="M28 40 Q18 28 28 18 Q34 28 32 40 Z" />
        <ellipse cx="40" cy="34" rx="8" ry="7" />
        <circle cx="44" cy="32" r="1.2" fill="#1c140c" />
        <path d="M46 36 Q52 40 48 44" fill="none" stroke="#7a3010" strokeWidth="2" strokeLinecap="round" />
      </g>
    )
  }
  if (id === 'usagi') {
    return (
      <g fill="#7a2048">
        <ellipse cx="30" cy="22" rx="4" ry="10" />
        <ellipse cx="42" cy="22" rx="4" ry="10" />
        <ellipse cx="30" cy="22" rx="2" ry="6" fill="#ffd0dc" />
        <ellipse cx="42" cy="22" rx="2" ry="6" fill="#ffd0dc" />
        <circle cx="36" cy="38" r="8" />
      </g>
    )
  }
  if (id === 'lion') {
    return (
      <g>
        {Array.from({ length: 10 }, (_, i) => (
          <path
            key={i}
            d="M36 32 L36 16"
            stroke="#e4572e"
            strokeWidth="3"
            strokeLinecap="round"
            transform={`rotate(${i * 36} 36 32)`}
          />
        ))}
        <circle cx="36" cy="32" r="7" fill="#f0a202" />
        <circle cx="33.5" cy="31" r="1" fill="#1c140c" />
        <circle cx="38.5" cy="31" r="1" fill="#1c140c" />
      </g>
    )
  }
  return (
    <g fill="#2c1460">
      <path d="M22 36 L26 20 L32 32 L36 16 L40 32 L46 20 L50 36 Z" />
      <rect x="24" y="36" width="24" height="6" rx="1" />
      <circle cx="36" cy="24" r="2.2" fill="#f0a202" />
    </g>
  )
}
