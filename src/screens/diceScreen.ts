import { getSession, updateBankroll } from "../state/session";
import { recordBet } from "../state/statistics";
import {
  playDice,
  calculateWinChance,
  calculateMultiplier,
  MIN_TARGET,
  MAX_TARGET,
  type RollDirection,
} from "../games/dice";
import { renderSessionEndScreen } from "./sessionEndScreen";
import { renderHubScreen } from "./hubScreen";
import { validateBet } from "../utils/validation";
import { roundToCents } from "../utils/money";
import { formatCurrency } from "../utils/money";
import { delay, animateNumber } from "../utils/animation";

export function renderDiceScreen(): void {
  const app = document.querySelector<HTMLDivElement>("#app");
  if (!app) return;

  const session = getSession();
  let direction: RollDirection = "under";

  app.innerHTML = `
    <main class="page">
      <div class="bankroll-card">
        <span class="bankroll-label">Current Bankroll</span>
        <span class="bankroll-value" id="bankroll-display">$${formatCurrency(session.currentBankroll)}</span>
      </div>

      <h1>Dice</h1>

      <label for="bet-amount">Bet amount</label>
      <input type="number" id="bet-amount" min="0.01" step="0.01" value="10" />
      <span id="bet-error" class="field-error" role="alert"></span>

      <div class="choice-buttons">
        <button type="button" data-direction="under" class="choice-button selected">Roll Under</button>
        <button type="button" data-direction="over" class="choice-button">Roll Over</button>
      </div>

      <label for="target-slider">Target: <span id="target-value">50</span></label>
      <input
        type="range"
        id="target-slider"
        min="${MIN_TARGET}"
        max="${MAX_TARGET}"
        value="50"
      />

      <div class="roll-display" id="roll-display">-</div>

      <p class="dice-preview">
        Win chance: <span id="win-chance">49%</span> &middot;
        Multiplier: <span id="multiplier">2.02x</span>
      </p>

      <button type="button" id="roll-button" class="primary-button">Roll</button>
      <button type="button" id="cash-out-button" class="secondary-button">Cash Out</button>
      <button type="button" id="back-to-hub-button" class="secondary-button">Back to Hub</button>

      <p id="result-message" class="result-message" role="status"></p>
    </main>
  `;

  const betInput = document.querySelector<HTMLInputElement>("#bet-amount");
  const targetSlider = document.querySelector<HTMLInputElement>("#target-slider");
  const targetValue = document.querySelector<HTMLSpanElement>("#target-value");
  const winChanceDisplay = document.querySelector<HTMLSpanElement>("#win-chance");
  const multiplierDisplay = document.querySelector<HTMLSpanElement>("#multiplier");
  const rollButton = document.querySelector<HTMLButtonElement>("#roll-button");
  const bankrollDisplay = document.querySelector<HTMLParagraphElement>("#bankroll-display");
  const resultMessage = document.querySelector<HTMLParagraphElement>("#result-message");
  const choiceButtons = document.querySelectorAll<HTMLButtonElement>(".choice-button");
  const betError = document.querySelector<HTMLSpanElement>("#bet-error");
  const rollDisplay = document.querySelector<HTMLDivElement>("#roll-display");

  function updateBetValidity(): void {
    const result = validateBet(betInput?.value ?? "", getSession().currentBankroll);

    if (rollButton) rollButton.disabled = !result.valid;
    if (betError) betError.textContent = result.message;
  }

  betInput?.addEventListener("input", updateBetValidity);
  updateBetValidity();

  function updatePreview(): void {
    const target = Number(targetSlider?.value ?? 50);
    const winChance = calculateWinChance(target, direction);
    const multiplier = calculateMultiplier(winChance);

    if (targetValue) targetValue.textContent = String(target);
    if (winChanceDisplay) winChanceDisplay.textContent = `${winChance.toFixed(0)}%`;
    if (multiplierDisplay) multiplierDisplay.textContent = `${multiplier.toFixed(2)}x`;
  }

  choiceButtons.forEach((button) => {
    button.addEventListener("click", () => {
      direction = button.dataset.direction as RollDirection;
      choiceButtons.forEach((b) => b.classList.remove("selected"));
      button.classList.add("selected");
      updatePreview();
    });
  });

  targetSlider?.addEventListener("input", updatePreview);
  updatePreview();

  function setControlsDisabled(disabled: boolean): void {
    if (rollButton) rollButton.disabled = disabled;
    if (targetSlider) targetSlider.disabled = disabled;
    choiceButtons.forEach((button) => (button.disabled = disabled));
  }

  rollButton?.addEventListener("click", async () => {
    const validation = validateBet(betInput?.value ?? "", getSession().currentBankroll);
    if (!validation.valid) return;

    const bet = roundToCents(Number(betInput?.value));
    const target = Number(targetSlider?.value);
    const result = playDice(bet, target, direction);

    setControlsDisabled(true);
    if (resultMessage) resultMessage.textContent = "";
    if (rollDisplay) {
      rollDisplay.classList.remove("win", "loss");
    }

    const flickerInterval = window.setInterval(() => {
      if (!rollDisplay) return;
      const randomPreview = Math.random() * 100;
      rollDisplay.textContent = randomPreview.toFixed(2);
    }, 60);

    await delay(800);

    clearInterval(flickerInterval);
    if (rollDisplay) {
      rollDisplay.textContent = result.roll.toFixed(2);
      rollDisplay.classList.add(result.won ? "win" : "loss");
    }

    const previousBankroll = getSession().currentBankroll;

    updateBankroll(result.netChange);
    recordBet(
      { game: "dice", bet: result.bet, netChange: result.netChange, won: result.won },
      getSession().currentBankroll
    );

    const updatedSession = getSession();
    if (bankrollDisplay) {
      animateNumber(bankrollDisplay, previousBankroll, updatedSession.currentBankroll, 500, formatCurrency);
    }
    if (resultMessage) {
      resultMessage.textContent = result.won
        ? `Rolled ${result.roll.toFixed(2)}. You won $${formatCurrency(result.netChange)}.`
        : `Rolled ${result.roll.toFixed(2)}. You lost $${formatCurrency(result.bet)}.`;
    }

    if (updatedSession.currentBankroll <= 0) {
      renderSessionEndScreen("bankrupt");
      return;
    }

    setControlsDisabled(false);
    updateBetValidity();
  });

  document
    .querySelector<HTMLButtonElement>("#cash-out-button")
    ?.addEventListener("click", () => renderSessionEndScreen("cashOut"));

  document
    .querySelector<HTMLButtonElement>("#back-to-hub-button")
    ?.addEventListener("click", renderHubScreen);
}