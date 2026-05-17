import "./styles.css";

import {
  CATEGORY_LABELS,
  applyGuess,
  buildRoundSummary,
  createGameState,
  formatDateLabel,
  getCurrentRound,
  getUtcDateKey
} from "./lib/dailyGame.js";
import { loadDailyFolderEntries } from "./lib/contentData.js";
import { loadStoredState, saveStoredState } from "./lib/storage.js";

const elements = {
  roundLabel: document.querySelector("#round-label"),
  scoreLabel: document.querySelector("#score-label"),
  imageFrame: document.querySelector(".image-frame"),
  venueImage: document.querySelector("#venue-image"),
  feedback: document.querySelector("#feedback"),
  feedbackMessage: document.querySelector("#feedback-message"),
  feedbackDetail: document.querySelector("#feedback-detail"),
  choiceGrid: document.querySelector("#choice-grid"),
  advanceButton: document.querySelector("#advance-button"),
  dateLabel: document.querySelector("#date-label"),
  summaryCard: document.querySelector("#summary-card"),
  summaryHeading: document.querySelector("#summary-heading"),
  summaryCopy: document.querySelector("#summary-copy"),
  summaryList: document.querySelector("#summary-list")
};

let manifest = [];
let manifestById = new Map();
let gameState;
let pendingAdvance = false;

function setFeedback(message, tone, detail = "") {
  elements.feedback.hidden = !message;
  elements.feedbackMessage.textContent = message ?? "";
  elements.feedbackDetail.textContent = detail;
  elements.feedbackDetail.hidden = !detail;
  elements.feedback.dataset.tone = tone ?? "neutral";
}

function setChoiceButtonsDisabled(disabled) {
  for (const button of elements.choiceGrid.querySelectorAll("button")) {
    button.disabled = disabled;
  }
}

function setSectionVisibility(element, visible, displayValue = "") {
  element.hidden = !visible;
  element.style.display = visible ? displayValue : "none";
}

function persistState() {
  saveStoredState(window.localStorage, gameState);
}

function getTotalRounds() {
  return gameState?.roundIds?.length ?? 0;
}

function renderSummary() {
  const summary = buildRoundSummary(gameState, manifestById);
  const totalRounds = getTotalRounds();

  setSectionVisibility(elements.summaryCard, true);
  elements.summaryHeading.textContent = `You scored ${gameState.score} / ${totalRounds}`;
  elements.summaryCopy.textContent = gameState.completed
    ? "Today's run is locked in on this device. Come back tomorrow for a fresh ten-round set."
    : "";

  elements.summaryList.innerHTML = summary
    .map((entry) => {
      const guessed = CATEGORY_LABELS[entry.guessCategory];
      const actual = CATEGORY_LABELS[entry.actualCategory];
      const resultClass = entry.isCorrect ? "correct" : "incorrect";
      const resultWord = entry.isCorrect ? "Correct" : "Missed";

      return `
        <li class="summary-item ${resultClass}">
          <img src="${entry.imagePath}" alt="Round ${entry.index + 1}" />
          <div>
            <p>Round ${entry.index + 1}: ${resultWord}</p>
            <p>${entry.description}</p>
            <p>You guessed ${guessed}. Actual answer: ${actual}.</p>
          </div>
        </li>
      `;
    })
    .join("");
}

function renderRound() {
  const totalRounds = getTotalRounds();
  elements.dateLabel.textContent = formatDateLabel(gameState.dateKey);
  elements.scoreLabel.textContent = `${gameState.score} / ${totalRounds}`;

  if (gameState.completed) {
    elements.roundLabel.textContent = `${totalRounds} / ${totalRounds}`;
    setSectionVisibility(elements.imageFrame, false);
    setSectionVisibility(elements.choiceGrid, false);
    setChoiceButtonsDisabled(true);
    setSectionVisibility(elements.advanceButton, false);
    setFeedback("Today's puzzle is complete.", "complete");
    renderSummary();
    return;
  }

  const round = getCurrentRound(gameState, manifestById);
  const displayIndex = gameState.currentRoundIndex + 1;

  setSectionVisibility(elements.summaryCard, false);
  setSectionVisibility(elements.imageFrame, true);
  elements.roundLabel.textContent = `${displayIndex} / ${totalRounds}`;
  elements.venueImage.src = round.imagePath;
  elements.venueImage.alt = `Round ${displayIndex} venue to classify`;
  setSectionVisibility(elements.choiceGrid, true, "grid");
  setSectionVisibility(elements.advanceButton, pendingAdvance, "block");

  if (!pendingAdvance) {
    setFeedback("Guess where this bar is located.", "neutral");
    setChoiceButtonsDisabled(false);
  }
}

function restoreOrCreateState() {
  const dateKey = getUtcDateKey();
  const storedState = loadStoredState(window.localStorage);

  if (storedState?.dateKey === dateKey && Array.isArray(storedState.roundIds) && storedState.roundIds.every((roundId) => manifestById.has(roundId))) {
    return storedState;
  }

  return createGameState(manifest, dateKey);
}

async function loadManifest() {
  manifest = loadDailyFolderEntries();
  manifestById = new Map(manifest.map((entry) => [entry.id, entry]));
}

function handleGuessSelection(event) {
  const button = event.target.closest("button[data-guess]");

  if (!button || pendingAdvance || gameState.completed) {
    return;
  }

  gameState = applyGuess(gameState, manifestById, button.dataset.guess);
  persistState();

  const guess = gameState.guesses.at(-1);
  pendingAdvance = true;
  setChoiceButtonsDisabled(true);
  setFeedback(
    guess.isCorrect
      ? "Correct"
      : `Incorrect. The right answer was ${CATEGORY_LABELS[guess.actualCategory]}.`,
    guess.isCorrect ? "correct" : "incorrect",
    `Location: ${guess.description}`
  );
  elements.scoreLabel.textContent = `${gameState.score} / ${getTotalRounds()}`;
  setSectionVisibility(elements.advanceButton, true, "block");
  elements.advanceButton.textContent = gameState.completed ? "See score" : "Next round";
}

function handleAdvance() {
  if (!pendingAdvance) {
    return;
  }

  pendingAdvance = false;
  renderRound();
}

async function init() {
  try {
    await loadManifest();
    gameState = restoreOrCreateState();
    persistState();
    renderRound();
  } catch (error) {
    elements.roundLabel.textContent = "Unavailable";
    setSectionVisibility(elements.choiceGrid, false);
    setSectionVisibility(elements.advanceButton, false);
    setFeedback(error.message, "incorrect");
  }
}

elements.choiceGrid.addEventListener("click", handleGuessSelection);
elements.advanceButton.addEventListener("click", handleAdvance);

init();
