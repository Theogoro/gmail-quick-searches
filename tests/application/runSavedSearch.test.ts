import { RunSavedSearch } from "@application/runSavedSearch";
import { createSavedSearch } from "@domain/savedSearch";
import { InMemorySavedSearchRepository } from "../fakes/inMemorySavedSearchRepository";
import { FakeGmailNavigator } from "../fakes/fakeGmailNavigator";

describe("RunSavedSearch use case", () => {
  it("asks the navigator to open the Gmail query for the saved search", async () => {
    const repo = new InMemorySavedSearchRepository();
    const navigator = new FakeGmailNavigator();
    await repo.save(createSavedSearch({
      id: "a",
      name: "Unread from Alice",
      criteria: { from: "alice@example.com", isUnread: true },
      createdAt: 0
    }));

    const useCase = new RunSavedSearch(repo, navigator);
    await useCase.execute("a");

    expect(navigator.openedQueries).toEqual(["from:alice@example.com is:unread"]);
  });

  it("throws when the saved search does not exist", async () => {
    const repo = new InMemorySavedSearchRepository();
    const navigator = new FakeGmailNavigator();
    const useCase = new RunSavedSearch(repo, navigator);

    await expect(useCase.execute("missing")).rejects.toThrow(/not found/i);
    expect(navigator.openedQueries).toEqual([]);
  });
});
