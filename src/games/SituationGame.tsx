import type { RoundView } from '../Quiz.tsx'
import { Quiz } from '../Quiz.tsx'
import { ROUND_COUNT, buildAnswers, withDecoys } from '../round.ts'

const SCENES = [
  { id: 'hands', say: 'てが よごれた', choices: ['あらう', 'なめる', 'ふくだけ'] },
  { id: 'rain', say: 'あめが ふった', choices: ['かさを さす', 'そとであそぶ', 'ねころぶ'] },
  { id: 'road', say: 'みちを わたる', choices: ['みてから わたる', 'はしって わたる', 'めをとじる'] },
  { id: 'fall', say: 'ともだちが ころんだ', choices: ['おこして あげる', 'わらう', 'にげる'] },
  { id: 'sneeze', say: 'くしゃみ が でる', choices: ['ひじで おさえる', 'てを ふりまわす', 'ないたまま'] },
  { id: 'trash', say: 'ごみを もっている', choices: ['ごみばこへ', 'ポケットへ', 'みちへ すてる'] },
  { id: 'call', say: 'なまえを よばれた', choices: ['はい と いう', 'だまる', 'そっぽを むく'] },
  { id: 'hot', say: 'あつい ひに でる', choices: ['ぼうしを かぶる', 'ぼうしを すてる', 'はだしで はしる'] },
  { id: 'car', say: 'くるまが きた', choices: ['まつ', 'とびだす', 'めを とじる'] },
  { id: 'meal', say: 'ごはんを たべおえた', choices: ['ごちそうさま', 'だまって たつ', 'さらを なげる'] },
  { id: 'meet', say: 'あさ だれかと あった', choices: ['おはよう', 'おやすみ', 'さようなら'] },
  { id: 'borrow', say: 'おもちゃを かりた', choices: ['あとで かえす', 'かくす', 'こわす'] },
  { id: 'nose', say: 'はなみず が でた', choices: ['ティッシュで ふく', 'そでで ふく', 'ふりまわす'] },
  { id: 'sleepy', say: 'ねむくて たまらない', choices: ['はやく ねる', 'よふかしする', 'おおきな こえ'] },
  { id: 'share', say: 'おかしが ひとつ', choices: ['わけて たべる', 'ひとりで かくす', 'すてる'] },
  { id: 'thanks', say: 'なにか もらった', choices: ['ありがとう', 'だまって とる', 'なげる'] },
  { id: 'signal', say: 'あかしんごう だ', choices: ['まつ', 'はしる', 'めを とじる'] },
  { id: 'knee', say: 'ひざを すりむいた', choices: ['おとなに いう', 'かくす', 'わらう'] },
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
      speak: scene.say,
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
