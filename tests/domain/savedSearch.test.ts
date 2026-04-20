import { createSavedSearch, renameSavedSearch } from "@domain/savedSearch";

describe("SavedSearch", () => {
  describe("createSavedSearch", () => {
    it("creates a saved search with trimmed name and criteria", () => {
      const s = createSavedSearch({
        id: "abc",
        name: "  Unread from Alice  ",
        criteria: { from: "alice@example.com", isUnread: true },
        createdAt: 1000
      });
      expect(s).toEqual({
        id: "abc",
        name: "Unread from Alice",
        criteria: { from: "alice@example.com", isUnread: true },
        createdAt: 1000
      });
    });

    it("rejects an empty name", () => {
      expect(() =>
        createSavedSearch({ id: "a", name: "  ", criteria: {}, createdAt: 0 })
      ).toThrow(/name/i);
    });

    it("rejects criteria that yield an empty Gmail query", () => {
      expect(() =>
        createSavedSearch({ id: "a", name: "Empty", criteria: {}, createdAt: 0 })
      ).toThrow(/criteria/i);
    });
  });

  describe("renameSavedSearch", () => {
    it("returns a new object with the new name", () => {
      const s = createSavedSearch({
        id: "a",
        name: "Old",
        criteria: { isUnread: true },
        createdAt: 0
      });
      const renamed = renameSavedSearch(s, "New");
      expect(renamed.name).toBe("New");
      expect(renamed).not.toBe(s);
      expect(s.name).toBe("Old");
    });

    it("rejects empty new names", () => {
      const s = createSavedSearch({
        id: "a",
        name: "Old",
        criteria: { isUnread: true },
        createdAt: 0
      });
      expect(() => renameSavedSearch(s, "   ")).toThrow(/name/i);
    });
  });
});
