import type { SearchCriteria } from "./searchCriteria";
import { buildGmailQuery } from "./searchQueryBuilder";

export interface SavedSearch {
  readonly id: string;
  readonly name: string;
  readonly criteria: SearchCriteria;
  readonly createdAt: number;
}

export interface CreateSavedSearchInput {
  id: string;
  name: string;
  criteria: SearchCriteria;
  createdAt: number;
}

export function createSavedSearch(input: CreateSavedSearchInput): SavedSearch {
  const name = input.name.trim();
  if (name.length === 0) {
    throw new Error("Saved search name must not be empty.");
  }
  if (buildGmailQuery(input.criteria).length === 0) {
    throw new Error("Saved search criteria must produce a non-empty Gmail query.");
  }
  return {
    id: input.id,
    name,
    criteria: input.criteria,
    createdAt: input.createdAt
  };
}

export function renameSavedSearch(search: SavedSearch, newName: string): SavedSearch {
  const name = newName.trim();
  if (name.length === 0) {
    throw new Error("Saved search name must not be empty.");
  }
  return { ...search, name };
}
