import type { RoundView } from '../Quiz.tsx'
import { Quiz } from '../Quiz.tsx'
import { ROUND_COUNT, buildAnswers, withDecoys } from '../round.ts'

const COLORS = [
  { id: 'aka', name: 'あか', hex: '#e53935', emoji: '🍎', thing: 'りんご' },
  { id: 'ao', name: 'あお', hex: '#1e88e5', emoji: '🚙', thing: 'くるま' },
  { id: 'ki', name: 'きいろ', hex: '#fdd835', emoji: '🍌', thing: 'ばなな' },
  { id: 'midori', name: 'みどり', hex: '#43a047', emoji: '🍀', thing: 'はっぱ' },
  { id: 'orenji', name: 'おれんじ', hex: '#fb8c00', emoji: '🍊', thing: 'みかん' },
  { id: 'murasaki', name: 'むらさき', hex: '#8e24aa', emoji: '🍇', thing: 'ぶどう' },
  { id: 'pink', name: 'ぴんく', hex: '#ec407a', emoji: '💗', thing: 'はーと' },
  { id: 'chairo', name: 'ちゃいろ', hex: '#8d6e63', emoji: '🐻', thing: 'くま' },
  { id: 'kuro', name: 'くろ', hex: '#212121', emoji: '🎱', thing: 'たま' },
  { id: 'shiro', name: 'しろ', hex: '#f5f5f5', emoji: '🥚', thing: 'たまご' },
]

type Color = (typeof COLORS)[number]
type Ask = 'swatch' | 'thing' | 'word'

function createColorRounds(): RoundView[] {
  return buildAnswers(COLORS, ROUND_COUNT, (item) => item.id).map((answer) => {
    const ask: Ask = (['swatch', 'thing', 'word'] as const)[Math.floor(Math.random() * 3)]
    const options = withDecoys(COLORS, answer, (item) => item.id)
    return {
      speak: answer.name,
      lang: 'ja-JP' as const,
      prompt: promptFor(ask, answer),
      answerId: answer.id,
      mascotColor: answer.hex,
      choices: options.map((item) => ({
        id: item.id,
        label: ask === 'thing' ? item.thing : item.name,
        node: nodeFor(ask, item),
      })),
    }
  })
}

function promptFor(ask: Ask, answer: Color) {
  if (ask === 'word') {
    return (
      <>
        <p className="hint">この いろは</p>
        <span className="swatch" style={{ background: answer.hex }} />
      </>
    )
  }
  if (ask === 'thing') {
    return (
      <>
        <p className="hint">{answer.name}の ものは</p>
        <p className="prompt-word">{answer.name}</p>
      </>
    )
  }
  return <p className="prompt-word">{answer.name}</p>
}

function nodeFor(ask: Ask, item: Color) {
  if (ask === 'thing') return <span className="pic">{item.emoji}</span>
  if (ask === 'word') return <span className="word-choice">{item.name}</span>
  return <span className="swatch" style={{ background: item.hex }} />
}

export function ColorGame({ onHome }: { onHome: () => void }) {
  return (
    <Quiz
      gameId="color"
      title="いろ"
      lang="ja-JP"
      needsSpeech={false}
      createRounds={createColorRounds}
      onHome={onHome}
    />
  )
}
