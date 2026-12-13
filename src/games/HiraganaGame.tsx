import type { RoundView } from '../Quiz.tsx'
import { Quiz } from '../Quiz.tsx'
import { buildAnswers, shuffle, withDecoys } from '../round.ts'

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

const KANJI = [
  { id: 'ichi', char: '一', say: 'いち' },
  { id: 'ni', char: '二', say: 'に' },
  { id: 'san', char: '三', say: 'さん' },
  { id: 'yon', char: '四', say: 'よん' },
  { id: 'go', char: '五', say: 'ご' },
  { id: 'roku', char: '六', say: 'ろく' },
  { id: 'nana', char: '七', say: 'なな' },
  { id: 'hachi', char: '八', say: 'はち' },
  { id: 'kyuu', char: '九', say: 'きゅう' },
  { id: 'juu', char: '十', say: 'じゅう' },
  { id: 'yama', char: '山', say: 'やま' },
  { id: 'kawa', char: '川', say: 'かわ' },
  { id: 'sora', char: '空', say: 'そら' },
  { id: 'ame', char: '雨', say: 'あめ' },
  { id: 'hana', char: '花', say: 'はな' },
  { id: 'inu', char: '犬', say: 'いぬ' },
  { id: 'mushi', char: '虫', say: 'むし' },
  { id: 'kuruma', char: '車', say: 'くるま' },
  { id: 'hito', char: '人', say: 'ひと' },
  { id: 'kuchi', char: '口', say: 'くち' },
  { id: 'me', char: '目', say: 'め' },
  { id: 'te', char: '手', say: 'て' },
  { id: 'ashi', char: '足', say: 'あし' },
  { id: 'ue', char: '上', say: 'うえ' },
  { id: 'shita', char: '下', say: 'した' },
  { id: 'naka', char: '中', say: 'なか' },
  { id: 'ookii', char: '大', say: 'おおきい' },
  { id: 'chiisai', char: '小', say: 'ちいさい' },
  { id: 'tsuki', char: '月', say: 'つき' },
  { id: 'hi', char: '日', say: 'ひ' },
  { id: 'mizu', char: '水', say: 'みず' },
  { id: 'ki', char: '木', say: 'き' },
  { id: 'tsuchi', char: '土', say: 'つち' },
  { id: 'ishi', char: '石', say: 'いし' },
  { id: 'mori', char: '森', say: 'もり' },
  { id: 'hayashi', char: '林', say: 'はやし' },
  { id: 'onna', char: '女', say: 'おんな' },
  { id: 'otoko', char: '男', say: 'おとこ' },
  { id: 'ko', char: '子', say: 'こ' },
  { id: 'hidari', char: '左', say: 'ひだり' },
  { id: 'migi', char: '右', say: 'みぎ' },
  { id: 'aka', char: '赤', say: 'あか' },
  { id: 'ao', char: '青', say: 'あお' },
  { id: 'shirokan', char: '白', say: 'しろ' },
  { id: 'hon', char: '本', say: 'ほん' },
  { id: 'na', char: '名', say: 'な' },
  { id: 'ten', char: '天', say: 'てん' },
  { id: 'ou', char: '王', say: 'おう' },
  { id: 'hairu', char: '入', say: 'はいる' },
  { id: 'deru', char: '出', say: 'でる' },
  { id: 'yasumu', char: '休', say: 'やすむ' },
  { id: 'miru', char: '見', say: 'みる' },
]

function kanaRounds(canSpeak: boolean): RoundView[] {
  return buildAnswers(LETTERS, 6, (item) => item.id).map((answer) => {
    const hear = canSpeak && Math.random() < 0.4
    const pair = !hear && Math.random() < 0.5
    const other = answer.script === 'hira' ? 'kata' : 'hira'
    const pool = hear || pair ? LETTERS.filter((item) => item.script === (pair ? other : answer.script)) : LETTERS
    const match = pair ? (pool.find((item) => item.say === answer.say) ?? answer) : answer
    const scriptName = (pair ? other : answer.script) === 'kata' ? 'カタカナ' : 'ひらがな'
    return {
      speak: answer.say,
      lang: 'ja-JP' as const,
      prompt: hear ? (
        <p className="hint">{scriptName}を きいて</p>
      ) : (
        <>
          <p className="hint">{pair ? 'おなじ よみ' : 'おなじ もじ'}</p>
          <p className="prompt-word">{answer.char}</p>
        </>
      ),
      answerId: match.id,
      choices: withDecoys(pool, match, (item) => item.id).map((item) => ({
        id: item.id,
        label: item.char,
        node: <span className="letter">{item.char}</span>,
      })),
    }
  })
}

function kanjiRounds(canSpeak: boolean): RoundView[] {
  return buildAnswers(KANJI, 4, (item) => item.id).map((answer) => {
    const hear = canSpeak && Math.random() < 0.5
    const options = withDecoys(KANJI, answer, (item) => item.id)
    if (hear) {
      return {
        speak: answer.say,
        lang: 'ja-JP' as const,
        choiceClass: 'plain',
        prompt: <p className="hint">かんじを きいて</p>,
        answerId: answer.id,
        choices: options.map((item) => ({
          id: item.id,
          label: item.char,
          node: <span className="kanji">{item.char}</span>,
        })),
      }
    }
    return {
      speak: 'このかんじは',
      lang: 'ja-JP' as const,
      choiceClass: 'plain',
      prompt: (
        <>
          <p className="hint">この かんじは</p>
          <p className="kanji">{answer.char}</p>
        </>
      ),
      answerId: answer.id,
      choices: options.map((item) => ({
        id: item.id,
        label: item.say,
        node: <span className="word-choice">{item.say}</span>,
      })),
    }
  })
}

function createHiraganaRounds(canSpeak: boolean): RoundView[] {
  return shuffle([...kanaRounds(canSpeak), ...kanjiRounds(canSpeak)])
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
