import { useEffect, useState } from 'react'
import { HouseMap } from './components/HouseMap'
import { PlayerForm, type PlayerFields } from './components/PlayerForm'
import { PlayerSelect } from './components/PlayerSelect'
import { RoomPanel } from './components/RoomPanel'
import { SuggestionDialog } from './components/SuggestionDialog'
import type { RoomId } from './house'
import {
  loadCurrentId,
  loadPlayers,
  newPlayer,
  saveCurrentId,
  savePlayers,
  totalStars,
  withStars,
  type Player,
} from './players'

type Screen = 'house' | 'select' | 'new' | 'edit'

export default function App() {
  const [players, setPlayers] = useState<Player[]>(loadPlayers)
  const [currentId, setCurrentId] = useState<string | null>(() => {
    const id = loadCurrentId()
    return id && loadPlayers().some((player) => player.id === id) ? id : null
  })
  const [screen, setScreen] = useState<Screen>(() => (currentId ? 'house' : players.length ? 'select' : 'new'))
  const [openRoom, setOpenRoom] = useState<RoomId | null>(null)
  const [suggestOpen, setSuggestOpen] = useState(false)

  const player = players.find((candidate) => candidate.id === currentId) ?? null

  useEffect(() => savePlayers(players), [players])
  useEffect(() => saveCurrentId(currentId), [currentId])
  useEffect(() => {
    document.documentElement.dataset.theme = player?.theme ?? 'unicorn'
  }, [player?.theme])

  function update(change: (player: Player) => Player) {
    setPlayers((list) => list.map((candidate) => (candidate.id === currentId ? change(candidate) : candidate)))
  }

  function create(fields: PlayerFields) {
    const created = newPlayer(fields)
    setPlayers((list) => [...list, created])
    setCurrentId(created.id)
    setScreen('house')
  }

  function remove() {
    if (!player || !window.confirm(`Vil du slette ${player.name} og alle stjernerne?`)) return
    const rest = players.filter((candidate) => candidate.id !== player.id)
    setPlayers(rest)
    setCurrentId(null)
    setScreen(rest.length ? 'select' : 'new')
  }

  const takenRooms = players.filter((other) => other.id !== currentId || screen === 'new').map((other) => other.room)

  return (
    <div className="app">
      {player && screen === 'house' && (
        <header className="topbar">
          <span className="brand">🏠 EnglishQuest</span>
          <span className="who">
            <span className="who-avatar">{player.avatar}</span> {player.name}
          </span>
          <span className="total-stars" aria-label={`${totalStars(player)} stjerner i alt`}>
            ★ {totalStars(player)}
          </span>
          <nav className="topbar-actions">
            <button type="button" className="ghost" onClick={() => setScreen('select')}>
              👥 Skift spiller
            </button>
            <button type="button" className="ghost" onClick={() => setScreen('edit')}>
              ⚙️ Profil
            </button>
            <button type="button" className="ghost" onClick={() => setSuggestOpen(true)}>
              💡 Forslag
            </button>
          </nav>
        </header>
      )}

      <main>
        {screen === 'select' && (
          <PlayerSelect
            players={players}
            onPick={(id) => {
              setCurrentId(id)
              setScreen('house')
            }}
            onNew={() => setScreen('new')}
          />
        )}

        {screen === 'new' && (
          <>
            {players.length === 0 && (
              <section className="card welcome">
                <h1>🏠 EnglishQuest</h1>
                <p>Gå på opdagelse i huset. I hvert rum kan du lære nye engelske ord, lytte, tale, læse og bygge sætninger.</p>
              </section>
            )}
            <PlayerForm
              takenRooms={takenRooms}
              onSave={create}
              onCancel={players.length ? () => setScreen(player ? 'house' : 'select') : undefined}
            />
          </>
        )}

        {screen === 'edit' && player && (
          <PlayerForm
            initial={player}
            takenRooms={takenRooms}
            onSave={(fields) => {
              update((current) => ({ ...current, ...fields }))
              setScreen('house')
            }}
            onCancel={() => setScreen('house')}
            onDelete={remove}
          />
        )}

        {screen === 'house' && player && (
          <HouseMap
            key={player.id}
            player={player}
            players={players}
            onMove={(room) => update((current) => ({ ...current, position: room }))}
            onEnter={setOpenRoom}
          />
        )}
      </main>

      {openRoom && player && screen === 'house' && (
        <RoomPanel
          roomId={openRoom}
          player={player}
          players={players}
          onStars={(activity, stars) => update((current) => withStars(current, openRoom, activity, stars))}
          onClose={() => setOpenRoom(null)}
        />
      )}

      <SuggestionDialog open={suggestOpen} onClose={() => setSuggestOpen(false)} />

      <footer className="footer">
        <button type="button" className="link" onClick={() => setSuggestOpen(true)}>
          💡 Har du en idé?
        </button>
      </footer>
    </div>
  )
}
