import type { GmailNavigator } from "@ports/gmailNavigator";
import type { GmailAccountResolver } from "@ports/gmailAccountResolver";
import { buildGmailUrl } from "@domain/buildGmailUrl";

export interface TabsArea {
  create(options: { url: string }): Promise<unknown>;
}

export class ChromeTabGmailNavigator implements GmailNavigator {
  constructor(
    private readonly tabs: TabsArea,
    private readonly accountResolver: GmailAccountResolver
  ) {}

  async openSearch(query: string): Promise<void> {
    const account = await this.accountResolver.resolve();
    await this.tabs.create({ url: buildGmailUrl(query, account) });
  }
}
