import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { CONTINUE, GOD_ID, LOOK, type ActorId, type AgentState, type ChatMessage } from '../../shared/types'
import { AttachmentList, ClipButton, pasted, useAttachments } from './Attachments'
import { brainNote, Icon, Portrait } from './Icon'
import { useVoice, type VoicePhase } from './useVoice'
import { t, tr } from '../../shared/i18n'

/** Te dwa teksty rozpoznaje proces główny, więc w pamięci są po polsku, a tłumaczymy je dopiero tutaj. */
const wording = (text: string) => (text === CONTINUE ? tr(CONTINUE) : text.startsWith(LOOK) ? `${tr(LOOK)}${text.slice(LOOK.length)}` : text)


interface Props {
  who: { id: ActorId; name: string; full?: string; role: string; hello: string }
  agent: AgentState
  theme: number
  draft: string
  setDraft: (text: string) => void
  onSent?: (text: string) => void
  placeholder: string
  disabled?: boolean
  /** Na końcu nagłówka. */
  tools?: ReactNode
  /** Między nagłówkiem a rozmową. */
  children?: ReactNode
  /** Nad polem wiadomości. */
  above?: ReactNode
}

const PAUSE = {
  size: t`To duże zadanie, więc pytam, zanim zużyję więcej.`,
  cost: t`Szacowany koszt z dzisiaj doszedł do limitu z ustawień. Dalsza praca będzie kosztować więcej.`,
  plan: t`Zużycie planu doszło do progu z ustawień. Mogę pracować dalej albo poczekać na odnowienie limitu.`
}

const VOICE: Partial<Record<VoicePhase, string>> = { listening: t`Słucham…`, hearing: t`Chwila, rozumiem…`, waiting: t`Pracuję. Odpowiem na głos`, speaking: t`Mówię…` }

const FROM = { tree: t`Od Jesiona`, god: t`Od Gruszko BOGA` }

/** Rozmowa z jedną postacią: wiadomości, prośby o zgodę i pole do pisania. */
export function Conversation({ who, agent, theme, draft, setDraft, onSent, placeholder, disabled = false, tools, children, above }: Props) {
  const messagesRef = useRef<HTMLDivElement>(null)
  const atBottom = useRef(true)
  const busy = agent.status !== 'idle'
  const ask = agent.asks[0]
  const messages: ChatMessage[] = [{ id: 0, from: 'agent', text: who.hello }, ...agent.messages.filter((message) => message.text)]

  // Nowe wiadomości przewijają rozmowę, chyba że użytkownik czyta wyżej.
  useLayoutEffect(() => {
    const box = messagesRef.current
    if (box && atBottom.current) box.scrollTop = box.scrollHeight
  }, [agent])

  const { files, setFiles, problem, setProblem, add } = useAttachments(disabled)
  const [sending, setSending] = useState(false)
  const [over, setOver] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const drop = useRef(add)
  drop.current = add

  // Pliki można upuścić na całą rozmowę, a nie tylko na pole wiadomości.
  useEffect(() => {
    const panel = form.current!.parentElement!
    const holds = (event: DragEvent) => !!event.dataTransfer?.types.includes('Files')
    const onOver = (event: DragEvent) => {
      if (!holds(event)) return
      event.preventDefault()
      setOver(true)
    }
    const onLeave = (event: DragEvent) => !panel.contains(event.relatedTarget as Node | null) && setOver(false)
    const onDrop = (event: DragEvent) => {
      if (!holds(event)) return
      event.preventDefault()
      setOver(false)
      // Folder też przychodzi jako plik, ale nie da się go przeczytać.
      const items = [...event.dataTransfer!.items].filter((item) => item.kind === 'file' && !item.webkitGetAsEntry()?.isDirectory)
      drop.current(items.flatMap((item) => item.getAsFile() ?? []))
    }
    panel.addEventListener('dragover', onOver)
    panel.addEventListener('dragleave', onLeave)
    panel.addEventListener('drop', onDrop)
    return () => {
      panel.removeEventListener('dragover', onOver)
      panel.removeEventListener('dragleave', onLeave)
      panel.removeEventListener('drop', onDrop)
    }
  }, [])

  async function send(text: string, spoken = false): Promise<boolean> {
    if ((!text && !files.length) || disabled || sending) return false
    atBottom.current = true
    setSending(true)
    try {
      const uploads = await Promise.all(files.map(async (file) => ({ name: file.name, data: new Uint8Array(await file.arrayBuffer()) })))
      const sent = await window.garden.send(who.id, text, uploads, spoken)
      // Po błędzie wiadomość i pliki zostają, żeby można było poprawić i wysłać znowu.
      if (!sent.ok) {
        if (spoken) setDraft(text)
        setProblem(sent.error)
        return false
      }
      setProblem('')
      setFiles([])
      if (!spoken) setDraft('')
      onSent?.(text || t`Pliki do obejrzenia`)
      return true
    } catch {
      setProblem(t`Nie udało się przeczytać plików. Dołącz je jeszcze raz.`)
      return false
    } finally {
      setSending(false)
    }
  }
  const voice = useVoice(who.id, agent, (text) => send(text, true), setProblem)

  return (
    <>
      <div className="chat-head">
        <Portrait id={who.id} theme={theme} size="big" />
        <div>
          <h2>{who.full ?? who.name}</h2>
          <p title={brainNote(agent)}>{who.role}</p>
        </div>
        {tools}
      </div>
      {children}

      <div
        className="messages"
        ref={messagesRef}
        aria-live="polite"
        onScroll={({ currentTarget: box }) => {
          atBottom.current = box.scrollHeight - box.scrollTop - box.clientHeight < 40
        }}
      >
        {messages.map((message) => (
          <p key={message.id} className={`${message.from === 'note' ? '' : 'pb'} message from-${message.from}`}>
            {(message.from === 'tree' || message.from === 'god') && <strong>{FROM[message.from]}</strong>}
            {wording(message.text)}
          </p>
        ))}
        {!agent.fresh && !busy && !agent.paused && (
          <button className="new-talk" title={t`Dawna rozmowa zostanie na ekranie, ale nie będzie wysyłana od nowa, więc zużyjesz mniej limitu`} onClick={() => void window.garden.newTalk(who.id)}>
            {t`Nowy temat? Zacznij nową rozmowę`}
          </button>
        )}
      </div>
      {above}

      {ask && (
        <div className="pb ask" key={ask.id}>
          <h3>{ask.options ? t`${who.name} pyta` : t`${who.name} prosi o zgodę`}</h3>
          {ask.options ? <p className="ask-text">{ask.detail}</p> : <p>{ask.question}</p>}
          {!ask.options && <code tabIndex={0}>{ask.detail}</code>}
          <div className={`ask-actions ${ask.options ? 'ask-options' : ''}`}>
            {ask.options ? (
              <>
                {ask.options.map((option, index) => (
                  <button key={index} className="pb allow" onClick={() => void window.garden.answer(ask.id, index)}>
                    {option}
                  </button>
                ))}
                <button className="pb deny" onClick={() => void window.garden.answer(ask.id, false)}>
                  {t`Odpowiem w czacie`}
                </button>
              </>
            ) : (
              <>
                <button className="pb allow" onClick={() => void window.garden.answer(ask.id, true)}>
                  {t`Zezwól`}
                </button>
                <button className="pb deny" onClick={() => void window.garden.answer(ask.id, false)}>
                  {t`Odrzuć`}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {agent.paused && !busy && (
        <div className="pb ask">
          <h3>{who.name} {t`ma przerwę`}</h3>
          <p>{PAUSE[agent.paused]}</p>
          <div className="ask-actions">
            <button className="pb allow" disabled={disabled} onClick={() => void window.garden.send(who.id, CONTINUE)}>
              {tr(CONTINUE)}
            </button>
            <button className="pb deny" onClick={() => void window.garden.stop(who.id)}>
              {t`Zakończ`}
            </button>
          </div>
        </div>
      )}

      {voice.phase === 'ask' && (
        <div className="pb ask">
          <h3>{t`Rozmowa głosowa`}</h3>
          <p>{t`Najpierw pobiorę raz program do rozpoznawania mowy, około 200 MB. Nagrania zostają na tym komputerze, a do Claude trafia tylko tekst.`}</p>
          <p>{t`Gdy skończysz mówić, wiadomość wyśle się sama.`}</p>
          <div className="ask-actions">
            <button className="pb allow" onClick={() => void voice.install()}>
              {t`Pobierz`}
            </button>
            <button className="pb deny" onClick={voice.off}>
              {t`Anuluj`}
            </button>
          </div>
        </div>
      )}
      {voice.phase !== 'off' && voice.phase !== 'ask' && (
        <div className="pb voice" data-phase={voice.phase}>
          <span role="status">{voice.phase === 'loading' ? t`Pobieram rozpoznawanie mowy…` : VOICE[voice.phase]}</span>
          {voice.phase === 'loading' && <span>{voice.percent}%</span>}
          {(voice.phase === 'listening' || voice.phase === 'speaking') && (
            <button type="button" className="pb light" onClick={voice.next}>
              {voice.phase === 'listening' ? t`Wyślij` : t`Pomiń`}
            </button>
          )}
          {voice.phase === 'listening' && (
            <span className="voice-level" aria-hidden="true">
              <i ref={voice.meter} />
            </span>
          )}
        </div>
      )}

      <form className="composer" ref={form} data-over={over || undefined} onSubmit={(event) => {
        event.preventDefault()
        void send(draft.trim())
      }}>
        {agent.queue.length > 0 && (
          <ol className="queue" aria-label={t`Kolejka`}>
            {agent.queue.map((one) => (
              <li key={one.id} className={`pb from-${one.from}`}>
                <span title={one.text}>{wording(one.text)}</span>
                {one.from === 'me' && (
                  <button type="button" aria-label={t`Usuń z kolejki: ${one.text}`} title={t`Usuń z kolejki`} onClick={() => void window.garden.unqueue(who.id, one.id)}>
                    <Icon name="close" />
                  </button>
                )}
              </li>
            ))}
          </ol>
        )}
        {over && <p className="hint">{t`Upuść pliki tutaj`}</p>}
        {problem && (
          <p role="alert" className="pb notice bad">
            {problem}
          </p>
        )}
        {files.length > 0 && <AttachmentList files={files} onRemove={(index) => setFiles(files.filter((_, other) => other !== index))} />}
        <div className="composer-row">
          <ClipButton disabled={disabled} onPick={add} />
          <input
            className="pb"
            id="msg"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onPaste={(event) => {
              // Tekst z Worda ma w schowku także swój obrazek, a wtedy chodzi o tekst.
              if (!event.clipboardData.files.length || event.clipboardData.types.includes('text/plain')) return
              event.preventDefault()
              add(pasted(event.clipboardData))
            }}
            autoComplete="off"
            aria-label={t`Wiadomość, ${who.name}`}
            placeholder={busy ? t`Dopisz do kolejki` : placeholder}
            disabled={disabled}
          />
          <button key="mic" className={`pb ${voice.phase === 'off' ? 'light' : 'dark'}`} type="button" aria-pressed={voice.phase !== 'off'} aria-label={voice.phase === 'off' ? t`Rozmowa głosowa` : t`Zakończ rozmowę głosową`} title={voice.phase === 'off' ? t`Rozmowa głosowa` : t`Zakończ rozmowę głosową`} disabled={disabled} onClick={() => void voice.toggle()}>
            <Icon name="mic" />
          </button>
          {busy && (
            <button key="stop" className="pb light" type="button" aria-label={t`Zatrzymaj`} title={who.id === GOD_ID ? t`Zatrzymaj wszystko, co zlecił` : t`Zatrzymaj`} onClick={() => void window.garden.stop(who.id)}>
              <Icon name="stop" />
            </button>
          )}
          <button key="send" className="pb dark" type="submit" aria-label={busy ? t`Dodaj do kolejki` : t`Wyślij`} title={busy ? t`Dodaj do kolejki. Zacznę, gdy skończę obecne zadanie` : t`Wyślij. Naraz pracują najwyżej 2 postacie`} disabled={disabled || sending}>
            <Icon name="send" />
          </button>
        </div>
      </form>
    </>
  )
}
