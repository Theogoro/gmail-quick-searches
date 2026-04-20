const BASE = "https://mail.google.com/mail/u";

function encodeQuery(query: string): string {
  return query.split(" ").map(encodeURIComponent).join("+");
}

export function buildGmailUrl(query: string, accountIndex: number): string {
  const trimmed = query.trim();
  if (trimmed.length === 0) return `${BASE}/${accountIndex}/#inbox`;
  return `${BASE}/${accountIndex}/#search/${encodeQuery(trimmed)}`;
}
