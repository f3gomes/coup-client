import { Component, Fragment } from "react";
import type { ReactNode } from "react";
import { flushSync } from "react-dom";
import ActionDecision from "./ActionDecision";
import ChallengeDecision from "./ChallengeDecision";
import BlockChallengeDecision from "./BlockChallengeDecision";
import PlayerBoard from "./PlayerBoard";
import RevealDecision from "./RevealDecision";
import BlockDecision from "./BlockDecision";
import ChooseInfluence from "./ChooseInfluence";
import ExchangeInfluences from "./ExchangeInfluences";
import EventLog from "./EventLog";
import RulesModal from "../RulesModal";
import victory from "../../assets/sounds/victory.mp3";
import money from "../../assets/sounds/money.mp3";
import start from "../../assets/sounds/start.mp3";

import duke from "../../assets/cards/duke.png";
import captain from "../../assets/cards/captain.png";
import assassin from "../../assets/cards/assassin.png";
import contessa from "../../assets/cards/contessa.png";
import ambassador from "../../assets/cards/ambassador.png";

import { influencesBR } from "../../utils/translate";
import type {
  Action,
  BlockChallenge,
  GameSocket,
  Influence,
  Player,
  RevealRequest,
  VoteType,
} from "../../types";

import "./CoupStyles.css";

interface CoupProps {
  name: string;
  socket: GameSocket;
}

interface CoupState {
  revealInfluences: boolean;
  action: Action | null;
  blockChallengeRes: BlockChallenge | null;
  players: Player[];
  playerIndex: number | null;
  currentPlayer: string;
  isChooseAction: boolean;
  revealingRes: RevealRequest | null;
  blockingAction: Action | null;
  isChoosingInfluence: boolean;
  exchangeInfluence: Influence[] | null;
  winner: string | null;
  playAgain: ReactNode;
  logs: ReactNode[];
  isDead: boolean;
  disconnected: boolean;
}

export default class Coup extends Component<CoupProps, CoupState> {
  playAgainButton: ReactNode;

  constructor(props: CoupProps) {
    super(props);

    this.toggleReveal = this.toggleReveal.bind(this);

    this.state = {
      revealInfluences: false,
      action: null,
      blockChallengeRes: null,
      players: [],
      playerIndex: null,
      currentPlayer: "",
      isChooseAction: false,
      revealingRes: null,
      blockingAction: null,
      isChoosingInfluence: false,
      exchangeInfluence: null,
      winner: "",
      playAgain: null,
      logs: [],
      isDead: false,
      disconnected: false,
    };

    const audio = new Audio(victory);
    const audioStart = new Audio(start);

    const bind = this;

    const handlePlayAgain = () => {
      this.props.socket.emit("g-playAgain");
      audioStart.play();
    };

    this.playAgainButton = (
      <>
        <button className="startGameButton hover" onClick={handlePlayAgain}>
          Jogar Novamente
        </button>
      </>
    );

    this.props.socket.on("disconnect", () => {
      this.setState({ disconnected: true });
    });

    this.props.socket.on("g-gameOver", (winner) => {
      bind.setState({ winner: `${winner} venceu!` });
      bind.setState({ playAgain: bind.playAgainButton });

      audio.play();
    });

    this.props.socket.on("g-updatePlayers", (allPlayers) => {
      const players = allPlayers.filter((x) => !x.isDead);
      const index = players.findIndex((x) => x.name === this.props.name);
      const isDead = index === -1;

      // The handlers of the next events read players and isDead from the
      // state, so it cannot be left for a later batch
      flushSync(() =>
        bind.setState({
          playAgain: null,
          winner: null,
          isDead,
          playerIndex: isDead ? null : index,
          players,
        })
      );
    });

    this.props.socket.on("g-updateCurrentPlayer", (currentPlayer) => {
      bind.setState({ currentPlayer });
    });

    this.props.socket.on("g-addLog", (log) => {
      const coloredLog = log.split(" ").map((item, index) => {
        const player = bind.state.players.find((x) => x.name === item);
        if (player) {
          return (
            <b key={index} style={{ color: player.color }}>
              {player.name}{" "}
            </b>
          );
        }
        return <Fragment key={index}>{item + " "}</Fragment>;
      });

      bind.setState((prevState) => ({ logs: [...prevState.logs, coloredLog] }));
    });
    this.props.socket.on("g-chooseAction", () => {
      bind.setState({ isChooseAction: true });
    });

    this.props.socket.on("g-openExchange", (drawTwo) => {
      if (bind.state.playerIndex === null) return;

      const influences = [
        ...bind.state.players[bind.state.playerIndex].influences,
        ...drawTwo,
      ];
      bind.setState({ exchangeInfluence: influences });
    });
    this.props.socket.on("g-openChallenge", (action) => {
      if (this.state.isDead) {
        return;
      }
      if (action.source !== bind.props.name) {
        bind.setState({ action });
      } else {
        bind.setState({ action: null });
      }
    });

    this.props.socket.on("g-openBlockChallenge", (blockChallengeRes) => {
      if (this.state.isDead) {
        return;
      }
      if (blockChallengeRes.counterAction.source !== bind.props.name) {
        bind.setState({ blockChallengeRes });
      } else {
        bind.setState({ blockChallengeRes: null });
      }
    });

    this.props.socket.on("g-openBlock", (action) => {
      if (this.state.isDead) {
        return;
      }
      if (action.source !== bind.props.name) {
        bind.setState({ blockingAction: action });
      } else {
        bind.setState({ blockingAction: null });
      }
    });

    this.props.socket.on("g-chooseReveal", (res) => {
      bind.setState({ revealingRes: res });
    });
    this.props.socket.on("g-chooseInfluence", () => {
      bind.setState({ isChoosingInfluence: true });
    });
    this.props.socket.on("g-closeChallenge", () => {
      bind.setState({ action: null });
    });
    this.props.socket.on("g-closeBlock", () => {
      bind.setState({ blockingAction: null });
    });
    this.props.socket.on("g-closeBlockChallenge", () => {
      bind.setState({ blockChallengeRes: null });
    });
  }

  toggleReveal() {
    this.setState((prevState) => ({
      revealInfluences: !prevState.revealInfluences,
    }));
  }

  deductCoins = (amount: number) => {
    const res = {
      source: this.props.name,
      amount: amount,
    };
    this.props.socket.emit("g-deductCoins", res);
  };

  doneAction = () => {
    this.setState({
      isChooseAction: false,
    });
  };

  doneChallengeBlockingVote = () => {
    this.setState({ action: null }); //challemge
    this.setState({ blockChallengeRes: null }); //challenge a block
    this.setState({ blockingAction: null }); //block
  };

  closeOtherVotes = (voteType: VoteType) => {
    if (voteType === "challenge") {
      this.setState({ blockChallengeRes: null }); //challenge a block
      this.setState({ blockingAction: null }); //block
    } else if (voteType === "block") {
      this.setState({ action: null }); //challemge
      this.setState({ blockChallengeRes: null }); //challenge a block
    } else if (voteType === "challenge-block") {
      this.setState({ action: null }); //challemge
      this.setState({ blockingAction: null }); //block
    }
  };

  doneReveal = () => {
    this.setState({ revealingRes: null });
  };

  doneChooseInfluence = () => {
    this.setState({ isChoosingInfluence: false });
  };

  doneExchangeInfluence = () => {
    this.setState({ exchangeInfluence: null });
  };

  pass = () => {
    const audioMoney = new Audio(money);
    if (this.state.action != null) {
      //challengeDecision
      const res = {
        isChallenging: false as const,
        action: this.state.action,
      };
      const act = res.action.action;
      if (act === "steal" || act === "tax") {
        audioMoney.play();
      }
      this.props.socket.emit("g-challengeDecision", res);
    } else if (this.state.blockChallengeRes != null) {
      //BlockChallengeDecision
      const res = {
        isChallenging: false as const,
      };
      this.props.socket.emit("g-blockChallengeDecision", res);
    } else if (this.state.blockingAction !== null) {
      const act = this.state.blockingAction.action;
      if (act === "foreign_aid") {
        audioMoney.play();
      }
      //BlockDecision
      const res = {
        action: this.state.blockingAction,
        isBlocking: false as const,
      };
      this.props.socket.emit("g-blockDecision", res);
    }
    this.doneChallengeBlockingVote();
  };

  influenceColorMap: Record<Influence, string> = {
    duke: "#D55DC7",
    captain: "#80C6E5",
    assassin: "#2B2B2B",
    contessa: "#E35646",
    ambassador: "#B4CA1F",
  };

  influencesImg: Record<Influence, string> = {
    duke: duke,
    captain: captain,
    assassin: assassin,
    contessa: contessa,
    ambassador: ambassador,
  };

  render() {
    const { revealInfluences } = this.state;

    let actionDecision = null;
    let currentPlayer = null;
    let revealDecision = null;
    let challengeDecision = null;
    let blockChallengeDecision = null;
    let chooseInfluenceDecision = null;
    let blockDecision = null;
    let influences = null;
    let pass = null;
    let coins = null;
    let exchangeInfluences = null;
    let isWaiting = true;
    let waiting = null;

    if (this.state.isChooseAction && this.state.playerIndex != null) {
      isWaiting = false;
      actionDecision = (
        <ActionDecision
          doneAction={this.doneAction}
          deductCoins={this.deductCoins}
          name={this.props.name}
          socket={this.props.socket}
          money={this.state.players[this.state.playerIndex].money}
          players={this.state.players}
        ></ActionDecision>
      );
    }

    if (this.state.currentPlayer) {
      currentPlayer = (
        <p>
          * Vez de <b>{this.state.currentPlayer}</b>
        </p>
      );
    }

    if (this.state.revealingRes) {
      isWaiting = false;
      revealDecision = (
        <RevealDecision
          doneReveal={this.doneReveal}
          name={this.props.name}
          socket={this.props.socket}
          res={this.state.revealingRes}
          influences={
            this.state.players.filter((x) => x.name === this.props.name)[0]
              .influences
          }
        ></RevealDecision>
      );
    }

    if (this.state.isChoosingInfluence) {
      isWaiting = false;
      chooseInfluenceDecision = (
        <ChooseInfluence
          doneChooseInfluence={this.doneChooseInfluence}
          name={this.props.name}
          socket={this.props.socket}
          influences={
            this.state.players.filter((x) => x.name === this.props.name)[0]
              .influences
          }
        ></ChooseInfluence>
      );
    }

    if (
      this.state.action != null ||
      this.state.blockChallengeRes != null ||
      this.state.blockingAction !== null
    ) {
      pass = <button onClick={() => this.pass()}>Aceitar</button>;
    }

    if (this.state.action != null) {
      isWaiting = false;
      challengeDecision = (
        <ChallengeDecision
          closeOtherVotes={this.closeOtherVotes}
          doneChallengeVote={this.doneChallengeBlockingVote}
          name={this.props.name}
          action={this.state.action}
          socket={this.props.socket}
        ></ChallengeDecision>
      );
    }

    if (this.state.exchangeInfluence) {
      isWaiting = false;
      exchangeInfluences = (
        <ExchangeInfluences
          doneExchangeInfluence={this.doneExchangeInfluence}
          name={this.props.name}
          influences={this.state.exchangeInfluence}
          socket={this.props.socket}
        ></ExchangeInfluences>
      );
    }

    if (this.state.blockChallengeRes != null) {
      isWaiting = false;
      blockChallengeDecision = (
        <BlockChallengeDecision
          closeOtherVotes={this.closeOtherVotes}
          doneBlockChallengeVote={this.doneChallengeBlockingVote}
          name={this.props.name}
          prevAction={this.state.blockChallengeRes.prevAction}
          counterAction={this.state.blockChallengeRes.counterAction}
          socket={this.props.socket}
        ></BlockChallengeDecision>
      );
    }

    if (this.state.blockingAction !== null) {
      isWaiting = false;
      blockDecision = (
        <BlockDecision
          closeOtherVotes={this.closeOtherVotes}
          doneBlockVote={this.doneChallengeBlockingVote}
          name={this.props.name}
          action={this.state.blockingAction}
          socket={this.props.socket}
        ></BlockDecision>
      );
    }

    if (this.state.playerIndex != null && !this.state.isDead) {
      influences = (
        <div>
          <h3>Suas cartas</h3>

          <div className="card-container">
            {this.state.players[this.state.playerIndex].influences.map(
              (influence, index) => {
                return (
                  <div
                    key={index}
                    onClick={this.toggleReveal}
                    className="InfluenceUnitContainer"
                  >
                    {revealInfluences ? (
                      <>
                        <div>
                          <img
                            src={`${this.influencesImg[influence]}`}
                            alt="Carta"
                          />
                        </div>
                        <span
                          className="circle"
                          style={{
                            marginTop: "2px",
                            backgroundColor: `${this.influenceColorMap[influence]}`,
                          }}
                        ></span>
                        <br></br>
                        <h3>{influencesBR[influence]}</h3>
                      </>
                    ) : (
                      <div className="InfluenceUnitContainerHide">
                        Clique para revelar
                      </div>
                    )}
                  </div>
                );
              }
            )}
          </div>
        </div>
      );

      coins = <p>{this.state.players[this.state.playerIndex].money} moedas</p>;
    }

    if (isWaiting && !this.state.isDead) {
      waiting = <p className="MomentEvent">Esperando outros jogadores...</p>;
    }

    if (this.state.disconnected) {
      return (
        <div className="GameContainer">
          <div className="GameHeader">
            <div className="PlayerInfo">
              <p>{this.props.name}</p>
              {coins}
            </div>
            <RulesModal />
          </div>
          <p>Voce foi desconectado!</p>
          <p>Por favor crie outra sala.</p>
        </div>
      );
    }

    return (
      <div className="GameContainer">
        <EventLog logs={this.state.logs}></EventLog>
        <div className="GameHeader">
          <div className="PlayerInfo">
            <p>{this.props.name}</p>
            {coins}
          </div>
          <div className="CurrentPlayer">{currentPlayer}</div>
          <RulesModal />
        </div>
        <div className="InfluenceSection">{influences}</div>
        <PlayerBoard players={this.state.players}></PlayerBoard>
        <div className="DecisionsSection">
          {waiting}
          {revealDecision}
          {chooseInfluenceDecision}
          {actionDecision}
          {exchangeInfluences}
          {challengeDecision}
          {blockChallengeDecision}
          {blockDecision}
          {pass}
        </div>
        <b>{this.state.winner}</b>
        {this.state.playAgain}
      </div>
    );
  }
}
