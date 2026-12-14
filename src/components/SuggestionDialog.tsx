import { useEffect, useRef, useState } from 'react'

const NEW_ISSUE_URL = 'https://github.com/troelssn/EnglishQuest/issues/new'

type Props = { open: boolean; onClose: () => void }

// A static GitHub Pages site cannot hold a token, so suggestions open a prefilled GitHub issue instead.
export function SuggestionDialog({ open, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  function send() {
    const params = new URLSearchParams({ title: title.trim(), body: body.trim(), labels: 'suggestion' })
    window.open(`${NEW_ISSUE_URL}?${params}`, '_blank', 'noopener')
    setTitle('')
    setBody('')
    onClose()
  }

  return (
    <dialog ref={dialogRef} className="suggestion-dialog" onClose={onClose} aria-labelledby="suggest-title">
      <form
        method="dialog"
        onSubmit={(event) => {
          event.preventDefault()
          if (title.trim()) send()
        }}
      >
        <h2 id="suggest-title">💡 Har du en idé?</h2>
        <p className="muted">Skriv dit forslag til et nyt rum, en ny øvelse eller en forbedring. Det åbner GitHub, hvor du sender det som et issue.</p>
        <label>
          <span>Overskrift</span>
          <input value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={120} />
        </label>
        <label>
          <span>Beskrivelse</span>
          <textarea value={body} onChange={(event) => setBody(event.target.value)} rows={5} />
        </label>
        <div className="dialog-actions">
          <button className="secondary" type="button" onClick={onClose}>
            Luk
          </button>
          <button className="primary" type="submit" disabled={!title.trim()}>
            Send forslag
          </button>
        </div>
      </form>
    </dialog>
  )
}
