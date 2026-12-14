import type { GameAction, ImposterPhone as ImposterState, PhoneView } from '../../../shared/types'
import type { Strings } from '../i18n'
import Timer from './Timer'

type Props = {
  t: Strings
  view: PhoneView
  game: ImposterState
  onAction: (action: GameAction) => void
  onLobby: () => void
  onLeave: () => void
}

export default function ImposterPhone({ t, view, game, onAction, onLobby, onLeave }: Props) {
  const others = view.players.filter((p) => p.id !== view.meId)

  return (
    <main className="panel phone-game">
      <header className="phone-game-head">
        <div>
          <p className="eyebrow">{t.game.imposter}</p>
          <h1 className="page-title small">
            {game.stage === 'reveal' ? t.imposter.reveal
              : game.stage === 'discuss' ? t.imposter.discuss
              : game.stage === 'vote' ? t.imposter.vote
              : t.imposter.result}
          </h1>
        </div>
        {game.endsAt ? <Timer endsAt={game.endsAt} /> : null}
      </header>

      {game.stage === 'reveal' && (
        <section className="card center-card">
          <p className="muted">{t.imposter.category}: <strong>{game.category}</strong></p>
          {game.role === 'imposter' ? (
            <>
              <p className="role-badge danger">{t.imposter.youAreImposter}</p>
              <p className="muted">{t.imposter.imposterHint}</p>
            </>
          ) : (
            <>
              <p className="muted">{t.imposter.yourWord}</p>
              <p className="secret-word">{game.word}</p>
            </>
          )}
          <button
            type="button"
            className={`btn full ${game.seen ? 'ghost' : 'primary'}`}
            onClick={() => onAction({ type: 'imposter:seen' })}
            disabled={game.seen}
          >
            {game.seen ? t.imposter.waitingOthers : t.imposter.gotIt}
          </button>
        </section>
      )}

      {game.stage === 'discuss' && (
        <section className="card center-card">
          <p className="muted">{t.imposter.category}: <strong>{game.category}</strong></p>
          {game.role === 'imposter' ? (
            <p className="role-badge danger">{t.imposter.youAreImposter}</p>
          ) : (
            <p className="secret-word small">{game.word}</p>
          )}
          <p className="muted">{t.imposter.discussHint}</p>
          {view.isHost ? (
            <button type="button" className="btn ghost full" onClick={() => onAction({ type: 'host:skip' })}>
              {t.imposter.skip}
            </button>
          ) : null}
        </section>
      )}

      {game.stage === 'vote' && (
        <section className="card">
          <p className="muted">{t.imposter.voteHint}</p>
          <div className="vote-list">
            {others.map((player) => {
              const picked = game.votedFor === player.id
              return (
                <button
                  key={player.id}
                  type="button"
                  className={`vote-btn ${picked ? 'picked' : ''}`}
                  onClick={() => onAction({ type: 'imposter:vote', targetId: player.id })}
                  disabled={game.votedFor !== null}
                >
                  <span>{player.name}</span>
                  {picked ? <span className="pick-mark">â—</span> : null}
                </button>
              )
            })}
          </div>
          {game.votedFor ? <p className="muted">{t.imposter.voted}</p> : null}
          {view.isHost ? (
            <button type="button" className="btn ghost full" onClick={() => onAction({ type: 'host:skip' })}>
              {t.imposter.skip}
            </button>
          ) : null}
        </section>
      )}

      {game.stage === 'result' && (
        <section className="card center-card">
          <p className={`result-banner ${game.caught ? 'good' : 'bad'}`}>
            {game.caught ? t.imposter.caught : t.imposter.escaped}
          </p>
          <p className="muted">{t.imposter.wasImposter}</p>
          <p className="big-reveal small">{game.imposterName}</p>
          <p className="muted">{t.imposter.wordWas}: <strong className="accent">{game.word}</strong></p>

          <div className="score-board">
            {game.scores.map((s) => (
              <div key={s.id} className="score-row">
                <span>{s.name}{s.id === view.meId ? ` (${t.phone.you})` : ''}</span>
                <strong>{s.score}</strong>
              </div>
            ))}
          </div>

          {view.isHost ? (
            <button type="button" className="btn primary full" onClick={onLobby}>
              {t.phone.lobby}
            </button>
          ) : (
            <p className="muted">{t.phone.waitingHost}</p>
          )}
        </section>
      )}

      <button type="button" className="btn ghost full" onClick={onLeave}>{t.phone.leave}</button>
    </main>
  )
}

