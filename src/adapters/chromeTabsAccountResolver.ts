import type { GmailAccountResolver } from "@ports/gmailAccountResolver";
import { parseGmailAccountFromUrl } from "@domain/parseGmailAccountFromUrl";

export interface QueryableTabs {
  query(info: { url: string }): Promise<Array<{ url?: string; active?: boolean }>>;
}

const GMAIL_URL_PATTERN = "https://mail.google.com/*";

export class ChromeTabsAccountResolver implements GmailAccountResolver {
  constructor(private readonly tabs: QueryableTabs) {}

  async resolve(): Promise<number> {
    const tabs = await this.tabs.query({ url: GMAIL_URL_PATTERN });
    if (tabs.length === 0) return 0;
    const best = tabs.find((t) => t.active) ?? tabs[0];
    return parseGmailAccountFromUrl(best.url) ?? 0;
  }
}
