import { Component } from "react";
import type { Action, ActionName, GameSocket, VoteType } from "../../types";

interface ChallengeDecisionProps {
  name: string;
  action: Action;
  socket: GameSocket;
  closeOtherVotes: (voteType: VoteType) => void;
  doneChallengeVote: () => void;
}

export default class ChallengeDecision extends Component<ChallengeDecisionProps> {
  challenge = () => {
    this.props.closeOtherVotes("challenge");

    const res = {
      action: this.props.action,
      isChallenging: true as const,
      challengee: this.props.action.source,
      challenger: this.props.name,
    };
    console.log(res);
    this.props.socket.emit("g-challengeDecision", res);
    this.props.doneChallengeVote();
  };

  challengeText = (
    action: ActionName,
    source: string,
    target?: string | null
  ) => {
    if (action === "steal") {
      return (
        <p>
          <b>{source}</b> está tentando roubar de <b>{target}</b>
        </p>
      );
    } else if (action === "tax") {
      return (
        <p>
          <b>{source}</b> está tentando cobrar taxa (3 moedas)
        </p>
      );
    } else if (action === "assassinate") {
      return (
        <p>
          <b>{source}</b> está tentando assassinar <b>{target}</b>
        </p>
      );
    } else if (action === "exchange") {
      return (
        <p>
          <b>{source}</b> está tentando trocar suas cartas
        </p>
      );
    }
    return null;
  };

  render() {
    return (
      <>
        {this.challengeText(
          this.props.action.action,
          this.props.action.source,
          this.props.action.target
        )}
        <button className="btn" onClick={() => this.challenge()}>
          Contestar
        </button>
      </>
    );
  }
}
