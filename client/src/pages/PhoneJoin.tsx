import { useState } from 'react'
import type { Strings } from '../i18n'

type Props = {
  t: Strings
  busy: boolean
  initialName: string
  initialCode: string
  onJoin: (name: string, code: string) => void
  onBack: () => void
}

export default function PhoneJoin({ t, busy, initialName, initialCode, onJoin, onBack }: Props) {
  const [name, setName] = useState(initialName)
  const [code, setCode] = useState(initialCode)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (busy) return
    onJoin(name, code)
  }

  return (
    <main className="panel phone-join">
      <p className="eyebrow">{t.phone.eyebrow}</p>
      <h1 className="page-title">{t.phone.joinTitle}</h1>

      <form className="join-form" onSubmit={submit}>
        <label className="field">
          <span>{t.phone.name}</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.phone.namePlaceholder}
            maxLength={16}
            autoComplete="nickname"
            required
          />
        </label>

        <label className="field">
          <span>{t.phone.code}</span>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder={t.phone.codePlaceholder}
            maxLength={6}
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            required
          />
        </label>

        <button type="submit" className="btn primary full" disabled={busy || name.trim().length === 0 || code.trim().length < 4}>
          {busy ? t.phone.connecting : t.phone.join}
        </button>
      </form>

      <button type="button" className="btn ghost" onClick={onBack}>
        {t.phone.back}
      </button>
    </main>
  )
}
