export type GameId = 'color' | 'number' | 'hiragana' | 'english'

const KEY = 'pocket-study-clears'

const EMPTY: Record<GameId, number> = {
  color: 0,
  number: 0,
  hiragana: 0,
  english: 0,
}

export function readClears(): Record<GameId, number> {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...EMPTY }
    const parsed = JSON.parse(raw) as Partial<Record<GameId, number>>
    return {
      color: parsed.color ?? 0,
      number: parsed.number ?? 0,
      hiragana: parsed.hiragana ?? 0,
      english: parsed.english ?? 0,
    }
  } catch {
    return { ...EMPTY }
  }
}

export function addClear(id: GameId): void {
  const next = readClears()
  next[id] += 1
  localStorage.setItem(KEY, JSON.stringify(next))
}
