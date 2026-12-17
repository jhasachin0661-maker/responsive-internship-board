const STORAGE_KEY = "internship-board:saved:v1";

/**
 * Load saved internship IDs from browser localStorage safely.
 * Recovers gracefully from malformed JSON without marking storage unavailable.
 * @returns {{ ids: string[], available: boolean }}
 */
export function getSavedIds() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      window.localStorage.setItem(STORAGE_KEY, "[]");
      return { ids: [], available: true };
    }
    try {
      const parsed = JSON.parse(raw);
      const ids = Array.isArray(parsed)
        ? [...new Set(parsed.filter((item) => typeof item === "string" && item.trim() !== ""))]
        : [];
      return { ids, available: true };
    } catch {
      window.localStorage.setItem(STORAGE_KEY, "[]");
      return { ids: [], available: true };
    }
  } catch {
    return { ids: [], available: false };
  }
}

/**
 * Persist saved internship IDs to localStorage.
 * @param {string[]} ids
 * @returns {boolean}
 */
export function saveIds(ids) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if an internship ID is currently saved.
 * @param {string[]} savedIds
 * @param {string} id
 * @returns {boolean}
 */
export function isSaved(savedIds, id) {
  return savedIds.includes(id);
}

/**
 * Return a new array of saved IDs with the target ID toggled.
 * @param {string[]} savedIds
 * @param {string} id
 * @returns {string[]}
 */
export function toggleSaved(savedIds, id) {
  if (isSaved(savedIds, id)) {
    return savedIds.filter((savedId) => savedId !== id);
  }
  return [...savedIds, id];
}
