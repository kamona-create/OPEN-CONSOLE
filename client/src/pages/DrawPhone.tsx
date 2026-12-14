import { useEffect, useState } from 'react'
import type { DrawPhone as DrawState, GameAction, PhoneView, Stroke } from '../../../shared/types'
import type { Strings } from '../i18n'
import DrawCanvas from './DrawCanvas'
import Timer from './Timer'

type Props = {
  t: Strings
  view: PhoneView
  game: DrawState
  onAction: (action: GameAction) => void
  onLobby: () => void
  onLeave: () => void
}

export default function DrawPhone({ t, view, game, onAction, onLobby, onLeave }: Props) {
  const [guess, setGuess] = useState('')
  const [pending, setPending] = useState<Stroke[]>([])
  const [seenCount, setSeenCount] = useState(game.strokes.length)

  // Clear optimistic strokes when server state catches up or round resets.
  useEffect(() => {
    if (game.strokes.length < seenCount) {
      // new round / canvas cleared
      setPending([])
      setSeenCount(game.strokes.length)
      return
    }
    if (game.strokes.length > seenCount) {
      // server echoed some strokes; drop pending ones that are now reflected
      const echoed = game.strokes.length - seenCount
      setPending((prev) => prev.slice(echoed))
      setSeenCount(game.strokes.length)
    }
  }, [game.strokes.length, seenCount])

  useEffect(() => {
    // reset when round changes
    setPending([])
    setSeenCount(game.strokes.length)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.round, game.stage])

  function sendGuess(e: React.FormEvent) {
    e.preventDefault()
    const text = guess.trim()
    if (!text) return
    onAction({ type: 'draw:guess', text })
    setGuess('')
  }

  function handleStroke(stroke: Stroke) {
    setPending((prev) => [...prev, stroke])
    onAction({ type: 'draw:stroke', stroke })
  }

  function clearCanvas() {
    setPending([])
    onAction({ type: 'draw:clear' })
  }

  const displayStrokes = game.isDrawer ? [...game.strokes, ...pending] : game.strokes

  return (
    <main className="panel phone-game">
      <header className="phone-game-head">
        <div>
          <p className="eyebrow">{t.game.drawguess}</p>
          <h1 className="page-title small">
            {game.stage === 'final' ? t.draw.final : `${t.draw.round} / ${game.totalRounds}`}
          </h1>
        </div>
        {game.endsAt ? <Timer endsAt={game.endsAt} /> : null}
      </header>

      {game.stage !== 'final' ? (
        <section className="card">
          {game.isDrawer ? (
            <>
              <p className="muted">{t.draw.youDraw}</p>
              <p className="secret-word small">{game.word}</p>
              <DrawCanvas
                strokes={displayStrokes}
                drawable={game.stage === 'drawing'}
                onStroke={handleStroke}
                className="phone-canvas"
              />
              {game.stage === 'drawing' ? (
                <button type="button" className="btn ghost full" onClick={clearCanvas}>
                  {t.draw.clear}
                </button>
              ) : null}
            </>
          ) : (
            <>
              <p className="muted">
                <strong>{game.drawerName}</strong> {t.draw.drawerIs}
              </p>
              <DrawCanvas strokes={game.strokes} className="phone-canvas readonly" />
              {game.stage === 'drawing' ? (
                game.hasGuessed ? (
                  <p className="result-good">{t.draw.youGotIt}</p>
                ) : (
                  <form className="guess-form" onSubmit={sendGuess}>
                    <input
                      type="text"
                      value={guess}
                      onChange={(e) => setGuess(e.target.value)}
                      placeholder={t.draw.typeGuess}
                      maxLength={40}
                      autoComplete="off"
                    />
                    <button type="submit" className="btn primary" disabled={guess.trim().length === 0}>
                      {t.draw.send}
                    </button>
                  </form>
                )
              ) : (
                <p className="muted">{t.draw.reveal}: <strong className="accent">{game.word}</strong></p>
              )}
            </>
          )}

          <div className="guess-feed small">
            {game.guesses.slice(-5).map((g) => (
              <div key={g.id} className={`guess-row ${g.correct ? 'correct' : ''}`}>
                <span className="guess-name">{g.name}</span>
                <span className="guess-text">{g.correct ? t.draw.guessedIt : g.text}</span>
              </div>
            ))}
          </div>

          {view.isHost ? (
            <button type="button" className="btn ghost full" onClick={() => onAction({ type: 'host:skip' })}>
              {t.imposter.skip}
            </button>
          ) : null}
        </section>
      ) : null}

      {game.stage === 'final' ? (
        <section className="card center-card">
          <p className="big-reveal small">{t.draw.final}</p>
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

