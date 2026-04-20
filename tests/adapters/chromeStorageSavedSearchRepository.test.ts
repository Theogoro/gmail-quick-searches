import { ChromeStorageSavedSearchRepository } from "@adapters/chromeStorageSavedSearchRepository";
import type { SavedSearch } from "@domain/savedSearch";

interface FakeStorageArea {
  get(keys: string | string[]): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
  remove(keys: string | string[]): Promise<void>;
}

function makeFakeStorage(): FakeStorageArea & { data: Record<string, unknown> } {
  const data: Record<string, unknown> = {};
  return {
    data,
    async get(keys) {
      const out: Record<string, unknown> = {};
      const list = Array.isArray(keys) ? keys : [keys];
      for (const k of list) if (k in data) out[k] = data[k];
      return out;
    },
    async set(items) {
      Object.assign(data, items);
    },
    async remove(keys) {
      const list = Array.isArray(keys) ? keys : [keys];
      for (const k of list) delete data[k];
    }
  };
}

describe("ChromeStorageSavedSearchRepository", () => {
  const sample: SavedSearch = {
    id: "a",
    name: "Unread",
    criteria: { isUnread: true },
    createdAt: 1
  };

  it("returns an empty list when storage is empty", async () => {
    const storage = makeFakeStorage();
    const repo = new ChromeStorageSavedSearchRepository(storage);
    expect(await repo.list()).toEqual([]);
  });

  it("saves and then retrieves a search", async () => {
    const storage = makeFakeStorage();
    const repo = new ChromeStorageSavedSearchRepository(storage);

    await repo.save(sample);

    expect(await repo.list()).toEqual([sample]);
    expect(await repo.findById("a")).toEqual(sample);
  });

  it("overwrites an existing search with the same id", async () => {
    const storage = makeFakeStorage();
    const repo = new ChromeStorageSavedSearchRepository(storage);
    await repo.save(sample);

    const updated: SavedSearch = { ...sample, name: "Updated" };
    await repo.save(updated);

    expect(await repo.findById("a")).toEqual(updated);
    expect(await repo.list()).toHaveLength(1);
  });

  it("deletes a search by id", async () => {
    const storage = makeFakeStorage();
    const repo = new ChromeStorageSavedSearchRepository(storage);
    await repo.save(sample);

    await repo.delete("a");

    expect(await repo.findById("a")).toBeNull();
    expect(await repo.list()).toEqual([]);
  });

  it("returns null from findById for unknown ids", async () => {
    const storage = makeFakeStorage();
    const repo = new ChromeStorageSavedSearchRepository(storage);
    expect(await repo.findById("missing")).toBeNull();
  });
});
