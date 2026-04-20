import { ChromeTabsAccountResolver, type QueryableTabs } from "@adapters/chromeTabsAccountResolver";

function fakeTabs(tabs: Array<{ url?: string; active?: boolean }>): QueryableTabs {
  return {
    async query() {
      return tabs as Array<{ url?: string; active?: boolean }>;
    }
  };
}

describe("ChromeTabsAccountResolver", () => {
  it("defaults to account 0 when no Gmail tab is open", async () => {
    const resolver = new ChromeTabsAccountResolver(fakeTabs([]));
    expect(await resolver.resolve()).toBe(0);
  });

  it("prefers the active Gmail tab", async () => {
    const resolver = new ChromeTabsAccountResolver(
      fakeTabs([
        { url: "https://mail.google.com/mail/u/0/#inbox", active: false },
        { url: "https://mail.google.com/mail/u/2/#inbox", active: true }
      ])
    );
    expect(await resolver.resolve()).toBe(2);
  });

  it("falls back to the first Gmail tab when none are active", async () => {
    const resolver = new ChromeTabsAccountResolver(
      fakeTabs([{ url: "https://mail.google.com/mail/u/1/#inbox" }])
    );
    expect(await resolver.resolve()).toBe(1);
  });

  it("returns 0 when a tab URL cannot be parsed", async () => {
    const resolver = new ChromeTabsAccountResolver(fakeTabs([{ url: undefined, active: true }]));
    expect(await resolver.resolve()).toBe(0);
  });
});
