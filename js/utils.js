/**
 * Normalise text for case-insensitive search matching.
 * @param {unknown} value
 * @returns {string}
 */
export function normaliseText(value) {
  return String(value ?? "").trim().toLowerCase();
}

/**
 * Check whether a string is a valid HTTPS URL.
 * @param {unknown} value
 * @returns {boolean}
 */
export function isValidHttpsUrl(value) {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Check whether a string is a valid ISO YYYY-MM-DD date.
 * @param {unknown} value
 * @returns {boolean}
 */
export function isValidIsoDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const timestamp = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(timestamp);
}

/**
 * Validate a single internship listing against the data contract.
 * @param {unknown} item
 * @returns {boolean}
 */
export function isValidListing(item) {
  if (!item || typeof item !== "object") return false;

  const requiredStrings = [
    "id",
    "title",
    "company",
    "domain",
    "type",
    "workMode",
    "location",
    "stipend",
    "duration",
    "description",
    "eligibility"
  ];

  for (const key of requiredStrings) {
    if (typeof item[key] !== "string" || item[key].trim() === "") {
      return false;
    }
  }

  if (!isValidIsoDate(item.postedAt) || !isValidIsoDate(item.deadline)) {
    return false;
  }

  if (!Array.isArray(item.skills) || item.skills.length === 0) {
    return false;
  }

  if (!item.skills.every((skill) => typeof skill === "string" && skill.trim() !== "")) {
    return false;
  }

  if (!isValidHttpsUrl(item.applyUrl)) {
    return false;
  }

  return true;
}

/**
 * Validate an array of internship listings and enforce unique IDs.
 * @param {unknown} rawList
 * @returns {{ valid: Array<object>, invalidCount: number }}
 */
export function validateDataset(rawList) {
  if (!Array.isArray(rawList)) {
    return { valid: [], invalidCount: 1 };
  }

  const seenIds = new Set();
  const valid = [];
  let invalidCount = 0;

  for (const item of rawList) {
    if (!isValidListing(item) || seenIds.has(item.id)) {
      invalidCount += 1;
      continue;
    }
    seenIds.add(item.id);
    valid.push(item);
  }

  return { valid, invalidCount };
}

/**
 * Format an ISO YYYY-MM-DD date into a readable label.
 * @param {string} dateStr
 * @returns {string}
 */
export function formatDate(dateStr) {
  if (!isValidIsoDate(dateStr)) return "Date unavailable";
  const date = new Date(`${dateStr}T00:00:00Z`);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC"
  }).format(date);
}

/**
 * Determine if a listing's deadline has passed relative to today's local date.
 * @param {string} deadlineStr
 * @returns {boolean}
 */
export function isDeadlineExpired(deadlineStr) {
  if (!isValidIsoDate(deadlineStr)) return false;
  const now = new Date();
  const todayIso = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0")
  ].join("-");
  return deadlineStr < todayIso;
}

/**
 * Create a debounced wrapper around a callback.
 * @param {Function} fn
 * @param {number} delayMs
 * @returns {Function}
 */
export function debounce(fn, delayMs = 180) {
  let timerId = null;
  return (...args) => {
    if (timerId !== null) {
      window.clearTimeout(timerId);
    }
    timerId = window.setTimeout(() => {
      timerId = null;
      fn(...args);
    }, delayMs);
  };
}
