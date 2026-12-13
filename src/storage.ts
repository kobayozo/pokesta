export type GameId = 'color' | 'number' | 'hiragana' | 'english' | 'situation' | 'week' | 'clock'

const KEY = 'pocket-study-clears'
const HANAMARU_KEY = 'pocket-study-hanamaru'
const USERS_KEY = 'pocket-study-users'
const ACTIVE_KEY = 'pocket-study-user'

export type StudyUser = { id: string; name: string; face: number }

const NAME_LIMIT = 6

const EMPTY: Record<GameId, number> = {
  color: 0,
  number: 0,
  hiragana: 0,
  english: 0,
  situation: 0,
  week: 0,
  clock: 0,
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
  if (perfect) rememberHanamaru(id)
  const clears = readClears()
  return { perfect, clears: clears[id], title: crossedRank(before, totalClears(clears)) }
}

export type Hanamaru = { date: string; count: number }

export function readHanamaru(): Partial<Record<GameId, Hanamaru>> {
  return readAllHanamaru()[activeUser().id] ?? {}
}

export function hanamaruLabel(iso: string): string {
  const [, month, day] = iso.split('-')
  return `${Number(month)}がつ${Number(day)}にち`
}

function todayStamp(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

function asHanamaru(value: unknown): Hanamaru | null {
  if (typeof value === 'string') {
    const [year, month, day] = value.split('-')
    if (year && month && day) return { date: value, count: 1 }
    return null
  }
  if (!value || typeof value !== 'object') return null
  const mark = value as { date?: unknown; count?: unknown }
  if (typeof mark.date !== 'string' || typeof mark.count !== 'number' || mark.count < 1) return null
  return { date: mark.date, count: Math.floor(mark.count) }
}

function rememberHanamaru(id: GameId): void {
  const all = readAllHanamaru()
  const userId = activeUser().id
  const marks = all[userId] ?? {}
  const prev = marks[id]
  marks[id] = { date: todayStamp(), count: (prev?.count ?? 0) + 1 }
  all[userId] = marks
  localStorage.setItem(HANAMARU_KEY, JSON.stringify(all))
}

export function readClears(): Record<GameId, number> {
  return readAllClears()[activeUser().id] ?? { ...EMPTY }
}

export function addClear(id: GameId): void {
  const all = readAllClears()
  const userId = activeUser().id
  const next = all[userId] ?? { ...EMPTY }
  next[id] += 1
  all[userId] = next
  localStorage.setItem(KEY, JSON.stringify(all))
}

function normalize(parsed: Partial<Record<GameId, number>> | undefined): Record<GameId, number> {
  return {
    color: parsed?.color ?? 0,
    number: parsed?.number ?? 0,
    hiragana: parsed?.hiragana ?? 0,
    english: parsed?.english ?? 0,
    situation: parsed?.situation ?? 0,
    week: parsed?.week ?? 0,
    clock: parsed?.clock ?? 0,
  }
}

function isFlatClears(value: unknown): value is Partial<Record<GameId, number>> {
  return !!value && typeof value === 'object' && typeof (value as { color?: unknown }).color === 'number'
}

function isFlatHanamaru(value: unknown): value is Partial<Record<GameId, string>> {
  if (!value || typeof value !== 'object') return false
  const first = Object.values(value as object)[0]
  return first === undefined || typeof first === 'string'
}

let ready = false

function loadUsers(): StudyUser[] {
  try {
    const raw = JSON.parse(localStorage.getItem(USERS_KEY) || '[]') as StudyUser[]
    if (!Array.isArray(raw)) return []
    return raw.filter((user) => user && typeof user.id === 'string' && typeof user.name === 'string' && typeof user.face === 'number')
  } catch {
    return []
  }
}

function ensureUsers(): void {
  if (ready) return
  const existing = loadUsers()
  if (existing.length > 0) {
    const active = localStorage.getItem(ACTIVE_KEY)
    if (!active || !existing.some((user) => user.id === active)) localStorage.setItem(ACTIVE_KEY, existing[0].id)
    ready = true
    return
  }
  const user: StudyUser = { id: 'u1', name: 'わたし', face: 0 }
  let clears = { ...EMPTY }
  let marks: Partial<Record<GameId, string>> = {}
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null') as unknown
    if (isFlatClears(raw)) clears = normalize(raw)
  } catch {
    /* keep the empty record */
  }
  try {
    const raw = JSON.parse(localStorage.getItem(HANAMARU_KEY) || 'null') as unknown
    if (isFlatHanamaru(raw)) marks = raw
  } catch {
    /* keep the empty record */
  }
  localStorage.setItem(USERS_KEY, JSON.stringify([user]))
  localStorage.setItem(ACTIVE_KEY, user.id)
  localStorage.setItem(KEY, JSON.stringify({ [user.id]: clears }))
  localStorage.setItem(HANAMARU_KEY, JSON.stringify({ [user.id]: marks }))
  ready = true
}

function cleanName(name: string): string {
  const trimmed = [...name].slice(0, NAME_LIMIT).join('').trim()
  return trimmed || 'なまえ'
}

function readAllClears(): Record<string, Record<GameId, number>> {
  ensureUsers()
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}') as Record<string, Partial<Record<GameId, number>>>
    const all: Record<string, Record<GameId, number>> = {}
    for (const [id, value] of Object.entries(raw)) all[id] = normalize(value)
    return all
  } catch {
    return {}
  }
}

function readAllHanamaru(): Record<string, Partial<Record<GameId, Hanamaru>>> {
  ensureUsers()
  try {
    const raw = JSON.parse(localStorage.getItem(HANAMARU_KEY) || '{}') as Record<string, unknown>
    if (!raw || typeof raw !== 'object') return {}
    const all: Record<string, Partial<Record<GameId, Hanamaru>>> = {}
    for (const [userId, marks] of Object.entries(raw)) {
      if (!marks || typeof marks !== 'object') continue
      const next: Partial<Record<GameId, Hanamaru>> = {}
      for (const [gameId, value] of Object.entries(marks)) {
        const mark = asHanamaru(value)
        if (mark) next[gameId as GameId] = mark
      }
      all[userId] = next
    }
    return all
  } catch {
    return {}
  }
}

export function userTotal(id: string): number {
  return totalClears(readAllClears()[id] ?? { ...EMPTY })
}

export function readUsers(): StudyUser[] {
  ensureUsers()
  return loadUsers()
}

export function activeUser(): StudyUser {
  ensureUsers()
  const users = loadUsers()
  const id = localStorage.getItem(ACTIVE_KEY)
  return users.find((user) => user.id === id) ?? users[0]
}

export function selectUser(id: string): void {
  const users = readUsers()
  if (users.some((user) => user.id === id)) localStorage.setItem(ACTIVE_KEY, id)
}

export function addUser(name: string, face: number): StudyUser {
  const users = readUsers()
  const user: StudyUser = { id: `u${Date.now().toString(36)}`, name: cleanName(name), face }
  localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]))
  const clears = readAllClears()
  clears[user.id] = { ...EMPTY }
  localStorage.setItem(KEY, JSON.stringify(clears))
  const marks = readAllHanamaru()
  marks[user.id] = {}
  localStorage.setItem(HANAMARU_KEY, JSON.stringify(marks))
  localStorage.setItem(ACTIVE_KEY, user.id)
  return user
}

export function renameUser(id: string, name: string, face: number): void {
  const users = readUsers().map((user) => (user.id === id ? { ...user, name: cleanName(name), face } : user))
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export function removeUser(id: string): void {
  const users = readUsers()
  if (users.length < 2) return
  const next = users.filter((user) => user.id !== id)
  localStorage.setItem(USERS_KEY, JSON.stringify(next))
  const clears = readAllClears()
  delete clears[id]
  localStorage.setItem(KEY, JSON.stringify(clears))
  const marks = readAllHanamaru()
  delete marks[id]
  localStorage.setItem(HANAMARU_KEY, JSON.stringify(marks))
  if (localStorage.getItem(ACTIVE_KEY) === id) localStorage.setItem(ACTIVE_KEY, next[0].id)
}
