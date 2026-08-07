import { randomFloat } from "../utils/random";

export const RED_NUMBERS = new Set([
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
]);

const COLUMN_1 = new Set([1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34]);
const COLUMN_2 = new Set([2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35]);
const COLUMN_3 = new Set([3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36]);

export type BetType =
  | "straight"
  | "red"
  | "black"
  | "odd"
  | "even"
  | "low"
  | "high"
  | "dozen1"
  | "dozen2"
  | "dozen3"
  | "column1"
  | "column2"
  | "column3";

export type RouletteColor = "red" | "black" | "green";

export interface RouletteBet {
  type: BetType;
  amount: number;
  number?: number; // only used when type === "straight"
}

export interface RouletteBetResult extends RouletteBet {
  won: boolean;
  payoutMultiplier: number;
  payout: number;
  netChange: number;
}

export interface RouletteResult {
  winningNumber: number;
  color: RouletteColor;
  bets: RouletteBetResult[];
  totalBet: number;
  netChange: number;
}

export function getNumberColor(num: number): RouletteColor {
  if (num === 0) return "green";
  return RED_NUMBERS.has(num) ? "red" : "black";
}

function getPayoutMultiplier(type: BetType): number {
  switch (type) {
    case "straight":
      return 35;
    case "dozen1":
    case "dozen2":
    case "dozen3":
    case "column1":
    case "column2":
    case "column3":
      return 2;
    default:
      return 1; // red, black, odd, even, low, high — all even money
  }
}

function checkWin(bet: RouletteBet, winningNumber: number): boolean {
  switch (bet.type) {
    case "straight":
      return bet.number === winningNumber;
    case "red":
      return getNumberColor(winningNumber) === "red";
    case "black":
      return getNumberColor(winningNumber) === "black";
    case "odd":
      return winningNumber !== 0 && winningNumber % 2 === 1;
    case "even":
      return winningNumber !== 0 && winningNumber % 2 === 0;
    case "low":
      return winningNumber >= 1 && winningNumber <= 18;
    case "high":
      return winningNumber >= 19 && winningNumber <= 36;
    case "dozen1":
      return winningNumber >= 1 && winningNumber <= 12;
    case "dozen2":
      return winningNumber >= 13 && winningNumber <= 24;
    case "dozen3":
      return winningNumber >= 25 && winningNumber <= 36;
    case "column1":
      return COLUMN_1.has(winningNumber);
    case "column2":
      return COLUMN_2.has(winningNumber);
    case "column3":
      return COLUMN_3.has(winningNumber);
  }
}

function resolveBet(bet: RouletteBet, winningNumber: number): RouletteBetResult {
  const won = checkWin(bet, winningNumber);
  const multiplier = getPayoutMultiplier(bet.type);

  return {
    ...bet,
    won,
    payoutMultiplier: multiplier,
    payout: won ? bet.amount * (multiplier + 1) : 0,
    netChange: won ? bet.amount * multiplier : -bet.amount,
  };
}

export function playRoulette(bets: RouletteBet[]): RouletteResult {
  if (bets.length === 0) {
    throw new Error("At least one bet is required to spin.");
  }

  for (const bet of bets) {
    if (!Number.isFinite(bet.amount) || bet.amount <= 0) {
      throw new Error("Every bet amount must be a positive, finite number.");
    }
    if (bet.type === "straight" && (bet.number === undefined || bet.number < 0 || bet.number > 36)) {
      throw new Error("Straight bets require a number between 0 and 36.");
    }
  }

  const winningNumber = Math.floor(randomFloat() * 37);
  const color = getNumberColor(winningNumber);
  const resolvedBets = bets.map((bet) => resolveBet(bet, winningNumber));

  const totalBet = bets.reduce((sum, bet) => sum + bet.amount, 0);
  const netChange = resolvedBets.reduce((sum, result) => sum + result.netChange, 0);

  return { winningNumber, color, bets: resolvedBets, totalBet, netChange };
}