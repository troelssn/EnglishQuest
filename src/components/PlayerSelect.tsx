import { totalStars, type Player } from '../players'

type Props = { players: Player[]; onPick: (id: string) => void; onNew: () => void }

export function PlayerSelect({ players, onPick, onNew }: Props) {
  return (
    <section className="card player-select">
      <h1>🏠 EnglishQuest</h1>
      <p className="muted">Gå på opdagelse i huset og lær engelsk i hvert rum.</p>
      <h2>Hvem spiller?</h2>
      <div className="player-list">
        {players.map((player) => (
          <button key={player.id} type="button" className="player-card" onClick={() => onPick(player.id)}>
            <span className="player-avatar">{player.avatar}</span>
            <span className="player-name">{player.name}</span>
            <span className="muted small">
              Niveau {player.level} · ★ {totalStars(player)}
            </span>
          </button>
        ))}
        <button type="button" className="player-card new" onClick={onNew}>
          <span className="player-avatar">➕</span>
          <span className="player-name">Ny spiller</span>
        </button>
      </div>
    </section>
  )
}
