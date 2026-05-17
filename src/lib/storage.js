export const STORAGE_KEY = "daily-bar-game-state";

export function loadStoredState(storage, key = STORAGE_KEY) {
  try {
    const rawValue = storage.getItem(key);
    return rawValue ? JSON.parse(rawValue) : null;
  } catch {
    return null;
  }
}

export function saveStoredState(storage, state, key = STORAGE_KEY) {
  storage.setItem(key, JSON.stringify(state));
}

export function clearStoredState(storage, key = STORAGE_KEY) {
  storage.removeItem(key);
}
