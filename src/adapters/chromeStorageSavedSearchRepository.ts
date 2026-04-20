import type { SavedSearch } from "@domain/savedSearch";
import type { SavedSearchRepository } from "@ports/savedSearchRepository";

export interface StorageArea {
  get(keys: string | string[]): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
  remove(keys: string | string[]): Promise<void>;
}

const STORAGE_KEY = "savedSearches";

export class ChromeStorageSavedSearchRepository implements SavedSearchRepository {
  constructor(private readonly storage: StorageArea) {}

  async list(): Promise<SavedSearch[]> {
    const result = await this.storage.get(STORAGE_KEY);
    const raw = result[STORAGE_KEY];
    return Array.isArray(raw) ? (raw as SavedSearch[]) : [];
  }

  async save(search: SavedSearch): Promise<void> {
    const all = await this.list();
    const index = all.findIndex((s) => s.id === search.id);
    if (index >= 0) all[index] = search;
    else all.push(search);
    await this.storage.set({ [STORAGE_KEY]: all });
  }

  async delete(id: string): Promise<void> {
    const all = await this.list();
    const filtered = all.filter((s) => s.id !== id);
    await this.storage.set({ [STORAGE_KEY]: filtered });
  }

  async findById(id: string): Promise<SavedSearch | null> {
    const all = await this.list();
    return all.find((s) => s.id === id) ?? null;
  }
}
