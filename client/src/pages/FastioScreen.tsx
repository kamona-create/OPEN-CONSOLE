import type { FastioScreen as FastioState, ScreenView } from '../../../shared/types'
import type { Strings } from '../i18n'
import Timer from './Timer'

type Props = {
  t: Strings
  view: ScreenView
  game: FastioState
  onLeave: () => void
}

export default function FastioScreen({ t, view, game, onLeave }: Props) {
  const q = game.question

  return (
    <main className="screen-game">
      <header className="game-head">
        <div>
          <p className="eyebrow">{t.game.fastio} Â· {t.screen.room} {view.code}</p>
          <h1 className="game-title">
            {game.stage === 'final' ? t.fastio.final : `${t.fastio.round} ${game.round}/${game.totalRounds}`}
          </h1>
        </div>
        {game.endsAt ? <Timer endsAt={game.endsAt} /> : null}
      </header>

      {game.stage !== 'final' && q ? (
        <section className="game-panel">
          <p className="question-text">{q.text}</p>
          <div className="options-grid">
            {q.options.map((option, index) => {
              const isCorrect = game.stage === 'reveal' && game.correctIndex === index
              const isWrongPick = game.stage === 'reveal' && game.correctIndex !== index
              return (
                <div key={index} className={`option-tile ${isCorrect ? 'correct' : ''} ${isWrongPick && !isCorrect ? 'dim' : ''}`}>
                  <span className="option-letter">{String.fromCharCode(65 + index)}</span>
                  <span className="option-text">{option}</span>
                </div>
              )
            })}
          </div>
          <p className="muted mt">{game.answeredCount} / {game.totalPlayers} {t.fastio.answered}</p>

          {game.stage === 'reveal' && game.roundPoints.length > 0 ? (
            <div className="round-points">
              {game.roundPoints.map((row) => (
                <span key={row.id} className="point-pill">+{row.points} {row.name}</span>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      {game.stage === 'final' ? (
        <section className="game-panel center">
          <p className="big-reveal">{t.fastio.final}</p>
          <div className="score-board big">
            {game.scores.map((s, i) => (
              <div key={s.id} className={`score-row ${i === 0 ? 'winner' : ''}`}>
                <span className="rank">{i + 1}</span>
                <span className="score-name">{s.name}</span>
                <strong className="score-val">{s.score}</strong>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="score-strip">
        {game.scores.map((s) => (
          <div key={s.id} className="score-chip">
            <span className="score-name">{s.name}</span>
            <span className="score-val">{s.score}</span>
          </div>
        ))}
      </section>

      <div className="screen-foot">
        <button type="button" className="btn ghost danger-hover" onClick={onLeave}>{t.screen.leave}</button>
      </div>
    </main>
  )
}

