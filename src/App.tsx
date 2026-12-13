import { useState } from 'react'
import { ColorGame } from './games/ColorGame.tsx'
import { EnglishGame } from './games/EnglishGame.tsx'
import { HiraganaGame } from './games/HiraganaGame.tsx'
import { NumberGame } from './games/NumberGame.tsx'
import { ClockGame } from './games/ClockGame.tsx'
import { SituationGame } from './games/SituationGame.tsx'
import { WeekGame } from './games/WeekGame.tsx'
import { Mascot } from './Mascot.tsx'
import { prepareAudio } from './speech.ts'
import { TitleIcon } from './TitleIcon.tsx'
import { GearIcon, SettingsScreen } from './Settings.tsx'
import { UserFace, UserScreen } from './Users.tsx'
import { activeUser, hanamaruLabel, medalName, RANKS, rankProgress, readClears, readHanamaru, type GameId } from './storage.ts'

const TILES: { id: GameId; label: string; mark: string; className: string; markClass: string; labelClass: string }[] = [
  { id: 'color', label: 'いろ・おと', mark: '🎨', className: 'tile iro', markClass: 'tile-mark', labelClass: 'tile-label long' },
  { id: 'number', label: 'かず', mark: '🍎', className: 'tile kazu', markClass: 'tile-mark', labelClass: 'tile-label' },
  { id: 'hiragana', label: 'もじ', mark: 'あ/ア/小', className: 'tile kana', markClass: 'tile-mark kana-set', labelClass: 'tile-label' },
  { id: 'english', label: 'えいご', mark: 'ABC', className: 'tile eigo', markClass: 'tile-mark en', labelClass: 'tile-label' },
  { id: 'week', label: 'カレンダー・\nようび', mark: '📅', className: 'tile week', markClass: 'tile-mark', labelClass: 'tile-label stack' },
  { id: 'clock', label: 'とけい', mark: '🕐', className: 'tile clock', markClass: 'tile-mark', labelClass: 'tile-label' },
  { id: 'situation', label: 'どうする', mark: '？', className: 'tile kurashi', markClass: 'tile-mark', labelClass: 'tile-label' },
]

function HanamaruMark() {
  return (
    <svg className="hanamaru" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="13" fill="#fff" stroke="#e23b4a" strokeWidth="2.6" />
      <g fill="#e23b4a" transform="translate(16 16)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse key={deg} cx="0" cy="-3.1" rx="1.7" ry="2.5" transform={`rotate(${deg})`} />
        ))}
        <circle r="1.5" />
      </g>
    </svg>
  )
}

function Home({ onPick }: { onPick: (id: GameId) => void }) {
  const [tick, setTick] = useState(0)
  const [picking, setPicking] = useState(false)
  const [settings, setSettings] = useState(false)
  void tick
  const user = activeUser()
  const clears = readClears()
  const marks = readHanamaru()
  const total = TILES.reduce((sum, tile) => sum + clears[tile.id], 0)
  const rank = rankProgress(total)
  const stamped = TILES.some((tile) => marks[tile.id])
  return (
    <div className={stamped ? 'home has-hanamaru' : 'home'}>
      <div className="home-tools">
        <button type="button" className="user-pin" onClick={() => setPicking(true)}>
          <UserFace face={user.face} />
          <span className="user-pin-name">{user.name}</span>
        </button>
        <button type="button" className="settings-pin" aria-label="せってい" onClick={() => setSettings(true)}>
          <GearIcon />
        </button>
      </div>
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
          <div key={tile.id} className="tile-col">
            <span className="hanamaru-slot">
              {marks[tile.id] ? (
                <>
                  <HanamaruMark />
                  <span className="hanamaru-date">{hanamaruLabel(marks[tile.id]!)}</span>
                </>
              ) : null}
            </span>
          <button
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
          </div>
        ))}
      </div>
      {picking ? <UserScreen onClose={() => setPicking(false)} onChange={() => setTick((n) => n + 1)} /> : null}
      {settings ? <SettingsScreen onClose={() => setSettings(false)} /> : null}
    </div>
  )
}

function GameScreen({ id, onHome }: { id: GameId; onHome: () => void }) {
  if (id === 'color') return <ColorGame onHome={onHome} />
  if (id === 'number') return <NumberGame onHome={onHome} />
  if (id === 'hiragana') return <HiraganaGame onHome={onHome} />
  if (id === 'english') return <EnglishGame onHome={onHome} />
  if (id === 'week') return <WeekGame onHome={onHome} />
  if (id === 'clock') return <ClockGame onHome={onHome} />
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
