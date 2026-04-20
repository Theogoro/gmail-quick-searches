import type { GmailNavigator } from "@ports/gmailNavigator";

export class FakeGmailNavigator implements GmailNavigator {
  public readonly openedQueries: string[] = [];

  async openSearch(query: string): Promise<void> {
    this.openedQueries.push(query);
  }
}
