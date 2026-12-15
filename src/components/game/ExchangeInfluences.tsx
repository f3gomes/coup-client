import { Component } from "react";
import shuffle from "../../assets/sounds/shuffle.mp3";
import InfluenceCard from "../InfluenceCard";
import type { GameSocket, Influence } from "../../types";

interface ExchangeInfluencesProps {
  name: string;
  influences: Influence[];
  socket: GameSocket;
  doneExchangeInfluence: () => void;
}

interface ExchangeInfluencesState {
  influences: Influence[];
  keep: Influence[];
  totalInf: number;
}

export default class ExchangeInfluences extends Component<
  ExchangeInfluencesProps,
  ExchangeInfluencesState
> {
  constructor(props: ExchangeInfluencesProps) {
    super(props);
    this.state = {
      influences: props.influences,
      keep: [],
      totalInf: props.influences.length,
    };
  }

  selectInfluence = (index: number) => {
    const audio = new Audio(shuffle);
    audio.play();
    // res.revealedCard, prevaction, counterAction, challengee, challenger, isBlock
    const keep = [...this.state.keep, this.state.influences[index]];
    const influences = this.state.influences.filter((_, i) => i !== index);
    this.setState({ influences, keep });
    if (keep.length === this.state.totalInf - 2) {
      const res = {
        playerName: this.props.name,
        kept: keep,
        putBack: influences,
      };
      this.props.socket.emit("g-chooseExchangeDecision", res);
      this.props.doneExchangeInfluence();
    }
  };

  render() {
    const influences = this.state.influences.map((x, index) => {
      return (
        <InfluenceCard
          key={index}
          influence={x}
          small
          onClick={() => this.selectInfluence(index)}
        />
      );
    });

    return (
      <div>
        <p className="DecisionTitle">Escolha as cartas para manter</p>
        <div className="CardChoices">{influences}</div>
      </div>
    );
  }
}
