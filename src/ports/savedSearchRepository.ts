import type { SavedSearch } from "@domain/savedSearch";

export interface SavedSearchRepository {
  list(): Promise<SavedSearch[]>;
  save(search: SavedSearch): Promise<void>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<SavedSearch | null>;
}
