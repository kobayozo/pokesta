import type { RoundView } from '../Quiz.tsx'
import { Quiz } from '../Quiz.tsx'
import { TracePad } from '../TracePad.tsx'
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
  { id: 'ichi', char: '一', yomi: 'いち', mean: 'ひとつ' },
  { id: 'ni', char: '二', yomi: 'に', mean: 'ふたつ' },
  { id: 'san', char: '三', yomi: 'さん', mean: 'みっつ' },
  { id: 'yon', char: '四', yomi: 'よん', mean: 'よっつ' },
  { id: 'go', char: '五', yomi: 'ご', mean: 'いつつ' },
  { id: 'roku', char: '六', yomi: 'ろく', mean: 'むっつ' },
  { id: 'nana', char: '七', yomi: 'なな', mean: 'ななつ' },
  { id: 'hachi', char: '八', yomi: 'はち', mean: 'やっつ' },
  { id: 'kyuu', char: '九', yomi: 'きゅう', mean: 'ここのつ' },
  { id: 'juu', char: '十', yomi: 'じゅう', mean: 'とお' },
  { id: 'yama', char: '山', yomi: 'やま', mean: 'たかい ところ' },
  { id: 'kawa', char: '川', yomi: 'かわ', mean: 'みずが ながれる' },
  { id: 'sora', char: '空', yomi: 'そら', mean: 'あおぞら' },
  { id: 'ame', char: '雨', yomi: 'あめ', mean: 'そらから ふる' },
  { id: 'hana', char: '花', yomi: 'はな', mean: 'はるに さく' },
  { id: 'inu', char: '犬', yomi: 'いぬ', mean: 'わんわん なく' },
  { id: 'mushi', char: '虫', yomi: 'むし', mean: 'ちいさな いきもの' },
  { id: 'kuruma', char: '車', yomi: 'くるま', mean: 'のって いく' },
  { id: 'hito', char: '人', yomi: 'ひと', mean: 'にんげん' },
  { id: 'kuchi', char: '口', yomi: 'くち', mean: 'たべる ところ' },
  { id: 'me', char: '目', yomi: 'め', mean: 'みる ところ' },
  { id: 'te', char: '手', yomi: 'て', mean: 'つかむ ところ' },
  { id: 'ashi', char: '足', yomi: 'あし', mean: 'あるく ところ' },
  { id: 'ue', char: '上', yomi: 'うえ', mean: 'うえの ほう' },
  { id: 'shita', char: '下', yomi: 'した', mean: 'したの ほう' },
  { id: 'naka', char: '中', yomi: 'なか', mean: 'まんなか' },
  { id: 'ookii', char: '大', yomi: 'おおきい', mean: 'おおきな もの' },
  { id: 'chiisai', char: '小', yomi: 'ちいさい', mean: 'ちいさな もの' },
  { id: 'tsuki', char: '月', yomi: 'つき', mean: 'よるに ひかる' },
  { id: 'hi', char: '日', yomi: 'ひ', mean: 'おひさま' },
  { id: 'mizu', char: '水', yomi: 'みず', mean: 'のむ もの' },
  { id: 'ki', char: '木', yomi: 'き', mean: 'はっぱが つく' },
  { id: 'tsuchi', char: '土', yomi: 'つち', mean: 'じめん' },
  { id: 'ishi', char: '石', yomi: 'いし', mean: 'かたい つぶ' },
  { id: 'mori', char: '森', yomi: 'もり', mean: 'きが いっぱい' },
  { id: 'hayashi', char: '林', yomi: 'はやし', mean: 'きが ならぶ' },
  { id: 'onna', char: '女', yomi: 'おんな', mean: 'おんなの ひと' },
  { id: 'otoko', char: '男', yomi: 'おとこ', mean: 'おとこの ひと' },
  { id: 'ko', char: '子', yomi: 'こ', mean: 'こどもの こと' },
  { id: 'hidari', char: '左', yomi: 'ひだり', mean: 'ひだりがわ' },
  { id: 'migi', char: '右', yomi: 'みぎ', mean: 'みぎがわ' },
  { id: 'aka', char: '赤', yomi: 'あか', mean: 'あかの いろ' },
  { id: 'ao', char: '青', yomi: 'あお', mean: 'あおの いろ' },
  { id: 'shirokan', char: '白', yomi: 'しろ', mean: 'しろの いろ' },
  { id: 'hon', char: '本', yomi: 'ほん', mean: 'よむ もの' },
  { id: 'na', char: '名', yomi: 'な', mean: 'なまえ' },
  { id: 'ten', char: '天', yomi: 'てん', mean: 'そらの うえ' },
  { id: 'ou', char: '王', yomi: 'おう', mean: 'おうさま' },
  { id: 'hairu', char: '入', yomi: 'はいる', mean: 'はいってくる' },
  { id: 'deru', char: '出', yomi: 'でる', mean: 'そとへ いく' },
  { id: 'yasumu', char: '休', yomi: 'やすむ', mean: 'やすむ こと' },
  { id: 'miru', char: '見', yomi: 'みる', mean: 'めで みる' },
]

function traceRound(answer: (typeof LETTERS)[number]): RoundView {
  return {
    speak: 'じゅんばんになぞって',
    lang: 'ja-JP',
    prompt: (
    <p className="hint">
      じゅんばんに
      <br />
      なぞって
    </p>
  ),
    answerId: answer.id,
    choices: [],
    board: (api) => (
      <TracePad
        char={answer.char}
        shake={api.shakeId === 'miss'}
        onDone={() => api.answer(answer.id)}
        onMiss={() => api.answer('miss')}
      />
    ),
  }
}

function kanaRounds(canSpeak: boolean): RoundView[] {
  return buildAnswers(LETTERS, 6, (item) => item.id).map((answer, index) => {
    if (index < 3) return traceRound(answer)
    const hear = canSpeak && Math.random() < 0.45
    const other = answer.script === 'hira' ? 'kata' : 'hira'
    const pool = LETTERS.filter((item) => item.script === (hear ? answer.script : other))
    const match = hear ? answer : (pool.find((item) => item.say === answer.say) ?? answer)
    const scriptName = (hear ? answer.script : other) === 'kata' ? 'カタカナ' : 'ひらがな'
    return {
      speak: hear ? answer.say : 'おなじよみ',
      lang: 'ja-JP' as const,
      prompt: hear ? (
        <p className="hint">{scriptName}を きいて</p>
      ) : (
        <>
          <p className="hint">おなじ よみ</p>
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

function kanjiRounds(): RoundView[] {
  return buildAnswers(KANJI, 4, (item) => item.id).map((answer) => {
    const options = withDecoys(KANJI, answer, (item) => item.id)
    return {
      speak: `このかんじは、${answer.mean.replaceAll(' ', '')}`,
      lang: 'ja-JP' as const,
      choiceClass: 'plain',
      prompt: (
        <>
          <p className="hint">この かんじは？</p>
          <p className="prompt-mean">{answer.mean}</p>
        </>
      ),
      answerId: answer.id,
      choices: options.map((item) => ({
        id: item.id,
        label: `${item.char}（${item.yomi}）`,
        node: (
          <span className="kanji-line">
            <span className="kanji">{item.char}</span>
            <span className="furi">（{item.yomi}）</span>
          </span>
        ),
      })),
    }
  })
}

function createHiraganaRounds(canSpeak: boolean): RoundView[] {
  return shuffle([...kanaRounds(canSpeak), ...kanjiRounds()])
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
