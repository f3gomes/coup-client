import { Component } from "react";
import ReactModal from "react-modal";
import "./RulesModal.css";

interface RulesModalState {
  showRulesModal: boolean;
}

export default class RulesModal extends Component<{}, RulesModalState> {
  constructor(props: {}) {
    super(props);

    this.state = {
      showRulesModal: false,
    };
  }

  handleOpenRulesModal = () => {
    this.setState({ showRulesModal: true });
  };

  handleCloseRulesModal = () => {
    this.setState({ showRulesModal: false });
  };

  render() {
    const modal = (
      <ReactModal
        ariaHideApp={false}
        isOpen={this.state.showRulesModal}
        contentLabel="Regras"
        className="RulesModal panel"
        overlayClassName="ModalOverlay"
        onRequestClose={this.handleCloseRulesModal}
        shouldCloseOnOverlayClick={true}
      >
        <button
          className="CloseModalButton"
          aria-label="Fechar"
          onClick={this.handleCloseRulesModal}
        >
          ×
        </button>

        <div className="RulesContent">
          <h2>Regras</h2>
          <p>2-6 jogadores</p>
          <p>
            No seu turno, você pode escolher uma ação para jogar. A ação que
            você escolher pode ou não corresponder às carta que você possuir.
            Para a ação que você escolher, outros jogadores podem potencialmente
            bloquear ou contestar.{" "}
          </p>
          <p>
            <b>Contestar</b>: Quando um jogador declara uma ação, ele é
            declarando ao resto dos jogadores que eles têm um certo influência,
            e qualquer outro jogador pode contestar. Quando um jogador é
            contestado, o jogador contestado deve revelar o correto influência
            associada à sua ação. Se eles revelarem o correto influência, o
            jogador desafiante perderá influência. No entanto, se eles não
            conseguirem revelar a influência correta, o jogador contestado
            perderão sua influência revelada incorretamente.
          </p>
          <p>
            <b>Bloquear</b>: Quando qualquer uma das ações "Ajuda Externa",
            "Roubar", e "Assassinar" são usados, eles podem ser bloqueados. Mais
            uma vez, qualquer o jogador pode alegar ter a influência correta
            para bloquear. No entanto, os bloqueios também podem ser contestados
            por qualquer jogador. Se um bloco falhar, o ação original ocorrerá.
          </p>
          <p>
            Se um jogador perder todas as suas cartas, ele estará fora do jogo.
            O último jogador em pé vence!
          </p>

          <h2>Cartas</h2>
          <h3>Capitão</h3>
          <p>
            <b className="role-captain">ROUBAR</b>: Rouba duas moedas de um
            alvo. Pode ser bloqueado por:{" "}
            <strong className="role-captain">Capitão</strong> or{" "}
            <strong className="role-ambassador">Embaixador</strong>. Pode
            bloquear: <strong className="role-captain">ROUBAR</strong>
          </p>
          <hr />
          <h3>Assassino</h3>
          <p>
            <b className="role-assassin">ASSASINAR</b>: Pague 3 moedas para
            escolher um alvo para assassinar (o alvo perde uma influência). Pode
            ser bloqueado por:{" "}
            <strong className="role-contessa">Condessa</strong>.
          </p>
          <hr />
          <h3>Duque</h3>
          <p>
            <b className="role-duke">TAXAR</b>: Colete 3 moedas do tesouro. Não
            pode ser bloqueado. Pode bloquear ajuda externa.
          </p>
          <hr />
          <h3>Embaixador</h3>
          <p>
            <b className="role-ambassador">TROCAR </b>: Escolha 2 cartas em sua
            mão e escolha duas carta para recuperar. Não pode ser bloqueado.
            Pode bloquear <strong className="role-captain">ROUBAR</strong>
          </p>
          <hr />
          <h3>Condessa</h3>
          <p>
            <b className="role-contessa">BLOQUEAR ASSASSINO</b>: Pode bloquear{" "}
            <b className="role-assassin">assassinatos</b>. Não pode ser
            bloqueado.
          </p>
          <hr />
          <h3>Outras ações</h3>
          <p>
            <b> Renda </b>: Colete 1 moeda do tesouro. Não pode ser bloqueado.
          </p>
          <p>
            <b> Ajuda externa </b>: Colete 2 moedas do tesouro. Pode ser
            bloqueado por <strong className="role-duke">Duque</strong>.
          </p>
          <p>
            <b> Golpe </b>: Pague 7 moedas e escolha um alvo para perder uma
            carta. Se um jogador começar sua vez com 10 ou mais moedas, ele é
            obrigado a dar um Golpe. Não pode ser bloqueado.
          </p>
        </div>
      </ReactModal>
    );
    return (
      <>
        <button
          type="button"
          className="RulesButton btn btn-light btn-small"
          onClick={this.handleOpenRulesModal}
        >
          Regras
        </button>
        {modal}
      </>
    );
  }
}
