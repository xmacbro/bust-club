import { roundToCents } from "../utils/money";
import { randomBoolean } from "../utils/random";

export type CoinSide = "heads" | "tails";

export interface CoinFlipResult {
  playerChoice: CoinSide;
  outcome: CoinSide;
  won: boolean;
  bet: number;
  payout: number;
  netChange: number;
}

export function playCoinFlip(bet: number, playerChoice: CoinSide): CoinFlipResult {
  if (!Number.isFinite(bet) || bet <= 0) {
    throw new Error("bet must be a positive, finite number.");
  }

  const outcome: CoinSide = randomBoolean() ? "heads" : "tails";
  const won = outcome === playerChoice;

  return {
    playerChoice,
    outcome,
    won,
    bet,
    payout: won ? roundToCents(bet * 2) : 0,
    netChange: won ? roundToCents(bet) : -bet,
  };
}