import { useState } from 'react'
import { isSilent, setSilent } from './settings.ts'

export function GearIcon() {
  return (
    <svg className="gear" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#2a2118"
        d="M9.6 1.8h4.8l.5 2.4c.7.2 1.3.6 1.8 1l2.2-1.1 3.4 3.4-1.1 2.2c.4.5.8 1.1 1 1.8l2.4.5v4.8l-2.4.5c-.2.7-.6 1.3-1 1.8l1.1 2.2-3.4 3.4-2.2-1.1c-.5.4-1.1.8-1.8 1l-.5 2.4H9.6l-.5-2.4c-.7-.2-1.3-.6-1.8-1l-2.2 1.1-3.4-3.4 1.1-2.2c-.4-.5-.8-1.1-1-1.8l-2.4-.5V9.6l2.4-.5c.2-.7.6-1.3 1-1.8L2.1 5.1l3.4-3.4 2.2 1.1c.5-.4 1.1-.8 1.8-1l.5-2.4z"
      />
      <circle cx="12" cy="12" r="3" fill="#fff" />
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
