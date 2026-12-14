import type { FastioPhone as FastioState, GameAction, PhoneView } from '../../../shared/types'
import type { Strings } from '../i18n'
import Timer from './Timer'

type Props = {
  t: Strings
  view: PhoneView
  game: FastioState
  onAction: (action: GameAction) => void
  onLobby: () => void
  onLeave: () => void
}

export default function FastioPhone({ t, view, game, onAction, onLobby, onLeave }: Props) {
  const q = game.question
  const locked = game.myAnswer !== null

  return (
    <main className="panel phone-game">
      <header className="phone-game-head">
        <div>
          <p className="eyebrow">{t.game.fastio}</p>
          <h1 className="page-title small">
            {game.stage === 'final' ? t.fastio.final : `${t.fastio.round} / ${game.totalRounds}`}
          </h1>
        </div>
        {game.endsAt ? <Timer endsAt={game.endsAt} /> : null}
      </header>

      {game.stage !== 'final' && q ? (
        <section className="card">
          <p className="question-text small">{q.text}</p>
          <div className="answer-list">
            {q.options.map((option, index) => {
              const mine = game.myAnswer === index
              const correct = game.stage === 'reveal' && game.correctIndex === index
              const wrongMine = game.stage === 'reveal' && mine && game.correctIndex !== index
              return (
                <button
                  key={index}
                  type="button"
                  className={`answer-btn ${mine ? 'picked' : ''} ${correct ? 'correct' : ''} ${wrongMine ? 'wrong' : ''}`}
                  disabled={locked || game.stage !== 'question'}
                  onClick={() => onAction({ type: 'fastio:answer', index })}
                >
                  <span className="option-letter">{String.fromCharCode(65 + index)}</span>
                  <span>{option}</span>
                </button>
              )
            })}
          </div>

          {game.stage === 'question' && locked ? <p className="muted">{t.fastio.locked}</p> : null}
          {game.stage === 'question' && !locked ? <p className="muted">{t.fastio.pick}</p> : null}
          {game.stage === 'reveal' ? (
            <p className={game.myAnswer === game.correctIndex ? 'result-good' : 'result-bad'}>
              {game.myAnswer === game.correctIndex ? t.fastio.correct : t.fastio.wrong}
              {game.points ? ` +${game.points}` : ''}
            </p>
          ) : null}

          {view.isHost ? (
            <button type="button" className="btn ghost full" onClick={() => onAction({ type: 'host:skip' })}>
              {t.imposter.skip}
            </button>
          ) : null}
        </section>
      ) : null}

      {game.stage === 'final' ? (
        <section className="card center-card">
          <p className="big-reveal small">{t.fastio.final}</p>
          <div className="score-board">
            {game.scores.map((s, i) => (
              <div key={s.id} className={`score-row ${i === 0 ? 'winner' : ''}`}>
                <span className="rank">{i + 1}</span>
                <span>{s.name}{s.id === view.meId ? ` (${t.phone.you})` : ''}</span>
                <strong>{s.score}</strong>
              </div>
            ))}
          </div>
          {view.isHost ? (
            <button type="button" className="btn primary full" onClick={onLobby}>{t.phone.lobby}</button>
          ) : (
            <p className="muted">{t.phone.waitingHost}</p>
          )}
        </section>
      ) : null}

      <button type="button" className="btn ghost full" onClick={onLeave}>{t.phone.leave}</button>
    </main>
  )
}

