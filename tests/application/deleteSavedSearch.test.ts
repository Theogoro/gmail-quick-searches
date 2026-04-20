import { DeleteSavedSearch } from "@application/deleteSavedSearch";
import { createSavedSearch } from "@domain/savedSearch";
import { InMemorySavedSearchRepository } from "../fakes/inMemorySavedSearchRepository";

describe("DeleteSavedSearch use case", () => {
  it("removes an existing saved search by id", async () => {
    const repo = new InMemorySavedSearchRepository();
    await repo.save(createSavedSearch({ id: "a", name: "A", criteria: { isUnread: true }, createdAt: 0 }));
    const useCase = new DeleteSavedSearch(repo);

    await useCase.execute("a");

    expect(await repo.findById("a")).toBeNull();
  });

  it("is a no-op when the id does not exist", async () => {
    const repo = new InMemorySavedSearchRepository();
    const useCase = new DeleteSavedSearch(repo);
    await expect(useCase.execute("missing")).resolves.toBeUndefined();
  });
});
