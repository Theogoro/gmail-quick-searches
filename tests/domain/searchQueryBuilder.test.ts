import { buildGmailQuery } from "@domain/searchQueryBuilder";
import type { SearchCriteria } from "@domain/searchCriteria";

describe("buildGmailQuery", () => {
  it("returns an empty string when no criteria are set", () => {
    expect(buildGmailQuery({})).toBe("");
  });

  it("builds a from: operator", () => {
    const q: SearchCriteria = { from: "alice@example.com" };
    expect(buildGmailQuery(q)).toBe("from:alice@example.com");
  });

  it("builds a to: operator", () => {
    expect(buildGmailQuery({ to: "bob@example.com" })).toBe("to:bob@example.com");
  });

  it("quotes subject values containing spaces", () => {
    expect(buildGmailQuery({ subject: "weekly report" })).toBe('subject:"weekly report"');
  });

  it("leaves single-word subject unquoted", () => {
    expect(buildGmailQuery({ subject: "invoice" })).toBe("subject:invoice");
  });

  it("adds is:unread when isUnread is true", () => {
    expect(buildGmailQuery({ isUnread: true })).toBe("is:unread");
  });

  it("omits is:unread when isUnread is false or missing", () => {
    expect(buildGmailQuery({ isUnread: false })).toBe("");
  });

  it("adds has:attachment when hasAttachment is true", () => {
    expect(buildGmailQuery({ hasAttachment: true })).toBe("has:attachment");
  });

  it("adds label: operator, quoting multi-word labels", () => {
    expect(buildGmailQuery({ label: "work" })).toBe("label:work");
    expect(buildGmailQuery({ label: "to do" })).toBe('label:"to do"');
  });

  it("uses keywords as free text without operator", () => {
    expect(buildGmailQuery({ keywords: "tax 2026" })).toBe("tax 2026");
  });

  it("combines multiple criteria separated by spaces in a stable order", () => {
    const q: SearchCriteria = {
      from: "alice@example.com",
      subject: "weekly report",
      isUnread: true,
      hasAttachment: true,
      label: "work",
      keywords: "quarterly"
    };
    expect(buildGmailQuery(q)).toBe(
      'from:alice@example.com subject:"weekly report" is:unread has:attachment label:work quarterly'
    );
  });

  it("ignores empty strings", () => {
    expect(buildGmailQuery({ from: "", subject: "   ", keywords: "" })).toBe("");
  });

  it("trims surrounding whitespace on values", () => {
    expect(buildGmailQuery({ from: "  alice@example.com  " })).toBe("from:alice@example.com");
  });
});
