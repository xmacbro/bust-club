export interface BetValidation {
  valid: boolean;
  message: string;
}

export function validateBet(rawValue: string, availableBankroll: number): BetValidation {
  const amount = Number(rawValue);

  if (rawValue.trim() === "" || !Number.isFinite(amount)) {
    return { valid: false, message: "Enter a valid bet amount." };
  }
  if (amount <= 0) {
    return { valid: false, message: "Bet must be greater than $0." };
  }
  if (amount > availableBankroll) {
    return { valid: false, message: "You can't bet more than your bankroll." };
  }
  return { valid: true, message: "" };
}