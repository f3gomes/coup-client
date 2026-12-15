import { Component } from "react";
import kill from "../../assets/sounds/kill.mp3";
import InfluenceCard from "../InfluenceCard";
import type { GameSocket, Influence } from "../../types";

interface ChooseInfluenceProps {
  name: string;
  influences: Influence[];
  socket: GameSocket;
  doneChooseInfluence: () => void;
}

export default class ChooseInfluence extends Component<ChooseInfluenceProps> {
  selectInfluence = (influence: Influence) => {
    // res.revealedCard, prevaction, counterAction, challengee, challenger, isBlock
    const audio = new Audio(kill);
    const res = {
      influence: influence,
      playerName: this.props.name,
    };
    console.log(res);
    this.props.socket.emit("g-chooseInfluenceDecision", res);
    this.props.doneChooseInfluence();
    audio.play();
  };

  render() {
    const influences = this.props.influences.map((x, index) => {
      return (
        <InfluenceCard
          key={index}
          influence={x}
          small
          onClick={() => this.selectInfluence(x)}
        />
      );
    });
    return (
      <div>
        <p className="DecisionTitle">Escolha uma carta para perder:</p>
        <div className="CardChoices">{influences}</div>
      </div>
    );
  }
}
