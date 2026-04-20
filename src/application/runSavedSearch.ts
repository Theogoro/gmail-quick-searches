import { buildGmailQuery } from "@domain/searchQueryBuilder";
import type { SavedSearchRepository } from "@ports/savedSearchRepository";
import type { GmailNavigator } from "@ports/gmailNavigator";

export class RunSavedSearch {
  constructor(
    private readonly repository: SavedSearchRepository,
    private readonly navigator: GmailNavigator
  ) {}

  async execute(id: string): Promise<void> {
    const search = await this.repository.findById(id);
    if (!search) {
      throw new Error(`Saved search with id "${id}" not found.`);
    }
    const query = buildGmailQuery(search.criteria);
    await this.navigator.openSearch(query);
  }
}
