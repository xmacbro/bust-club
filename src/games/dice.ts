import { roundToCents } from "../utils/money";
import { randomFloat } from "../utils/random";

export const HOUSE_EDGE_PERCENT = 1;
export const MIN_TARGET = 2;
export const MAX_TARGET = 98;

export type RollDirection = "under" | "over";

export interface DiceResult {
  bet: number;
  target: number;
  direction: RollDirection;
  roll: number;
  won: boolean;
  multiplier: number;
  payout: number;
  netChange: number;
}

export function calculateWinChance(target: number, direction: RollDirection): number {
  return direction === "under" ? target : 100 - target;
}

export function calculateMultiplier(winChancePercent: number): number {
  return (100 - HOUSE_EDGE_PERCENT) / winChancePercent;
}

export function playDice(bet: number, target: number, direction: RollDirection): DiceResult {
  if (!Number.isFinite(bet) || bet <= 0) {
    throw new Error("bet must be a positive, finite number.");
  }
  if (target < MIN_TARGET || target > MAX_TARGET) {
    throw new Error(`target must be between ${MIN_TARGET} and ${MAX_TARGET}.`);
  }

  const roll = randomFloat() * 100;
  const won = direction === "under" ? roll < target : roll > target;

  const winChance = calculateWinChance(target, direction);
  const multiplier = calculateMultiplier(winChance);
  const payout = won ? roundToCents(bet * multiplier) : 0;

  return {
    bet,
    target,
    direction,
    roll,
    won,
    multiplier,
    payout,
    netChange: won ? roundToCents(payout - bet) : -bet,
  };
}