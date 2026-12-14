import type { Strings } from '../i18n'

type Props = {
  t: Strings
  onScreen: () => void
  onPhone: () => void
  onBack: () => void
}

export default function PlatformSelect({ t, onScreen, onPhone, onBack }: Props) {
  return (
    <main className="panel platform-page">
      <p className="eyebrow">{t.platform.eyebrow}</p>
      <h1 className="page-title">{t.platform.title}</h1>
      <p className="muted lead">{t.platform.sub}</p>

      <div className="platform-grid">
        <button type="button" className="platform-card" onClick={onScreen}>
          <img className="platform-icon-img" src="/screen.png" alt="" aria-hidden="true" />
          <span className="platform-name">{t.platform.screen}</span>
          <span className="platform-desc">{t.platform.screenDesc}</span>
        </button>

        <button type="button" className="platform-card" onClick={onPhone}>
          <img className="platform-icon-img" src="/phone.png" alt="" aria-hidden="true" />
          <span className="platform-name">{t.platform.phone}</span>
          <span className="platform-desc">{t.platform.phoneDesc}</span>
        </button>
      </div>

      <button type="button" className="btn ghost" onClick={onBack}>
        {t.platform.back}
      </button>
    </main>
  )
}

