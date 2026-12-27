import { useEffect, useRef, useState } from 'react'
import { currentLanguage, t } from '../../shared/i18n'
import type { ActorId, AgentState } from '../../shared/types'

/** off: wyłączona, ask: trzeba pobrać program, loading: pobieranie, listening: słucha, hearing: zamienia mowę na tekst, waiting: postać pracuje, speaking: postać mówi */
export type VoicePhase = 'off' | 'ask' | 'loading' | 'listening' | 'hearing' | 'waiting' | 'speaking'

const RATE = 16_000
/** Po takiej ciszy uznajemy, że użytkownik skończył. */
const PAUSE = 1500
/** Gdy nikt się nie odzywa, mikrofon sam się wyłącza. */
const NOBODY = 20_000
const LONGEST = 60_000
/** Dłuższą odpowiedź czytamy tylko na początku. */
const READ = 600

/** Każda postać mówi trochę inaczej: wysokość i tempo. */
const TONE: Partial<Record<ActorId, [number, number]>> = {
  gruszkobog: [0.5, 0.95], jesion: [0.65, 0.95], klapsa: [0.8, 1.05], lukasowka: [1, 1.1], faworytka: [1.25, 1.1], konferencja: [1.05, 1], pestka: [1.4, 1.15], bozek: [1.5, 1.1]
}

/** Tekst do czytania na głos: bez adresów i ścieżek, najwyżej kilka zdań. */
export function readable(text: string): string[] {
  const clean = text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/https?:\/\/\S+/g, t`link`)
    .replace(/[A-Za-z]:\\\S+/g, (path) => path.split('\\').pop()!)
    .replace(/[`*_#]|\p{Extended_Pictographic}/gu, '')
    .trim()
  const parts = clean.split(/(?<=[.!?:])\s+|\n+/).map((part) => part.trim()).filter(Boolean)
  const read: string[] = []
  let length = 0
  for (const part of parts) {
    if (length && length + part.length > READ) return [...read, t`Resztę masz w czacie.`]
    read.push(part.slice(0, READ))
    length += part.length
  }
  return read
}

function pickVoice(): SpeechSynthesisVoice | undefined {
  const mine = speechSynthesis.getVoices().filter((voice) => voice.localService && voice.lang.toLowerCase().startsWith(currentLanguage()))
  // Postacie są rodzaju męskiego, więc męski głos ma pierwszeństwo.
  return mine.find((voice) => /Adam|David|Mark/.test(voice.name)) ?? mine[0]
}

async function toPcm(blob: Blob): Promise<Uint8Array> {
  const context = new OfflineAudioContext(1, 1, RATE)
  const sound = await context.decodeAudioData(await blob.arrayBuffer())
  const samples = sound.getChannelData(0)
  const pcm = new Int16Array(samples.length)
  for (let i = 0; i < samples.length; i++) pcm[i] = Math.max(-1, Math.min(1, samples[i])) * 32767
  return new Uint8Array(pcm.buffer)
}

/** Rozmowa głosowa z jedną postacią: słucha, wysyła, czyta odpowiedź i słucha dalej. */
export function useVoice(who: ActorId, agent: AgentState, submit: (text: string) => Promise<boolean>, setProblem: (text: string) => void) {
  const [phase, setPhase] = useState<VoicePhase>('off')
  const [percent, setPercent] = useState(0)
  const meter = useRef<HTMLElement>(null)
  /** Rośnie przy każdej zmianie etapu, więc spóźnione odpowiedzi z poprzedniego nic nie zrobią. */
  const turn = useRef(0)
  const stopMic = useRef<((send: boolean) => void) | null>(null)
  /** Ostatnia wiadomość sprzed naszego pytania. */
  const mark = useRef(0)
  const latest = useRef({ agent, submit })
  latest.current = { agent, submit }

  const go = (next: VoicePhase) => {
    setPhase(next)
    return ++turn.current
  }

  function off() {
    go('off')
    stopMic.current?.(false)
    speechSynthesis.cancel()
  }
  useEffect(() => () => {
    turn.current++
    stopMic.current?.(false)
    speechSynthesis.cancel()
  }, [])

  function fail(text: string) {
    off()
    setProblem(text)
  }

  async function listen() {
    const mine = go('listening')
    setProblem('')
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
    } catch {
      if (turn.current === mine) fail(t`Nie mam dostępu do mikrofonu. Sprawdź, czy jest podłączony, i włącz go w Windows: Ustawienia > Prywatność i zabezpieczenia > Mikrofon.`)
      return
    }
    if (turn.current !== mine) return stream.getTracks().forEach((track) => track.stop())
    const audio = new AudioContext()
    const ear = audio.createAnalyser()
    ear.fftSize = 1024
    audio.createMediaStreamSource(stream).connect(ear)
    const wave = new Float32Array(ear.fftSize)
    const recorder = new MediaRecorder(stream)
    const pieces: Blob[] = []
    recorder.ondataavailable = ({ data }) => pieces.push(data)
    const start = performance.now()
    let [noise, voiced, last] = [0.01, 0, start]
    const timer = setInterval(() => {
      ear.getFloatTimeDomainData(wave)
      const level = Math.sqrt(wave.reduce((sum, one) => sum + one * one, 0) / wave.length)
      const now = performance.now()
      if (level > Math.max(0.01, noise * 3)) {
        voiced += 50
        last = now
      } else noise = noise * 0.95 + level * 0.05
      if (meter.current) meter.current.style.transform = `scaleX(${Math.min(1, level * 8)})`
      const spoke = voiced >= 250
      if (spoke ? now - last > PAUSE || now - start > LONGEST : now - start > NOBODY) stop(spoke)
    }, 50)
    let done = false
    const stop = (send: boolean) => {
      if (done) return
      done = true
      stopMic.current = null
      clearInterval(timer)
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop())
        void audio.close()
        if (turn.current !== mine) return
        if (send) void hear(new Blob(pieces, { type: recorder.mimeType }))
        else off()
      }
      recorder.stop()
    }
    stopMic.current = stop
    recorder.start()
  }

  async function hear(blob: Blob) {
    const mine = go('hearing')
    try {
      const heard = await window.garden.hear(await toPcm(blob))
      if (turn.current !== mine) return
      if (!heard.ok) return fail(heard.error)
      if (!heard.value) return void listen()
      mark.current = latest.current.agent.messages.at(-1)?.id ?? 0
      const sent = await latest.current.submit(heard.value)
      if (turn.current !== mine) return
      if (sent) go('waiting')
      else off()
    } catch {
      if (turn.current === mine) fail(t`Nie udało się rozpoznać mowy. Spróbuj jeszcze raz.`)
    }
  }

  function speak(text: string) {
    const mine = go('speaking')
    const voice = pickVoice()
    const parts = readable(text)
    // Bez głosu w tym języku odpowiedź zostaje tylko w czacie.
    if (!voice || !parts.length) return void listen()
    const [pitch, rate] = TONE[who] ?? [1, 1]
    const next = () => {
      if (turn.current !== mine) return
      const part = parts.shift()
      if (part === undefined) return void listen()
      const speech = new SpeechSynthesisUtterance(part)
      Object.assign(speech, { voice, lang: voice.lang, pitch, rate, onend: next, onerror: next })
      speechSynthesis.speak(speech)
    }
    next()
  }

  // Postać skończyła: czytamy jej ostatnie słowa. O zgodzie i przerwie decyduje się tylko w okienku, nigdy głosem.
  const ask = agent.asks[0]
  const last = agent.messages.filter((message) => message.id > mark.current && message.text && message.from !== 'me').at(-1)
  const words = agent.messages.filter((message) => message.id > mark.current && message.text && (message.from === 'agent' || message.from === 'error')).at(-1) ?? last
  const rests = agent.status === 'idle' && !agent.queue.length
  useEffect(() => {
    if (phase !== 'waiting' || !rests || !words) return
    speak(agent.paused ? t`Mam przerwę. Zdecyduj w okienku, czy pracować dalej.` : words.text)
  }, [phase, rests, words?.id])
  useEffect(() => {
    const voice = phase === 'waiting' && ask && pickVoice()
    if (voice) speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(t`Potrzebuję Twojej zgody. Szczegóły są w okienku.`), { voice, lang: voice.lang }))
  }, [phase, ask?.id])

  async function install() {
    const mine = go('loading')
    setPercent(0)
    const timer = setInterval(() => void window.garden.voiceStatus().then((now) => now.state === 'loading' && setPercent(now.percent)), 500)
    const done = await window.garden.installVoice()
    clearInterval(timer)
    if (turn.current !== mine) return
    if (done.ok) void listen()
    else fail(done.error)
  }

  async function toggle() {
    if (phase !== 'off') return off()
    speechSynthesis.getVoices() // pierwsze pytanie dopiero wczytuje listę głosów
    const mine = go('hearing')
    const { state } = await window.garden.voiceStatus()
    if (turn.current !== mine) return
    if (state === 'ready') void listen()
    else if (state === 'loading') void install()
    else go('ask')
  }

  /** Koniec wypowiedzi bez czekania na ciszę albo przerwanie czytania. */
  function next() {
    if (phase === 'listening') stopMic.current?.(true)
    else if (phase === 'speaking') {
      turn.current++
      speechSynthesis.cancel()
      void listen()
    }
  }

  return { phase, percent, meter, toggle, install, off, next }
}
