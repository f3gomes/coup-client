import { Component } from "react";
import { actionsBR, influencesBR } from "../../utils/translate";
import ohNo from "../../assets/sounds/oh_no.mp3";
import kill from "../../assets/sounds/kill.mp3";
import InfluenceCard from "../InfluenceCard";
import type {
  ActionName,
  CounterActionName,
  GameSocket,
  Influence,
  RevealRequest,
} from "../../types";

interface RevealDecisionProps {
  name: string;
  influences: Influence[];
  res: RevealRequest;
  socket: GameSocket;
  doneReveal: () => void;
}

/** Influences that prove each action that can be challenged. */
const actionMap: Partial<Record<ActionName | CounterActionName, Influence[]>> =
  {
    tax: ["duke"],
    assassinate: ["assassin"],
    exchange: ["ambassador"],
    steal: ["captain"],
    block_foreign_aid: ["duke"],
    block_steal: ["ambassador", "captain"],
    block_assassinate: ["contessa"],
  };

export default class RevealDecision extends Component<RevealDecisionProps> {
  act: ActionName | CounterActionName;

  constructor(props: RevealDecisionProps) {
    super(props);

    this.act = this.props.res.isBlock
      ? this.props.res.counterAction.counterAction
      : this.props.res.action.action;
  }

  selectInfluence = (influence: Influence) => {
    // res.revealedCard, prevaction, counterAction, challengee, challenger, isBlock
    const audio = new Audio(kill);
    audio.play();
    const res = {
      revealedCard: influence,
      prevAction: this.props.res.action,
      counterAction: this.props.res.counterAction,
      challengee: this.props.res.challengee,
      challenger: this.props.res.challenger,
      isBlock: this.props.res.isBlock,
    };
    console.log(res);
    this.props.socket.emit("g-revealDecision", res);
    this.props.doneReveal();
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

    const validInfluences = (actionMap[this.act] ?? [])
      .map((x) => influencesBR[x])
      .join(" ou ");

    return (
      <div>
        <audio src={ohNo} autoPlay />
        <p>
          A sua ação <b>{actionsBR[this.act]}</b> foi contestada! Se você não
          tiver um(a) {validInfluences} para revelar, perderá uma carta!
        </p>
        <div className="CardChoices">{influences}</div>
      </div>
    );
  }
}
