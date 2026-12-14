import { useEffect, useState } from 'react'

export default function Timer({ endsAt }: { endsAt: number }) {
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [])

  const left = Math.max(0, Math.ceil((endsAt - now) / 1000))
  const m = Math.floor(left / 60)
  const s = left % 60
  return (
    <div className={`timer ${left <= 5 ? 'danger' : ''}`} aria-label="timer">
      {m}:{String(s).padStart(2, '0')}
    </div>
  )
}
