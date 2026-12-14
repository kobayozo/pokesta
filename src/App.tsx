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
  { id: 'clock', label: 'とけい', mark: '🕐', className: 'tile tokei', markClass: 'tile-mark', labelClass: 'tile-label' },
  { id: 'situation', label: 'どうする', mark: '？', className: 'tile kurashi', markClass: 'tile-mark', labelClass: 'tile-label' },
]

function HanamaruMark() {
  return (
    <svg className="hanamaru" viewBox="0 0 100 100" aria-hidden="true">
      <path
        d="M50 26C58.8 3.8 85.6 19.3 70.8 38C94.4 34.5 94.4 65.5 70.8 62C85.6 80.7 58.8 96.2 50 74C41.2 96.2 14.4 80.7 29.2 62C5.6 65.5 5.6 34.5 29.2 38C14.4 19.3 41.2 3.8 50 26Z"
        fill="#fff"
        stroke="#e03131"
        strokeWidth="4.6"
        strokeLinejoin="round"
      />
      <path
        d="M50 48.5 L50.7 48 L51.6 47.9 L52.6 48.2 L53.6 48.9 L54.3 50.2 L54.6 51.7 L54.3 53.5 L53.2 55.1 L51.6 56.4 L49.4 57.2 L47 57.2 L44.5 56.3 L42.3 54.5 L40.7 51.9 L40 48.8 L40.4 45.5 L41.9 42.3 L44.5 39.6 L47.9 37.3 L52.3 35.8 L57.3 35.9 L62.5 37.9 L67 41.8 L69 47.6 L68.8 53.7 L66.7 59.5 L62.8 64.3 L57.6 67.6 L51.7 69.1 L45.5 68.7 L39.8 66.3 L35.2 62.2 L32.1 56.9 L30.8 50.9 L31.5 44.8 L34.1 39.2 L38.4 34.7 L43.8 31.8 L49.8 30.8 L55.9 31.7"
        fill="none"
        stroke="#e03131"
        strokeWidth="4.6"
        strokeLinecap="round"
        transform="translate(0 100) scale(1 -1)"
      />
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
  return (
    <div className="home">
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
          <p className="rank">
            いまは　{rank.name}　だよ
            {rank.next ? (
              <>
                <br />
                {rank.next}　まであと<span className="rank-star">★</span>
                {rank.left}こ
              </>
            ) : null}
          </p>
        </div>
      </header>
      <div className="tiles">
        {TILES.map((tile) => {
          const medal = medalName(clears[tile.id])
          const niji = medal === 'にじメダル'
          return (
          <div key={tile.id} className="tile-col">
          <button
            type="button"
            className={`${tile.className}${niji ? ' niji' : ''}${marks[tile.id] ? ' has-hanamaru' : ''}`}
            onClick={() => {
              void prepareAudio()
              onPick(tile.id)
            }}
          >
            {marks[tile.id] ? (
              <span className="hanamaru-row">
                <span className="hanamaru-date">{hanamaruLabel(marks[tile.id]!.date)}</span>
                <span className="hanamaru-main">
                  <HanamaruMark />
                  <span className="hanamaru-count">{marks[tile.id]!.count}かい</span>
                </span>
              </span>
            ) : null}
            <span className={tile.markClass}>{tile.mark}</span>
            <span className={tile.labelClass}>{tile.label}</span>
            <span className="hoshi-box">
              <span className="hoshi">{clears[tile.id]}</span>
              {medal ? <span className={niji ? 'medal niji' : 'medal'}>{medal}</span> : null}
              <span
                className={niji ? 'hoshi-pile niji' : 'hoshi-pile'}
                style={{ ['--star' as string]: `${starSize(clears[tile.id])}px` }}
                aria-hidden="true"
              >
                {Array.from({ length: clears[tile.id] }, (_, i) => (
                  <span key={i} className="star">★</span>
                ))}
              </span>
            </span>
          </button>
          </div>
          )
        })}
      </div>
      {picking ? <UserScreen onClose={() => setPicking(false)} onChange={() => setTick((n) => n + 1)} /> : null}
      {settings ? <SettingsScreen onClose={() => setSettings(false)} /> : null}
    </div>
  )
}

function starSize(count: number): number {
  for (const size of [22, 18, 15, 12, 10]) {
    const cols = Math.max(1, Math.floor(98 / (size + 3)))
    const rows = Math.ceil(Math.max(count, 1) / cols)
    if (rows * (size + 2) <= 96) return size
  }
  return 10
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
