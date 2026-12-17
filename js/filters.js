import { normaliseText } from "./utils.js";

/**
 * Extract sorted unique domain names from validated listings.
 * @param {Array<object>} internships
 * @returns {string[]}
 */
export function getUniqueDomains(internships) {
  const domains = new Set(internships.map((item) => item.domain));
  return [...domains].sort((a, b) => a.localeCompare(b));
}

/**
 * Parse an ISO date safely into epoch ms, returning a deterministic fallback.
 * @param {string} dateStr
 * @param {number} fallback
 * @returns {number}
 */
function toTimestamp(dateStr, fallback) {
  const parsed = Date.parse(`${dateStr}T00:00:00Z`);
  return Number.isNaN(parsed) ? fallback : parsed;
}

/**
 * Sort internships purely without mutating the input array.
 * @param {Array<object>} list
 * @param {"newest"|"deadline"} sortBy
 * @returns {Array<object>}
 */
export function sortInternships(list, sortBy) {
  const copy = [...list];

  if (sortBy === "deadline") {
    return copy.sort((a, b) => {
      const diff =
        toTimestamp(a.deadline, Number.POSITIVE_INFINITY) -
        toTimestamp(b.deadline, Number.POSITIVE_INFINITY);
      return diff !== 0 ? diff : a.id.localeCompare(b.id);
    });
  }

  return copy.sort((a, b) => {
    const diff =
      toTimestamp(b.postedAt, Number.NEGATIVE_INFINITY) -
      toTimestamp(a.postedAt, Number.NEGATIVE_INFINITY);
    return diff !== 0 ? diff : a.id.localeCompare(b.id);
  });
}

/**
 * Filter and sort internships from the full validated dataset.
 * @param {object} state
 * @returns {Array<object>}
 */
export function getVisibleInternships(state) {
  const query = normaliseText(state.query);

  const filtered = state.internships.filter((item) => {
    const haystack = normaliseText(
      [
        item.title,
        item.company,
        item.domain,
        item.location,
        item.workMode,
        ...item.skills
      ].join(" ")
    );

    const matchesQuery = !query || haystack.includes(query);
    const matchesDomain = state.domain === "All" || item.domain === state.domain;
    const matchesMode = state.workMode === "All" || item.workMode === state.workMode;
    const matchesType = state.type === "All" || item.type === state.type;
    const matchesSaved = !state.savedOnly || state.savedIds.includes(item.id);

    return (
      matchesQuery &&
      matchesDomain &&
      matchesMode &&
      matchesType &&
      matchesSaved
    );
  });

  return sortInternships(filtered, state.sort);
}
