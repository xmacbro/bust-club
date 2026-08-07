import { roundToCents } from "../utils/money";

export const MAX_BANKROLL = 999_999_999_999;

const SESSION_STORAGE_KEY = "casino-session";

function saveSession(): void {
  if (state) {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(state));
  }
}

export function loadSession(): boolean {
  const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
  if (!raw) return false;

  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed.startingBankroll === "number" && typeof parsed.currentBankroll === "number") {
      state = parsed;
      return true;
    }
  } catch {
    // Malformed JSON — fall through and report failure
  }
  return false;
}

export function clearStoredSession(): void {
  sessionStorage.removeItem(SESSION_STORAGE_KEY);
}

export interface SessionState {
  startingBankroll: number;
  currentBankroll: number;
}

let state: SessionState | null = null;

export function startSession(startingBankroll: number): void {
  if (
    !Number.isFinite(startingBankroll) ||
    startingBankroll <= 0 ||
    startingBankroll > MAX_BANKROLL
  ) {
    throw new Error(
      `startingBankroll must be a positive, finite number no greater than ${MAX_BANKROLL}.`
    );
  }

  state = {
    startingBankroll,
    currentBankroll: startingBankroll,
  };
  saveSession();
}

export function getSession(): SessionState {
  if (!state) {
    throw new Error("No active session. Call startSession() before getSession().");
  }
  return state;
}

export function hasActiveSession(): boolean {
  return state !== null;
}

export function updateBankroll(amount: number): void {
  const session = getSession();
  session.currentBankroll = roundToCents(session.currentBankroll + amount);
  saveSession();
}