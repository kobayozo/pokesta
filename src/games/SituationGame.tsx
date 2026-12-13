import type { RoundView } from '../Quiz.tsx'
import { Quiz } from '../Quiz.tsx'
import { ROUND_COUNT, buildAnswers, withDecoys } from '../round.ts'

type Scene = { id: string; say: string; voice?: string; choices: string[] }

const SCENES: Scene[] = [
  { id: 'hands', say: 'てが よごれた', choices: ['あらう', 'なめる', 'ふくだけ'] },
  { id: 'rain', say: 'あめが ふった', choices: ['かさを さす', 'そとであそぶ', 'ねころぶ'] },
  { id: 'road', say: 'みちを わたる', choices: ['みてから わたる', 'はしって わたる', 'めをとじる'] },
  { id: 'fall', say: 'ともだちが ころんだ', choices: ['おこして あげる', 'わらう', 'にげる'] },
  { id: 'sneeze', say: 'くしゃみが でる', choices: ['ひじで おさえる', 'てを ふりまわす', 'ないたまま'] },
  { id: 'trash', say: 'ごみを もっている', choices: ['ごみばこへ', 'ポケットへ', 'みちへ すてる'] },
  { id: 'call', say: 'なまえを よばれた', choices: ['はいと いう', 'だまる', 'そっぽを むく'] },
  { id: 'hot', say: 'あつい ひに でる', choices: ['ぼうしを かぶる', 'ぼうしを すてる', 'はだしで はしる'] },
  { id: 'car', say: 'くるまが きた', choices: ['まつ', 'とびだす', 'めを とじる'] },
  { id: 'meal', say: 'ごはんを たべおえた', choices: ['ごちそうさま', 'だまって たつ', 'さらを なげる'] },
  { id: 'meet', say: 'あさ、だれかと あった', choices: ['おはよう', 'おやすみ', 'さようなら'] },
  { id: 'borrow', say: 'おもちゃを かりた', choices: ['あとで かえす', 'かくす', 'こわす'] },
  { id: 'nose', say: 'はなみずが でた', choices: ['ティッシュで ふく', 'そでで ふく', 'ふりまわす'] },
  { id: 'sleepy', say: 'ねむくて たまらない', choices: ['はやく ねる', 'よふかしする', 'おおきな こえ'] },
  { id: 'share', say: 'おかしが ひとつ', choices: ['わけて たべる', 'ひとりで かくす', 'すてる'] },
  { id: 'thanks', say: 'なにか もらった', choices: ['ありがとう', 'だまって とる', 'なげる'] },
  { id: 'signal', say: 'あかしんごうだ', choices: ['まつ', 'はしる', 'めを とじる'] },
  { id: 'knee', say: 'ひざを すりむいた', choices: ['おとなに いう', 'かくす', 'わらう'] },
  { id: 'shoe', say: 'くつが ぬげた', choices: ['はきなおす', 'ほうっておく', 'なげる'] },
  { id: 'knock', say: 'へやに はいる', voice: '部屋に入る', choices: ['ノックする', 'とびこむ', 'ドアを ける'] },
  { id: 'snack', say: 'おやつを たべるまえ', choices: ['てを あらう', 'そのまま たべる', 'ゆかに おく'] },
  { id: 'teeth', say: 'はを みがいた', choices: ['みずで ゆすぐ', 'ふくだけ', 'ねてしまう'] },
  { id: 'paper', say: 'かみくずが ある', choices: ['ごみばこへ', 'ポケットへ', 'ふきとばす'] },
  { id: 'cry', say: 'ともだちが ないている', choices: ['どうしたの', 'わらう', 'にげる'] },
  { id: 'slide', say: 'すべりだいの まえ', choices: ['じゅんばんを まつ', 'わりこむ', 'うしろから おす'] },
  { id: 'flower', say: 'はなが さいている', choices: ['みて たのしむ', 'つみとる', 'ふみつける'] },
  { id: 'dark', say: 'よるで くらい', voice: '夜で、暗い', choices: ['おとなと いる', 'ひとりで そとへ', 'めを とじる'] },
  { id: 'hotdrink', say: 'あつい のみもの', choices: ['ふいてから のむ', 'すぐ のむ', 'こぼす'] },
  { id: 'book', say: 'えほんを よんだ', choices: ['もとの ばしょへ', 'ちらかす', 'やぶる'] },
  { id: 'help', say: 'にもつを もっている', choices: ['てつだう', 'みてるだけ', 'にげる'] },
  { id: 'cough', say: 'せきが でる', choices: ['くちを おさえる', 'ひとに むける', 'おおきな こえ'] },
  { id: 'chair', say: 'いすに すわる', choices: ['ちゃんと すわる', 'ゆらゆらする', 'たつ'] },
  { id: 'green', say: 'あおしんごうだ', choices: ['みてから わたる', 'めを とじる', 'すわる'] },
  { id: 'pet', say: 'どうぶつが いる', choices: ['やさしく する', 'おいかける', 'おどかす'] },
  { id: 'puddle', say: 'みずたまりが ある', choices: ['よけて あるく', 'ふみこむ', 'ねころぶ'] },
  { id: 'toys', say: 'おもちゃを つかった', choices: ['かたづける', 'ちらかす', 'かくす'] },
]

function createRounds(): RoundView[] {
  return buildAnswers(SCENES, ROUND_COUNT, (item) => item.id).map((scene) => {
    const answer = scene.choices[0]
    const options = withDecoys(
      scene.choices.map((label, index) => ({ id: `${scene.id}-${index}`, label })),
      { id: `${scene.id}-0`, label: answer },
      (item) => item.id,
    )
    return {
      speak: (scene.voice ?? scene.say).replace(/\s+/g, ''),
      lang: 'ja-JP' as const,
      prompt: (
        <>
          <p className="hint">こんなとき どうする？</p>
          <p className="situation">{scene.say}</p>
        </>
      ),
      answerId: `${scene.id}-0`,
      choices: options.map((item) => ({
        id: item.id,
        label: item.label,
        node: <span className="phrase">{item.label}</span>,
      })),
    }
  })
}

export function SituationGame({ onHome }: { onHome: () => void }) {
  return (
    <Quiz
      gameId="situation"
      title="どうする"
      lang="ja-JP"
      needsSpeech={false}
      createRounds={createRounds}
      onHome={onHome}
    />
  )
}
