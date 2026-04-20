import { CreateSavedSearch } from "@application/createSavedSearch";
import { InMemorySavedSearchRepository } from "../fakes/inMemorySavedSearchRepository";

describe("CreateSavedSearch use case", () => {
  it("persists a new saved search with generated id and timestamp", async () => {
    const repo = new InMemorySavedSearchRepository();
    const useCase = new CreateSavedSearch(repo, { next: () => "id-1" }, { now: () => 42 });

    const result = await useCase.execute({
      name: "Unread from Alice",
      criteria: { from: "alice@example.com", isUnread: true }
    });

    expect(result).toEqual({
      id: "id-1",
      name: "Unread from Alice",
      criteria: { from: "alice@example.com", isUnread: true },
      createdAt: 42
    });
    expect(await repo.list()).toHaveLength(1);
  });

  it("rejects a search whose criteria produce an empty query", async () => {
    const repo = new InMemorySavedSearchRepository();
    const useCase = new CreateSavedSearch(repo, { next: () => "id-1" }, { now: () => 0 });

    await expect(
      useCase.execute({ name: "nope", criteria: {} })
    ).rejects.toThrow(/criteria/i);
    expect(await repo.list()).toHaveLength(0);
  });
});
