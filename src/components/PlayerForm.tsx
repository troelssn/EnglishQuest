import { useState } from 'react'
import type { Player } from '../players'
import type { Level } from '../quiz'
import { AVATARS, THEMES, THEME_NAMES, type Theme } from '../theme'

export type PlayerFields = Pick<Player, 'name' | 'level' | 'avatar' | 'theme' | 'room'>

type Props = {
  initial?: PlayerFields
  // Rooms another player already has.
  takenRooms: Player['room'][]
  onSave: (fields: PlayerFields) => void
  onCancel?: () => void
  onDelete?: () => void
}

const LEVELS: { level: Level; name: string; about: string }[] = [
  { level: 1, name: 'Niveau 1', about: 'Begynder. Korte ord, tre valgmuligheder.' },
  { level: 2, name: 'Niveau 2', about: 'Lidt sværere. Flere ord, stavning og små historier.' },
]

const ROOM_CHOICES: { room: Player['room']; name: string }[] = [
  { room: 'kidRoomDown', name: 'Værelset nedenunder' },
  { room: 'kidRoomUp', name: 'Værelset ovenpå' },
  { room: null, name: 'Ingen af dem' },
]

export function PlayerForm({ initial, takenRooms, onSave, onCancel, onDelete }: Props) {
  const [name, setName] = useState(initial?.name ?? '')
  const [level, setLevel] = useState<Level>(initial?.level ?? 1)
  const [avatar, setAvatar] = useState(initial?.avatar ?? AVATARS[0])
  const [theme, setTheme] = useState<Theme>(initial?.theme ?? 'unicorn')
  const [room, setRoom] = useState<Player['room']>(initial?.room ?? null)

  return (
    <form
      className="card player-form"
      onSubmit={(event) => {
        event.preventDefault()
        if (name.trim()) onSave({ name: name.trim(), level, avatar, theme, room })
      }}
    >
      <h2>{initial ? 'Ret spiller' : 'Ny spiller'}</h2>

      <label className="field">
        <span>Hvad hedder du?</span>
        <input value={name} onChange={(event) => setName(event.target.value)} maxLength={20} required autoFocus />
      </label>

      <fieldset>
        <legend>Sværhedsgrad</legend>
        <div className="options">
          {LEVELS.map((option) => (
            <label key={option.level} className={level === option.level ? 'option selected' : 'option'}>
              <input type="radio" name="level" checked={level === option.level} onChange={() => setLevel(option.level)} />
              <strong>{option.name}</strong>
              <span className="muted small">{option.about}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>Vælg din figur</legend>
        <div className="avatar-grid">
          {AVATARS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className={avatar === emoji ? 'avatar-choice selected' : 'avatar-choice'}
              onClick={() => setAvatar(emoji)}
              aria-pressed={avatar === emoji}
            >
              {emoji}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>Tema</legend>
        <div className="options">
          {THEMES.map((option) => (
            <label key={option} className={theme === option ? 'option selected' : 'option'}>
              <input type="radio" name="theme" checked={theme === option} onChange={() => setTheme(option)} />
              <strong>
                {option === 'unicorn' ? '🦄' : '⚽'} {THEME_NAMES[option]}
              </strong>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>Hvilket værelse er dit?</legend>
        <div className="options">
          {ROOM_CHOICES.map((option) => {
            const taken = option.room !== null && option.room !== initial?.room && takenRooms.includes(option.room)
            return (
              <label key={option.name} className={room === option.room ? 'option selected' : 'option'}>
                <input
                  type="radio"
                  name="room"
                  checked={room === option.room}
                  disabled={taken}
                  onChange={() => setRoom(option.room)}
                />
                <strong>{option.name}</strong>
                {taken && <span className="muted small">Optaget</span>}
              </label>
            )
          })}
        </div>
      </fieldset>

      <div className="row">
        <button type="submit" className="primary" disabled={!name.trim()}>
          {initial ? 'Gem' : 'Start 🚀'}
        </button>
        {onCancel && (
          <button type="button" className="secondary" onClick={onCancel}>
            Annuller
          </button>
        )}
        {onDelete && (
          <button type="button" className="danger" onClick={onDelete}>
            Slet spiller
          </button>
        )}
      </div>
    </form>
  )
}
