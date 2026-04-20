import { parseGmailSearchFromUrl } from "@domain/parseGmailSearchFromUrl";

describe("parseGmailSearchFromUrl", () => {
  it("extracts a single-operator search", () => {
    expect(parseGmailSearchFromUrl("https://mail.google.com/mail/u/0/#search/is%3Aunread"))
      .toBe("is:unread");
  });

  it("decodes + as space and decodes percent-encoded chars", () => {
    expect(
      parseGmailSearchFromUrl(
        "https://mail.google.com/mail/u/0/#search/from%3Aalice%40example.com+is%3Aunread"
      )
    ).toBe("from:alice@example.com is:unread");
  });

  it("returns null when the hash does not start with #search/", () => {
    expect(parseGmailSearchFromUrl("https://mail.google.com/mail/u/0/#inbox")).toBeNull();
    expect(parseGmailSearchFromUrl("https://mail.google.com/mail/u/0/#starred")).toBeNull();
  });

  it("returns null for non-Gmail URLs", () => {
    expect(parseGmailSearchFromUrl("https://example.com/#search/is%3Aunread")).toBeNull();
  });

  it("returns null for an empty search query", () => {
    expect(parseGmailSearchFromUrl("https://mail.google.com/mail/u/0/#search/")).toBeNull();
  });

  it("returns null for empty or undefined input", () => {
    expect(parseGmailSearchFromUrl("")).toBeNull();
    expect(parseGmailSearchFromUrl(undefined)).toBeNull();
  });

  it("trims whitespace from the decoded query", () => {
    expect(parseGmailSearchFromUrl("https://mail.google.com/mail/u/0/#search/+is%3Aunread+"))
      .toBe("is:unread");
  });
});
