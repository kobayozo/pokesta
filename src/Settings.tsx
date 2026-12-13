import { useState } from 'react'
import { isSilent, setSilent } from './settings.ts'

export function GearIcon() {
  return (
    <svg className="gear" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#2a2118"
        d="M9.49 5.95 9.99 1.64h4.02l.5 4.31 3.39-2.7 2.85 2.85-2.7 3.39 4.31.5v4.02l-4.31.5 2.7 3.39-2.85 2.85-3.39-2.7-.5 4.31H9.99l-.5-4.31-3.39 2.7-2.85-2.85 2.7-3.39-4.31-.5V9.99l4.31-.5-2.7-3.39 2.85-2.85 3.39 2.7z"
      />
      <circle cx="12" cy="12" r="2.8" fill="#fff" />
    </svg>
  )
}

export function SettingsScreen({ onClose }: { onClose: () => void }) {
  const [silent, setOn] = useState(isSilent)

  function choose(next: boolean) {
    setSilent(next)
    setOn(next)
  }

  return (
    <div className="user-screen">
      <div className="user-head">
        <button type="button" className="user-back" onClick={onClose}>
          もどる
        </button>
        <h2>せってい</h2>
        <span className="user-back ghost">もどる</span>
      </div>
      <div className="user-cards">
        <button type="button" className={silent ? 'user-card sound-card' : 'user-card sound-card on'} onClick={() => choose(false)}>
          <span className="user-name">おと あり</span>
          <span className="user-rank">よみあげも きける</span>
        </button>
        <button type="button" className={silent ? 'user-card sound-card on' : 'user-card sound-card'} data-silent onClick={() => choose(true)}>
          <span className="user-name">サイレント</span>
          <span className="user-rank">ゆれと ごほうびの おと</span>
        </button>
      </div>
      <p className="sound-note">サイレントのときは、きく もんだいは でないよ</p>
    </div>
  )
}
