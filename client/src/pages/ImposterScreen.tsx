import type { ImposterScreen as ImposterState, ScreenView } from '../../../shared/types'
import type { Strings } from '../i18n'
import Timer from './Timer'

type Props = {
  t: Strings
  view: ScreenView
  game: ImposterState
  onLeave: () => void
}

export default function ImposterScreen({ t, view, game, onLeave }: Props) {
  return (
    <main className="screen-game">
      <header className="game-head">
        <div>
          <p className="eyebrow">{t.game.imposter} Â· {t.screen.room} {view.code}</p>
          <h1 className="game-title">
            {game.stage === 'reveal' ? t.imposter.reveal
              : game.stage === 'discuss' ? t.imposter.discuss
              : game.stage === 'vote' ? t.imposter.vote
              : t.imposter.result}
          </h1>
        </div>
        {game.endsAt ? <Timer endsAt={game.endsAt} /> : null}
      </header>

      {game.stage === 'reveal' && (
        <section className="game-panel center">
          <p className="muted">{t.imposter.category}</p>
          <p className="big-reveal">{game.category}</p>
          <p className="muted mt">{game.readyCount} / {game.totalPlayers} {t.imposter.gotIt.toLowerCase()}</p>
        </section>
      )}

      {game.stage === 'discuss' && (
        <section className="game-panel center">
          <p className="muted">{t.imposter.category}: <strong>{game.category}</strong></p>
          <p className="big-reveal">{t.imposter.discussHint}</p>
        </section>
      )}

      {game.stage === 'vote' && (
        <section className="game-panel center">
          <p className="big-reveal">{t.imposter.voteHint}</p>
          <p className="muted mt">{game.votedCount} / {game.totalPlayers} {t.imposter.vote.toLowerCase()}</p>
        </section>
      )}

      {game.stage === 'result' && (
        <section className="game-panel center">
          <p className={`result-banner ${game.caught ? 'good' : 'bad'}`}>
            {game.caught ? t.imposter.caught : t.imposter.escaped}
          </p>
          <p className="muted mt">{t.imposter.wasImposter}</p>
          <p className="big-reveal">{game.imposterName}</p>
          <p className="muted mt">{t.imposter.wordWas}: <strong className="accent">{game.word}</strong></p>

          <div className="votes-grid">
            {game.votes.map((v) => (
              <div key={v.voterId} className="vote-row">
                <span>{v.voterName}</span>
                <span className="vote-arrow">â†’</span>
                <span className={v.targetId === game.imposterId ? 'vote-hit' : ''}>
                  {v.targetName ?? t.imposter.noVote}
                </span>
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

