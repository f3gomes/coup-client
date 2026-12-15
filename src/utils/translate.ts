import type { ActionName, CounterActionName, Influence } from "../types";

export const influencesBR: Record<Influence, string> = {
  duke: "Duque",
  captain: "Capitão",
  assassin: "Assassino",
  contessa: "Condessa",
  ambassador: "Embaixador",
};

export const actionsBR: Record<ActionName | CounterActionName, string> = {
  income: "Renda",
  coup: "Golpe",
  tax: "Taxar",
  steal: "Roubar",
  exchange: "Trocar",
  assassinate: "Assassinar",
  foreign_aid: "Ajuda Externa",
  block_steal: "Bloquear Roubo",
  block_assassinate: "Bloquear Assassinato",
  block_foreign_aid: "Bloquear Ajuda Externa",
};
