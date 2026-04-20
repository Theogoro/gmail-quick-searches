import { LocationAccountResolver } from "@adapters/locationAccountResolver";

describe("LocationAccountResolver", () => {
  it("reads the account index from the current URL", async () => {
    const resolver = new LocationAccountResolver({
      href: "https://mail.google.com/mail/u/2/#inbox"
    });
    expect(await resolver.resolve()).toBe(2);
  });

  it("defaults to 0 when the URL has no account segment", async () => {
    const resolver = new LocationAccountResolver({ href: "https://mail.google.com/mail/#inbox" });
    expect(await resolver.resolve()).toBe(0);
  });

  it("defaults to 0 when the URL is non-Gmail", async () => {
    const resolver = new LocationAccountResolver({ href: "about:blank" });
    expect(await resolver.resolve()).toBe(0);
  });
});
