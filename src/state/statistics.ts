const STATISTICS_STORAGE_KEY = "casino-statistics";

function saveStatistics(): void {
  if (stats) {
    sessionStorage.setItem(STATISTICS_STORAGE_KEY, JSON.stringify(stats));
  }
}

export function loadStatistics(): boolean {
  const raw = sessionStorage.getItem(STATISTICS_STORAGE_KEY);
  if (!raw) return false;

  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed.totalBets === "number" && typeof parsed.startingBankroll === "number") {
      stats = parsed;
      return true;
    }
  } catch {
    // Malformed JSON — fall through and report failure
  }
  return false;
}

export function clearStoredStatistics(): void {
  sessionStorage.removeItem(STATISTICS_STORAGE_KEY);
}

export interface BetOutcome {
  game: string;
  bet: number;
  netChange: number;
  won: boolean;
}

export interface Statistics {
  startingBankroll: number;
  peakBankroll: number;
  lowestBankroll: number;

  totalBets: number;
  totalWins: number;
  totalWagered: number;
  totalPayout: number;

  largestWin: number;
  largestLoss: number;

  currentWinStreak: number;
  currentLoseStreak: number;
  longestWinStreak: number;
  longestLoseStreak: number;

  gamesPlayedByType: Record<string, number>;

  sessionStartTime: number;
  sessionEndTime: number | null;
}

let stats: Statistics | null = null;

export function initStatistics(startingBankroll: number): void {
  stats = {
    startingBankroll,
    peakBankroll: startingBankroll,
    lowestBankroll: startingBankroll,
    totalBets: 0,
    totalWins: 0,
    totalWagered: 0,
    totalPayout: 0,
    largestWin: 0,
    largestLoss: 0,
    currentWinStreak: 0,
    currentLoseStreak: 0,
    longestWinStreak: 0,
    longestLoseStreak: 0,
    gamesPlayedByType: {},
    sessionStartTime: Date.now(),
    sessionEndTime: null,
  };
  saveStatistics();
}

export function getStatistics(): Statistics {
  if (!stats) {
    throw new Error("Statistics not initialized. Call initStatistics() first.");
  }
  return stats;
}

export function recordBet(outcome: BetOutcome, bankrollAfter: number): void {
  const s = getStatistics();

  s.totalBets += 1;
  s.totalWagered += outcome.bet;
  s.gamesPlayedByType[outcome.game] = (s.gamesPlayedByType[outcome.game] ?? 0) + 1;

  if (outcome.won) {
    s.totalWins += 1;
    s.totalPayout += outcome.bet + outcome.netChange;
    s.largestWin = Math.max(s.largestWin, outcome.netChange);

    s.currentWinStreak += 1;
    s.currentLoseStreak = 0;
    s.longestWinStreak = Math.max(s.longestWinStreak, s.currentWinStreak);
  } else {
    const lossAmount = Math.abs(outcome.netChange);
    s.largestLoss = Math.max(s.largestLoss, lossAmount);

    s.currentLoseStreak += 1;
    s.currentWinStreak = 0;
    s.longestLoseStreak = Math.max(s.longestLoseStreak, s.currentLoseStreak);
  }

  s.peakBankroll = Math.max(s.peakBankroll, bankrollAfter);
  s.lowestBankroll = Math.min(s.lowestBankroll, bankrollAfter);

  saveStatistics();
}

export function getWinPercentage(): number {
  const s = getStatistics();
  if (s.totalBets === 0) return 0;
  return (s.totalWins / s.totalBets) * 100;
}

export function getReturnToPlayer(): number {
  const s = getStatistics();
  if (s.totalWagered === 0) return 0;
  return (s.totalPayout / s.totalWagered) * 100;
}

export function getAverageBet(): number {
  const s = getStatistics();
  if (s.totalBets === 0) return 0;
  return s.totalWagered / s.totalBets;
}

export function endStatisticsSession(): void {
  const s = getStatistics();
  s.sessionEndTime = Date.now();
}

export function getElapsedMilliseconds(): number {
  const s = getStatistics();
  const end = s.sessionEndTime ?? Date.now();
  return end - s.sessionStartTime;
}