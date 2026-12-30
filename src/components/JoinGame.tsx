import { Component } from "react";
import { flushSync } from "react-dom";
import axios from "axios";
import { Link } from "react-router-dom";
import { io } from "socket.io-client";
import Coup from "./game/Coup";
import type { GameSocket, PartyMember } from "../types";

const baseUrl = import.meta.env.REACT_APP_BACKEND_URL;

interface JoinGameState {
  name: string;
  roomCode: string;
  players: PartyMember[];
  isInRoom: boolean;
  isReady: boolean;
  isLoading: boolean;
  isError: boolean;
  isGameStarted: boolean;
  errorMsg: string;
  socket: GameSocket | null;
}

export default class JoinGame extends Component<{}, JoinGameState> {
  constructor(props: {}) {
    super(props);

    this.state = {
      name: "",
      roomCode: "",
      players: [],
      isInRoom: false,
      isReady: false,
      isLoading: false,
      isError: false,
      isGameStarted: false,
      errorMsg: "",
      socket: null,
    };
  }

  onNameChange = (name: string) => {
    this.setState({ name });
  };

  onCodeChange = (roomCode: string) => {
    this.setState({ roomCode });
  };

  joinParty = () => {
    const bind = this;
    const socket: GameSocket = io(`${baseUrl}/${this.state.roomCode}`);
    this.setState({ socket });
    console.log("socket created");
    socket.emit("setName", this.state.name);

    socket.on("joinSuccess", function () {
      console.log("join successful");
      // bind.setState({ isLoading: false });
      bind.setState({ isInRoom: true });
    });

    socket.on("joinFailed", function (err) {
      console.log("join failed, cause: " + err);
      bind.setState({
        errorMsg: err,
        isError: true,
        isLoading: false,
      });
      socket.disconnect();
    });

    socket.on("connect_error", (err) => {
      // While the socket is active it retries by itself; otherwise the server
      // refused the connection because the room no longer exists
      if (socket.active) return;

      console.log("connection refused, cause: " + err.message);
      this.setState({
        isLoading: false,
        errorMsg: "Código inválido!",
        isError: true,
      });
    });

    socket.on("startGame", () => {
      // The first game events come right after this one, so Coup has to be
      // mounted (and listening) before this handler returns
      flushSync(() => this.setState({ isGameStarted: true }));
    });

    // Only sent before the game starts: without the leader the room is closed
    socket.on("leaderDisconnect", () => {
      socket.disconnect();
      this.setState({
        isInRoom: false,
        isReady: false,
        isLoading: false,
        players: [],
        errorMsg: "O líder saiu e a sala foi fechada. Entre em outra.",
        isError: true,
      });
    });

    socket.on("partyUpdate", (players) => {
      console.log(players);
      this.setState({ players });
    });

    socket.on("disconnect", function () {
      console.log("You've lost connection with the server");
    });
  };

  attemptJoinParty = () => {
    if (this.state.name === "") {
      //TODO  handle error
      console.log("Digite seu nick!");
      this.setState({
        errorMsg: "Digite seu nick",
        isError: true,
      });
      return;
    }
    if (this.state.roomCode === "") {
      //TODO  handle error
      console.log("Please enter a room code");
      this.setState({
        errorMsg: "Por favor, insira um código de sala",
        isError: true,
      });
      return;
    }

    this.setState({ isLoading: true });
    const bind = this;
    axios
      .get<{ exists: boolean }>(`${baseUrl}/exists/${this.state.roomCode}`)
      .then(function (res) {
        console.log(res);
        if (res.data.exists) {
          //join
          console.log("joining");
          bind.setState({ errorMsg: "" });
          bind.joinParty();
        } else {
          //TODO  handle error
          console.log("Código inválido!");
          bind.setState({
            isLoading: false,
            errorMsg: "Código inválido!",
            isError: true,
          });
        }
      })
      .catch(function (err) {
        //TODO  handle error
        console.log("error in getting exists", err);
        bind.setState({
          isLoading: false,
          errorMsg: "Server error",
          isError: true,
        });
      });
  };

  reportReady = () => {
    const { socket } = this.state;
    if (!socket) return;

    socket.emit("setReady", true);
    socket.on("readyConfirm", () => {
      this.setState({ isReady: true });
    });
  };

  render() {
    if (this.state.isGameStarted && this.state.socket) {
      return <Coup name={this.state.name} socket={this.state.socket}></Coup>;
    }
    let error = null;
    let joinReady = null;
    let ready = null;
    if (this.state.isError) {
      error = <b className="formError">{this.state.errorMsg}</b>;
    }
    if (this.state.isInRoom) {
      joinReady = (
        <button
          className="btn"
          onClick={this.reportReady}
          disabled={this.state.isReady}
        >
          Estou pronto!
        </button>
      );
    } else {
      joinReady = (
        <button
          className="btn"
          onClick={this.attemptJoinParty}
          disabled={this.state.isLoading}
        >
          {this.state.isLoading ? "Entrando..." : "Entrar"}
        </button>
      );
    }
    if (this.state.isReady) {
      ready = <b>Você está pronto!</b>;
      joinReady = null;
    }

    return (
      <div className="lobbyPage">
        <main className="joinGameContainer panel">
          <h1>Entrar em um jogo</h1>
          <input
            name="nick"
            type="text"
            placeholder="Nick"
            value={this.state.name}
            disabled={this.state.isLoading}
            onChange={(e) => {
              if (e.target.value.length <= 8) {
                this.setState({
                  errorMsg: "",
                  isError: false,
                });
                this.onNameChange(e.target.value);
              } else {
                this.setState({
                  errorMsg: "O nome deve ter menos que 9 caracteres",
                  isError: true,
                });
              }
            }}
          />
          <input
            name="room"
            type="text"
            placeholder="Sala"
            value={this.state.roomCode}
            disabled={this.state.isLoading}
            onChange={(e) => this.onCodeChange(e.target.value)}
          />

          {joinReady}
          {ready}
          {error}
          <div className="readyUnitContainer">
            {this.state.players.map((item, index) => {
              let ready = null;
              if (item.isReady) {
                ready = <b>Pronto!</b>;
              } else {
                ready = <b>Aguardando...</b>;
              }
              return (
                <div
                  className={`readyUnit ${item.isReady ? "is-ready" : ""}`}
                  key={index}
                >
                  <p>
                    {index + 1}. {item.name} {ready}
                  </p>
                </div>
              );
            })}
          </div>
        </main>
        <Link to="/">Voltar ao início</Link>
      </div>
    );
  }
}
