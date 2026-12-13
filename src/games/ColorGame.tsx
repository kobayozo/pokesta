import type { RoundView } from '../Quiz.tsx'
import { Piano, PianoTap, NOTES } from '../Piano.tsx'
import { Quiz } from '../Quiz.tsx'
import { ROUND_COUNT, buildAnswers, shuffle, withDecoys } from '../round.ts'
import { isSilent } from '../settings.ts'

const COLORS = [
  { id: 'aka', name: 'あか', hex: '#e53935', things: [{ name: 'りんご', emoji: '🍎' }, { name: 'いちご', emoji: '🍓' }, { name: 'ゆうびん', emoji: '📮' }] },
  { id: 'ao', name: 'あお', hex: '#1e88e5', things: [{ name: 'くるま', emoji: '🚙' }, { name: 'うみ', emoji: '🌊' }, { name: 'くじら', emoji: '🐳' }] },
  { id: 'ki', name: 'きいろ', hex: '#fdd835', things: [{ name: 'ばなな', emoji: '🍌' }, { name: 'ひよこ', emoji: '🐤' }, { name: 'ひまわり', emoji: '🌻' }] },
  { id: 'midori', name: 'みどり', hex: '#43a047', things: [{ name: 'はっぱ', emoji: '🍀' }, { name: 'かえる', emoji: '🐸' }, { name: 'きゅうり', emoji: '🥒' }] },
  { id: 'orenji', name: 'おれんじ', hex: '#fb8c00', things: [{ name: 'みかん', emoji: '🍊' }, { name: 'にんじん', emoji: '🥕' }, { name: 'かぼちゃ', emoji: '🎃' }] },
  { id: 'murasaki', name: 'むらさき', hex: '#8e24aa', things: [{ name: 'ぶどう', emoji: '🍇' }, { name: 'なす', emoji: '🍆' }] },
  { id: 'pink', name: 'ぴんく', hex: '#f6c6dc', things: [{ name: 'はーと', emoji: '💗' }, { name: 'ぶた', emoji: '🐷' }, { name: 'さくら', emoji: '🌸' }] },
  { id: 'chairo', name: 'ちゃいろ', hex: '#8d6e63', things: [{ name: 'くま', emoji: '🐻' }, { name: 'どんぐり', emoji: '🌰' }, { name: 'ちょこ', emoji: '🍫' }] },
  { id: 'kuro', name: 'くろ', hex: '#212121', things: [{ name: 'たま', emoji: '🎱' }, { name: 'こうもり', emoji: '🦇' }, { name: 'かさ', emoji: '☂️' }] },
  { id: 'shiro', name: 'しろ', hex: '#f5f5f5', things: [{ name: 'ゆき', emoji: '❄️' }, { name: 'うさぎ', emoji: '🐰' }] },
  { id: 'hai', name: 'はいいろ', hex: '#9e9e9e', things: [{ name: 'ぞう', emoji: '🐘' }, { name: 'コアラ', emoji: '🐨' }] },
  { id: 'mizu', name: 'みずいろ', hex: '#c8f4ff', things: [{ name: 'みず', emoji: '💧' }, { name: 'こおり', emoji: '🧊' }] },
]

type Color = (typeof COLORS)[number]
type Thing = Color['things'][number]
type Ask = 'swatch' | 'thing' | 'word' | 'paint'

function thingOf(color: Color): Thing {
  return color.things[Math.floor(Math.random() * color.things.length)]
}

function colorRounds(): RoundView[] {
  return buildAnswers(COLORS, ROUND_COUNT - 4, (item) => item.id).map((answer) => {
    const ask: Ask = (['swatch', 'thing', 'word', 'paint'] as const)[Math.floor(Math.random() * 4)]
    const options = withDecoys(COLORS, answer, (item) => item.id)
    const shown = new Map(options.map((item) => [item.id, thingOf(item)]))
    const focus = shown.get(answer.id) ?? answer.things[0]
    return {
      speak: questionSpeech(ask, answer, focus),
      lang: 'ja-JP' as const,
      prompt: promptFor(ask, answer, focus),
      answerId: answer.id,
      mascotColor: answer.hex,
      choices: options.map((item) => ({
        id: item.id,
        label: ask === 'thing' ? (shown.get(item.id)?.name ?? item.name) : item.name,
        node: nodeFor(ask, item, shown.get(item.id) ?? item.things[0]),
      })),
    }
  })
}

function questionSpeech(ask: Ask, answer: Color, thing: Thing): string {
  if (ask === 'word') return 'このいろは'
  if (ask === 'thing') return `${answer.name}のもの`
  if (ask === 'paint') return `なにいろ、${thing.name}`
  return answer.name
}

function promptFor(ask: Ask, answer: Color, thing: Thing) {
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
  if (ask === 'paint') {
    return (
      <>
        <p className="hint">なに いろ？</p>
        <p className="pic">{thing.emoji}</p>
        <p className="prompt-word">{thing.name}</p>
      </>
    )
  }
  return <p className="prompt-word">{answer.name}</p>
}

function noteRounds(): RoundView[] {
  return buildAnswers(NOTES, 4, (item) => item.id).map((note) => {
    const options = withDecoys(NOTES, note, (item) => item.id)
    const hear = !isSilent() && Math.random() < 0.5
    if (hear) {
      return {
        speak: 'このおとは',
        lang: 'ja-JP' as const,
        tone: note.freq,
        prompt: (
          <>
            <p className="hint">この おとは？</p>
            <Piano active={note.index} />
          </>
        ),
        answerId: note.id,
        choices: options.map((item) => ({
          id: item.id,
          label: item.name,
          node: <span className="word-choice">{item.name}</span>,
        })),
      }
    }
    return {
      speak: note.say,
      lang: 'ja-JP' as const,
      tone: note.freq,
      prompt: (
        <>
          <p className="hint">どの けんばん？</p>
          <p className="prompt-word">{note.name}</p>
        </>
      ),
      answerId: note.id,
      choices: [],
      board: (api) => (
        <PianoTap
          answer={note.index}
          lit={api.popId === note.id}
          shakeIndex={NOTES.findIndex((item) => item.id === api.shakeId)}
          onPick={(index) => api.answer(NOTES[index].id)}
        />
      ),
    }
  })
}

function createColorRounds(): RoundView[] {
  return shuffle([...colorRounds(), ...noteRounds()])
}

function nodeFor(ask: Ask, item: Color, thing: Thing) {
  if (ask === 'thing') return <span className="pic">{thing.emoji}</span>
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
