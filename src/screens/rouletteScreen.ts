import { getSession, updateBankroll } from "../state/session";
import { recordBet } from "../state/statistics";
import { playRoulette, getNumberColor, type BetType, type RouletteBet } from "../games/roulette";
import { formatCurrency } from "../utils/money";
import { validateBet } from "../utils/validation";
import { delay, animateNumber } from "../utils/animation";
import { renderSessionEndScreen } from "./sessionEndScreen";
import { renderHubScreen } from "./hubScreen";
import { roundToCents } from "../utils/money";

const OUTSIDE_BETS: { type: BetType; label: string }[] = [
  { type: "red", label: "Red" },
  { type: "black", label: "Black" },
  { type: "odd", label: "Odd" },
  { type: "even", label: "Even" },
  { type: "low", label: "1–18" },
  { type: "high", label: "19–36" },
];

const DOZEN_BETS: { type: BetType; label: string }[] = [
  { type: "dozen1", label: "1st Dozen" },
  { type: "dozen2", label: "2nd Dozen" },
  { type: "dozen3", label: "3rd Dozen" },
];

const COLUMN_BETS: { type: BetType; label: string }[] = [
  { type: "column1", label: "2:1" },
  { type: "column2", label: "2:1" },
  { type: "column3", label: "2:1" },
];

function betKey(type: BetType, number?: number): string {
  return type === "straight" ? `straight-${number}` : type;
}

export function renderRouletteScreen(): void {
  const app = document.querySelector<HTMLDivElement>("#app");
  if (!app) return;

  const session = getSession();
  const activeBets = new Map<string, RouletteBet>();

  // Real roulette column layout: reading left-to-right, top-to-bottom,
  // row N contains (3N+1, 3N+2, 3N+3) — so each visual column lines up
  // exactly with Column 1 / Column 2 / Column 3 bets.
  const gridNumbersHtml = Array.from({ length: 36 }, (_, i) => i + 1)
    .map((num) => {
      const color = getNumberColor(num);
      return `<button type="button" class="roulette-number roulette-${color}" data-key="${betKey("straight", num)}" data-number="${num}">${num}</button>`;
    })
    .join("");

  const columnButtonsHtml = COLUMN_BETS.map(
    (bet) => `<button type="button" class="column-bet" data-key="${betKey(bet.type)}" data-bet-type="${bet.type}">${bet.label}</button>`
  ).join("");

  const dozenButtonsHtml = DOZEN_BETS.map(
    (bet) => `<button type="button" class="dozen-bet" data-key="${betKey(bet.type)}" data-bet-type="${bet.type}">${bet.label}</button>`
  ).join("");

  const outsideBetsHtml = OUTSIDE_BETS.map(
    (bet) => `<button type="button" class="outside-bet" data-key="${betKey(bet.type)}" data-bet-type="${bet.type}">${bet.label}</button>`
  ).join("");

  app.innerHTML = `
    <main class="page roulette-page">
      <div class="bankroll-card">
        <span class="bankroll-label">Current Bankroll</span>
        <span class="bankroll-value" id="bankroll-display">$${formatCurrency(session.currentBankroll)}</span>
      </div>

      <h1>Roulette</h1>

      <label for="chip-amount">Chip amount</label>
      <input type="number" id="chip-amount" min="0.01" step="0.01" value="5" />
      <small>Right-click a bet to remove one chip from it</small>

      <div class="spin-display" id="spin-display">–</div>
      <p id="result-message" class="result-message" role="status"></p>

      <div id="betting-area">
        <button type="button" class="roulette-number roulette-green zero-bet" data-key="${betKey("straight", 0)}" data-number="0">0</button>

        <div class="roulette-grid">${gridNumbersHtml}</div>
        <div class="column-bets-row">${columnButtonsHtml}</div>
        <div class="dozens-row">${dozenButtonsHtml}</div>
        <div class="outside-bets-grid">${outsideBetsHtml}</div>
      </div>

      
    </main>

    <div class="action-bar">
      <div class="action-bar-inner">
        <div class="action-bar-status">
          <span id="total-wagered">Total wagered: $0.00</span>
          <span id="bet-error" class="field-error"></span>
        </div>
        <div class="action-bar-buttons">
          <button type="button" id="clear-bets-button" class="secondary-button">Clear</button>
          <button type="button" id="spin-button" class="primary-button" disabled>Spin</button>
        </div>
        <div class="action-bar-buttons">
          <button type="button" id="cash-out-button" class="secondary-button">Cash Out</button>
          <button type="button" id="back-to-hub-button" class="secondary-button">Back to Hub</button>
        </div>
      </div>
    </div>
  `;

  const bettableButtons = document.querySelectorAll<HTMLButtonElement>("[data-key]");
  const chipInput = document.querySelector<HTMLInputElement>("#chip-amount");
  const totalWageredDisplay = document.querySelector<HTMLParagraphElement>("#total-wagered");
  const betError = document.querySelector<HTMLSpanElement>("#bet-error");
  const spinButton = document.querySelector<HTMLButtonElement>("#spin-button");
  const clearBetsButton = document.querySelector<HTMLButtonElement>("#clear-bets-button");
  const bettingArea = document.querySelector<HTMLDivElement>("#betting-area");
  const spinDisplay = document.querySelector<HTMLDivElement>("#spin-display");
  const bankrollDisplay = document.querySelector<HTMLSpanElement>("#bankroll-display");
  const resultMessage = document.querySelector<HTMLParagraphElement>("#result-message");

  function getTotalWagered(): number {
    let total = 0;
    for (const bet of activeBets.values()) total += bet.amount;
    return total;
  }

  function refreshBetSummary(): void {
    const total = getTotalWagered();
    const bankroll = getSession().currentBankroll;

    if (totalWageredDisplay) {
      totalWageredDisplay.textContent = `Total wagered: $${formatCurrency(total)}`;
    }

    bettableButtons.forEach((button) => {
      const key = button.dataset.key ?? "";
      const bet = activeBets.get(key);

      button.classList.toggle("has-bet", Boolean(bet));

      let badge = button.querySelector<HTMLSpanElement>(".bet-badge");
      if (bet) {
        if (!badge) {
          badge = document.createElement("span");
          badge.className = "bet-badge";
          button.appendChild(badge);
        }
        badge.textContent = `$${formatCurrency(bet.amount)}`;
      } else if (badge) {
        badge.remove();
      }
    });

    const errorMessage = total > bankroll ? "Total bets exceed your bankroll." : "";
    if (betError) betError.textContent = errorMessage;

    if (spinButton) {
      spinButton.disabled = activeBets.size === 0 || total > bankroll || total <= 0;
    }
  }

  function placeBet(type: BetType, number?: number): void {
    const chipAmount = Number(chipInput?.value);
    if (!Number.isFinite(chipAmount) || chipAmount <= 0) return;

    const key = betKey(type, number);
    const existing = activeBets.get(key);
    const currentTotal = getTotalWagered();
    const bankroll = getSession().currentBankroll;

    if (currentTotal + chipAmount > bankroll) {
      flashOverBankroll();
      return;
    }

    if (existing) {
      existing.amount = roundToCents(existing.amount + chipAmount);
    } else {
      activeBets.set(key, { type, amount: chipAmount, number });
    }

    refreshBetSummary();
  }

  function flashOverBankroll(): void {
    if (betError) {
      betError.textContent = "That exceeds your bankroll.";
    }

    const status = document.querySelector<HTMLDivElement>(".action-bar-status");
    status?.classList.remove("shake");
    void status?.offsetWidth; // force reflow, same trick as the coin animation
    status?.classList.add("shake");
  }

  function removeChip(type: BetType, number?: number): void {
    const chipAmount = Number(chipInput?.value);
    if (!Number.isFinite(chipAmount) || chipAmount <= 0) return;

    const key = betKey(type, number);
    const existing = activeBets.get(key);
    if (!existing) return;

    existing.amount = roundToCents(existing.amount - chipAmount);

    if (existing.amount <= 0) {
      activeBets.delete(key);
    }

    refreshBetSummary();
  }

  bettableButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const type = (button.dataset.betType as BetType) ?? "straight";
      const number = button.dataset.number !== undefined ? Number(button.dataset.number) : undefined;
      placeBet(type, number);
    });

    button.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      const type = (button.dataset.betType as BetType) ?? "straight";
      const number = button.dataset.number !== undefined ? Number(button.dataset.number) : undefined;
      removeChip(type, number);
    });
  });

  clearBetsButton?.addEventListener("click", () => {
    activeBets.clear();
    refreshBetSummary();
  });

  document
    .querySelector<HTMLButtonElement>("#back-to-hub-button")
    ?.addEventListener("click", renderHubScreen);

  function setBettingDisabled(disabled: boolean): void {
    bettingArea?.classList.toggle("disabled", disabled);
    if (spinButton) spinButton.disabled = disabled;
  }

  spinButton?.addEventListener("click", async () => {
    const bets = Array.from(activeBets.values());
    if (bets.length === 0) return;

    const totalWagered = getTotalWagered();
    const validation = validateBet(String(totalWagered), getSession().currentBankroll);
    if (!validation.valid) {
      if (betError) betError.textContent = validation.message;
      return;
    }

    const result = playRoulette(bets);

    setBettingDisabled(true);
    if (resultMessage) resultMessage.textContent = "";
    if (spinDisplay) spinDisplay.className = "spin-display";

    const flickerInterval = window.setInterval(() => {
      if (!spinDisplay) return;
      const randomNum = Math.floor(Math.random() * 37);
      spinDisplay.textContent = String(randomNum);
      spinDisplay.className = `spin-display roulette-${getNumberColor(randomNum)}`;
    }, 80);

    await delay(1200);

    clearInterval(flickerInterval);
    if (spinDisplay) {
      spinDisplay.textContent = String(result.winningNumber);
      spinDisplay.className = `spin-display roulette-${result.color}`;
    }

    const previousBankroll = getSession().currentBankroll;
    updateBankroll(result.netChange);
    recordBet(
      { game: "roulette", bet: result.totalBet, netChange: result.netChange, won: result.netChange > 0 },
      getSession().currentBankroll
    );

    const updatedSession = getSession();
    if (bankrollDisplay) {
      animateNumber(bankrollDisplay, previousBankroll, updatedSession.currentBankroll, 500, (v) => `$${formatCurrency(v)}`);
    }
    if (resultMessage) {
      resultMessage.textContent =
        result.netChange > 0
          ? `${result.winningNumber} (${result.color}). You won $${formatCurrency(result.netChange)}!`
          : `${result.winningNumber} (${result.color}). You lost $${formatCurrency(Math.abs(result.netChange))}.`;
    }

    if (updatedSession.currentBankroll <= 0) {
      renderSessionEndScreen("bankrupt");
      return;
    }

    activeBets.clear();
    refreshBetSummary();
    setBettingDisabled(false);
  });

  document
    .querySelector<HTMLButtonElement>("#cash-out-button")
    ?.addEventListener("click", () => renderSessionEndScreen("cashOut"));

  refreshBetSummary();
}