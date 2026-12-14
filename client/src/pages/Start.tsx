import type { Strings } from '../i18n'

type Props = {
  t: Strings
  onStart: () => void
}

export default function Start({ t, onStart }: Props) {
  const [line1, line2] = t.start.title.split('\n')
  return (
    <main className="start-page">
      <img className="start-logo" src="/logo.png" alt="{t.brand}" />
      <p className="eyebrow">{t.start.eyebrow}</p>
      <h1 className="hero-title">
        <span>{line1}</span>
        <span className="hero-accent">{line2}</span>
      </h1>
      <p className="hero-sub">{t.start.sub}</p>
      <button type="button" className="btn primary big" onClick={onStart}>
        {t.start.cta}
      </button>

      <div className="start-games" aria-label={t.home.title}>
        <div className="start-game-pill">{t.game.imposter}</div>
        <div className="start-game-pill">{t.game.fastio}</div>
        <div className="start-game-pill">{t.game.drawguess}</div>
      </div>
    </main>
  )
}

