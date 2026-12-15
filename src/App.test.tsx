import { render, screen } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";
import App from "./App";

beforeEach(() => window.history.pushState({}, "", "/"));

test("renders the home page", () => {
  render(<App />);
  expect(screen.getByText("Bem-vindo ao Coup")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Criar Jogo" })).toHaveAttribute(
    "href",
    "/create"
  );
});

test.each(["/create", "/join"])("renders the lobby on %s", (path) => {
  window.history.pushState({}, "", path);
  render(<App />);
  expect(screen.getByPlaceholderText("Nick")).toBeInTheDocument();
});
