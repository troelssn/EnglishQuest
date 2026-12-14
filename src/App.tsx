import { lazy, Suspense, useEffect, useState } from 'react'
import { HouseView } from './components/HouseView'
import { PlayerSelect } from './components/PlayerSelect'
import { RoomPanel } from './components/RoomPanel'
import { SaveDialog } from './components/SaveDialog'
import { SuggestionDialog } from './components/SuggestionDialog'
import { appearanceOf } from './appearance'
import { PLAYERS, totalStars, withPlayer, withStars, type AllProgress, type PlayerId, type Progress } from './players'
import { askForPersistentStorage, loadCurrent, loadProgress, merge, saveCurrent, saveProgress } from './save'

// Loaded when opened: it draws the figure in 3D.
const AvatarEditor = lazy(() => import('./components/AvatarEditor'))

export default function App() {
  const [progress, setProgress] = useState<AllProgress>(loadProgress)
  const [currentId, setCurrentId] = useState<PlayerId | null>(loadCurrent)
  const [suggestOpen, setSuggestOpen] = useState(false)
  const [saveOpen, setSaveOpen] = useState(false)
  const [lookOpen, setLookOpen] = useState(false)
  // Remounts the map after loading a save, so the player appears where the save says.
  const [mapVersion, setMapVersion] = useState(0)

  const players = PLAYERS.map((info) => withPlayer(info, progress))
  const player = players.find((candidate) => candidate.id === currentId) ?? null

  useEffect(() => saveProgress(progress), [progress])
  useEffect(() => saveCurrent(currentId), [currentId])
  useEffect(() => {
    askForPersistentStorage()
  }, [])

  function update(change: (progress: Progress) => Progress) {
    if (!currentId) return
    setProgress((all) => ({ ...all, [currentId]: { ...change(all[currentId]), updatedAt: Date.now() } }))
  }

  return (
    <div className="app">
      {player && (
        <header className="topbar">
          <span className="brand">🏠 EnglishQuest</span>
          <span className="who">
            <span className="who-avatar">{player.avatar}</span> {player.name}
          </span>
          <span className="total-stars" aria-label={`${totalStars(player)} stjerner i alt`}>
            ★ {totalStars(player)}
          </span>
          <nav className="topbar-actions">
            <button type="button" className="ghost" onClick={() => setCurrentId(null)}>
              👥 Skift spiller
            </button>
            <button type="button" className="ghost" onClick={() => setLookOpen(true)}>
              🎨 Min figur
            </button>
            <button type="button" className="ghost" onClick={() => setSaveOpen(true)}>
              💾 Gem og hent
            </button>
            <button type="button" className="ghost" onClick={() => setSuggestOpen(true)}>
              💡 Forslag
            </button>
          </nav>
        </header>
      )}

      <main>
        {player ? (
          <HouseView
            key={`${player.id}-${mapVersion}`}
            player={player}
            players={PLAYERS}
            onMove={(room) => update((current) => ({ ...current, position: room }))}
            onEnter={(room) => update((current) => ({ ...current, openRoom: room }))}
            paused={Boolean(player.openRoom) || saveOpen || suggestOpen || lookOpen}
            onFind={(itemId) =>
              update((current) => (current.found.includes(itemId) ? current : { ...current, found: [...current.found, itemId] }))
            }
          />
        ) : (
          <PlayerSelect players={players} onPick={(picked) => setCurrentId(picked.id)} />
        )}
      </main>

      {player?.openRoom && (
        <RoomPanel
          key={`${player.id}-${player.openRoom}`}
          roomId={player.openRoom}
          player={player}
          players={PLAYERS}
          onStars={(activity, stars) => update((current) => withStars(current, player.openRoom!, activity, stars))}
          onClose={() => update((current) => ({ ...current, openRoom: null }))}
        />
      )}

      {player && lookOpen && (
        <Suspense fallback={null}>
          <AvatarEditor
            playerId={player.id}
            name={player.name}
            look={appearanceOf(player)}
            onChange={(look) => update((current) => ({ ...current, appearance: look }))}
            onClose={() => setLookOpen(false)}
          />
        </Suspense>
      )}

      <SuggestionDialog open={suggestOpen} onClose={() => setSuggestOpen(false)} />
      <SaveDialog
        open={saveOpen}
        progress={progress}
        onImport={(imported) => {
          setProgress((all) => merge(all, imported))
          setMapVersion((version) => version + 1)
        }}
        onClose={() => setSaveOpen(false)}
      />

      <footer className="footer">
        {!player && (
          <button type="button" className="link" onClick={() => setSaveOpen(true)}>
            💾 Gem og hent
          </button>
        )}
        <button type="button" className="link" onClick={() => setSuggestOpen(true)}>
          💡 Har du en idé?
        </button>
      </footer>
    </div>
  )
}
