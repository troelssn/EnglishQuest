// The browser's own text-to-speech and speech recognition. Both are free and need no API key.

let cachedVoice: SpeechSynthesisVoice | null | undefined

function englishVoice(): SpeechSynthesisVoice | null {
  if (cachedVoice) return cachedVoice
  const voices = window.speechSynthesis?.getVoices() ?? []
  cachedVoice =
    voices.find((voice) => voice.lang === 'en-GB') ??
    voices.find((voice) => voice.lang.startsWith('en-GB')) ??
    voices.find((voice) => voice.lang.startsWith('en')) ??
    null
  return cachedVoice
}

if (typeof window !== 'undefined' && window.speechSynthesis) {
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    cachedVoice = undefined
  })
}

export function canSpeak() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function speak(text: string, slow = false) {
  if (!canSpeak()) return
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-GB'
  const voice = englishVoice()
  if (voice) utterance.voice = voice
  utterance.rate = slow ? 0.7 : 0.9
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(utterance)
}

type RecognitionResultList = ArrayLike<ArrayLike<{ transcript: string }>>
type Recognition = {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onresult: ((event: { results: RecognitionResultList }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  abort: () => void
}
type RecognitionConstructor = new () => Recognition

function recognitionClass(): RecognitionConstructor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export function canListen() {
  return recognitionClass() !== null
}

// Listens once and returns everything the browser thinks it heard. Rejects with the error code.
export function listenOnce(): { result: Promise<string[]>; stop: () => void } {
  const Recognition = recognitionClass()
  if (!Recognition) return { result: Promise.reject(new Error('unsupported')), stop: () => {} }
  const recognition = new Recognition()
  recognition.lang = 'en-GB'
  recognition.interimResults = false
  recognition.maxAlternatives = 5
  const result = new Promise<string[]>((resolve, reject) => {
    let heard: string[] = []
    recognition.onresult = (event) => {
      heard = []
      for (const alternatives of Array.from(event.results)) {
        for (const alternative of Array.from(alternatives)) heard.push(alternative.transcript)
      }
    }
    recognition.onerror = (event) => reject(new Error(event.error))
    recognition.onend = () => resolve(heard)
  })
  recognition.start()
  return { result, stop: () => recognition.abort() }
}
