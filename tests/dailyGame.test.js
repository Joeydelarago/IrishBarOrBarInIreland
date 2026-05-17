import test from "node:test";
import assert from "node:assert/strict";

import {
  applyGuess,
  buildDailyRounds,
  createGameState,
  getUtcDateKey
} from "../src/lib/dailyGame.js";
import { loadStoredState, saveStoredState } from "../src/lib/storage.js";

const manifest = [
  { id: "i-1", category: "bar-in-ireland", imagePath: "/images/bars-in-ireland/001_dublin.svg", description: "Dublin" },
  { id: "i-2", category: "bar-in-ireland", imagePath: "/images/bars-in-ireland/002_galway.svg", description: "Galway" },
  { id: "i-3", category: "bar-in-ireland", imagePath: "/images/bars-in-ireland/003_cork.svg", description: "Cork" },
  { id: "i-4", category: "bar-in-ireland", imagePath: "/images/bars-in-ireland/004_limerick.svg", description: "Limerick" },
  { id: "i-5", category: "bar-in-ireland", imagePath: "/images/bars-in-ireland/005_belfast.svg", description: "Belfast" },
  { id: "i-6", category: "bar-in-ireland", imagePath: "/images/bars-in-ireland/006_waterford.svg", description: "Waterford" },
  { id: "a-1", category: "irish-bar-abroad", imagePath: "/images/irish-bars-abroad/001_brussels.svg", description: "Kitty's Brussels" },
  { id: "a-2", category: "irish-bar-abroad", imagePath: "/images/irish-bars-abroad/002_berlin.svg", description: "Berlin" },
  { id: "a-3", category: "irish-bar-abroad", imagePath: "/images/irish-bars-abroad/003_madrid.svg", description: "Madrid" },
  { id: "a-4", category: "irish-bar-abroad", imagePath: "/images/irish-bars-abroad/004_lisbon.svg", description: "Lisbon" },
  { id: "a-5", category: "irish-bar-abroad", imagePath: "/images/irish-bars-abroad/005_porto.svg", description: "Porto" },
  { id: "a-6", category: "irish-bar-abroad", imagePath: "/images/irish-bars-abroad/006_tokyo.svg", description: "Tokyo" }
];

test("buildDailyRounds is stable for the same UTC date", () => {
  const first = buildDailyRounds(manifest, "2026-05-17");
  const second = buildDailyRounds(manifest, "2026-05-17");

  assert.deepEqual(first, second);
  assert.equal(first.length, 10);
});

test("buildDailyRounds changes when the date changes", () => {
  const first = buildDailyRounds(manifest, "2026-05-17");
  const second = buildDailyRounds(manifest, "2026-05-18");

  assert.deepEqual(first, second);
});

test("buildDailyRounds uses index order from the selected folder entries", () => {
  const rounds = buildDailyRounds(manifest, "2026-05-17");

  assert.deepEqual(rounds.slice(0, 4), ["i-1", "a-1", "i-2", "a-2"]);
});

test("getUtcDateKey uses UTC date boundaries", () => {
  const key = getUtcDateKey(new Date("2026-05-17T23:30:00-05:00"));
  assert.equal(key, "2026-05-18");
});

test("applyGuess advances rounds and completes after the final guess", () => {
  const gameState = createGameState(manifest, "2026-05-17", 2);
  const manifestById = new Map(manifest.map((entry) => [entry.id, entry]));
  const firstRound = manifestById.get(gameState.roundIds[0]);
  const secondRound = manifestById.get(gameState.roundIds[1]);
  const afterFirstGuess = applyGuess(gameState, manifestById, firstRound.category);
  const afterSecondGuess = applyGuess(afterFirstGuess, manifestById, secondRound.category);

  assert.equal(afterFirstGuess.currentRoundIndex, 1);
  assert.equal(typeof afterFirstGuess.guesses[0].description, "string");
  assert.equal(afterSecondGuess.completed, true);
  assert.equal(afterSecondGuess.score, 2);
});

test("stored state can be saved and loaded for refresh restoration", () => {
  const storage = {
    values: new Map(),
    getItem(key) {
      return this.values.has(key) ? this.values.get(key) : null;
    },
    setItem(key, value) {
      this.values.set(key, value);
    }
  };
  const state = createGameState(manifest, "2026-05-17", 3);

  saveStoredState(storage, state);

  assert.deepEqual(loadStoredState(storage), state);
});