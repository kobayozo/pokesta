export type GameId = 'color' | 'number' | 'hiragana' | 'english' | 'situation'

const KEY = 'pocket-study-clears'

const EMPTY: Record<GameId, number> = {
  color: 0,
  number: 0,
  hiragana: 0,
  english: 0,
  situation: 0,
}

const MEDALS = [
  { at: 3, name: 'どう' },
  { at: 5, name: 'ぎん' },
  { at: 10, name: 'きん' },
  { at: 20, name: 'にじ' },
]

const RANKS = [
  { at: 0, name: 'ひよこ' },
  { at: 5, name: 'りす' },
  { at: 12, name: 'うさぎ' },
  { at: 25, name: 'らいおん' },
  { at: 40, name: 'おうさま' },
]

export function medalName(clears: number): string | null {
  let name: string | null = null
  for (const medal of MEDALS) if (clears >= medal.at) name = medal.name
  return name
}

export function freshMedal(clears: number): string | null {
  return MEDALS.find((medal) => medal.at === clears)?.name ?? null
}

export function rankProgress(total: number): { name: string; next: string | null; left: number } {
  let current = RANKS[0]
  let next: (typeof RANKS)[number] | undefined
  for (let i = 0; i < RANKS.length; i++) {
    if (total >= RANKS[i].at) {
      current = RANKS[i]
      next = RANKS[i + 1]
    }
  }
  return { name: current.name, next: next?.name ?? null, left: next ? next.at - total : 0 }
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
      situation: parsed.situation ?? 0,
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
