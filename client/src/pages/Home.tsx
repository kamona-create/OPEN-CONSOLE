import { useState } from "react"
import type { Game } from "../types"
import GameCard  from "../components/GameCard"
type stage = "idle" | "choose" | "screen" | "phone"
const games: Game[] = [
  {
    id: "imposter",
    name: "Imposter",
    description: "You're taking about smth , but someone doesn't know,WHO???.",
    players: "3-8",
    tag: "Party"
  },
  {
    id : "fastio",
    name: "Fastio",
    description: "Answer faster, Collect points faster .",
    players: "3-8",
    tag: "Trivia"
  },
  {
    id:"draw&guess",
    name: "Draw & Guess",
    description: "Draw it!, Guess it!",
    players: "3-8",
    tag: "Creativity"
  }
]

function Home() {
  const [stage, setstage] = useState<stage>("idle")
  return (

    <main className="home">
      <header className="home-header">
        <h1>Open Console</h1>
        <p>One screen. Every phone.</p>
        <button type="button" onClick={() => setstage("choose")}>Create Room</button>
      </header>
      {stage === "choose" &&(
        <section className="role-chooser">
          <h2>Where are you playing ?</h2>
          <div className="role-options">
            <button type="button" onClick={() => setstage("screen")}>Screen</button>
            <button type="button" onClick={() => setstage("phone")}>Phone</button>
          </div>
        </section>
      )}
      <section className="games">
        <h2>Games</h2>
        <div className="games-grid">
          {games.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      </section>

      <footer className="home-footer">
        <p>Built for game nights.</p>
      </footer>
    </main>
  )
}

export default Home 
