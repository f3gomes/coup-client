import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import { io } from "socket.io-client";
import { beforeEach, expect, test, vi } from "vitest";
import type { Mock } from "vitest";
import { MemoryRouter } from "react-router-dom";
import CreateGame from "./CreateGame";
import JoinGame from "./JoinGame";

vi.mock("axios", () => ({ default: { get: vi.fn() } }));
vi.mock("socket.io-client", () => ({ io: vi.fn() }));

const refused = "A lista de jogadores mudou. Confira e inicie novamente.";
const member = (name: string) => ({ name, socketID: name, isReady: true });

let handlers: Record<string, ((...args: any[]) => void)[]>;
let socket: { active: boolean; on: Mock; emit: Mock; disconnect: Mock };

const receive = (event: string, ...args: unknown[]) =>
  act(() => (handlers[event] ?? []).forEach((handler) => handler(...args)));

beforeEach(() => {
  handlers = {};
  socket = {
    active: true,
    on: vi.fn((event: string, handler: () => void) => {
      handlers[event] = [...(handlers[event] ?? []), handler];
    }),
    emit: vi.fn(),
    disconnect: vi.fn(),
  };
  (io as Mock).mockReturnValue(socket);
  (axios.get as Mock).mockResolvedValue({
    data: { namespace: "ABC123", exists: true },
  });
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
});

const createRoom = async () => {
  render(<CreateGame />, { wrapper: MemoryRouter });
  await userEvent.type(screen.getByPlaceholderText("Nick"), "Ana");
  await userEvent.click(screen.getByRole("button", { name: "Criar" }));
};

test("explains a refused start and allows trying again", async () => {
  await createRoom();
  receive("joinSuccess");
  receive("partyUpdate", ["Ana", "Bia", "Caio"].map(member));
  expect(screen.queryByText(refused)).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Iniciar" }));
  receive("partyUpdate", ["Ana", "Bia"].map(member));
  expect(screen.getByText(refused)).toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Iniciar" }));
  expect(screen.queryByText(refused)).not.toBeInTheDocument();
  expect(socket.emit).toHaveBeenLastCalledWith(
    "startGameSignal",
    ["Ana", "Bia"].map(member)
  );
  expect(handlers.startGame).toHaveLength(1);

  receive("startGame");
  expect(screen.getByText("Esperando outros jogadores...")).toBeInTheDocument();
});

test("lets the leader create another room when it has expired", async () => {
  await createRoom();
  receive("connect_error", new Error("xhr poll error"));
  expect(screen.getByRole("button", { name: "Criando..." })).toBeDisabled();

  socket.active = false;
  receive("connect_error", new Error("Invalid namespace"));
  expect(screen.getByText("A sala expirou. Crie outra.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Criar" })).toBeEnabled();
});

test("goes back to the join form when the leader leaves the lobby", async () => {
  render(<JoinGame />, { wrapper: MemoryRouter });
  await userEvent.type(screen.getByPlaceholderText("Nick"), "Bia");
  await userEvent.type(screen.getByPlaceholderText("Sala"), "ABC123");
  await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
  receive("joinSuccess");
  receive("partyUpdate", ["Ana", "Bia"].map(member));

  receive("leaderDisconnect", "leader_disconnected");
  expect(screen.getByText(/O líder saiu/)).toBeInTheDocument();
  expect(screen.queryByText(/Ana/)).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled();
  expect(socket.disconnect).toHaveBeenCalled();
});

test("unlocks the join form when the room no longer exists", async () => {
  render(<JoinGame />, { wrapper: MemoryRouter });
  await userEvent.type(screen.getByPlaceholderText("Nick"), "Bia");
  await userEvent.type(screen.getByPlaceholderText("Sala"), "ABC123");
  await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

  socket.active = false;
  receive("connect_error", new Error("Invalid namespace"));
  expect(screen.getByText("Código inválido!")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled();
});
