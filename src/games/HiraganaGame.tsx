import type { RoundView } from '../Quiz.tsx'
import { Quiz } from '../Quiz.tsx'
import { ROUND_COUNT, buildAnswers, withDecoys } from '../round.ts'

const PAIRS = [
  ['あ', 'ア'], ['い', 'イ'], ['う', 'ウ'], ['え', 'エ'], ['お', 'オ'],
  ['か', 'カ'], ['き', 'キ'], ['く', 'ク'], ['け', 'ケ'], ['こ', 'コ'],
  ['さ', 'サ'], ['し', 'シ'], ['す', 'ス'], ['せ', 'セ'], ['そ', 'ソ'],
  ['た', 'タ'], ['ち', 'チ'], ['つ', 'ツ'], ['て', 'テ'], ['と', 'ト'],
  ['な', 'ナ'], ['に', 'ニ'], ['ぬ', 'ヌ'], ['ね', 'ネ'], ['の', 'ノ'],
  ['は', 'ハ'], ['ひ', 'ヒ'], ['ふ', 'フ'], ['へ', 'ヘ'], ['ほ', 'ホ'],
  ['ま', 'マ'], ['み', 'ミ'], ['む', 'ム'], ['め', 'メ'], ['も', 'モ'],
  ['や', 'ヤ'], ['ゆ', 'ユ'], ['よ', 'ヨ'],
  ['ら', 'ラ'], ['り', 'リ'], ['る', 'ル'], ['れ', 'レ'], ['ろ', 'ロ'],
  ['わ', 'ワ'], ['を', 'ヲ'], ['ん', 'ン'],
] as const

const LETTERS = PAIRS.flatMap(([hira, kata]) => [
  { id: hira, char: hira, say: hira, script: 'hira' as const },
  { id: kata, char: kata, say: hira, script: 'kata' as const },
])

function createHiraganaRounds(canSpeak: boolean): RoundView[] {
  return buildAnswers(LETTERS, ROUND_COUNT, (item) => item.id).map((answer) => {
    const hear = canSpeak && Math.random() < 0.5
    const pool = hear ? LETTERS.filter((item) => item.script === answer.script) : LETTERS
    const scriptName = answer.script === 'kata' ? 'カタカナ' : 'ひらがな'
    return {
      speak: answer.say,
      lang: 'ja-JP' as const,
      prompt: hear ? (
        <p className="hint">{scriptName}を きいて</p>
      ) : (
        <>
          <p className="hint">おなじ もじ</p>
          <p className="prompt-word">{answer.char}</p>
        </>
      ),
      answerId: answer.id,
      choices: withDecoys(pool, answer, (item) => item.id).map((item) => ({
        id: item.id,
        label: item.char,
        node: <span className="letter">{item.char}</span>,
      })),
    }
  })
}

export function HiraganaGame({ onHome }: { onHome: () => void }) {
  return (
    <Quiz
      gameId="hiragana"
      title="もじ"
      lang="ja-JP"
      needsSpeech
      choiceClass="balloon"
      createRounds={createHiraganaRounds}
      onHome={onHome}
    />
  )
}
