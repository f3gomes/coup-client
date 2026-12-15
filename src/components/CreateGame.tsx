import { Component } from "react";
import { flushSync } from "react-dom";
import axios from "axios";
import { ReactSortable } from "react-sortablejs";
import { io } from "socket.io-client";
import Coup from "./game/Coup";
import start from "../assets/sounds/start.mp3";
import type { GameSocket, PartyMember } from "../types";

const baseUrl = import.meta.env.REACT_APP_BACKEND_URL;
const audio = new Audio(start);

/** Lobby member with the id that react-sortablejs requires. */
type SortablePlayer = PartyMember & { id: string };

interface CreateGameState {
  name: string;
  roomCode: string;
  copied: boolean;
  isInRoom: boolean;
  isLoading: boolean;
  players: SortablePlayer[];
  isError: boolean;
  isGameStarted: boolean;
  errorMsg: string;
  canStart: boolean;
  socket: GameSocket | null;
}

export default class CreateGame extends Component<{}, CreateGameState> {
  constructor(props: {}) {
    super(props);

    this.state = {
      name: "",
      roomCode: "",
      copied: false,
      isInRoom: false,
      isLoading: false,
      players: [],
      isError: false,
      isGameStarted: false,
      errorMsg: "",
      canStart: false,
      socket: null,
    };
  }

  onNameChange = (name: string) => {
    this.setState({ name });
  };

  joinParty = (roomCode: string) => {
    const bind = this;
    const socket: GameSocket = io(`${baseUrl}/${roomCode}`);
    this.setState({ socket });
    console.log("socket created");
    socket.emit("setName", this.state.name);

    socket.on("joinSuccess", function () {
      console.log("join successful");
      bind.setState({
        isLoading: false,
        isInRoom: true,
      });
    });

    socket.on("joinFailed", function (err) {
      console.log("join failed, cause: " + err);
      bind.setState({ isLoading: false });
    });

    socket.on("leader", function () {
      console.log("You are the leader");
    });

    socket.on("partyUpdate", (players) => {
      console.log(players);
      this.setState({
        players: players.map((x) => ({ ...x, id: x.socketID })),
      });
      if (
        players.length >= 2 &&
        players.map((x) => x.isReady).filter((x) => x === true).length ===
          players.length
      ) {
        //TODO CHANGE 2 BACK TO 3
        this.setState({ canStart: true });
      } else {
        this.setState({ canStart: false });
      }
    });

    socket.on("disconnect", function () {
      console.log("You've lost connection with the server");
    });
  };

  createParty = () => {
    if (this.state.name === "") {
      //TODO  handle error
      console.log("Please enter a name");
      this.setState({ errorMsg: "Digite seu nick" });
      this.setState({ isError: true });
      return;
    }

    this.setState({ isLoading: true });
    const bind = this;
    axios
      .get<{ namespace: string }>(`${baseUrl}/createNamespace`)
      .then(function (res) {
        console.log(res);
        bind.setState({ roomCode: res.data.namespace, errorMsg: "" });
        bind.joinParty(res.data.namespace);
      })
      .catch(function (err) {
        //TODO  handle error
        console.log("error in creating namespace", err);
        bind.setState({ isLoading: false });
        bind.setState({
          errorMsg: "O servidor não foi iniciado!",
        });
        bind.setState({ isError: true });
      });
  };

  startGame = () => {
    const { socket, players } = this.state;
    if (!socket) return;

    audio.play();
    socket.emit(
      "startGameSignal",
      players.map(({ name, socketID, isReady }) => ({
        name,
        socketID,
        isReady,
      }))
    );

    // The first game events come right after this one, so Coup has to be
    // mounted (and listening) before this handler returns
    socket.on("startGame", () => {
      flushSync(() => this.setState({ isGameStarted: true }));
    });
  };

  copyCode = () => {
    const dummy = document.createElement("textarea");
    document.body.appendChild(dummy);
    dummy.value = this.state.roomCode;
    dummy.select();
    document.execCommand("copy");
    document.body.removeChild(dummy);
    this.setState({ copied: true });
  };

  render() {
    if (this.state.isGameStarted && this.state.socket) {
      return <Coup name={this.state.name} socket={this.state.socket}></Coup>;
    }

    let error = null;
    let roomCode = null;
    let startGame = null;
    let createButton = null;

    if (!this.state.isInRoom) {
      createButton = (
        <div>
          <button
            className="createButton btn-def hover"
            onClick={this.createParty}
            disabled={this.state.isLoading}
          >
            {this.state.isLoading ? "Criando..." : "Criar"}
          </button>
        </div>
      );
    }

    if (this.state.isError) {
      error = <b>{this.state.errorMsg}</b>;
    }

    if (this.state.roomCode !== "" && !this.state.isLoading) {
      roomCode = (
        <div>
          <p>
            SALA:
            <b className="RoomCode" onClick={this.copyCode}>
              {this.state.roomCode}{" "}
              <span
                className="iconify"
                data-icon="typcn-clipboard"
                data-inline="true"
              ></span>
            </b>
          </p>
          {this.state.copied ? <p>Copiado!</p> : null}
        </div>
      );
    }

    if (this.state.canStart) {
      startGame = (
        <button className="startGameButton" onClick={this.startGame}>
          Iniciar
        </button>
      );
    }

    return (
      <div className="createGameContainer">
        <input
          name="nick"
          type="text"
          placeholder="Nick"
          value={this.state.name}
          disabled={this.state.isLoading || this.state.isInRoom}
          onChange={(e) => {
            if (e.target.value.length <= 10) {
              this.setState({
                errorMsg: "",
                isError: false,
              });
              this.onNameChange(e.target.value);
            } else {
              this.setState({
                errorMsg: "O nome deve ter mmenos de 11 caracteres",
                isError: true,
              });
            }
          }}
        />
        {createButton}
        {error}
        {roomCode}
        <div className="readyUnitContainer">
          <ReactSortable
            list={this.state.players}
            setList={(newState) => this.setState({ players: newState })}
          >
            {this.state.players.map((item, index) => {
              let ready = null;
              let readyUnitColor = "#E46258";
              if (item.isReady) {
                ready = <b>Pronto!</b>;
                readyUnitColor = "#73C373";
              } else {
                ready = <b>Aguardando...</b>;
              }
              return (
                <div
                  className="readyUnit"
                  style={{ backgroundColor: readyUnitColor }}
                  key={index}
                >
                  <p>
                    {index + 1}. {item.name} {ready}
                  </p>
                </div>
              );
            })}
          </ReactSortable>
        </div>

        {startGame}
      </div>
    );
  }
}
