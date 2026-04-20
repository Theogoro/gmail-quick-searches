import { ListSavedSearches } from "@application/listSavedSearches";
import { createSavedSearch } from "@domain/savedSearch";
import { InMemorySavedSearchRepository } from "../fakes/inMemorySavedSearchRepository";

describe("ListSavedSearches use case", () => {
  it("returns saved searches ordered by createdAt descending (newest first)", async () => {
    const repo = new InMemorySavedSearchRepository();
    await repo.save(createSavedSearch({ id: "a", name: "A", criteria: { isUnread: true }, createdAt: 1 }));
    await repo.save(createSavedSearch({ id: "c", name: "C", criteria: { isUnread: true }, createdAt: 3 }));
    await repo.save(createSavedSearch({ id: "b", name: "B", criteria: { isUnread: true }, createdAt: 2 }));

    const useCase = new ListSavedSearches(repo);
    const result = await useCase.execute();

    expect(result.map((s) => s.id)).toEqual(["c", "b", "a"]);
  });
});
