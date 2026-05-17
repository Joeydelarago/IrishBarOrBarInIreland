export const TOTAL_ROUNDS = 10;
export const CATEGORY_LABELS = {
  "bar-in-ireland": "Bar in Ireland",
  "irish-bar-abroad": "Irish bar abroad"
};

export function getUtcDateKey(date = new Date()) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function formatDateLabel(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return new Intl.DateTimeFormat("en-IE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC"
  }).format(date);
}

function hashString(value) {
  let hash = 1779033703 ^ value.length;

  for (let index = 0; index < value.length; index += 1) {
    hash = Math.imul(hash ^ value.charCodeAt(index), 3432918353);
    hash = (hash << 13) | (hash >>> 19);
  }

  return (hash >>> 0) || 1;
}

function getFilename(imagePath) {
  return imagePath.split("/").at(-1)?.split("?")[0] ?? "";
}

export function parseIndexFromImagePath(imagePath) {
  const filename = getFilename(imagePath);
  const match = filename.match(/^(\d+)_/);

  if (!match) {
    throw new Error(`Image filename must start with an index prefix: ${filename}`);
  }

  return Number(match[1]);
}

function mulberry32(seed) {
  let value = seed >>> 0;

  return () => {
    value += 0x6d2b79f5;
    let result = Math.imul(value ^ (value >>> 15), value | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(items, random) {
  const copy = [...items];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }

  return copy;
}

export function buildDailyRounds(manifest, dateKey, totalRounds = TOTAL_ROUNDS) {
  if (!Array.isArray(manifest) || manifest.length === 0) {
    throw new Error("Manifest must contain at least one image.");
  }

  const selectedEntries = manifest
    .map((entry) => ({
      ...entry,
      index: typeof entry.index === "number" ? entry.index : parseIndexFromImagePath(entry.imagePath)
    }))
    .sort((left, right) => left.index - right.index || left.category.localeCompare(right.category));

  if (selectedEntries.length === 0) {
    throw new Error("Manifest entries must include parsed numeric indexes.");
  }

  return selectedEntries.slice(0, totalRounds).map((entry) => entry.id);
}

export function createGameState(manifest, dateKey, totalRounds = TOTAL_ROUNDS) {
  return {
    dateKey,
    roundIds: buildDailyRounds(manifest, dateKey, totalRounds),
    guesses: [],
    currentRoundIndex: 0,
    score: 0,
    completed: false
  };
}

export function applyGuess(gameState, manifestById, guessCategory) {
  if (gameState.completed) {
    return gameState;
  }

  const roundId = gameState.roundIds[gameState.currentRoundIndex];
  const round = manifestById.get(roundId);

  if (!round) {
    throw new Error(`Missing manifest entry for ${roundId}`);
  }

  const isCorrect = round.category === guessCategory;
  const nextIndex = gameState.currentRoundIndex + 1;

  return {
    ...gameState,
    guesses: [
      ...gameState.guesses,
      {
        roundId,
        guessCategory,
        actualCategory: round.category,
        description: round.description,
        isCorrect
      }
    ],
    currentRoundIndex: nextIndex,
    score: gameState.score + (isCorrect ? 1 : 0),
    completed: nextIndex >= gameState.roundIds.length
  };
}

export function getCurrentRound(gameState, manifestById) {
  const roundId = gameState.roundIds[gameState.currentRoundIndex];
  return roundId ? manifestById.get(roundId) : null;
}

export function buildRoundSummary(gameState, manifestById) {
  return gameState.guesses.map((guess, index) => {
    const round = manifestById.get(guess.roundId);

    return {
      index,
      imagePath: round?.imagePath,
      description: guess.description ?? round?.description,
      guessCategory: guess.guessCategory,
      actualCategory: guess.actualCategory,
      isCorrect: guess.isCorrect
    };
  });
}
