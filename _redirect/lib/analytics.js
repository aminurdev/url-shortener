/**
 * Click analytics parsing & Mongo-safe key utilities.
 */

/**
 * MongoDB rejects or splits `.` and leading `$` inside `$inc` dot-paths.
 * Encode dots as `__dot__` and `$` as `__dollar__` when storing map keys,
 * and decode them back when presenting analytics.
 */
function encodeMapKey(rawKey, fallback = "unknown") {
  const str = String(rawKey || "").trim();
  if (!str) return fallback;
  return str.replace(/\./g, "__dot__").replace(/\$/g, "__dollar__").slice(0, 120);
}

function decodeMapKey(encodedKey) {
  return String(encodedKey || "")
    .replace(/__dot__/g, ".")
    .replace(/__dollar__/g, "$");
}

function parseBrowser(userAgent = "") {
  const ua = String(userAgent || "");
  if (!ua) return "Other";
  if (/edg(?:e|a|ios)?\//i.test(ua)) return "Edge";
  if (/opr\/|opera/i.test(ua)) return "Opera";
  if (/samsungbrowser\//i.test(ua)) return "Samsung Internet";
  if (/firefox\/|fxios\//i.test(ua)) return "Firefox";
  if (/chrome\/|crios\//i.test(ua)) return "Chrome";
  if (/safari\//i.test(ua)) return "Safari";
  return "Other";
}

function parseOS(userAgent = "") {
  const ua = String(userAgent || "");
  if (!ua) return "Other";
  if (/iphone|ipad|ipod/i.test(ua)) return "iOS";
  if (/android/i.test(ua)) return "Android";
  if (/windows/i.test(ua)) return "Windows";
  if (/cros/i.test(ua)) return "ChromeOS";
  if (/macintosh|mac os x/i.test(ua)) return "macOS";
  if (/linux/i.test(ua)) return "Linux";
  return "Other";
}

function parseDevice(userAgent = "", fallback = "unknown") {
  const ua = String(userAgent || "");
  if (/ipad|tablet|playbook|silk/i.test(ua)) return "tablet";
  if (/mobi|iphone|ipod|android.*mobile/i.test(ua)) return "mobile";
  if (fallback && fallback !== "unknown") {
    if (fallback === "phone") return "mobile";
    return String(fallback).toLowerCase();
  }
  if (/windows|macintosh|linux|cros/i.test(ua)) return "desktop";
  return "unknown";
}

function normalizeReferer(refererHeader = "") {
  if (!refererHeader || typeof refererHeader !== "string") return "direct";
  const trimmed = refererHeader.trim();
  if (!trimmed || trimmed.toLowerCase() === "direct") return "direct";

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    if (!host) return "direct";

    // Group common social redirectors into recognizable sources
    if (host === "t.co" || host.endsWith("twitter.com") || host === "x.com") {
      return "x.com";
    }
    if (host === "l.facebook.com" || host === "lm.facebook.com" || host.endsWith("facebook.com")) {
      return "facebook.com";
    }
    if (host === "l.instagram.com" || host.endsWith("instagram.com")) {
      return "instagram.com";
    }
    if (host === "lnkd.in" || host.endsWith("linkedin.com")) {
      return "linkedin.com";
    }
    if (host.endsWith("whatsapp.com")) {
      return "whatsapp.com";
    }
    if (host.endsWith("google.com") || host.startsWith("google.")) {
      return "google.com";
    }
    return host;
  } catch {
    return "direct";
  }
}

module.exports = {
  encodeMapKey,
  decodeMapKey,
  parseBrowser,
  parseOS,
  parseDevice,
  normalizeReferer,
};
