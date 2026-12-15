import { Component } from "react";
import noup from "../../assets/sounds/noup.mp3";
import type {
  Action,
  CounterActionName,
  GameSocket,
  Influence,
  VoteType,
} from "../../types";

interface BlockDecisionProps {
  name: string;
  action: Action;
  socket: GameSocket;
  closeOtherVotes: (voteType: VoteType) => void;
  doneBlockVote: () => void;
}

interface BlockDecisionState {
  isPickingClaim: boolean;
}

export default class BlockDecision extends Component<
  BlockDecisionProps,
  BlockDecisionState
> {
  constructor(props: BlockDecisionProps) {
    super(props);

    this.state = {
      isPickingClaim: false,
    };
  }

  block = (block: CounterActionName, claim: Influence) => {
    const audio = new Audio(noup);
    this.props.closeOtherVotes("block");
    // res.prevAction.action, res.prevAction.target, res.prevAction.source, res.counterAction, res.blockee, res.blocker, res.isBlocking
    audio.play();

    const res = {
      prevAction: this.props.action,
      counterAction: {
        counterAction: block,
        claim,
        source: this.props.name,
      },
      blockee: this.props.action.source,
      blocker: this.props.name,
      isBlocking: true as const,
    };
    console.log(res);
    this.props.socket.emit("g-blockDecision", res);
    this.props.doneBlockVote();
  };

  pickClaim = () => {
    this.props.closeOtherVotes("block");
    this.setState({ isPickingClaim: true });
  };

  render() {
    let control = null;
    let pickClaim = null;
    if (!this.state.isPickingClaim) {
      if (this.props.action.action === "foreign_aid") {
        control = (
          <>
            <p>
              <b>{this.props.action.source}</b> está tentando usar ajuda externa
            </p>
            <button
              className="RoleButton btn role-duke"
              onClick={() => this.block("block_foreign_aid", "duke")}
            >
              Bloquear (Duque)
            </button>
          </>
        );
      } else if (this.props.action.action === "steal") {
        control = (
          <button
            className="RoleButton btn role-captain"
            onClick={() => this.pickClaim()}
          >
            Bloquear (Capitão/Embaixador)
          </button>
        );
      } else if (this.props.action.action === "assassinate") {
        control = (
          <button
            className="RoleButton btn role-contessa"
            onClick={() => this.block("block_assassinate", "contessa")}
          >
            Bloquear (Condessa)
          </button>
        );
      }
    } else {
      pickClaim = (
        <>
          <p>Para bloquear o roubo, você reivindica embaixador ou capitão?</p>
          <button
            className="RoleButton btn role-ambassador"
            onClick={() => this.block("block_steal", "ambassador")}
          >
            Embaixador
          </button>
          <button
            className="RoleButton btn role-captain"
            onClick={() => this.block("block_steal", "captain")}
          >
            Capitão
          </button>
        </>
      );
    }

    return (
      <>
        {control}
        {pickClaim}
      </>
    );
  }
}
