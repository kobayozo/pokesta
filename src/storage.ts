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
  { at: 3, name: 'どうメダル' },
  { at: 5, name: 'ぎんメダル' },
  { at: 10, name: 'きんメダル' },
  { at: 20, name: 'にじメダル' },
]

export type RankId = 'hiyoko' | 'risu' | 'usagi' | 'lion' | 'ou'

export type Rank = { id: RankId; at: number; name: string }

export const RANKS: Rank[] = [
  { id: 'hiyoko', at: 0, name: 'ひよこ' },
  { id: 'risu', at: 5, name: 'りす' },
  { id: 'usagi', at: 12, name: 'うさぎ' },
  { id: 'lion', at: 25, name: 'らいおん' },
  { id: 'ou', at: 40, name: 'おうさま' },
]

export function medalName(clears: number): string | null {
  let name: string | null = null
  for (const medal of MEDALS) if (clears >= medal.at) name = medal.name
  return name
}

export function freshMedal(clears: number): string | null {
  return MEDALS.find((medal) => medal.at === clears)?.name ?? null
}

export function totalClears(clears: Record<GameId, number>): number {
  return Object.values(clears).reduce((sum, count) => sum + count, 0)
}

export function rankOf(total: number): Rank {
  let current = RANKS[0]
  for (const rank of RANKS) if (total >= rank.at) current = rank
  return current
}

export function crossedRank(before: number, after: number): Rank | null {
  const previous = rankOf(before)
  const next = rankOf(after)
  return next.at > previous.at ? next : null
}

export function rankProgress(total: number): { id: RankId; name: string; next: string | null; left: number } {
  const current = rankOf(total)
  const next = RANKS.find((rank) => rank.at > current.at) ?? null
  return { id: current.id, name: current.name, next: next?.name ?? null, left: next ? next.at - total : 0 }
}

export function recordClear(id: GameId, perfect: boolean): { perfect: boolean; clears: number; title: Rank | null } {
  const before = totalClears(readClears())
  addClear(id)
  const clears = readClears()
  return { perfect, clears: clears[id], title: crossedRank(before, totalClears(clears)) }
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
