import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import cover from "../assets/cover.png";
import type { Influence } from "../types";
import InfluenceCard from "./InfluenceCard";
import RulesModal from "./RulesModal";

const cards: Influence[] = [
  "captain",
  "ambassador",
  "duke",
  "contessa",
  "assassin",
];

export default function Home() {
  return (
    <div className="homePage">
      <a
        target="_blank"
        rel="noreferrer"
        className="btnStartServer"
        href="https://coup-server-fych.onrender.com"
      >
        Iniciar Servidor
      </a>

      <main className="homeContainer">
        <div className="cardFan" aria-hidden="true">
          {cards.map((influence, index) => (
            <div key={influence} style={{ "--i": index } as CSSProperties}>
              <InfluenceCard influence={influence} />
            </div>
          ))}
        </div>
        <h1>Bem-vindo ao Coup</h1>
        <p>Um jogo de dedução e engano</p>
        <div className="homeActions">
          <Link className="btn" to="/create">
            Criar Jogo
          </Link>
          <Link className="joinBtn btn btn-light" to="/join">
            Entrar
          </Link>
          <RulesModal />
        </div>
      </main>

      <footer className="footer">
        <a
          className="boardGameLink"
          target="_blank"
          rel="noreferrer"
          href="https://www.amazon.com.br/Mandala-Jogos-MDL0000-Coup-Branco/dp/B07F4G4LJK"
        >
          <img src={cover} alt="" className="coverImg" />
          Jogo de tabuleiro
        </a>
        <span>
          Feito por{" "}
          <a
            href="https://github.com/cheneth"
            target="_blank"
            rel="noopener noreferrer"
          >
            Ethan Chen
          </a>
        </span>
        <span>
          Traduzido por{" "}
          <a
            className="strike"
            href="https://github.com/fomes"
            target="_blank"
            rel="noopener noreferrer"
          >
            Felipe Gomes
          </a>
          <b> Google Tradutor</b>
        </span>
        <span>Beta v1.9</span>
      </footer>
    </div>
  );
}
