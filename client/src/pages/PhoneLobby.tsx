import type { GameId, PhoneView } from '../../../shared/types'
import type { Strings } from '../i18n'

type Props = {
  t: Strings
  view: PhoneView
  onPickGame: (gameId: GameId) => void
  onStart: () => void
  onLeave: () => void
}

const GAMES: Array<{ id: GameId; min: number; tag: 'party' | 'trivia' | 'creative' }> = [
  { id: 'imposter', min: 3, tag: 'party' },
  { id: 'fastio', min: 2, tag: 'trivia' },
  { id: 'drawguess', min: 2, tag: 'creative' },
]

export default function PhoneLobby({ t, view, onPickGame, onStart, onLeave }: Props) {
  const nameFor = (id: GameId) =>
    id === 'imposter' ? t.game.imposter : id === 'fastio' ? t.game.fastio : t.game.drawguess
  const descFor = (id: GameId) =>
    id === 'imposter' ? t.game.imposterDesc : id === 'fastio' ? t.game.fastioDesc : t.game.drawguessDesc
  const tagFor = (tag: 'party' | 'trivia' | 'creative') =>
    tag === 'party' ? t.game.party : tag === 'trivia' ? t.game.trivia : t.game.creative

  const selected = GAMES.find((g) => g.id === view.gameId) ?? null
  const connectedCount = view.players.filter((p) => p.connected).length
  const canStart = view.isHost && !!selected && connectedCount >= selected.min

  return (
    <main className="panel phone-lobby">
      <div className="lobby-top">
        <div>
          <p className="eyebrow">{t.screen.room}</p>
          <p className="room-code small">{view.code}</p>
        </div>
        <div className="me-badge">
          <span className="me-name">{view.players.find((p) => p.id === view.meId)?.name ?? t.phone.you}</span>
          {view.isHost ? <span className="badge host">{t.phone.host}</span> : null}
        </div>
      </div>

      <section className="panel-block">
        <div className="panel-head">
          <h2>{t.screen.players}</h2>
          <span className="count">{view.players.length}</span>
        </div>
        <ul className="player-list compact">
          {view.players.map((player) => (
            <li key={player.id} className={`player-row ${player.connected ? '' : 'offline'}`}>
              <span className="player-name">
                {player.name}
                {player.id === view.meId ? <span className="you-mark"> ({t.phone.you})</span> : null}
              </span>
              <span className="player-badges">
                {player.isHost ? <span className="badge host">{t.screen.host}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel-block">
        <div className="panel-head">
          <h2>{t.phone.pickGame}</h2>
        </div>
        <div className="games-list">
          {GAMES.map((game) => {
            const selectedNow = view.gameId === game.id
            const enough = connectedCount >= game.min
            return (
              <button
                key={game.id}
                type="button"
                className={`game-pick ${selectedNow ? 'selected' : ''} ${!view.isHost ? 'readonly' : ''}`}
                onClick={() => view.isHost && onPickGame(game.id)}
                disabled={!view.isHost}
              >
                <div className="game-row-main">
                  <div className="game-row-top">
                    <span className="tag">{tagFor(game.tag)}</span>
                    <span className="min-players">{game.min}+ {t.home.players}</span>
                  </div>
                  <h3>{nameFor(game.id)}</h3>
                  <p>{descFor(game.id)}</p>
                  {view.isHost && selectedNow && !enough ? (
                    <p className="warn">{t.phone.needPlayers}</p>
                  ) : null}
                </div>
                <span className="pick-mark" aria-hidden="true">{selectedNow ? 'â—' : 'â—‹'}</span>
              </button>
            )
          })}
        </div>
      </section>

      <div className="phone-actions">
        {view.isHost ? (
          <button type="button" className="btn primary full" onClick={onStart} disabled={!canStart}>
            {t.phone.start}
          </button>
        ) : (
          <p className="muted waiting-msg">{t.phone.waitingHost}</p>
        )}
        <button type="button" className="btn ghost full" onClick={onLeave}>
          {t.phone.leave}
        </button>
      </div>
    </main>
  )
}

