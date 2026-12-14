type RoleSelectProps = {
  onScreen: () => void
  onPhone: () => void
  onBack: () => void
}

function RoleSelect({ onScreen, onPhone, onBack }: RoleSelectProps) {
  return (
    <main className="role-page">
      <header className="role-header">
        <p className="eyebrow">Open Console</p>
        <h1>Where are you playing?</h1>
        <p className="role-sub">
          Use the big screen for everyone to watch, or your phone as the private
          remote.
        </p>
      </header>

      <div className="role-options">
        <button type="button" className="role-card" onClick={onScreen}>
          <span className="role-name">Screen</span>
          <span className="role-desc">Big display, shared by everyone</span>
        </button>

        <button type="button" className="role-card" onClick={onPhone}>
          <span className="role-name">Phone</span>
          <span className="role-desc">Private remote in your hand</span>
        </button>
      </div>

      <button type="button" className="btn-ghost" onClick={onBack}>
        Back
      </button>
    </main>
  )
}

export default RoleSelect
