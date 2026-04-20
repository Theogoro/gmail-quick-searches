import type { SavedSearch } from "@domain/savedSearch";
import type { SavedSearchRepository } from "@ports/savedSearchRepository";

export class InMemorySavedSearchRepository implements SavedSearchRepository {
  private readonly store = new Map<string, SavedSearch>();

  async list(): Promise<SavedSearch[]> {
    return Array.from(this.store.values());
  }

  async save(search: SavedSearch): Promise<void> {
    this.store.set(search.id, search);
  }

  async delete(id: string): Promise<void> {
    this.store.delete(id);
  }

  async findById(id: string): Promise<SavedSearch | null> {
    return this.store.get(id) ?? null;
  }
}
