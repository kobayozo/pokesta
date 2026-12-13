import { useState } from 'react'
import { ColorGame } from './games/ColorGame.tsx'
import { EnglishGame } from './games/EnglishGame.tsx'
import { HiraganaGame } from './games/HiraganaGame.tsx'
import { NumberGame } from './games/NumberGame.tsx'
import { Mascot } from './Mascot.tsx'
import { prepareAudio } from './speech.ts'
import { readClears, type GameId } from './storage.ts'

const TILES: { id: GameId; label: string; mark: string; className: string }[] = [
  { id: 'color', label: 'いろ', mark: '🎨', className: 'tile iro' },
  { id: 'number', label: 'かず', mark: '🍎', className: 'tile kazu' },
  { id: 'hiragana', label: 'ひらがな', mark: 'あ', className: 'tile kana' },
  { id: 'english', label: 'えいご', mark: 'ABC', className: 'tile eigo' },
]

function Home({ onPick }: { onPick: (id: GameId) => void }) {
  const clears = readClears()
  return (
    <div className="home">
      <header className="brand">
        <Mascot mood="cheer" />
        <div>
          <h1>ポケスタ</h1>
          <p className="brand-en">Pocket Study</p>
        </div>
      </header>
      <div className="tiles">
        {TILES.map((tile) => (
          <button
            key={tile.id}
            type="button"
            className={tile.className}
            onClick={() => {
              void prepareAudio()
              onPick(tile.id)
            }}
          >
            <span className={tile.id === 'english' ? 'tile-mark en' : 'tile-mark'}>{tile.mark}</span>
            <span className="tile-label">{tile.label}</span>
            <span className="hoshi-box">
              <span className="hoshi">{clears[tile.id]}</span>
              <span className="hoshi-pile" aria-hidden="true">
                {Array.from({ length: clears[tile.id] }, (_, i) => (
                  <span key={i} className="star">★</span>
                ))}
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

function GameScreen({ id, onHome }: { id: GameId; onHome: () => void }) {
  if (id === 'color') return <ColorGame onHome={onHome} />
  if (id === 'number') return <NumberGame onHome={onHome} />
  if (id === 'hiragana') return <HiraganaGame onHome={onHome} />
  return <EnglishGame onHome={onHome} />
}

export default function App() {
  const [game, setGame] = useState<GameId | null>(null)
  return (
    <>
      <div className="rotate">
        <Mascot mood="wiggle" />
        <p>よこむきにしてね</p>
      </div>
      <div className="shell">{game === null ? <Home onPick={setGame} /> : <GameScreen id={game} onHome={() => setGame(null)} />}</div>
    </>
  )
}
