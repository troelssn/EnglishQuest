import { useState } from 'react'
import { contentFor } from '../content'
import { ROOMS, type RoomId } from '../house'
import { roomName } from '../names'
import { type Player, type PlayerInfo } from '../players'
import { ACTIVITIES, starKey, starsFor, type ActivityId } from '../quiz'
import { BuildGame } from './activities/BuildGame'
import { ListenGame } from './activities/ListenGame'
import { ReadGame } from './activities/ReadGame'
import { SpeakGame } from './activities/SpeakGame'
import { WordGame } from './activities/WordGame'
import { SpeakButton, Stars } from './ui'

const ACTIVITY_INFO: Record<ActivityId, { emoji: string; name: string; about: string }> = {
  words: { emoji: '🔤', name: 'Ord', about: 'Find det engelske ord' },
  listen: { emoji: '👂', name: 'Lyt', about: 'Hør ordet og find billedet' },
  speak: { emoji: '🎤', name: 'Sig det', about: 'Sig ordet højt på engelsk' },
  read: { emoji: '📖', name: 'Læs', about: 'Læs og forstå' },
  build: { emoji: '🧱', name: 'Byg sætningen', about: 'Sæt ordene i rigtig rækkefølge' },
}

const CONFETTI = ['⭐', '🎉', '✨', '🏆', '💖', '🥇']

const GAMES = { words: WordGame, listen: ListenGame, speak: SpeakGame, read: ReadGame, build: BuildGame }

type Props = {
  roomId: RoomId
  player: Player
  players: PlayerInfo[]
  onStars: (activity: ActivityId, stars: number) => void
  onClose: () => void
}

type Result = { activity: ActivityId; correct: number; total: number; stars: number }

export function RoomPanel({ roomId, player, players, onStars, onClose }: Props) {
  const room = ROOMS[roomId]
  const content = contentFor(roomId)
  const [activity, setActivity] = useState<ActivityId | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  // Remounts the game when the player tries again.
  const [attempt, setAttempt] = useState(0)
  if (!content) return null

  const name = roomName(room, players)

  function finish(correct: number, total: number) {
    const stars = starsFor(correct, total)
    onStars(activity!, stars)
    setResult({ activity: activity!, correct, total, stars })
  }

  const Game = activity ? GAMES[activity] : null

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="room-title">
      <div className="panel">
        <header className="panel-header">
          <span className="panel-emoji" aria-hidden="true">
            {room.emoji}
          </span>
          <div>
            <h2 id="room-title">{name}</h2>
            <p className="muted">
              <em>{room.en}</em> <SpeakButton text={room.en} /> · {content.topic}
            </p>
          </div>
          <button type="button" className="close" onClick={onClose} aria-label="Luk og gå tilbage til huset">
            ✕
          </button>
        </header>

        {result ? (
          <div className="result">
            {result.stars === 3 && (
              <div className="confetti" aria-hidden="true">
                {CONFETTI.map((emoji, index) => (
                  <span key={index} style={{ animationDelay: `${index * 0.08}s`, left: `${10 + index * 15}%` }}>
                    {emoji}
                  </span>
                ))}
              </div>
            )}
            <h3>
              {ACTIVITY_INFO[result.activity].emoji} {ACTIVITY_INFO[result.activity].name}
            </h3>
            <div className="result-stars">
              <Stars count={result.stars} />
            </div>
            <p>
              {result.correct} af {result.total} rigtige
            </p>
            <p className="result-message">
              {result.stars === 3
                ? 'Fantastisk! 🎉'
                : result.stars === 2
                  ? 'Rigtig godt! Kan du få 3 stjerner?'
                  : 'Godt forsøgt! Øvelse gør mester.'}
            </p>
            <div className="row center">
              <button
                type="button"
                className="primary"
                onClick={() => {
                  setResult(null)
                  setAttempt(attempt + 1)
                }}
              >
                🔁 Prøv igen
              </button>
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setResult(null)
                  setActivity(null)
                }}
              >
                Vælg en anden øvelse
              </button>
            </div>
          </div>
        ) : Game ? (
          <>
            <div className="activity-bar">
              <strong>
                {ACTIVITY_INFO[activity!].emoji} {ACTIVITY_INFO[activity!].name}
              </strong>
              <button type="button" className="link" onClick={() => setActivity(null)}>
                Stop
              </button>
            </div>
            <Game key={`${activity}-${attempt}`} content={content} level={player.level} onFinish={finish} />
          </>
        ) : (
          <div className="activities">
            {ACTIVITIES.map((id) => (
              <button key={id} type="button" className="activity" onClick={() => setActivity(id)}>
                <span className="activity-emoji">{ACTIVITY_INFO[id].emoji}</span>
                <span className="activity-name">{ACTIVITY_INFO[id].name}</span>
                <span className="activity-about">{ACTIVITY_INFO[id].about}</span>
                <Stars count={player.stars[starKey(roomId, id)] ?? 0} />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
