import type { SavedSearch } from "@domain/savedSearch";
import { buildGmailQuery } from "@domain/searchQueryBuilder";
import { parseGmailSearchFromUrl } from "@domain/parseGmailSearchFromUrl";
import { CreateSavedSearch } from "@application/createSavedSearch";
import { ListSavedSearches } from "@application/listSavedSearches";
import { RunSavedSearch } from "@application/runSavedSearch";
import { ChromeStorageSavedSearchRepository } from "@adapters/chromeStorageSavedSearchRepository";
import { SameTabGmailNavigator } from "@adapters/sameTabGmailNavigator";
import { CryptoIdGenerator, SystemClock } from "@adapters/cryptoIdGenerator";

const SECTION_ID = "gsxs-section";
const STYLE_ID = "gsxs-style";
const COLLAPSED_KEY = "gsxs_collapsed";

const repo = new ChromeStorageSavedSearchRepository(chrome.storage.local);
const navigator = new SameTabGmailNavigator(window.location);
const listUC = new ListSavedSearches(repo);
const runUC = new RunSavedSearch(repo, navigator);
const createUC = new CreateSavedSearch(repo, new CryptoIdGenerator(), new SystemClock());

function ensureStylesheet(): void {
  if (document.getElementById(STYLE_ID)) return;
  const link = document.createElement("link");
  link.id = STYLE_ID;
  link.rel = "stylesheet";
  link.href = chrome.runtime.getURL("badges.css");
  document.head.appendChild(link);
}

const ANCHOR_SELECTOR =
  "body > div.tVu25 > div.nH > div > div.nH.aqk.aql.bkL > div.aqn.aIH.nH.oy8Mbf.apV > div.aBO > div.at9";

function findAnchor(): HTMLElement | null {
  return document.querySelector<HTMLElement>(ANCHOR_SELECTOR);
}

function iconSvg(): string {
  return `
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path fill="currentColor" d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19zM9.5 14A4.5 4.5 0 1 1 14 9.5 4.5 4.5 0 0 1 9.5 14"/>
    </svg>`;
}

function caretSvg(): string {
  return `
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path fill="currentColor" d="M7 10l5 5 5-5z"/>
    </svg>`;
}

function plusSvg(): string {
  return `
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path fill="currentColor" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z"/>
    </svg>`;
}

async function saveCurrentSearch(): Promise<void> {
  const query = parseGmailSearchFromUrl(window.location.href);
  if (!query) {
    window.alert("Open a Gmail search first, then click + to save it.");
    return;
  }
  const defaultName = query.length > 40 ? `${query.slice(0, 37)}...` : query;
  const name = window.prompt("Name this saved search:", defaultName);
  if (name === null) return;
  try {
    await createUC.execute({ name, criteria: { keywords: query } });
  } catch (err) {
    window.alert(err instanceof Error ? err.message : String(err));
  }
}

function createSection(): HTMLElement {
  const section = document.createElement("div");
  section.id = SECTION_ID;
  section.className = "gsxs-section";
  if (localStorage.getItem(COLLAPSED_KEY) === "1") {
    section.classList.add("collapsed");
  }

  const header = document.createElement("div");
  header.className = "gsxs-header";

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "gsxs-header-toggle";
  toggle.innerHTML = `
    <span class="gsxs-caret">${caretSvg()}</span>
    <span class="gsxs-header-label">Saved searches</span>
  `;
  toggle.addEventListener("click", () => {
    const collapsed = section.classList.toggle("collapsed");
    localStorage.setItem(COLLAPSED_KEY, collapsed ? "1" : "0");
  });

  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.className = "gsxs-header-add";
  addBtn.title = "Save current search";
  addBtn.setAttribute("aria-label", "Save current search");
  addBtn.innerHTML = plusSvg();
  addBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    void saveCurrentSearch();
  });

  header.append(toggle, addBtn);

  const list = document.createElement("ul");
  list.className = "gsxs-list";

  section.append(header, list);
  return section;
}

function renderRows(list: HTMLElement, searches: SavedSearch[]): void {
  list.innerHTML = "";
  if (searches.length === 0) {
    const empty = document.createElement("li");
    empty.className = "gsxs-empty";
    empty.textContent = "No saved searches";
    list.append(empty);
    return;
  }
  for (const s of searches) {
    const item = document.createElement("li");
    item.className = "gsxs-item";
    item.title = buildGmailQuery(s.criteria);
    item.innerHTML = `
      <span class="gsxs-icon">${iconSvg()}</span>
      <span class="gsxs-label"></span>
    `;
    (item.querySelector(".gsxs-label") as HTMLElement).textContent = s.name;
    item.addEventListener("click", async (e) => {
      e.preventDefault();
      try {
        await runUC.execute(s.id);
      } catch (err) {
        console.error("[gmail-saved-searches]", err);
      }
    });
    list.append(item);
  }
}

async function mountIntoSidebar(): Promise<void> {
  ensureStylesheet();
  const anchor = findAnchor();
  if (!anchor || !anchor.parentElement) return;

  let section = document.getElementById(SECTION_ID) as HTMLElement | null;
  const correctlyPlaced = section && section.nextElementSibling === anchor;
  if (!correctlyPlaced) {
    if (section) section.remove();
    section = createSection();
    anchor.parentElement.insertBefore(section, anchor);
  }
  const list = section!.querySelector<HTMLElement>(".gsxs-list")!;
  const searches = await listUC.execute();
  renderRows(list, searches);
}

function observeSidebar(): void {
  const observer = new MutationObserver(() => {
    const section = document.getElementById(SECTION_ID);
    const anchor = findAnchor();
    if (!section || !anchor || section.nextElementSibling !== anchor) {
      void mountIntoSidebar();
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

function listenForStorageChanges(): void {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && "savedSearches" in changes) {
      void mountIntoSidebar();
    }
  });
}

function init(): void {
  const start = () => {
    void mountIntoSidebar();
    observeSidebar();
    listenForStorageChanges();
  };
  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start, { once: true });
}

init();
