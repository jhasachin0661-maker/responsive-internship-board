import { formatDate, isDeadlineExpired } from "./utils.js";
import { isSaved } from "./storage.js";

/**
 * Create a DOM element with optional className and textContent.
 * @param {string} tag
 * @param {string} [className]
 * @param {string} [text]
 * @returns {HTMLElement}
 */
function createEl(tag, className = "", text = "") {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== "") el.textContent = text;
  return el;
}

/**
 * Populate the domain select options from validated dataset domains.
 * @param {HTMLSelectElement} selectEl
 * @param {string[]} domains
 */
export function populateDomainOptions(selectEl, domains) {
  selectEl.replaceChildren();
  const allOption = createEl("option", "", "All domains");
  allOption.value = "All";
  selectEl.appendChild(allOption);

  for (const domain of domains) {
    const option = createEl("option", "", domain);
    option.value = domain;
    selectEl.appendChild(option);
  }
}

/**
 * Build a single internship card element.
 * @param {object} item
 * @param {boolean} saved
 * @returns {HTMLElement}
 */
function createInternshipCard(item, saved) {
  const expired = isDeadlineExpired(item.deadline);
  const article = createEl("article", expired ? "card is-expired" : "card");
  article.dataset.id = item.id;

  const top = createEl("div", "card-top");
  const company = createEl("p", "card-company", item.company);
  const badges = createEl("div", "badges");

  const typeBadge = createEl(
    "span",
    item.type === "Paid" ? "badge badge-paid" : "badge",
    item.type
  );
  const modeBadge = createEl("span", "badge", item.workMode);
  badges.append(typeBadge, modeBadge);

  if (expired) {
    badges.appendChild(createEl("span", "badge badge-expired", "Deadline passed"));
  }

  top.append(company, badges);

  const title = createEl("h3", "card-title", item.title);

  const meta = createEl("ul", "card-meta");
  const metaRows = [
    ["Domain", item.domain],
    ["Location", item.location],
    ["Stipend", item.stipend],
    ["Duration", item.duration],
    ["Deadline", formatDate(item.deadline)]
  ];

  for (const [label, value] of metaRows) {
    const li = createEl("li");
    const strong = createEl("strong", "", `${label}: `);
    const span = createEl("span", "", value);
    li.append(strong, span);
    meta.appendChild(li);
  }

  const skills = createEl("ul", "skills-list");
  skills.setAttribute("aria-label", "Required skills");
  for (const skill of item.skills) {
    skills.appendChild(createEl("li", "skill-tag", skill));
  }

  const actions = createEl("div", "card-actions");

  const detailsBtn = createEl("button", "btn btn-secondary btn-details", "View details");
  detailsBtn.type = "button";
  detailsBtn.dataset.action = "details";
  detailsBtn.dataset.id = item.id;
  detailsBtn.setAttribute("aria-label", `View details for ${item.title} at ${item.company}`);

  const saveBtn = createEl("button", "btn btn-secondary btn-save", saved ? "Saved" : "Save");
  saveBtn.type = "button";
  saveBtn.dataset.action = "save";
  saveBtn.dataset.id = item.id;
  saveBtn.setAttribute("aria-pressed", String(saved));
  saveBtn.setAttribute(
    "aria-label",
    saved ? `Remove ${item.title} from saved` : `Save ${item.title}`
  );

  actions.append(detailsBtn, saveBtn);
  article.append(top, title, meta, skills, actions);
  return article;
}

/**
 * Render the list of visible internship cards.
 * @param {HTMLElement} gridEl
 * @param {Array<object>} internships
 * @param {string[]} savedIds
 */
export function renderCards(gridEl, internships, savedIds) {
  const fragment = document.createDocumentFragment();
  for (const item of internships) {
    fragment.appendChild(createInternshipCard(item, isSaved(savedIds, item.id)));
  }
  gridEl.replaceChildren(fragment);
  gridEl.hidden = false;
}

/**
 * Render an empty, no-saved, or error state panel.
 * @param {HTMLElement} panelEl
 * @param {object} config
 */
export function renderStatePanel(panelEl, { title, message, actionLabel, onAction, isError = false }) {
  panelEl.className = isError ? "state-panel is-error" : "state-panel";
  panelEl.replaceChildren();

  const heading = createEl("h3", "state-title", title);
  const body = createEl("p", "state-message", message);
  panelEl.append(heading, body);

  if (actionLabel && typeof onAction === "function") {
    const btn = createEl("button", "btn btn-primary", actionLabel);
    btn.type = "button";
    btn.addEventListener("click", onAction);
    panelEl.appendChild(btn);
  }

  panelEl.hidden = false;
}

/**
 * Render removable active filter chips so selected filters remain visible.
 * @param {HTMLElement} containerEl
 * @param {object} state
 * @param {Function} onRemove
 */
export function renderActiveFilters(containerEl, state, onRemove) {
  const active = [];
  if (state.query.trim() !== "") {
    active.push({ key: "query", label: `Search: "${state.query.trim()}"` });
  }
  if (state.domain !== "All") {
    active.push({ key: "domain", label: `Domain: ${state.domain}` });
  }
  if (state.workMode !== "All") {
    active.push({ key: "workMode", label: `Mode: ${state.workMode}` });
  }
  if (state.type !== "All") {
    active.push({ key: "type", label: `Type: ${state.type}` });
  }
  if (state.savedOnly) {
    active.push({ key: "savedOnly", label: "View: Saved only" });
  }

  containerEl.replaceChildren();
  if (active.length === 0) {
    containerEl.hidden = true;
    return;
  }

  containerEl.appendChild(createEl("span", "active-filters-label", "Active filters:"));

  for (const item of active) {
    const chip = createEl("button", "filter-chip");
    chip.type = "button";
    chip.textContent = `${item.label} ×`;
    chip.setAttribute("aria-label", `Remove filter ${item.label}`);
    chip.addEventListener("click", () => onRemove(item.key));
    containerEl.appendChild(chip);
  }

  containerEl.hidden = false;
}

/**
 * Populate the native details dialog for a selected internship.
 * @param {object} refs
 * @param {object} item
 * @param {boolean} saved
 */
export function renderDetailsDialog(refs, item, saved) {
  const expired = isDeadlineExpired(item.deadline);
  refs.dialogCompany.textContent = item.company;
  refs.dialogTitle.textContent = item.title;

  const facts = createEl("dl", "dialog-facts");
  const factEntries = [
    ["Domain", item.domain],
    ["Work mode", item.workMode],
    ["Type", item.type],
    ["Location", item.location],
    ["Stipend", item.stipend],
    ["Duration", item.duration],
    ["Posted", formatDate(item.postedAt)],
    ["Deadline", expired ? `${formatDate(item.deadline)} (Passed)` : formatDate(item.deadline)]
  ];

  for (const [label, value] of factEntries) {
    const wrap = createEl("div", "dialog-fact");
    wrap.append(createEl("dt", "", label), createEl("dd", "", value));
    facts.appendChild(wrap);
  }

  const descSection = createEl("section", "dialog-section");
  descSection.append(
    createEl("h3", "", "Role overview"),
    createEl("p", "", item.description)
  );

  const eligSection = createEl("section", "dialog-section");
  eligSection.append(
    createEl("h3", "", "Eligibility"),
    createEl("p", "", item.eligibility)
  );

  const skillsSection = createEl("section", "dialog-section");
  const skillsList = createEl("ul", "skills-list");
  for (const skill of item.skills) {
    skillsList.appendChild(createEl("li", "skill-tag", skill));
  }
  skillsSection.append(createEl("h3", "", "Skills"), skillsList);

  refs.dialogBody.replaceChildren(facts, descSection, eligSection, skillsSection);

  refs.dialogSaveBtn.textContent = saved ? "Remove from saved" : "Save internship";
  refs.dialogSaveBtn.setAttribute("aria-pressed", String(saved));
  refs.dialogSaveBtn.dataset.id = item.id;

  refs.dialogApplyLink.href = item.applyUrl;
  refs.dialogApplyLink.setAttribute(
    "aria-label",
    `Apply on demo site for ${item.title} at ${item.company} (opens in a new tab)`
  );
}
