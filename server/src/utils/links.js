import { ensureHttp } from "./ensureHttp.js";

/**
 * Input rules for links. Everything here is pure so it can be unit-tested
 * and shared by the create/update handlers.
 */

export const ALIAS_MIN = 3;
export const ALIAS_MAX = 30;
export const TITLE_MAX = 100;
export const DESCRIPTION_MAX = 200;
export const TAGS_MAX = 5;
export const TAG_LENGTH_MAX = 24;

/** Path segments used by the API or the redirect service itself. */
const RESERVED_ALIASES = new Set([
  "all",
  "analytics",
  "api",
  "check-alias",
  "config",
  "create",
  "delete",
  "get-metadata",
  "icons",
  "toggle-archive",
]);

/** Thrown for bad user input; handlers turn it into a 400 response. */
export class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

/** Validates a custom back-half and returns it trimmed. */
export function parseAlias(value) {
  const alias = String(value).trim();
  if (alias.length < ALIAS_MIN || alias.length > ALIAS_MAX) {
    throw new ValidationError(
      `Custom alias must be ${ALIAS_MIN}–${ALIAS_MAX} characters`,
      "customAlias"
    );
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(alias)) {
    throw new ValidationError(
      "Only letters, numbers, hyphens and underscores are allowed",
      "customAlias"
    );
  }
  if (RESERVED_ALIASES.has(alias.toLowerCase())) {
    throw new ValidationError("This alias is reserved", "customAlias");
  }
  return alias;
}

/**
 * Normalises a destination URL and rejects ones that can never work:
 * malformed URLs, bare hostnames, and links back to the shortener itself
 * (those would redirect in a loop).
 */
export function parseDestination(value, shortBaseUrl) {
  const raw = String(value ?? "").trim();
  if (!raw) throw new ValidationError("Destination URL is required", "link");

  let url;
  try {
    url = new URL(ensureHttp(raw));
  } catch {
    throw new ValidationError("Enter a valid URL", "link");
  }
  const isHost = url.hostname.includes(".") || url.hostname.startsWith("[");
  // "mailto:a@b.com" parses as http credentials once a scheme is prepended
  if (!isHost || url.username || url.password) {
    throw new ValidationError("Enter a valid URL", "link");
  }
  if (shortBaseUrl && url.host === new URL(shortBaseUrl).host) {
    throw new ValidationError("This link is already shortened", "link");
  }
  return url.href;
}

/** Trims optional text and enforces a maximum length ("" becomes null). */
export function parseText(value, max, field) {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  if (text.length > max) {
    throw new ValidationError(`Must be ${max} characters or fewer`, field);
  }
  return text || null;
}

/** Normalises tags: trimmed, lower-cased, de-duplicated. */
export function parseTags(value) {
  if (!Array.isArray(value)) return [];
  const tags = [
    ...new Set(value.map((tag) => String(tag).trim().toLowerCase())),
  ].filter(Boolean);
  if (tags.length > TAGS_MAX) {
    throw new ValidationError(`Use up to ${TAGS_MAX} tags`, "tags");
  }
  if (tags.some((tag) => tag.length > TAG_LENGTH_MAX)) {
    throw new ValidationError(
      `Tags must be ${TAG_LENGTH_MAX} characters or fewer`,
      "tags"
    );
  }
  return tags;
}

/**
 * Parses an expiry: `undefined` = not provided, `null` = never expires,
 * otherwise a date that must be in the future.
 */
export function parseExpiry(value, now = new Date()) {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new ValidationError("Enter a valid expiry date", "expiresAt");
  }
  if (date <= now) {
    throw new ValidationError("Expiry must be in the future", "expiresAt");
  }
  return date;
}

/** Links expire one month after creation unless the user says otherwise. */
export function defaultExpiry(now = new Date()) {
  const date = new Date(now);
  date.setMonth(date.getMonth() + 1);
  return date;
}
