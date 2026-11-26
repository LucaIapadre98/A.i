import { useEffect, useRef, useState } from 'react'

const CHAT_API_URL = import.meta.env.VITE_CHAT_API_URL || 'http://localhost:8080/api/chat'
const EMPTY_MESSAGES = []

const suggestions = [
  { title: 'Scrivi un testo', prompt: 'Aiutami a scrivere un testo chiaro e coinvolgente' },
  { title: 'Impara qualcosa', prompt: 'Spiegami un argomento complesso in modo semplice' },
  { title: 'Trova idee', prompt: 'Proponimi qualche idea creativa per un nuovo progetto' },
]

function Icon({ name, size = 18 }) {
  const paths = {
    sparkle: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" /><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z" /></>,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    message: <><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5 8 8 0 0 1-3.5-.8L4 20l1.8-4.1a7.5 7.5 0 1 1 14.2-4.4Z" /><path d="M8 11h8M8 14h5" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    arrow: <><path d="M7 10l5 5 5-5" /></>,
  }

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  )
}

function createConversation() {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: 'Nuova chat',
    messages: [],
  }
}

export default function Main() {
  const [conversations, setConversations] = useState(() => [createConversation()])
  const [activeId, setActiveId] = useState(() => conversations[0]?.id)
  const [input, setInput] = useState('')
  const [pending, setPending] = useState(null)
  const [requestError, setRequestError] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const textareaRef = useRef(null)
  const bottomRef = useRef(null)
  const activeConversation = conversations.find((conversation) => conversation.id === activeId)
  const messages = activeConversation?.messages ?? EMPTY_MESSAGES
  const isPending = pending?.conversationId === activeId
  const visibleError = requestError?.conversationId === activeId ? requestError : null

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, isPending, visibleError])

  async function sendToApi(conversationId, nextMessages) {
    setPending({ conversationId })
    setRequestError(null)

    try {
      const response = await fetch(CHAT_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages }),
      })

      if (!response.ok) {
        throw new Error(`Il server ha risposto con errore (${response.status}).`)
      }

      const data = await response.json()
      if (typeof data.reply !== 'string' || !data.reply.trim()) {
        throw new Error('La risposta del server non contiene un campo "reply" valido.')
      }

      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                messages: [...conversation.messages, { role: 'assistant', content: data.reply }],
              }
            : conversation,
        ),
      )
    } catch (error) {
      setRequestError({
        conversationId,
        messages: nextMessages,
        message: error instanceof Error ? error.message : 'Si è verificato un errore imprevisto.',
      })
    } finally {
      setPending(null)
    }
  }

  function submitMessage(text = input) {
    const content = text.trim()
    if (!content || pending || !activeConversation) return

    const nextMessages = [...activeConversation.messages, { role: 'user', content }]
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === activeId
          ? {
              ...conversation,
              title: conversation.messages.length === 0 ? content.slice(0, 40) : conversation.title,
              messages: nextMessages,
            }
          : conversation,
      ),
    )
    setInput('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
    sendToApi(activeId, nextMessages)
  }

  function startNewConversation() {
    const conversation = createConversation()
    setConversations((current) => [conversation, ...current])
    setActiveId(conversation.id)
    setInput('')
    setRequestError(null)
    setSidebarOpen(false)
    textareaRef.current?.focus()
  }

  function selectConversation(id) {
    setActiveId(id)
    setRequestError(null)
    setSidebarOpen(false)
  }

  function handleInputKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submitMessage()
    }
  }

  function handleInputChange(event) {
    setInput(event.target.value)
    event.target.style.height = 'auto'
    event.target.style.height = `${Math.min(event.target.scrollHeight, 180)}px`
  }

  return (
    <div className="chat-app">
      {sidebarOpen && (
        <button
          className="sidebar-backdrop"
          aria-label="Chiudi il menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar${sidebarOpen ? ' sidebar-open' : ''}`}>
        <div className="sidebar-top">
          <a className="brand" href="#" onClick={(event) => event.preventDefault()} aria-label="A.I home">
            <span className="brand-mark"><Icon name="sparkle" size={20} /></span>
            <span>A.I</span>
          </a>
          <button
            className="icon-button sidebar-close"
            aria-label="Chiudi menu"
            onClick={() => setSidebarOpen(false)}
          >
            <Icon name="close" />
          </button>
        </div>

        <button className="new-chat-button" onClick={startNewConversation}>
          <Icon name="plus" size={19} />
          <span>Nuova chat</span>
          <kbd>⌘ K</kbd>
        </button>

        <div className="sidebar-section">
          <span className="sidebar-label">Le tue conversazioni</span>
          <nav className="conversation-list" aria-label="Cronologia chat">
            {conversations.map((conversation) => (
              <button
                key={conversation.id}
                className={`conversation-link${conversation.id === activeId ? ' conversation-active' : ''}`}
                onClick={() => selectConversation(conversation.id)}
                title={conversation.title}
              >
                <Icon name="message" size={17} />
                <span>{conversation.title}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="profile-avatar"><Icon name="user" size={19} /></div>
          <div className="profile-copy">
            <span className="profile-name">Il tuo spazio</span>
            <span className="profile-plan">Assistente personale</span>
          </div>
          <button className="icon-button profile-menu" aria-label="Opzioni profilo">
            <Icon name="arrow" size={17} />
          </button>
        </div>
      </aside>

      <main className="chat-main">
        <header className="topbar">
          <button
            className="icon-button mobile-menu"
            aria-label="Apri menu"
            onClick={() => setSidebarOpen(true)}
          >
            <Icon name="menu" />
          </button>
          <div className="model-picker">
            <span className="model-status" />
            <span>Assistente AI</span>
            <Icon name="arrow" size={15} />
          </div>
          <div className="topbar-note">Uno spazio tutto tuo</div>
        </header>

        <section className={`chat-content${messages.length ? ' chat-content-active' : ''}`}>
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-icon"><Icon name="sparkle" size={27} /></div>
              <p className="eyebrow">IL TUO ASSISTENTE PERSONALE</p>
              <h1>Da dove iniziamo<span>?</span></h1>
              <p className="welcome-description">
                Sono qui per aiutarti a pensare, creare e risolvere.<br className="desktop-break" />
                Chiedimi qualsiasi cosa.
              </p>
              <div className="suggestion-grid">
                {suggestions.map((suggestion, index) => (
                  <button
                    className="suggestion-card"
                    key={suggestion.title}
                    onClick={() => submitMessage(suggestion.prompt)}
                    disabled={Boolean(pending)}
                  >
                    <span className={`suggestion-icon suggestion-icon-${index + 1}`}>
                      <Icon name={index === 0 ? 'message' : index === 1 ? 'search' : 'sparkle'} size={18} />
                    </span>
                    <span className="suggestion-title">{suggestion.title}</span>
                    <span className="suggestion-prompt">{suggestion.prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="message-list" aria-live="polite">
              {messages.map((message, index) => (
                <article className={`message-row message-${message.role}`} key={`${index}-${message.role}`}>
                  <div className={`message-avatar message-avatar-${message.role}`}>
                    {message.role === 'assistant' ? <Icon name="sparkle" size={17} /> : <Icon name="user" size={17} />}
                  </div>
                  <div className="message-body">
                    <span className="message-author">{message.role === 'assistant' ? 'A.I' : 'Tu'}</span>
                    <p>{message.content}</p>
                  </div>
                </article>
              ))}
              {isPending && (
                <article className="message-row message-assistant" aria-label="L'assistente sta scrivendo">
                  <div className="message-avatar message-avatar-assistant"><Icon name="sparkle" size={17} /></div>
                  <div className="message-body">
                    <span className="message-author">A.I</span>
                    <div className="typing-indicator"><i /><i /><i /></div>
                  </div>
                </article>
              )}
              {visibleError && (
                <div className="request-error" role="alert">
                  <span>{visibleError.message}</span>
                  <button
                    onClick={() => sendToApi(visibleError.conversationId, visibleError.messages)}
                    disabled={Boolean(pending)}
                  >
                    Riprova
                  </button>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </section>

        <footer className="composer-area">
          <form
            className="composer"
            onSubmit={(event) => {
              event.preventDefault()
              submitMessage()
            }}
          >
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleInputKeyDown}
              placeholder="Scrivi un messaggio..."
              aria-label="Scrivi un messaggio"
              rows={1}
              disabled={Boolean(pending)}
            />
            <div className="composer-actions">
              <span className="composer-hint">Invio per inviare · Maiusc + Invio per andare a capo</span>
              <button className="send-button" type="submit" disabled={!input.trim() || Boolean(pending)} aria-label="Invia messaggio">
                <Icon name="send" size={18} />
              </button>
            </div>
          </form>
          <p className="disclaimer">L’assistente AI può commettere errori. Verifica le informazioni importanti.</p>
        </footer>
      </main>
    </div>
  )
}
