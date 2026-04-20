import type { SearchCriteria } from "./searchCriteria";

function clean(value: string | undefined): string | null {
  if (value === undefined) return null;
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}

function quoteIfNeeded(value: string): string {
  return /\s/.test(value) ? `"${value}"` : value;
}

export function buildGmailQuery(criteria: SearchCriteria): string {
  const parts: string[] = [];

  const from = clean(criteria.from);
  if (from) parts.push(`from:${from}`);

  const to = clean(criteria.to);
  if (to) parts.push(`to:${to}`);

  const subject = clean(criteria.subject);
  if (subject) parts.push(`subject:${quoteIfNeeded(subject)}`);

  if (criteria.isUnread === true) parts.push("is:unread");
  if (criteria.hasAttachment === true) parts.push("has:attachment");

  const label = clean(criteria.label);
  if (label) parts.push(`label:${quoteIfNeeded(label)}`);

  const keywords = clean(criteria.keywords);
  if (keywords) parts.push(keywords);

  return parts.join(" ");
}
