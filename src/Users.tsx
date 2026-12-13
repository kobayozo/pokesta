import { useState } from 'react'
import {
  activeUser,
  addUser,
  rankOf,
  readUsers,
  removeUser,
  renameUser,
  selectUser,
  userTotal,
  type StudyUser,
} from './storage.ts'

const FACES = ['#ff8fab', '#74c0fc', '#8ce99a', '#ffd43b', '#b197fc', '#ffa94d', '#66d9e8', '#ff8787']

const PHONE_KEYS = [
  ['あ', 'い', 'う', 'え', 'お'],
  ['か', 'き', 'く', 'け', 'こ'],
  ['さ', 'し', 'す', 'せ', 'そ'],
  ['た', 'ち', 'つ', 'て', 'と'],
  ['な', 'に', 'ぬ', 'ね', 'の'],
  ['は', 'ひ', 'ふ', 'へ', 'ほ'],
  ['ま', 'み', 'む', 'め', 'も'],
  ['や', 'ゆ', 'よ'],
  ['ら', 'り', 'る', 'れ', 'ろ'],
  ['っ', 'ゃ', 'ゅ', 'ょ'],
  ['わ', 'を', 'ん', 'ー'],
]

const DAKU: Record<string, string> = {
  か: 'が', き: 'ぎ', く: 'ぐ', け: 'げ', こ: 'ご',
  さ: 'ざ', し: 'じ', す: 'ず', せ: 'ぜ', そ: 'ぞ',
  た: 'だ', ち: 'ぢ', つ: 'づ', て: 'で', と: 'ど',
  は: 'ば', ひ: 'び', ふ: 'ぶ', へ: 'べ', ほ: 'ぼ',
  が: 'か', ぎ: 'き', ぐ: 'く', げ: 'け', ご: 'こ',
  ざ: 'さ', じ: 'し', ず: 'す', ぜ: 'せ', ぞ: 'そ',
  だ: 'た', ぢ: 'ち', づ: 'つ', で: 'て', ど: 'と',
  ば: 'は', び: 'ひ', ぶ: 'ふ', べ: 'へ', ぼ: 'ほ',
  ぱ: 'ば', ぴ: 'び', ぷ: 'ぶ', ぺ: 'べ', ぽ: 'ぼ',
}

const HANDAKU: Record<string, string> = {
  は: 'ぱ', ひ: 'ぴ', ふ: 'ぷ', へ: 'ぺ', ほ: 'ぽ',
  ぱ: 'は', ぴ: 'ひ', ぷ: 'ふ', ぺ: 'へ', ぽ: 'ほ',
  ば: 'ぱ', び: 'ぴ', ぶ: 'ぷ', べ: 'ぺ', ぼ: 'ぽ',
}

function voiceMark(name: string, table: Record<string, string>): string {
  const chars = [...name]
  const last = chars[chars.length - 1]
  const next = last ? table[last] : undefined
  if (!next) return name
  chars[chars.length - 1] = next
  return chars.join('')
}

export function UserFace({ face }: { face: number }) {
  const color = FACES[face % FACES.length]
  return (
    <svg className="user-face" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill={color} stroke="#2a2118" strokeWidth="3" />
      <circle cx="22" cy="28" r="3.4" fill="#2a2118" />
      <circle cx="42" cy="28" r="3.4" fill="#2a2118" />
      <path d="M22 42 Q32 52 42 42" fill="none" stroke="#2a2118" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

function DotsMark() {
  return (
    <svg className="voice-mark daku" viewBox="0 0 64 44" aria-hidden="true">
      <path d="M26 38 L14 6" />
      <path d="M50 38 L38 6" />
    </svg>
  )
}

function RingMark() {
  return (
    <svg className="voice-mark handaku" viewBox="0 0 44 44" aria-hidden="true">
      <circle cx="22" cy="22" r="12.5" />
    </svg>
  )
}

type Draft = { id: string | null; name: string; face: number }

export function UserScreen({ onClose, onChange }: { onClose: () => void; onChange: () => void }) {
  const [users, setUsers] = useState(() => readUsers())
  const [draft, setDraft] = useState<Draft | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const current = activeUser()

  function refresh() {
    setUsers(readUsers())
    onChange()
  }

  function startNew() {
    const used = new Set(users.map((user) => user.face))
    const free = FACES.findIndex((_, index) => !used.has(index))
    setDraft({ id: null, name: '', face: free < 0 ? users.length % FACES.length : free })
    setConfirmId(null)
  }

  function save() {
    if (!draft) return
    if (draft.id) renameUser(draft.id, draft.name, draft.face)
    else addUser(draft.name, draft.face)
    refresh()
    onClose()
  }

  if (draft) {
    return (
      <div className="user-screen">
        <div className="user-head">
          <button type="button" className="user-back" onClick={() => setDraft(null)}>
            もどる
          </button>
          <h2>なまえは？</h2>
          <span className="user-back ghost">もどる</span>
        </div>
        <div className="face-row">
          {FACES.map((color, index) => (
            <button
              key={color}
              type="button"
              className={draft.face === index ? 'face-pick on' : 'face-pick'}
              onClick={() => setDraft({ ...draft, face: index })}
            >
              <UserFace face={index} />
            </button>
          ))}
        </div>
        <p className="name-preview">{draft.name || 'なまえ'}</p>
        <div className="key-rows">
          {PHONE_KEYS.map((group) => (
            <div key={group[0]} className="key-row">
              {group.map((char) => (
                <button
                  key={char}
                  type="button"
                  className="name-key"
                  data-key={char}
                  onClick={() => setDraft((item) => (item && [...item.name].length < 6 ? { ...item, name: item.name + char } : item))}
                >
                  {char}
                </button>
              ))}
            </div>
          ))}
          <div className="key-row">
            <button type="button" className="name-key mark" data-key="daku" aria-label="だくてん" onClick={() => setDraft({ ...draft, name: voiceMark(draft.name, DAKU) })}>
              <DotsMark />
            </button>
            <button type="button" className="name-key mark" data-key="handaku" aria-label="はんだくてん" onClick={() => setDraft({ ...draft, name: voiceMark(draft.name, HANDAKU) })}>
              <RingMark />
            </button>
          </div>
        </div>
        <div className="name-actions">
          <button type="button" className="name-key" onClick={() => setDraft({ ...draft, name: [...draft.name].slice(0, -1).join('') })}>
            けす
          </button>
          <button type="button" className="name-key save" data-save onClick={save}>
            できた
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="user-screen">
      <div className="user-head">
        <button type="button" className="user-back" onClick={onClose}>
          もどる
        </button>
        <h2>だれが あそぶ？</h2>
        <span className="user-back ghost">もどる</span>
      </div>
      <div className="user-cards">
        {users.map((user) => (
          <UserCard
            key={user.id}
            user={user}
            on={user.id === current.id}
            confirm={confirmId === user.id}
            canRemove={users.length > 1}
            onPick={() => {
              selectUser(user.id)
              onChange()
              onClose()
            }}
            onRename={() => {
              setDraft({ id: user.id, name: user.name, face: user.face })
              setConfirmId(null)
            }}
            onRemove={() => {
              if (confirmId !== user.id) {
                setConfirmId(user.id)
                return
              }
              removeUser(user.id)
              setConfirmId(null)
              refresh()
            }}
          />
        ))}
        <button type="button" className="user-card user-add" data-add onClick={startNew}>
          <span className="add-mark">＋</span>
          <span>あたらしい</span>
        </button>
      </div>
    </div>
  )
}

function UserCard({
  user,
  on,
  confirm,
  canRemove,
  onPick,
  onRename,
  onRemove,
}: {
  user: StudyUser
  on: boolean
  confirm: boolean
  canRemove: boolean
  onPick: () => void
  onRename: () => void
  onRemove: () => void
}) {
  const stars = userTotal(user.id)
  const rank = rankOf(stars)
  return (
    <div className={on ? 'user-card on' : 'user-card'} data-user-id={user.id}>
      <button type="button" className="user-main" onClick={onPick}>
        <UserFace face={user.face} />
        <span className="user-name">{user.name}</span>
        <span className="user-stars">ほし {stars}</span>
        <span className="user-rank">{rank.name}</span>
      </button>
      <span className="user-actions">
        <button type="button" onClick={onRename}>
          なまえ
        </button>
        {canRemove ? (
          <button type="button" onClick={onRemove}>
            {confirm ? 'けす？' : 'けす'}
          </button>
        ) : null}
      </span>
    </div>
  )
}
