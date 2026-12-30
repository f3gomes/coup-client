import { act, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import Coup from "./Coup";
import type { GameSocket } from "../../types";

const player = (name: string) => ({
  name,
  money: 2,
  influences: ["duke", "captain"],
  isDead: false,
  color: "#73C373",
});

test("a click right after a new vote opens answers the new vote", () => {
  const handlers: Record<string, (...args: any[]) => void> = {};
  const emit = vi.fn();
  const socket = {
    on: (event: string, handler: () => void) => (handlers[event] = handler),
    emit,
  } as unknown as GameSocket;
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();

  render(<Coup name="Caio" socket={socket} />);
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
