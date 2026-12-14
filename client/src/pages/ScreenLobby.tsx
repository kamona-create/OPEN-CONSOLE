import type { ScreenView } from '../../../shared/types'
import type { Strings } from '../i18n'

type Props = {
  t: Strings
  view: ScreenView
  onLeave: () => void
}

const GAMES = [
  { id: 'imposter', tag: 'party' },
  { id: 'fastio', tag: 'trivia' },
  { id: 'drawguess', tag: 'creative' },
] as const

export default function ScreenLobby({ t, view, onLeave }: Props) {
  const nameFor = (id: string) =>
    id === 'imposter' ? t.game.imposter : id === 'fastio' ? t.game.fastio : t.game.drawguess
  const descFor = (id: string) =>
    id === 'imposter' ? t.game.imposterDesc : id === 'fastio' ? t.game.fastioDesc : t.game.drawguessDesc
  const tagFor = (id: string) =>
    id === 'party' ? t.game.party : id === 'trivia' ? t.game.trivia : t.game.creative

  return (
    <main className="screen-lobby">
      <div className="screen-top">
        <div>
          <p className="eyebrow">{t.screen.room}</p>
          <p className="room-code" aria-label={t.screen.room}>{view.code || '----'}</p>
          <p className="muted join-hint">{t.screen.joinHint}</p>
        </div>
        <div className="screen-top-right">
          <div className="status-pill">
            <span className="status-dot" aria-hidden="true" />
            <span>{t.screen.waiting}</span>
          </div>
        </div>
      </div>

      <div className="screen-columns">
        <section className="panel-block">
          <div className="panel-head">
            <h2>{t.screen.players}</h2>
            <span className="count">{view.players.length}</span>
          </div>
          {view.players.length === 0 ? (
            <p className="muted empty">{t.screen.noPlayers}</p>
          ) : (
            <ul className="player-list">
              {view.players.map((player) => (
                <li key={player.id} className={`player-row ${player.connected ? '' : 'offline'}`}>
                  <span className="player-name">{player.name}</span>
                  <span className="player-badges">
                    {player.isHost ? <span className="badge host">{t.screen.host}</span> : null}
                    {!player.connected ? <span className="badge off">...</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel-block">
          <div className="panel-head">
            <h2>{t.home.title}</h2>
            <span className="muted small">{t.home.sub}</span>
          </div>
          <div className="games-list">
            {GAMES.map((game) => (
              <article
                key={game.id}
                className={`game-row ${view.gameId === game.id ? 'selected' : ''}`}
              >
                <div className="game-row-main">
                  <span className="tag">{tagFor(game.tag)}</span>
                  <h3>{nameFor(game.id)}</h3>
                  <p>{descFor(game.id)}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <div className="screen-foot">
        <button type="button" className="btn ghost danger-hover" onClick={onLeave}>
          {t.screen.leave}
        </button>
      </div>
    </main>
  )
}

