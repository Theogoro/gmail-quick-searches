import { createSavedSearch as createEntity, type SavedSearch } from "@domain/savedSearch";
import type { SearchCriteria } from "@domain/searchCriteria";
import type { SavedSearchRepository } from "@ports/savedSearchRepository";
import type { Clock, IdGenerator } from "@ports/idGenerator";

export interface CreateSavedSearchCommand {
  name: string;
  criteria: SearchCriteria;
}

export class CreateSavedSearch {
  constructor(
    private readonly repository: SavedSearchRepository,
    private readonly ids: IdGenerator,
    private readonly clock: Clock
  ) {}

  async execute(command: CreateSavedSearchCommand): Promise<SavedSearch> {
    const search = createEntity({
      id: this.ids.next(),
      name: command.name,
      criteria: command.criteria,
      createdAt: this.clock.now()
    });
    await this.repository.save(search);
    return search;
  }
}
