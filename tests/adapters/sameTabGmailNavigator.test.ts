import { SameTabGmailNavigator } from "@adapters/sameTabGmailNavigator";

describe("SameTabGmailNavigator", () => {
  it("navigates to the Gmail search URL for the current account", async () => {
    const location = {
      href: "https://mail.google.com/mail/u/3/#inbox",
      assign: jest.fn()
    };
    const nav = new SameTabGmailNavigator(location);

    await nav.openSearch("is:unread");

    expect(location.assign).toHaveBeenCalledWith(
      "https://mail.google.com/mail/u/3/#search/is%3Aunread"
    );
  });

  it("navigates to the Gmail inbox when the query is empty", async () => {
    const location = {
      href: "https://mail.google.com/mail/u/1/#search/foo",
      assign: jest.fn()
    };
    const nav = new SameTabGmailNavigator(location);

    await nav.openSearch("");

    expect(location.assign).toHaveBeenCalledWith("https://mail.google.com/mail/u/1/#inbox");
  });

  it("defaults to account 0 when location URL has no account segment", async () => {
    const location = {
      href: "https://mail.google.com/mail/#inbox",
      assign: jest.fn()
    };
    const nav = new SameTabGmailNavigator(location);

    await nav.openSearch("label:work");

    expect(location.assign).toHaveBeenCalledWith(
      "https://mail.google.com/mail/u/0/#search/label%3Awork"
    );
  });
});
