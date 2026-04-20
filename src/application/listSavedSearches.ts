import type { SavedSearch } from "@domain/savedSearch";
import type { SavedSearchRepository } from "@ports/savedSearchRepository";

export class ListSavedSearches {
  constructor(private readonly repository: SavedSearchRepository) {}

  async execute(): Promise<SavedSearch[]> {
    const all = await this.repository.list();
    return [...all].sort((a, b) => b.createdAt - a.createdAt);
  }
}
