import type { Game } from '../types'

type GameCardProps = {
    game: Game
}

function GameCard({game} : GameCardProps) {
    return (
        <article className="game-card">
        <span className="game-tag">{game.tag}</span>
        <h3>{game.name}</h3>
        <p>{game.description}</p>
        <div className="game-footer">
            <span>{game.players} players</span>
           <button type="button">Play</button>
           </div>
        </article>
    )


}
export default GameCard