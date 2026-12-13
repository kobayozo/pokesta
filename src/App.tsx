import { useState } from 'react'
import { ColorGame } from './games/ColorGame.tsx'
import { EnglishGame } from './games/EnglishGame.tsx'
import { HiraganaGame } from './games/HiraganaGame.tsx'
import { NumberGame } from './games/NumberGame.tsx'
import { SituationGame } from './games/SituationGame.tsx'
import { Mascot } from './Mascot.tsx'
import { prepareAudio } from './speech.ts'
import { TitleIcon } from './TitleIcon.tsx'
import { medalName, RANKS, rankProgress, readClears, type GameId } from './storage.ts'

const TILES: { id: GameId; label: string; mark: string; className: string; markClass: string; labelClass: string }[] = [
  { id: 'color', label: 'いろ・おと', mark: '🎨', className: 'tile iro', markClass: 'tile-mark', labelClass: 'tile-label long' },
  { id: 'number', label: 'かず', mark: '🍎', className: 'tile kazu', markClass: 'tile-mark', labelClass: 'tile-label' },
  { id: 'hiragana', label: 'もじ', mark: 'あ/ア/小', className: 'tile kana', markClass: 'tile-mark kana-set', labelClass: 'tile-label' },
  { id: 'english', label: 'えいご', mark: 'ABC', className: 'tile eigo', markClass: 'tile-mark en', labelClass: 'tile-label' },
  { id: 'situation', label: 'どうする', mark: '？', className: 'tile kurashi', markClass: 'tile-mark', labelClass: 'tile-label' },
]

function Home({ onPick }: { onPick: (id: GameId) => void }) {
  const clears = readClears()
  const total = TILES.reduce((sum, tile) => sum + clears[tile.id], 0)
  const rank = rankProgress(total)
  return (
    <div className="home">
      <div className="titles" aria-label="しょうごう">
        {RANKS.filter((item) => total >= item.at).map((item) => (
          <span key={item.id} className={item.id === rank.id ? 'title-pin now' : 'title-pin'}>
            <TitleIcon id={item.id} />
          </span>
        ))}
      </div>
      <header className="brand">
        <Mascot mood="cheer" />
        <div>
          <h1>ポケスタ</h1>
          <p className="brand-en">Pocket Study</p>
          <p className="rank">{rank.next ? `${rank.name}　${rank.next}まで あと${rank.left}` : rank.name}</p>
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
            <span className={tile.markClass}>{tile.mark}</span>
            <span className={tile.labelClass}>{tile.label}</span>
            <span className="hoshi-box">
              <span className="hoshi">{clears[tile.id]}</span>
              {medalName(clears[tile.id]) ? <span className="medal">{medalName(clears[tile.id])}</span> : null}
              <span className="hoshi-pile" aria-hidden="true">
                {Array.from({ length: Math.min(clears[tile.id], 8) }, (_, i) => (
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
  if (id === 'english') return <EnglishGame onHome={onHome} />
  return <SituationGame onHome={onHome} />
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
