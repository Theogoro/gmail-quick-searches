import { buildGmailUrl } from "@domain/buildGmailUrl";

describe("buildGmailUrl", () => {
  it("returns the inbox URL for the given account when query is empty", () => {
    expect(buildGmailUrl("", 0)).toBe("https://mail.google.com/mail/u/0/#inbox");
    expect(buildGmailUrl("", 2)).toBe("https://mail.google.com/mail/u/2/#inbox");
  });

  it("returns a search URL for the given account", () => {
    expect(buildGmailUrl("is:unread", 1)).toBe(
      "https://mail.google.com/mail/u/1/#search/is%3Aunread"
    );
  });

  it("encodes spaces as + and special characters with percent encoding", () => {
    expect(buildGmailUrl("from:alice@example.com is:unread", 0)).toBe(
      "https://mail.google.com/mail/u/0/#search/from%3Aalice%40example.com+is%3Aunread"
    );
  });

  it("trims whitespace around the query", () => {
    expect(buildGmailUrl("  is:unread  ", 0)).toBe(
      "https://mail.google.com/mail/u/0/#search/is%3Aunread"
    );
  });
});
