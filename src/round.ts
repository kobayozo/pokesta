export const ROUND_COUNT = 10

export function shuffle<T>(list: T[]): T[] {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const swap = copy[i]
    copy[i] = copy[j]
    copy[j] = swap
  }
  return copy
}

export function buildAnswers<T>(pool: T[], count: number, idOf: (item: T) => string): T[] {
  const answers: T[] = []
  let previous: string | null = null
  for (let i = 0; i < count; i++) {
    const choices = pool.filter((item) => idOf(item) !== previous)
    const answer = choices[Math.floor(Math.random() * choices.length)]
    answers.push(answer)
    previous = idOf(answer)
  }
  return answers
}

export function withDecoys<T>(pool: T[], answer: T, idOf: (item: T) => string, size = 3): T[] {
  const decoys = pool.filter((item) => idOf(item) !== idOf(answer))
  for (let i = decoys.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const swap = decoys[i]
    decoys[i] = decoys[j]
    decoys[j] = swap
  }
  const picked = decoys.slice(0, size - 1)
  const options = [answer, ...picked]
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const swap = options[i]
    options[i] = options[j]
    options[j] = swap
  }
  return options
}
