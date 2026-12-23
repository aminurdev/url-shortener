const LOCALE = "en";

const compact = new Intl.NumberFormat(LOCALE, {
  notation: "compact",
  maximumFractionDigits: 1,
});
const plain = new Intl.NumberFormat(LOCALE);
const dateFormat = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "short",
  year: "numeric",
});
const relative = new Intl.RelativeTimeFormat(LOCALE, { numeric: "auto" });
const regions = new Intl.DisplayNames(LOCALE, { type: "region" });

/** 1,234 up to 9,999, then 12.3K. */
export const formatNumber = (value: number) =>
  Math.abs(value) >= 10_000 ? compact.format(value) : plain.format(value);

export const plural = (count: number, noun: string) =>
  `${formatNumber(count)} ${noun}${count === 1 ? "" : "s"}`;

export const formatDate = (value: string | Date) =>
  dateFormat.format(new Date(value));

/** "Dec 23" for a YYYY-MM-DD calendar day (no time zone shift). */
export const formatDay = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString(LOCALE, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

/** "in 3 days", "2 hours ago". */
export function formatRelative(value: string | Date): string {
  const seconds = (new Date(value).getTime() - Date.now()) / 1000;
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31_536_000],
    ["month", 2_592_000],
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
  ];
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) {
      return relative.format(Math.round(seconds / size), unit);
    }
  }
  return "just now";
}

/** URL without the parts people don't read: scheme, www and trailing slash. */
export const displayUrl = (url: string) =>
  url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** Full name for an ISO country code; other values pass through. */
export function countryName(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return code === "unknown" ? "Unknown" : code;
  try {
    return regions.of(code) || code;
  } catch {
    return code;
  }
}

/** Text for the heading of a link that may have no title. */
export const linkTitle = (link: { title: string | null; redirectURL: string }) =>
  link.title || displayUrl(link.redirectURL);

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
