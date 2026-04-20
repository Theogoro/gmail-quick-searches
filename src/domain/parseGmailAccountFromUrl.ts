const GMAIL_HOST = "mail.google.com";
const ACCOUNT_PATH = /\/mail\/u\/(\d+)(?:\/|$)/;

export function parseGmailAccountFromUrl(url: string | undefined | null): number | null {
  if (!url) return null;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.hostname !== GMAIL_HOST) return null;
  const match = parsed.pathname.match(ACCOUNT_PATH);
  if (!match) return 0;
  return Number.parseInt(match[1], 10);
}
