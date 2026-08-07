import { getSession } from "../state/session";
import {
  getStatistics,
  getWinPercentage,
  endStatisticsSession,
  getElapsedMilliseconds,
} from "../state/statistics";
import { formatDuration } from "../utils/time";
import { clearStoredSession } from "../state/session";
import { clearStoredStatistics } from "../state/statistics";
import { formatCurrency } from "../utils/money";
import { buildShareText } from "../utils/shareText";
import { delay } from "../utils/animation";

export type SessionEndReason = "bankrupt" | "cashOut";

export function renderSessionEndScreen(reason: SessionEndReason): void {
  endStatisticsSession();
  clearStoredSession();
  clearStoredStatistics();

  const session = getSession();
  const stats = getStatistics();

  const heading = reason === "bankrupt" ? "Bankrupt" : "Cashed Out";
  const message =
    reason === "bankrupt"
      ? "You've lost your entire bankroll."
      : "You walked away with your winnings.";

  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";
  backdrop.innerHTML = `
    <div class="modal-box">
      <h1>${heading}</h1>
      <p>${message}</p>

      <ul class="summary-list">
        <li>Starting bankroll: $${formatCurrency(stats.startingBankroll)}</li>
        <li>Final bankroll: $${formatCurrency(session.currentBankroll)}</li>
        <li>Peak bankroll: $${formatCurrency(stats.peakBankroll)}</li>
        <li>Total bets: ${stats.totalBets}</li>
        <li>Win rate: ${getWinPercentage().toFixed(1)}%</li>
        <li>Longest win streak: ${stats.longestWinStreak}</li>
        <li>Time played: ${formatDuration(getElapsedMilliseconds())}</li>
      </ul>

      <button type="button" id="share-button" class="secondary-button">Copy Summary</button>
      <button type="button" id="play-again-button" class="primary-button">Play Again</button>
    </div>
  `;

  document.body.appendChild(backdrop);
  document.body.style.overflow = "hidden";

  const shareButton = backdrop.querySelector<HTMLButtonElement>("#share-button");

  shareButton?.addEventListener("click", async () => {
    const shareText = buildShareText(session, stats, reason, getElapsedMilliseconds());

    try {
      await navigator.clipboard.writeText(shareText);
      if (shareButton) {
        shareButton.textContent = "Copied!";
        await delay(1500);
        shareButton.textContent = "Copy Summary";
      }
    } catch {
      if (shareButton) shareButton.textContent = "Copy failed";
    }
  });

  const playAgainButton = backdrop.querySelector<HTMLButtonElement>("#play-again-button");
  playAgainButton?.addEventListener("click", () => {
    location.reload();
  });
}