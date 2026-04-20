import { ChromeTabGmailNavigator } from "@adapters/chromeTabGmailNavigator";
import type { GmailAccountResolver } from "@ports/gmailAccountResolver";

function resolverOf(index: number): GmailAccountResolver {
  return { async resolve() { return index; } };
}

describe("ChromeTabGmailNavigator", () => {
  it("opens a new tab with the resolved account and encoded query", async () => {
    const calls: Array<{ url: string }> = [];
    const tabs = { async create(o: { url: string }) { calls.push(o); } };
    const nav = new ChromeTabGmailNavigator(tabs, resolverOf(2));

    await nav.openSearch("from:alice@example.com is:unread");

    expect(calls).toEqual([
      { url: "https://mail.google.com/mail/u/2/#search/from%3Aalice%40example.com+is%3Aunread" }
    ]);
  });

  it("opens the inbox for the resolved account when the query is empty", async () => {
    const calls: Array<{ url: string }> = [];
    const tabs = { async create(o: { url: string }) { calls.push(o); } };
    const nav = new ChromeTabGmailNavigator(tabs, resolverOf(1));

    await nav.openSearch("");

    expect(calls).toEqual([{ url: "https://mail.google.com/mail/u/1/#inbox" }]);
  });

  it("defaults to account 0 when the resolver returns 0", async () => {
    const calls: Array<{ url: string }> = [];
    const tabs = { async create(o: { url: string }) { calls.push(o); } };
    const nav = new ChromeTabGmailNavigator(tabs, resolverOf(0));

    await nav.openSearch("is:unread");

    expect(calls).toEqual([{ url: "https://mail.google.com/mail/u/0/#search/is%3Aunread" }]);
  });
});
