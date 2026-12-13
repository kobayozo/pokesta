import type { RoundView } from '../Quiz.tsx'
import { Quiz } from '../Quiz.tsx'
import { ROUND_COUNT, buildAnswers, withDecoys } from '../round.ts'

const LETTERS = ['あ','い','う','え','お','か','き','く','け','こ','さ','し','す','せ','そ','た','ち','つ','て','と','な','に','ぬ','ね','の','は','ひ','ふ','へ','ほ','ま','み','む','め','も','や','ゆ','よ','ら','り','る','れ','ろ','わ','を','ん']

function createHiraganaRounds(canSpeak: boolean): RoundView[] {
  return buildAnswers(LETTERS, ROUND_COUNT, (item) => item).map((answer) => {
    const hear = canSpeak && Math.random() < 0.55
    return {
      speak: answer,
      lang: 'ja-JP' as const,
      prompt: hear ? (
        <p className="hint">きいて おして</p>
      ) : (
        <>
          <p className="hint">おなじ もじ</p>
          <p className="prompt-word">{answer}</p>
        </>
      ),
      answerId: answer,
      choices: withDecoys(LETTERS, answer, (item) => item).map((item) => ({
        id: item,
        label: item,
        node: <span className="letter">{item}</span>,
      })),
    }
  })
}

export function HiraganaGame({ onHome }: { onHome: () => void }) {
  return (
    <Quiz
      gameId="hiragana"
      title="ひらがな"
      lang="ja-JP"
      needsSpeech
      choiceClass="balloon"
      createRounds={createHiraganaRounds}
      onHome={onHome}
    />
  )
}
