import type { SessionState } from "../state/session";
import type { Statistics } from "../state/statistics";
import type { SessionEndReason } from "../screens/sessionEndScreen";
import { formatCurrency } from "./money";
import { formatDuration } from "./time";
import { getWinPercentage } from "../state/statistics";

const GAME_DISPLAY_NAMES: Record<string, string> = {
  coinFlip: "Coin Flip",
  dice: "Dice",
};

const GAME_EMOJIS: Record<string, string> = {
  coinFlip: "🪙",
  dice: "🎲",
};

export function buildShareText(
  session: SessionState,
  stats: Statistics,
  reason: SessionEndReason,
  elapsedMilliseconds: number
): string {
  const lines: string[] = ["🎰 Browser Casino Session", "──────────────────"];

  lines.push("💰 Bankroll");
  lines.push("--------------");
  lines.push(`Starting: $${formatCurrency(stats.startingBankroll)}`);
  lines.push(`Peak: $${formatCurrency(stats.peakBankroll)}`);
  lines.push(`Final: $${formatCurrency(session.currentBankroll)}`);
  lines.push("");

  lines.push("🎮 Games");
  lines.push("--------------");
  for (const [game, count] of Object.entries(stats.gamesPlayedByType)) {
    const displayName = GAME_DISPLAY_NAMES[game] ?? game;
    const emoji = GAME_EMOJIS[game] ?? "🎮";
    lines.push(`${emoji} ${displayName}: ${count} ${count === 1 ? "round" : "rounds"}`);
  }
  lines.push("");

  lines.push("📊 Performance");
  lines.push("--------------");
  lines.push(`Largest Win: +$${formatCurrency(stats.largestWin)}`);
  lines.push(`Largest Loss: -$${formatCurrency(stats.largestLoss)}`);
  lines.push(`Win Rate: ${getWinPercentage().toFixed(1)}%`);
  lines.push("");

  const endLabel = reason === "bankrupt" ? "💀 Bankrupt" : "✅ Cashed out";
  lines.push(`${endLabel} after ${formatDuration(elapsedMilliseconds)}.`);

  return lines.join("\n");
}