import { internships as rawInternships } from "../data/internships.js";
import { debounce, validateDataset } from "./utils.js";
import { getSavedIds, isSaved, saveIds, toggleSaved } from "./storage.js";
import { getUniqueDomains, getVisibleInternships } from "./filters.js";
import {
  populateDomainOptions,
  renderActiveFilters,
  renderCards,
  renderDetailsDialog,
  renderStatePanel
} from "./render.js";

const state = {
  query: "",
  domain: "All",
  workMode: "All",
  type: "All",
  sort: "newest",
  savedOnly: false,
  savedIds: [],
  internships: [],
  activeDialogId: null,
  storageAvailable: true
};

let lastFocusedTrigger = null;

function getRefs() {
  return {
    navBrowse: document.getElementById("nav-browse"),
    navSaved: document.getElementById("nav-saved"),
    navSavedCount: document.getElementById("nav-saved-count"),
    form: document.getElementById("search-filter-form"),
    searchInput: document.getElementById("search-input"),
    domainFilter: document.getElementById("domain-filter"),
    modeFilter: document.getElementById("mode-filter"),
    typeFilter: document.getElementById("type-filter"),
    sortSelect: document.getElementById("sort-select"),
    clearBtn: document.getElementById("clear-filters-btn"),
    activeFilters: document.getElementById("active-filters"),
    resultsCount: document.getElementById("results-count"),
    savedSummary: document.getElementById("saved-summary"),
    storageWarning: document.getElementById("storage-warning"),
    loadingSkeleton: document.getElementById("loading-skeleton"),
    grid: document.getElementById("internship-grid"),
    statePanel: document.getElementById("state-panel"),
    dialog: document.getElementById("details-dialog"),
    dialogCompany: document.getElementById("dialog-company"),
    dialogTitle: document.getElementById("dialog-title"),
    dialogBody: document.getElementById("dialog-body"),
    dialogCloseBtn: document.getElementById("dialog-close-btn"),
    dialogSaveBtn: document.getElementById("dialog-save-btn"),
    dialogApplyLink: document.getElementById("dialog-apply-link")
  };
}

function updateSavedIndicators(refs) {
  const count = state.savedIds.length;
  refs.navSavedCount.textContent = String(count);
  refs.savedSummary.textContent = `${count} saved`;

  refs.navBrowse.classList.toggle("is-active", !state.savedOnly);
  refs.navBrowse.setAttribute("aria-pressed", String(!state.savedOnly));
  refs.navSaved.classList.toggle("is-active", state.savedOnly);
  refs.navSaved.setAttribute("aria-pressed", String(state.savedOnly));
}

function resetAllFilters(refs) {
  state.query = "";
  state.domain = "All";
  state.workMode = "All";
  state.type = "All";
  state.sort = "newest";
  state.savedOnly = false;

  refs.searchInput.value = "";
  refs.domainFilter.value = "All";
  refs.modeFilter.value = "All";
  refs.typeFilter.value = "All";
  refs.sortSelect.value = "newest";

  updateView(refs);
}

function removeSingleFilter(refs, key) {
  if (key === "query") {
    state.query = "";
    refs.searchInput.value = "";
  } else if (key === "domain") {
    state.domain = "All";
    refs.domainFilter.value = "All";
  } else if (key === "workMode") {
    state.workMode = "All";
    refs.modeFilter.value = "All";
  } else if (key === "type") {
    state.type = "All";
    refs.typeFilter.value = "All";
  } else if (key === "savedOnly") {
    state.savedOnly = false;
  }
  updateView(refs);
}

function updateView(refs) {
  updateSavedIndicators(refs);
  renderActiveFilters(refs.activeFilters, state, (key) => removeSingleFilter(refs, key));

  if (state.internships.length === 0) {
    refs.grid.hidden = true;
    refs.resultsCount.textContent = "0 opportunities";
    renderStatePanel(refs.statePanel, {
      title: "Unable to load internship listings",
      message:
        "The local dataset could not be validated. Please check data/internships.js for missing or invalid fields.",
      isError: true
    });
    return;
  }

  const visible = getVisibleInternships(state);
  const noun = visible.length === 1 ? "opportunity" : "opportunities";
  refs.resultsCount.textContent = state.savedOnly
    ? `Showing ${visible.length} saved ${noun}`
    : `Showing ${visible.length} ${noun}`;

  if (visible.length > 0) {
    refs.statePanel.hidden = true;
    renderCards(refs.grid, visible, state.savedIds);
    return;
  }

  refs.grid.hidden = true;

  if (state.savedOnly && state.savedIds.length === 0) {
    renderStatePanel(refs.statePanel, {
      title: "No saved internships yet",
      message:
        "Bookmark any internship card to keep it in your browser for quick comparison later.",
      actionLabel: "Browse all internships",
      onAction: () => {
        state.savedOnly = false;
        updateView(refs);
      }
    });
    return;
  }

  renderStatePanel(refs.statePanel, {
    title: "No matching internships",
    message:
      "Try broadening your search keyword or clearing one or more active filters.",
    actionLabel: "Clear all filters",
    onAction: () => resetAllFilters(refs)
  });
}

function handleToggleSave(refs, id) {
  state.savedIds = toggleSaved(state.savedIds, id);
  const persisted = saveIds(state.savedIds);
  if (!persisted && state.storageAvailable) {
    state.storageAvailable = false;
    refs.storageWarning.hidden = false;
  }

  if (state.activeDialogId === id && refs.dialog.open) {
    const item = state.internships.find((entry) => entry.id === id);
    if (item) {
      renderDetailsDialog(refs, item, isSaved(state.savedIds, id));
    }
  }

  updateView(refs);
}

function openDetails(refs, id, triggerEl) {
  const item = state.internships.find((entry) => entry.id === id);
  if (!item) return;

  lastFocusedTrigger = triggerEl || document.activeElement;
  state.activeDialogId = id;
  renderDetailsDialog(refs, item, isSaved(state.savedIds, id));

  if (typeof refs.dialog.showModal === "function") {
    refs.dialog.showModal();
    refs.dialogCloseBtn.focus();
  } else {
    refs.dialog.setAttribute("open", "");
  }
}

function closeDetails(refs) {
  if (typeof refs.dialog.close === "function" && refs.dialog.open) {
    refs.dialog.close();
  } else {
    refs.dialog.removeAttribute("open");
  }
  state.activeDialogId = null;
  if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
    lastFocusedTrigger.focus();
    lastFocusedTrigger = null;
  }
}

function bindEvents(refs) {
  refs.form.addEventListener("submit", (event) => {
    event.preventDefault();
  });

  const onSearchInput = debounce((value) => {
    state.query = value;
    updateView(refs);
  }, 180);

  refs.searchInput.addEventListener("input", (event) => {
    onSearchInput(event.target.value);
  });

  refs.domainFilter.addEventListener("change", (event) => {
    state.domain = event.target.value;
    updateView(refs);
  });

  refs.modeFilter.addEventListener("change", (event) => {
    state.workMode = event.target.value;
    updateView(refs);
  });

  refs.typeFilter.addEventListener("change", (event) => {
    state.type = event.target.value;
    updateView(refs);
  });

  refs.sortSelect.addEventListener("change", (event) => {
    state.sort = event.target.value;
    updateView(refs);
  });

  refs.clearBtn.addEventListener("click", () => {
    resetAllFilters(refs);
  });

  refs.navBrowse.addEventListener("click", () => {
    state.savedOnly = false;
    updateView(refs);
  });

  refs.navSaved.addEventListener("click", () => {
    state.savedOnly = true;
    updateView(refs);
  });

  refs.grid.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-action]");
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (!id) return;

    if (action === "save") {
      handleToggleSave(refs, id);
    } else if (action === "details") {
      openDetails(refs, id, btn);
    }
  });

  refs.dialogSaveBtn.addEventListener("click", () => {
    if (state.activeDialogId) {
      handleToggleSave(refs, state.activeDialogId);
    }
  });

  refs.dialogCloseBtn.addEventListener("click", () => {
    closeDetails(refs);
  });

  refs.dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeDetails(refs);
  });

  refs.dialog.addEventListener("click", (event) => {
    if (event.target === refs.dialog) {
      closeDetails(refs);
    }
  });
}

function init() {
  const refs = getRefs();

  const { valid } = validateDataset(rawInternships);
  state.internships = valid;

  const validIdSet = new Set(valid.map((item) => item.id));
  const { ids, available } = getSavedIds();
  state.savedIds = ids.filter((id) => validIdSet.has(id));
  state.storageAvailable = available;

  if (!available) {
    refs.storageWarning.hidden = false;
  }

  populateDomainOptions(refs.domainFilter, getUniqueDomains(valid));
  bindEvents(refs);

  refs.loadingSkeleton.hidden = true;
  updateView(refs);
}

init();
