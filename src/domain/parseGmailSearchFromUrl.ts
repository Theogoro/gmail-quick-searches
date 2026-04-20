const GMAIL_HOST = "mail.google.com";
const SEARCH_HASH_PREFIX = "#search/";

export function parseGmailSearchFromUrl(url: string | undefined | null): string | null {
  if (!url) return null;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.hostname !== GMAIL_HOST) return null;
  if (!parsed.hash.startsWith(SEARCH_HASH_PREFIX)) return null;

  const encoded = parsed.hash.slice(SEARCH_HASH_PREFIX.length);
  if (encoded.length === 0) return null;

  const query = decodeURIComponent(encoded.replace(/\+/g, " ")).trim();
  return query.length === 0 ? null : query;
}
