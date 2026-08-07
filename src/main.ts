import "./style.css";
import { startSession, MAX_BANKROLL } from "./state/session";
import { initStatistics } from "./state/statistics";
import { loadSession } from "./state/session";
import { loadStatistics, clearStoredStatistics } from "./state/statistics";
import { clearStoredSession } from "./state/session";
import { renderHubScreen } from "./screens/hubScreen";

const sessionRestored = loadSession();
const statisticsRestored = loadStatistics();

type Theme = "light" | "dark" | "system";

if (sessionRestored && statisticsRestored) {
  renderHubScreen();
} else {
  // If exactly one of the two restored but not the other, we're in a
  // half-valid state — safer to wipe both and start clean than to
  // proceed with mismatched session/statistics data.
  clearStoredSession();
  clearStoredStatistics();

  const form = document.querySelector<HTMLFormElement>("#bankroll-form");
  const startButton = document.querySelector<HTMLButtonElement>("#start-button");
  const customAmountInput = document.querySelector<HTMLInputElement>("#custom-amount");
  const customError = document.querySelector<HTMLSpanElement>("#custom-amount-error");
  const themeToggle = document.querySelector<HTMLButtonElement>("#theme-toggle");
  const darkModeQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const customRadio = document.querySelector<HTMLInputElement>(
    'input[name="bankroll"][value="custom"]'
  );

  function getStoredTheme(): Theme {
    const stored = localStorage.getItem("theme");
    return stored === "light" || stored === "dark" ? stored : "system";
  }

  function resolveTheme(theme: Theme): "light" | "dark" {
    if (theme === "system") {
      return darkModeQuery.matches ? "dark" : "light";
    }
    return theme;
  }

  const themeIcons: Record<Theme, string> = {
    light: "☀️",
    dark: "🌙",
    system: "🖥️",
  };

  function applyTheme(theme: Theme): void {
    localStorage.setItem("theme", theme);

    const resolved = resolveTheme(theme);
    if (resolved === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }

    if (themeToggle) {
      themeToggle.textContent = themeIcons[theme];
      themeToggle.setAttribute("aria-label", `Theme: ${theme}. Click to change.`);
    }
  }

  function nextTheme(current: Theme): Theme {
    if (current === "light") return "dark";
    if (current === "dark") return "system";
    return "light";
  }

  themeToggle?.addEventListener("click", () => {
    applyTheme(nextTheme(getStoredTheme()));
  });

  // If "system" is selected, react live to OS-level theme changes
  darkModeQuery.addEventListener("change", () => {
    if (getStoredTheme() === "system") {
      applyTheme("system");
    }
  });

  // Sync the button's icon with whatever the inline <head> script already decided
  applyTheme(getStoredTheme());

  function isCustomSelected(): boolean {
    const selected = form?.querySelector<HTMLInputElement>(
      'input[name="bankroll"]:checked'
    );
    return selected?.value === "custom";
  }

  function isCustomAmountValid(): boolean {
    const amount = Number(customAmountInput?.value);
    return Number.isFinite(amount) && amount > 0 && amount <= MAX_BANKROLL;
  }

  function updateStartButtonState(): void {
    if (!startButton) return;

    const invalid = isCustomSelected() && !isCustomAmountValid();
    startButton.disabled = invalid;
    startButton.title = invalid ? "Enter a whole number greater than 0 to continue" : "";

    if (customError) {
      customError.textContent = invalid
        ? `Please enter a whole number between 1 and ${MAX_BANKROLL.toLocaleString()}.`
        : "";
    }
  }

  // Auto-select "Custom" the moment the user starts typing an amount
  customAmountInput?.addEventListener("input", () => {
    if (customRadio) {
      customRadio.checked = true;
    }
    updateStartButtonState();
  });

  // Any radio change (including the auto-select above) re-checks validity.
  // Also clears the custom field if a radio preset is selected.
  form?.addEventListener("change", () => {
    if (!isCustomSelected() && customAmountInput) {
      customAmountInput.value = "";
    }
    updateStartButtonState();
  });

  // Set the correct initial state on page load
  updateStartButtonState();

  form?.addEventListener("submit", (event) => {
    event.preventDefault();

    // Defensive check: the button *should* already prevent this,
    // but never trust client-side UI alone to enforce a rule.
    if (isCustomSelected() && !isCustomAmountValid()) {
      return;
    }

    const formData = new FormData(form);
    const selectedOption = formData.get("bankroll");

    const startingBankroll =
      selectedOption === "custom"
        ? Number(formData.get("custom-amount"))
        : Number(selectedOption);

    startSession(startingBankroll);
    initStatistics(startingBankroll);
    renderHubScreen();
  });
}