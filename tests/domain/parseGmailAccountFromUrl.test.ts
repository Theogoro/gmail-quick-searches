import { parseGmailAccountFromUrl } from "@domain/parseGmailAccountFromUrl";

describe("parseGmailAccountFromUrl", () => {
  it("returns the account index from /mail/u/N/", () => {
    expect(parseGmailAccountFromUrl("https://mail.google.com/mail/u/0/#inbox")).toBe(0);
    expect(parseGmailAccountFromUrl("https://mail.google.com/mail/u/1/#inbox")).toBe(1);
    expect(parseGmailAccountFromUrl("https://mail.google.com/mail/u/3/#search/foo")).toBe(3);
  });

  it("returns 0 for a Gmail URL without an account segment", () => {
    expect(parseGmailAccountFromUrl("https://mail.google.com/mail/#inbox")).toBe(0);
  });

  it("returns null for non-Gmail URLs", () => {
    expect(parseGmailAccountFromUrl("https://example.com/mail/u/0/")).toBeNull();
    expect(parseGmailAccountFromUrl("https://calendar.google.com/")).toBeNull();
  });

  it("returns null for empty or undefined input", () => {
    expect(parseGmailAccountFromUrl("")).toBeNull();
    expect(parseGmailAccountFromUrl(undefined)).toBeNull();
  });

  it("ignores a non-numeric segment after /u/", () => {
    expect(parseGmailAccountFromUrl("https://mail.google.com/mail/u/abc/#inbox")).toBe(0);
  });
});
