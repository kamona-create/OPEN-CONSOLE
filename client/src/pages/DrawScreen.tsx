import type { DrawScreen as DrawState, ScreenView } from '../../../shared/types'
import type { Strings } from '../i18n'
import DrawCanvas from './DrawCanvas'
import Timer from './Timer'

type Props = {
  t: Strings
  view: ScreenView
  game: DrawState
  onLeave: () => void
}

export default function DrawScreen({ t, view, game, onLeave }: Props) {
  return (
    <main className="screen-game">
      <header className="game-head">
        <div>
          <p className="eyebrow">{t.game.drawguess} Â· {t.screen.room} {view.code}</p>
          <h1 className="game-title">
            {game.stage === 'final'
              ? t.draw.final
              : `${t.draw.round} ${game.round}/${game.totalRounds} Â· ${game.drawerName} ${t.draw.drawerIs}`}
          </h1>
        </div>
        {game.endsAt ? <Timer endsAt={game.endsAt} /> : null}
      </header>

      {game.stage !== 'final' ? (
        <section className="draw-layout">
          <div className="draw-board">
            <DrawCanvas strokes={game.strokes} />
            {game.stage === 'reveal' ? (
              <div className="draw-reveal-overlay">
                <p className="muted">{t.draw.reveal}</p>
                <p className="big-reveal">{game.word}</p>
              </div>
            ) : null}
          </div>
          <aside className="draw-side">
            <div className="panel-block compact">
              <div className="panel-head">
                <h2>{t.draw.guessWord}</h2>
                <span className="count">{game.correctCount}/{game.totalGuessers}</span>
              </div>
              <div className="guess-feed">
                {game.guesses.length === 0 ? (
                  <p className="muted empty">{t.draw.noGuesses}</p>
                ) : (
                  game.guesses.slice(-8).map((g) => (
                    <div key={g.id} className={`guess-row ${g.correct ? 'correct' : ''}`}>
                      <span className="guess-name">{g.name}</span>
                      <span className="guess-text">{g.correct ? t.draw.correct : g.text}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </aside>
        </section>
      ) : (
        <section className="game-panel center">
          <p className="big-reveal">{t.draw.final}</p>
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
      )}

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

