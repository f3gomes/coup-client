import { Component } from "react";
import { actionsBR, influencesBR } from "../../utils/translate";
import type { Action, CounterAction, GameSocket, VoteType } from "../../types";

interface BlockChallengeDecisionProps {
  name: string;
  prevAction: Action;
  counterAction: CounterAction;
  socket: GameSocket;
  closeOtherVotes: (voteType: VoteType) => void;
  doneBlockChallengeVote: () => void;
}

export default class BlockChallengeDecision extends Component<BlockChallengeDecisionProps> {
  challenge = () => {
    this.props.closeOtherVotes("challenge-block");

    const res = {
      counterAction: this.props.counterAction,
      prevAction: this.props.prevAction,
      isChallenging: true as const,
      challengee: this.props.counterAction.source,
      challenger: this.props.name,
    };
    console.log(res);
    this.props.socket.emit("g-blockChallengeDecision", res);
    this.props.doneBlockChallengeVote();
  };

  render() {
    return (
      <>
        <p>
          {this.props.counterAction.source} está tentando bloquear{" "}
          <strong>{actionsBR[this.props.prevAction.action]} </strong>
          de {this.props.prevAction.source} como{" "}
          <strong>{influencesBR[this.props.counterAction.claim]}</strong>
        </p>
        <button className="btn" onClick={() => this.challenge()}>
          Contestar
        </button>
      </>
    );
  }
}
