import type { GmailAccountResolver } from "@ports/gmailAccountResolver";
import { parseGmailAccountFromUrl } from "@domain/parseGmailAccountFromUrl";

export interface ReadableLocation {
  readonly href: string;
}

export class LocationAccountResolver implements GmailAccountResolver {
  constructor(private readonly location: ReadableLocation) {}

  async resolve(): Promise<number> {
    return parseGmailAccountFromUrl(this.location.href) ?? 0;
  }
}
