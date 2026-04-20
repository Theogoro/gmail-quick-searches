import type { GmailNavigator } from "@ports/gmailNavigator";
import { buildGmailUrl } from "@domain/buildGmailUrl";
import { parseGmailAccountFromUrl } from "@domain/parseGmailAccountFromUrl";

export interface AssignableLocation {
  readonly href: string;
  assign(url: string): void;
}

export class SameTabGmailNavigator implements GmailNavigator {
  constructor(private readonly location: AssignableLocation) {}

  async openSearch(query: string): Promise<void> {
    const account = parseGmailAccountFromUrl(this.location.href) ?? 0;
    this.location.assign(buildGmailUrl(query, account));
  }
}
