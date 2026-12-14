import { useEffect, useMemo, useState } from 'react'
import type { ErrorCode, GameAction, GameId, Lang, PhoneView, ScreenView } from '../../shared/types'
import './App.css'
import { getInitialLang, otherLang, saveLang, STRINGS } from './i18n'
import { createSocket } from './net'
import DrawPhone from './pages/DrawPhone'
import DrawScreen from './pages/DrawScreen'
import FastioPhone from './pages/FastioPhone'
import FastioScreen from './pages/FastioScreen'
import ImposterPhone from './pages/ImposterPhone'
import ImposterScreen from './pages/ImposterScreen'
import PhoneJoin from './pages/PhoneJoin'
import PhoneLobby from './pages/PhoneLobby'
import PlatformSelect from './pages/PlatformSelect'
import ScreenLobby from './pages/ScreenLobby'
import Start from './pages/Start'

type Page = 'start' | 'platform' | 'screen' | 'phone'

const SCREEN_KEY = 'open-console:screen'
const PHONE_KEY = 'open-console:phone'

type ScreenSession = { code: string; token: string }
type PhoneSession = { code: string; token: string; playerId: string; name: string }

function loadJSON<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function saveJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore
  }
}

function clearKey(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    // ignore
  }
}

function App() {
  const [page, setPage] = useState<Page>('start')
  const [lang, setLang] = useState<Lang>(getInitialLang)
  const [connected, setConnected] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const [, setScreenSession] = useState<ScreenSession | null>(() => loadJSON<ScreenSession>(SCREEN_KEY))
  const [screenView, setScreenView] = useState<ScreenView | null>(null)

  const [phoneSession, setPhoneSession] = useState<PhoneSession | null>(() => loadJSON<PhoneSession>(PHONE_KEY))
  const [phoneView, setPhoneView] = useState<PhoneView | null>(null)
  const [joinBusy, setJoinBusy] = useState(false)

  const socket = useMemo(() => createSocket(), [])
  const t = STRINGS[lang]

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    saveLang(lang)
  }, [lang])

  useEffect(() => {
    function onConnect() {
      setConnected(true)
      setNotice(null)
      // rejoin active session
      if (page === 'screen') {
        const saved = loadJSON<ScreenSession>(SCREEN_KEY)
        if (saved) {
          socket.emit('screen:rejoin', { code: saved.code, token: saved.token }, (res) => {
            if (!res.ok) {
              clearKey(SCREEN_KEY)
              setScreenSession(null)
              socket.emit('room:create', { lang }, (created) => {
                if (created.ok) {
                  const next = { code: created.code, token: created.token }
                  setScreenSession(next)
                  saveJSON(SCREEN_KEY, next)
                }
              })
            }
          })
        } else {
          socket.emit('room:create', { lang }, (created) => {
            if (created.ok) {
              const next = { code: created.code, token: created.token }
              setScreenSession(next)
              saveJSON(SCREEN_KEY, next)
            }
          })
        }
      }

      if (page === 'phone') {
        const saved = loadJSON<PhoneSession>(PHONE_KEY)
        if (saved) {
          socket.emit('room:join', { code: saved.code, name: saved.name, lang, token: saved.token }, (res) => {
            if (res.ok) {
              const next = { code: res.code, token: res.token, playerId: res.playerId, name: saved.name }
              setPhoneSession(next)
              saveJSON(PHONE_KEY, next)
            } else {
              // keep session but show notice; user may retype code
              setNotice(t.notice[res.error as ErrorCode] ?? t.notice.roomNotFound)
            }
          })
        }
      }
    }

    function onDisconnect() {
      setConnected(false)
    }

    function onScreenView(view: ScreenView) {
      setScreenView(view)
    }
    function onPhoneView(view: PhoneView) {
      setPhoneView(view)
      // sync language with room if host hasn't forced? no, room lang is display lang; keep user preference
    }
    function onRoomClosed() {
      setScreenView(null)
      setPhoneView(null)
      clearKey(PHONE_KEY)
      setPhoneSession(null)
      setNotice(t.phone.roomClosed)
      setPage('platform')
    }
    function onNotice(payload: { code: ErrorCode }) {
      const msg = t.notice[payload.code] ?? payload.code
      setNotice(msg)
      window.setTimeout(() => setNotice((current) => (current === msg ? null : current)), 2600)
    }

    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    socket.on('screen:view', onScreenView)
    socket.on('phone:view', onPhoneView)
    socket.on('room:closed', onRoomClosed)
    socket.on('notice', onNotice)

    if (socket.connected) onConnect()

    return () => {
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
      socket.off('screen:view', onScreenView)
      socket.off('phone:view', onPhoneView)
      socket.off('room:closed', onRoomClosed)
      socket.off('notice', onNotice)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, page, lang])

  function toggleLang() {
    const next = otherLang(lang)
    setLang(next)
    // inform server if we're host in lobby
    if (phoneView?.isHost && phoneView.phase === 'lobby') {
      socket.emit('room:setLang', { lang: next })
    }
  }

  function goPlatform() {
    setNotice(null)
    setPage('platform')
  }

  function chooseScreen() {
    setNotice(null)
    setScreenView(null)
    setPage('screen')
    if (socket.connected) {
      const saved = loadJSON<ScreenSession>(SCREEN_KEY)
      if (saved) {
        socket.emit('screen:rejoin', { code: saved.code, token: saved.token }, (res) => {
          if (!res.ok) {
            clearKey(SCREEN_KEY)
            setScreenSession(null)
            socket.emit('room:create', { lang }, (created) => {
              if (created.ok) {
                const next = { code: created.code, token: created.token }
                setScreenSession(next)
                saveJSON(SCREEN_KEY, next)
              }
            })
          }
        })
      } else {
        socket.emit('room:create', { lang }, (res) => {
          if (res.ok) {
            const next = { code: res.code, token: res.token }
            setScreenSession(next)
            saveJSON(SCREEN_KEY, next)
          }
        })
      }
    }
  }

  function choosePhone() {
    setNotice(null)
    setPhoneView(null)
    setPage('phone')
  }

  function joinRoom(name: string, code: string) {
    setJoinBusy(true)
    setNotice(null)
    const saved = loadJSON<PhoneSession>(PHONE_KEY)
    const token = saved && saved.code === code.toUpperCase() ? saved.token : undefined
    socket.emit('room:join', { code: code.toUpperCase().trim(), name: name.trim(), lang, token }, (res) => {
      setJoinBusy(false)
      if (res.ok) {
        const next = { code: res.code, token: res.token, playerId: res.playerId, name: name.trim() }
        setPhoneSession(next)
        saveJSON(PHONE_KEY, next)
      } else {
        setNotice(t.notice[res.error as ErrorCode] ?? t.notice.roomNotFound)
      }
    })
  }

  function leavePhone() {
    socket.emit('room:leave')
    clearKey(PHONE_KEY)
    setPhoneSession(null)
    setPhoneView(null)
    setPage('platform')
  }

  function leaveScreen() {
    socket.emit('room:leave')
    clearKey(SCREEN_KEY)
    setScreenSession(null)
    setScreenView(null)
    setPage('platform')
  }

  function sendAction(action: GameAction) {
    socket.emit('game:action', action)
  }

  function startGame() {
    socket.emit('game:start')
  }

  function pickGame(gameId: GameId) {
    socket.emit('room:setGame', { gameId })
  }

  function backToLobby() {
    socket.emit('room:lobby')
  }

  const shell = (content: React.ReactNode) => (
    <div className="app">
      <div className="topbar">
        <button type="button" className="brand-mark" onClick={() => setPage('start')}>
          <img className="brand-logo" src="/logo.png" alt="" aria-hidden="true" />
          {t.brand}
        </button>
        <div className="topbar-right">
          <span className={`conn ${connected ? 'ok' : 'off'}`} aria-label={connected ? 'connected' : 'disconnected'} />
          <button type="button" className="lang-btn" onClick={toggleLang}>{lang === 'en' ? 'عربي' : 'EN'}</button>
        </div>
      </div>

      {notice ? <div className="notice" role="status">{notice}</div> : null}

      {content}

      <footer className="site-footer">
        <span>{t.start.footer}</span>
      </footer>
    </div>
  )

  if (page === 'start') {
    return shell(<Start t={t} onStart={goPlatform} />)
  }

  if (page === 'platform') {
    return shell(
      <PlatformSelect
        t={t}
        onScreen={chooseScreen}
        onPhone={choosePhone}
        onBack={() => setPage('start')}
      />,
    )
  }

  if (page === 'screen') {
    // screen display: lobby or active game. no controls except leave.
    if (!screenView) {
      return shell(
        <main className="panel screen-loading">
          <p className="eyebrow">{t.platform.screen}</p>
          <h1 className="big-title">{t.phone.connecting}</h1>
          <p className="muted">{connected ? '...' : t.notice.disconnected}</p>
          <button type="button" className="btn ghost" onClick={leaveScreen}>
            {t.screen.leave}
          </button>
        </main>,
      )
    }

    if (screenView.phase === 'lobby' || !screenView.game) {
      return shell(<ScreenLobby t={t} view={screenView} onLeave={leaveScreen} />)
    }

    const game = screenView.game
    if (game.kind === 'imposter') {
      return shell(<ImposterScreen t={t} view={screenView} game={game} onLeave={leaveScreen} />)
    }
    if (game.kind === 'fastio') {
      return shell(<FastioScreen t={t} view={screenView} game={game} onLeave={leaveScreen} />)
    }
    return shell(<DrawScreen t={t} view={screenView} game={game} onLeave={leaveScreen} />)
  }

  // phone
  if (!phoneView) {
    return shell(
      <PhoneJoin
        t={t}
        busy={joinBusy}
        initialName={phoneSession?.name ?? ''}
        initialCode={phoneSession?.code ?? ''}
        onJoin={joinRoom}
        onBack={goPlatform}
      />,
    )
  }

  if (phoneView.phase === 'lobby' || !phoneView.game) {
    return shell(
      <PhoneLobby
        t={t}
        view={phoneView}
        onPickGame={pickGame}
        onStart={startGame}
        onLeave={leavePhone}
      />,
    )
  }

  const game = phoneView.game
  if (game.kind === 'imposter') {
    return shell(<ImposterPhone t={t} view={phoneView} game={game} onAction={sendAction} onLobby={backToLobby} onLeave={leavePhone} />)
  }
  if (game.kind === 'fastio') {
    return shell(<FastioPhone t={t} view={phoneView} game={game} onAction={sendAction} onLobby={backToLobby} onLeave={leavePhone} />)
  }
  return shell(<DrawPhone t={t} view={phoneView} game={game} onAction={sendAction} onLobby={backToLobby} onLeave={leavePhone} />)
}

export default App

