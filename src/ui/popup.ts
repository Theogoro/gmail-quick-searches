import type { SavedSearch } from "@domain/savedSearch";
import type { SearchCriteria } from "@domain/searchCriteria";
import { buildGmailQuery } from "@domain/searchQueryBuilder";
import { CreateSavedSearch } from "@application/createSavedSearch";
import { DeleteSavedSearch } from "@application/deleteSavedSearch";
import { ListSavedSearches } from "@application/listSavedSearches";
import { RunSavedSearch } from "@application/runSavedSearch";
import { ChromeStorageSavedSearchRepository } from "@adapters/chromeStorageSavedSearchRepository";
import { ChromeTabGmailNavigator } from "@adapters/chromeTabGmailNavigator";
import { ChromeTabsAccountResolver } from "@adapters/chromeTabsAccountResolver";
import { CryptoIdGenerator, SystemClock } from "@adapters/cryptoIdGenerator";

const repo = new ChromeStorageSavedSearchRepository(chrome.storage.local);
const accountResolver = new ChromeTabsAccountResolver(chrome.tabs);
const navigator = new ChromeTabGmailNavigator(chrome.tabs, accountResolver);
const ids = new CryptoIdGenerator();
const clock = new SystemClock();

const createUC = new CreateSavedSearch(repo, ids, clock);
const deleteUC = new DeleteSavedSearch(repo);
const listUC = new ListSavedSearches(repo);
const runUC = new RunSavedSearch(repo, navigator);

const $ = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing #${id}`);
  return el as T;
};

function readCriteriaFromForm(): { name: string; criteria: SearchCriteria } {
  return {
    name: ($("f-name") as HTMLInputElement).value,
    criteria: {
      from: ($("f-from") as HTMLInputElement).value,
      to: ($("f-to") as HTMLInputElement).value,
      subject: ($("f-subject") as HTMLInputElement).value,
      label: ($("f-label") as HTMLInputElement).value,
      keywords: ($("f-keywords") as HTMLInputElement).value,
      isUnread: ($("f-unread") as HTMLInputElement).checked,
      hasAttachment: ($("f-attachment") as HTMLInputElement).checked
    }
  };
}

function resetForm(): void {
  ($("search-form") as HTMLFormElement).reset();
  updatePreview();
}

function updatePreview(): void {
  const { criteria } = readCriteriaFromForm();
  const query = buildGmailQuery(criteria);
  $("preview").textContent = query.length > 0 ? query : "(enter criteria above)";
}

function renderList(searches: SavedSearch[]): void {
  const list = $<HTMLUListElement>("saved-list");
  const empty = $("empty-message");
  list.innerHTML = "";

  if (searches.length === 0) {
    empty.hidden = false;
    return;
  }
  empty.hidden = true;

  for (const s of searches) {
    const li = document.createElement("li");
    li.className = "saved-item";

    const info = document.createElement("div");
    info.style.flex = "1";
    info.style.minWidth = "0";

    const name = document.createElement("span");
    name.className = "name";
    name.textContent = s.name;

    const query = document.createElement("span");
    query.className = "query";
    query.textContent = buildGmailQuery(s.criteria);

    info.append(name, query);

    const openBtn = document.createElement("button");
    openBtn.type = "button";
    openBtn.textContent = "Open";
    openBtn.addEventListener("click", async () => {
      await runUC.execute(s.id);
      window.close();
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "delete";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", async () => {
      await deleteUC.execute(s.id);
      await refreshList();
    });

    li.append(info, openBtn, delBtn);
    list.append(li);
  }
}

async function refreshList(): Promise<void> {
  const searches = await listUC.execute();
  renderList(searches);
}

function showError(message: string): void {
  const el = $("form-error");
  el.textContent = message;
  el.hidden = false;
}

function clearError(): void {
  $("form-error").hidden = true;
}

function attachListeners(): void {
  const form = $<HTMLFormElement>("search-form");
  form.addEventListener("input", () => {
    clearError();
    updatePreview();
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError();
    try {
      const { name, criteria } = readCriteriaFromForm();
      await createUC.execute({ name, criteria });
      resetForm();
      await refreshList();
    } catch (err) {
      showError(err instanceof Error ? err.message : String(err));
    }
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  attachListeners();
  updatePreview();
  await refreshList();
});
