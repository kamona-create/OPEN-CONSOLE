import type { Game } from "../types"
import GameCard from "../components/GameCard"

type HomeProps = {
  onPlay: () => void
}

const games: Game[] = [
  {
    id: "imposter",
    name: "Imposter",
    description: "You're taking about smth , but someone doesn't know,WHO???.",
    players: "3-8",
    tag: "Party"
  },
  {
    id: "fastio",
    name: "Fastio",
    description: "Answer faster, Collect points faster .",
    players: "3-8",
    tag: "Trivia"
  },
  {
    id: "draw&guess",
    name: "Draw & Guess",
    description: "Draw it!, Guess it!",
    players: "3-8",
    tag: "Creativity"
  }
]

function Home({ onPlay }: HomeProps) {
  return (
    <main className="home">
      <header className="home-header">
        <h1>Open Console</h1>
        <p>One screen. Every phone.</p>
        <button type="button" onClick={onPlay}>Create Room</button>
      </header>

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
