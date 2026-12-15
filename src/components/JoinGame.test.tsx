import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import { io } from "socket.io-client";
import { expect, test, vi } from "vitest";
import type { Mock } from "vitest";
import { MemoryRouter } from "react-router-dom";
import JoinGame from "./JoinGame";

vi.mock("axios", () => ({ default: { get: vi.fn() } }));
vi.mock("socket.io-client", () => ({ io: vi.fn() }));

const player = (name: string) => ({
  name,
  money: 2,
  influences: ["duke", "captain"],
  isDead: false,
  color: "#73C373",
});

test("does not lose the game events sent right after startGame", async () => {
  const handlers: Record<string, ((...args: any[]) => void)[]> = {};
  const receive = (event: string, ...args: unknown[]) =>
    (handlers[event] ?? []).forEach((handler) => handler(...args));
  (io as Mock).mockReturnValue({
    on: (event: string, handler: () => void) =>
      (handlers[event] = [...(handlers[event] ?? []), handler]),
    emit: vi.fn(),
    disconnect: vi.fn(),
  });
  (axios.get as Mock).mockResolvedValue({ data: { exists: true } });

  render(<JoinGame />, { wrapper: MemoryRouter });
  await userEvent.type(screen.getByPlaceholderText("Nick"), "Ana");
  await userEvent.type(screen.getByPlaceholderText("Sala"), "ABC123");
  await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
  expect(io).toHaveBeenCalledWith(expect.stringMatching(/\/ABC123$/));

  // All in the same tick, as when the server sends them in a single payload
  act(() => {
    receive("startGame");
    receive("g-updatePlayers", [player("Ana"), player("Bia")]);
    receive("g-updateCurrentPlayer", "Ana");
    receive("g-addLog", "Bia entrou");
    receive("g-chooseAction");
  });

  expect(screen.getByText("2 moedas")).toBeInTheDocument();
  expect(screen.getByText("Escolha uma ação:")).toBeInTheDocument();
  expect(screen.getByText("Bia", { selector: "b" })).toHaveClass("PlayerName");
});
