import { Component } from "react";
import type { CSSProperties } from "react";
import money from "../../assets/sounds/money.mp3";
import type { ActionName, GameSocket, Player } from "../../types";

const audio = new Audio(money);

interface ActionDecisionProps {
  name: string;
  money: number;
  players: Player[];
  socket: GameSocket;
  deductCoins: (amount: number) => void;
  doneAction: () => void;
}

interface ActionDecisionState {
  isPickingTarget: boolean;
  targetAction: ActionName | null;
  actionError: string;
}

export default class ActionDecision extends Component<
  ActionDecisionProps,
  ActionDecisionState
> {
  constructor(props: ActionDecisionProps) {
    super(props);

    this.state = {
      isPickingTarget: false,
      targetAction: null,
      actionError: "",
    };
  }

  chooseAction = (action: ActionName, target: string | null = null) => {
    if (action === "income") {
      audio.play();
    }

    const res = {
      action: {
        action: action,
        target: target,
        source: this.props.name,
      },
    };
    console.log(res);

    this.props.socket.emit("g-actionDecision", res);
    this.props.doneAction();
  };

  deductCoins = (action: "assassinate" | "coup") => {
    console.log(this.props.money, action);
    if (action === "assassinate") {
      if (this.props.money >= 3) {
        this.props.deductCoins(3);
        this.pickingTarget("assassinate");
      } else {
        this.setState({ actionError: "Precisa de 3 moedas!" });
      }
    } else if (action === "coup") {
      if (this.props.money >= 7) {
        this.props.deductCoins(7);
        this.pickingTarget("coup");
      } else {
        this.setState({ actionError: "Precisa de 7 moedas!" });
      }
    }
  };

  pickingTarget = (action: ActionName) => {
    this.setState({
      isPickingTarget: true,
      targetAction: action,
      actionError: "",
    });
  };

  pickTarget = (target: string) => {
    if (!this.state.targetAction) return;
    this.chooseAction(this.state.targetAction, target);
  };

  render() {
    let controls = null;

    if (this.state.isPickingTarget) {
      controls = this.props.players
        .filter((x) => !x.isDead)
        .filter((x) => x.name !== this.props.name)
        .map((x, index) => {
          return (
            <button
              key={index}
              className="TargetButton btn"
              style={{ "--player-color": x.color } as CSSProperties}
              onClick={() => this.pickTarget(x.name)}
            >
              {x.name}
            </button>
          );
        });
    } else if (this.props.money < 10) {
      controls = (
        <>
          <div className="ActionGrid ActionGrid--general">
            <button
              className="ActionButton"
              onClick={() => this.chooseAction("income")}
            >
              <span>Renda</span>
              <small>+1 moeda</small>
              <span className="tooltip-text">
                +1 do tesouro
                <br /> ✅ Sem bloqueio
                <br /> ✅ Sem contestação
              </span>
            </button>
            <button
              className="ActionButton"
              onClick={() => this.chooseAction("foreign_aid")}
            >
              <span>Ajuda Externa</span>
              <small>+2 moedas</small>
              <span className="tooltip-text">
                +2 do tesouro
                <br /> 🚫 Duque
                <br /> ✅ Sem contestação
              </span>
            </button>
            <button
              className="ActionButton"
              onClick={() => this.deductCoins("coup")}
            >
              <span>Golpe</span>
              <small>7 moedas</small>
              <span className="tooltip-text">
                Matar um alvo
                <br /> 💰 Custa 7
                <br /> ✅ Sem bloqueio
                <br /> ✅ Sem contestação
              </span>
            </button>
          </div>
          <div className="ActionGrid">
            <button
              className="ActionButton role-captain"
              onClick={() => this.pickingTarget("steal")}
            >
              <span>Roubar</span>
              <small>Capitão</small>
              <span className="tooltip-text">
                Rouba +2 de um alvo
                <br /> 🚫 Capitão
                <br /> 🚫 Embaixador
                <br /> 🤔 Contestável
              </span>
            </button>
            <button
              className="ActionButton role-assassin"
              onClick={() => this.deductCoins("assassinate")}
            >
              <span>Assassinar</span>
              <small>Assassino</small>
              <span className="tooltip-text">
                Matar um alvo
                <br /> 💰 Custa 3
                <br /> 🚫 Condessa
                <br /> 🤔 Contestável
              </span>
            </button>
            <button
              className="ActionButton role-duke"
              onClick={() => this.chooseAction("tax")}
            >
              <span>Taxar</span>
              <small>Duque</small>
              <span className="tooltip-text">
                +3 do tesouro
                <br /> ✅ Sem bloqueio
                <br /> 🤔 Contestável
              </span>
            </button>
            <button
              className="ActionButton role-ambassador"
              onClick={() => this.chooseAction("exchange")}
            >
              <span>Trocar</span>
              <small>Embaixador</small>
              <span className="tooltip-text">
                Trocar as cartas
                <br /> ✅ Sem bloqueio
                <br /> 🤔 Contestável
              </span>
            </button>
          </div>
        </>
      );
    } else {
      //money over 10, has to coup
      controls = (
        <button className="btn" onClick={() => this.deductCoins("coup")}>
          Golpe
        </button>
      );
    }

    return (
      <>
        <p className="DecisionTitle">
          {this.state.isPickingTarget ? "Escolha o alvo:" : "Escolha uma ação:"}
        </p>
        <div>
          <div className="ActionGroups">{controls}</div>
          <p className="DecisionError" role="alert">
            {this.state.actionError}
          </p>
        </div>
      </>
    );
  }
}
