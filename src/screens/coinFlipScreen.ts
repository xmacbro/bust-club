import { getSession, updateBankroll } from "../state/session";
import { playCoinFlip, type CoinSide } from "../games/coinFlip";
import { recordBet } from "../state/statistics";
import { renderSessionEndScreen } from "./sessionEndScreen";
import { renderHubScreen } from "./hubScreen";
import { validateBet } from "../utils/validation";
import { roundToCents } from "../utils/money";
import { formatCurrency } from "../utils/money";
import { delay, animateNumber } from "../utils/animation";

export function renderCoinFlipScreen(): void {
  const app = document.querySelector<HTMLDivElement>("#app");
  if (!app) return;

  const session = getSession();

  app.innerHTML = `
    <main class="page">
      <div class="bankroll-card">
        <span class="bankroll-label">Current Bankroll</span>
        <span class="bankroll-value" id="bankroll-display">$${formatCurrency(session.currentBankroll)}</span>
      </div>

      <h1>Coin Flip</h1>

      <label for="bet-amount">Bet amount</label>
      <input type="number" id="bet-amount" min="0.01" step="0.01" value="10" />
      <span id="bet-error" class="field-error" role="alert"></span>

      <div class="coin-wrapper">
        <div class="coin" id="coin" data-face="heads">H</div>
      </div>

      <div class="choice-buttons">
        <button type="button" data-choice="heads" class="choice-button selected">Heads</button>
        <button type="button" data-choice="tails" class="choice-button">Tails</button>
      </div>

      <button type="button" id="flip-button" class="primary-button">Flip</button>
      <button type="button" id="cash-out-button" class="secondary-button">Cash Out</button>
      <button type="button" id="back-to-hub-button" class="secondary-button">Back to Hub</button>

      <p id="result-message" class="result-message" role="status"></p>
    </main>
  `;

  let selectedChoice: CoinSide = "heads";

  const betInput = document.querySelector<HTMLInputElement>("#bet-amount");
  const flipButton = document.querySelector<HTMLButtonElement>("#flip-button");
  const bankrollDisplay = document.querySelector<HTMLParagraphElement>("#bankroll-display");
  const resultMessage = document.querySelector<HTMLParagraphElement>("#result-message");
  const choiceButtons = document.querySelectorAll<HTMLButtonElement>(".choice-button");
  const cashOutButton = document.querySelector<HTMLButtonElement>("#cash-out-button");
  const backToHubButton = document.querySelector<HTMLButtonElement>("#back-to-hub-button")
  const betError = document.querySelector<HTMLSpanElement>("#bet-error");
  const coin = document.querySelector<HTMLDivElement>("#coin");

  function updateBetValidity(): void {
    const result = validateBet(betInput?.value ?? "", getSession().currentBankroll);

    if (flipButton) flipButton.disabled = !result.valid;
    if (betError) betError.textContent = result.message;
  }

  betInput?.addEventListener("input", updateBetValidity);
  updateBetValidity();

  choiceButtons.forEach((button) => {
    button.addEventListener("click", () => {
      selectedChoice = button.dataset.choice as CoinSide;
      choiceButtons.forEach((b) => b.classList.remove("selected"));
      button.classList.add("selected");
    });
  });

  cashOutButton?.addEventListener("click", () => {
  renderSessionEndScreen("cashOut");
  });

  backToHubButton?.addEventListener("click", renderHubScreen);

  function setControlsDisabled(disabled: boolean): void {
  if (flipButton) flipButton.disabled = disabled;
  choiceButtons.forEach((button) => (button.disabled = disabled));
  }

  flipButton?.addEventListener("click", async () => {
    const validation = validateBet(betInput?.value ?? "", getSession().currentBankroll);
    if (!validation.valid) return;

    const bet = roundToCents(Number(betInput?.value));
    const result = playCoinFlip(bet, selectedChoice);

    setControlsDisabled(true);
    if (resultMessage) resultMessage.textContent = "";

    coin?.classList.remove("spinning");
    void coin?.offsetWidth;
    coin?.classList.add("spinning");

    const flickerInterval = window.setInterval(() => {
      if (!coin) return;
      const currentFace = coin.dataset.face === "heads" ? "tails" : "heads";
      coin.dataset.face = currentFace;
      coin.textContent = currentFace === "heads" ? "H" : "T";
    }, 120);

    await delay(800);

    clearInterval(flickerInterval);
    if (coin) {
      coin.dataset.face = result.outcome;
      coin.textContent = result.outcome === "heads" ? "H" : "T";
    }

    const previousBankroll = getSession().currentBankroll;

    updateBankroll(result.netChange);
    recordBet(
      { game: "coinFlip", bet: result.bet, netChange: result.netChange, won: result.won },
      getSession().currentBankroll
    );

    const updatedSession = getSession();
    if (bankrollDisplay) {
      animateNumber(bankrollDisplay, previousBankroll, updatedSession.currentBankroll, 500, formatCurrency);
    }
    if (resultMessage) {
      resultMessage.textContent = result.won
        ? `It was ${result.outcome}! You won $${formatCurrency(result.netChange)}.`
        : `It was ${result.outcome}. You lost $${formatCurrency(result.bet)}.`;
    }

    if (updatedSession.currentBankroll <= 0) {
      renderSessionEndScreen("bankrupt");
      return;
    }

    setControlsDisabled(false);
    updateBetValidity();
  });
}