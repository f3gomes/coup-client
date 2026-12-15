import type { CSSProperties } from "react";
import type { Player } from "../../types";
import "./PlayerBoardStyles.css";

interface PlayerBoardProps {
  players: Player[];
  currentPlayer: string;
}

export default function PlayerBoard({
  players,
  currentPlayer,
}: PlayerBoardProps) {
  return (
    <div className="PlayerBoardContainer">
      {players.length > 1 &&
        players.map((player) => (
          <div
            key={player.name}
            className={`PlayerBoardItem ${
              player.name === currentPlayer ? "is-current" : ""
            }`}
            style={{ "--player-color": player.color } as CSSProperties}
          >
            <span className="PlayerAvatar" aria-hidden="true">
              {player.name.charAt(0)}
            </span>
            <h2>{player.name}</h2>
            <span className="PlayerStat" title="Moedas">
              {player.money}
              <span className="CoinIcon" />
            </span>
            <span
              className="CardPips"
              role="img"
              aria-label={`Cartas: ${player.influences.length}`}
            >
              {player.influences.map((_, index) => (
                <span key={index} />
              ))}
            </span>
          </div>
        ))}
    </div>
  );
}
