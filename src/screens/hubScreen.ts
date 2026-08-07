import { getSession } from "../state/session";
import { renderCoinFlipScreen } from "./coinFlipScreen";
import { renderDiceScreen } from "./diceScreen";
import { renderSessionEndScreen } from "./sessionEndScreen";
import { formatCurrency } from "../utils/money";
import { renderRouletteScreen } from "./rouletteScreen";

export function renderHubScreen(): void {
  const app = document.querySelector<HTMLDivElement>("#app");
  if (!app) return;

  const session = getSession();

  app.innerHTML = `
    <main class="page">
      <div class="bankroll-card">
        <span class="bankroll-label">Current Bankroll</span>
        <span class="bankroll-value" id="bankroll-display">$${formatCurrency(session.currentBankroll)}</span>
      </div>

      <h1>Choose a Game</h1>

      <div class="game-list">
        <button type="button" id="play-coin-flip" class="game-card">Coin Flip</button>
        <button type="button" id="play-dice" class="game-card">Dice</button>
        <button type="button" id="play-roulette" class="game-card">Roulette</button>
      </div>

      <button type="button" id="cash-out-button" class="secondary-button">Cash Out</button>
    </main>
  `;

  document
    .querySelector<HTMLButtonElement>("#play-coin-flip")
    ?.addEventListener("click", renderCoinFlipScreen);

  document
    .querySelector<HTMLButtonElement>("#play-dice")
    ?.addEventListener("click", renderDiceScreen);

  document
    .querySelector<HTMLButtonElement>("#cash-out-button")
    ?.addEventListener("click", () => renderSessionEndScreen("cashOut"));

  document
  .querySelector<HTMLButtonElement>("#play-roulette")
  ?.addEventListener("click", renderRouletteScreen);
}