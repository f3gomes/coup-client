import type { Socket } from "socket.io-client";

// Socket protocol shared with coup-server (see types.ts in that repository).

export type Influence =
  | "duke"
  | "assassin"
  | "captain"
  | "ambassador"
  | "contessa";

export type ActionName =
  | "income"
  | "foreign_aid"
  | "coup"
  | "tax"
  | "assassinate"
  | "exchange"
  | "steal";

export type CounterActionName =
  | "block_foreign_aid"
  | "block_steal"
  | "block_assassinate";

/** Player waiting in the lobby. */
export interface PartyMember {
  name: string;
  socketID: string;
  isReady: boolean;
}

/** Player during a game. */
export interface Player {
  name: string;
  money: number;
  /** The server only sends the player's own cards; the others are null. */
  influences: (Influence | null)[];
  isDead: boolean;
  color: string;
}

export interface Action {
  action: ActionName;
  source: string;
  target?: string | null;
}

export interface CounterAction {
  counterAction: CounterActionName;
  claim: Influence;
  source: string;
}

export interface BlockChallenge {
  counterAction: CounterAction;
  prevAction: Action;
}

interface RevealRequestBase {
  action: Action;
  challengee: string;
  challenger: string;
}

export type RevealRequest = RevealRequestBase &
  (
    | { isBlock: true; counterAction: CounterAction }
    | { isBlock: false; counterAction: CounterAction | null }
  );

export interface RevealDecisionPayload {
  revealedCard: Influence;
  prevAction: Action;
  counterAction: CounterAction | null;
  challengee: string;
  challenger: string;
  isBlock: boolean;
}

export type VoteType = "challenge" | "block" | "challenge-block";

export interface ClientToServerEvents {
  setName: (name: string) => void;
  setReady: (isReady: boolean) => void;
  startGameSignal: (players: PartyMember[]) => void;

  "g-playAgain": () => void;
  "g-deductCoins": (res: { source: string; amount: number }) => void;
  "g-actionDecision": (res: { action: Action }) => void;
  "g-challengeDecision": (
    res:
      | { isChallenging: false; action: Action }
      | {
          isChallenging: true;
          action: Action;
          challengee: string;
          challenger: string;
        }
  ) => void;
  "g-blockChallengeDecision": (
    res:
      | { isChallenging: false }
      | {
          isChallenging: true;
          prevAction: Action;
          counterAction: CounterAction;
          challengee: string;
          challenger: string;
        }
  ) => void;
  "g-blockDecision": (
    res:
      | { isBlocking: false; action: Action }
      | {
          isBlocking: true;
          prevAction: Action;
          counterAction: CounterAction;
          blocker: string;
          blockee: string;
        }
  ) => void;
  "g-revealDecision": (res: RevealDecisionPayload) => void;
  "g-chooseInfluenceDecision": (res: {
    playerName: string;
    influence: Influence;
  }) => void;
  "g-chooseExchangeDecision": (res: {
    playerName: string;
    kept: Influence[];
    putBack: Influence[];
  }) => void;
}

export interface ServerToClientEvents {
  partyUpdate: (partyMembers: PartyMember[]) => void;
  joinFailed: (reason: string) => void;
  joinSuccess: (socketID: string) => void;
  leader: () => void;
  leaderDisconnect: (reason: string) => void;
  readyConfirm: () => void;
  startGame: () => void;

  "g-addLog": (message: string) => void;
  "g-updatePlayers": (players: Player[]) => void;
  "g-updateCurrentPlayer": (name: string) => void;
  "g-gameOver": (winner: string | null) => void;
  "g-chooseAction": () => void;
  "g-chooseInfluence": () => void;
  "g-chooseReveal": (res: RevealRequest) => void;
  "g-openExchange": (drawTwo: Influence[]) => void;
  "g-openChallenge": (action: Action) => void;
  "g-openBlock": (action: Action) => void;
  "g-openBlockChallenge": (res: BlockChallenge) => void;
  "g-closeChallenge": () => void;
  "g-closeBlock": () => void;
  "g-closeBlockChallenge": () => void;
}

export type GameSocket = Socket<ServerToClientEvents, ClientToServerEvents>;
