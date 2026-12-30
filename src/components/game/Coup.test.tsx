import { act, render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import Coup from "./Coup";
import type { GameSocket } from "../../types";

const player = (name: string) => ({
  name,
  money: 2,
  influences: ["duke", "captain"],
  isDead: false,
  color: "#73C373",
});

let handlers: Record<string, (...args: any[]) => void>;
const emit = vi.fn();
const disconnect = vi.fn();

beforeEach(() => {
  handlers = {};
  vi.clearAllMocks();
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  const socket = {
    on: (event: string, handler: () => void) => (handlers[event] = handler),
    emit,
    disconnect,
  } as unknown as GameSocket;
  render(<Coup name="Caio" socket={socket} />);
});

test("a click right after a new vote opens answers the new vote", () => {
  const action = { action: "steal", source: "Ana", target: "Bia" };
  act(() => {
    handlers["g-updatePlayers"](["Ana", "Bia", "Caio"].map(player));
    handlers["g-openChallenge"](action);
  });

  // The click comes before React has had the chance to render on its own
  act(() => {
    handlers["g-closeChallenge"]();
    handlers["g-closeBlock"]();
    handlers["g-closeBlockChallenge"]();
    handlers["g-openBlockChallenge"]({
      prevAction: action,
      counterAction: {
        counterAction: "block_steal",
        claim: "captain",
        source: "Bia",
      },
    });
    screen.getByRole("button", { name: "Aceitar" }).click();
  });

  expect(emit).toHaveBeenCalledTimes(1);
  expect(emit).toHaveBeenCalledWith("g-blockChallengeDecision", {
    isChallenging: false,
  });
});

test("closes the pending decisions when the game ends", () => {
  act(() => {
    handlers["g-updatePlayers"]([player("Ana"), player("Caio")]);
    handlers["g-chooseInfluence"]();
  });
  expect(screen.getByText("Escolha uma carta para perder:")).toBeVisible();

  act(() => {
    handlers["g-updatePlayers"]([player("Caio")]);
    handlers["g-gameOver"]("Caio");
  });
  expect(screen.getByText("Caio venceu!")).toBeVisible();
  expect(screen.queryByText("Escolha uma carta para perder:")).toBeNull();
});

test("does not come back to the game after losing the connection", () => {
  act(() => {
    handlers["g-updatePlayers"]([player("Ana"), player("Caio")]);
    handlers["g-chooseInfluence"]();
  });
  act(() => handlers["disconnect"]());
  act(() => handlers["g-updatePlayers"]([player("Ana")]));

  expect(disconnect).toHaveBeenCalled();
  expect(screen.getByText("Você foi desconectado!")).toBeVisible();
});

test("shows how many cards the others have without knowing them", () => {
  act(() =>
    handlers["g-updatePlayers"]([
      { ...player("Ana"), influences: [null] },
      player("Caio"),
    ])
  );
  expect(screen.getByRole("img", { name: "Cartas: 1" })).toBeVisible();
  expect(screen.getByRole("img", { name: "Cartas: 2" })).toBeVisible();
});
