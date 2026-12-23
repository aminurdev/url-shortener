/**
 * Turns stored click data into the numbers the dashboard shows. Pure
 * functions over plain (lean) link documents.
 */

export const RANGES = { "7d": 7, "30d": 30, "90d": 90 };
export const DEFAULT_RANGE = "30d";

const DAY_MS = 24 * 60 * 60 * 1000;
const RECENT_VISITS = 20;
const BREAKDOWN_LIMIT = 10;

/** Falls back to UTC when the client sends an unknown time zone. */
export function safeTimeZone(timeZone) {
  try {
    new Intl.DateTimeFormat("en-CA", { timeZone });
    return timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

/** Returns a function that formats a date as YYYY-MM-DD in the time zone. */
function dayFormatter(timeZone) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return (date) => formatter.format(date);
}

/** The last `days` calendar days ending today, oldest first. */
function listDays(days, now, toDay) {
  const [year, month, day] = toDay(now).split("-").map(Number);
  const today = Date.UTC(year, month - 1, day);
  return Array.from({ length: days }, (_, i) =>
    new Date(today - (days - 1 - i) * DAY_MS).toISOString().slice(0, 10)
  );
}

/**
 * Normalises a referrer to a bare hostname. Accepts everything that has been
 * stored over time: full URLs, hostnames with encoded dots, and "direct".
 */
export function normalizeReferrer(value) {
  const raw = String(value || "").replace(/%2E/gi, ".").trim();
  if (!raw || raw === "direct") return "direct";
  try {
    const url = new URL(raw.includes("://") ? raw : `https://${raw}`);
    return url.hostname.replace(/^www\./, "") || "direct";
  } catch {
    return "direct";
  }
}

/** Clicks per day for one link, keyed by local calendar day. */
function clicksByDay(link, toDay) {
  const fromVisits = {};
  for (const visit of link.visitHistory || []) {
    if (!visit?.timestamp) continue;
    const day = toDay(new Date(visit.timestamp));
    fromVisits[day] = (fromVisits[day] || 0) + 1;
  }

  // Hourly counters ("YYYY-MM-DDTHH", UTC) keep the full history, while
  // visitHistory is capped for busy links — so use whichever knows more.
  const fromTrends = {};
  for (const [hour, count] of Object.entries(link.clickTrends || {})) {
    const date = new Date(`${hour}:00:00Z`);
    if (Number.isNaN(date.getTime()) || typeof count !== "number") continue;
    const day = toDay(date);
    fromTrends[day] = (fromTrends[day] || 0) + count;
  }

  const result = {};
  for (const day of new Set([...Object.keys(fromVisits), ...Object.keys(fromTrends)])) {
    result[day] = Math.max(fromVisits[day] || 0, fromTrends[day] || 0);
  }
  return result;
}

function topCounts(values) {
  const counts = new Map();
  for (const value of values) {
    const name = value || "unknown";
    counts.set(name, (counts.get(name) || 0) + 1);
  }
  return [...counts]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name))
    .slice(0, BREAKDOWN_LIMIT);
}

/**
 * @param {object[]} links lean URL documents
 * @param {{ range?: string, timeZone?: string, now?: Date }} [options]
 */
export function buildAnalytics(links, options = {}) {
  const now = options.now || new Date();
  const range = Object.hasOwn(RANGES, options.range) ? options.range : DEFAULT_RANGE;
  const days = RANGES[range];
  const toDay = dayFormatter(safeTimeZone(options.timeZone));

  const window = listDays(days * 2, now, toDay);
  const previousDays = new Set(window.slice(0, days));
  const currentDays = window.slice(days);
  const clicks = Object.fromEntries(currentDays.map((day) => [day, 0]));

  let previousClicks = 0;
  const visits = [];

  for (const link of links) {
    for (const [day, count] of Object.entries(clicksByDay(link, toDay))) {
      if (day in clicks) clicks[day] += count;
      else if (previousDays.has(day)) previousClicks += count;
    }
    for (const visit of link.visitHistory || []) {
      if (visit?.timestamp && toDay(new Date(visit.timestamp)) in clicks) {
        visits.push({ visit, link });
      }
    }
  }

  const clicksData = currentDays.map((date) => ({ date, clicks: clicks[date] }));
  const uniqueVisitors = new Set(
    visits.map(({ visit }) =>
      [visit.ipAddress, visit.device, visit.browser, visit.os].join("|")
    )
  ).size;

  return {
    range,
    clicksData,
    periodClicks: clicksData.reduce((sum, item) => sum + item.clicks, 0),
    previousClicks,
    periodUniqueVisitors: uniqueVisitors,
    breakdown: {
      countries: topCounts(visits.map(({ visit }) => visit.location?.country)),
      cities: topCounts(
        visits
          .filter(({ visit }) => visit.location?.city)
          .map(({ visit }) =>
            [visit.location.city, visit.location.country].filter(Boolean).join(", ")
          )
      ),
      isps: topCounts(
        visits
          .filter(({ visit }) => visit.location?.isp)
          .map(({ visit }) => visit.location.isp)
      ),
      devices: topCounts(visits.map(({ visit }) => visit.device)),
      browsers: topCounts(visits.map(({ visit }) => visit.browser)),
      os: topCounts(visits.map(({ visit }) => visit.os)),
      referrers: topCounts(visits.map(({ visit }) => normalizeReferrer(visit.referer))),
    },
    // Visitor IPs stay on the server; the dashboard only needs the location.
    recentVisits: visits
      .sort((a, b) => new Date(b.visit.timestamp) - new Date(a.visit.timestamp))
      .slice(0, RECENT_VISITS)
      .map(({ visit, link }) => ({
        timestamp: visit.timestamp,
        country: visit.location?.country || null,
        region: visit.location?.region || null,
        city: visit.location?.city || null,
        isp: visit.location?.isp || null,
        device: visit.device || "unknown",
        browser: visit.browser || "unknown",
        os: visit.os || null,
        referrer: normalizeReferrer(visit.referer),
        shortId: link.shortId,
        title: link.title || link.redirectURL,
      })),
  };
}
