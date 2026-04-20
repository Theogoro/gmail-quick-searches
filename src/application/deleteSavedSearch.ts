import type { SavedSearchRepository } from "@ports/savedSearchRepository";

export class DeleteSavedSearch {
  constructor(private readonly repository: SavedSearchRepository) {}

  async execute(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
