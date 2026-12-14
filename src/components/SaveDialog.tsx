import { useEffect, useRef, useState } from 'react'
import type { AllProgress } from '../players'
import { parseSave, toSaveCode, toSaveFile } from '../save'

type Props = { open: boolean; progress: AllProgress; onImport: (progress: AllProgress) => void; onClose: () => void }

// Moves progress between devices without any server: download a file or copy a code, and load it on the other device.
export function SaveDialog({ open, progress, onImport, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [code, setCode] = useState('')
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      setMessage(null)
      setCode('')
      dialog.showModal()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  function download() {
    const blob = new Blob([toSaveFile(progress)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `englishquest-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(toSaveCode(progress))
      setMessage({ ok: true, text: 'Gem-koden er kopieret. Send den til den anden enhed, og sæt den ind der.' })
    } catch {
      setCode(toSaveCode(progress))
      setMessage({ ok: true, text: 'Kopiér koden i feltet herunder.' })
    }
  }

  function load(text: string) {
    const parsed = parseSave(text)
    if (!parsed) {
      setMessage({ ok: false, text: 'Det er ikke en gem-fil eller gem-kode fra EnglishQuest.' })
      return
    }
    onImport(parsed)
    setMessage({ ok: true, text: 'Hentet! Stjernerne er lagt sammen med dem, der allerede var her.' })
    setCode('')
  }

  return (
    <dialog ref={dialogRef} className="suggestion-dialog save-dialog" onClose={onClose} aria-labelledby="save-title">
      <h2 id="save-title">💾 Gem og hent</h2>
      <p className="muted">
        Spillet gemmer automatisk på denne enhed. Vil I spille videre på en anden iPad eller computer, så tag en gem-fil
        eller gem-kode med derover.
      </p>

      <h3>Tag med til en anden enhed</h3>
      <div className="row">
        <button type="button" className="primary" onClick={download}>
          ⬇️ Hent gem-fil
        </button>
        <button type="button" className="secondary" onClick={copyCode}>
          📋 Kopiér gem-kode
        </button>
      </div>

      <h3>Fortsæt herfra</h3>
      <label className="file-button secondary">
        📂 Indlæs gem-fil
        <input
          type="file"
          accept=".json,application/json"
          onChange={async (event) => {
            const file = event.target.files?.[0]
            if (file) load(await file.text())
            event.target.value = ''
          }}
        />
      </label>
      <label>
        <span>…eller sæt en gem-kode ind</span>
        <textarea value={code} onChange={(event) => setCode(event.target.value)} rows={3} spellCheck={false} />
      </label>
      <div className="row">
        <button type="button" className="secondary" disabled={!code.trim()} onClick={() => load(code)}>
          Brug gem-koden
        </button>
      </div>

      {message && (
        <p className={message.ok ? 'save-message good' : 'save-message bad'} role="status">
          {message.text}
        </p>
      )}

      <p className="muted small">
        Tip til iPad: Tryk på Del-knappen i Safari og vælg “Føj til hjemmeskærm”. Så åbner spillet som en app, og Safari
        sletter ikke det gemte, selvom I holder pause en tid.
      </p>

      <div className="dialog-actions">
        <button type="button" className="secondary" onClick={onClose}>
          Luk
        </button>
      </div>
    </dialog>
  )
}
