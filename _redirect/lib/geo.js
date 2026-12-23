const axios = require("axios");
const net = require("node:net");

/**
 * IP geolocation through ip-api.com (https://ip-api.com/docs/api:json).
 *
 * The free endpoint needs no key but is HTTP-only, non-commercial and limited
 * to 45 requests per minute. Its X-Rl / X-Ttl headers say how many requests
 * are left and when the window resets; once X-Rl hits 0 we must stop calling
 * until then or the IP gets banned. Setting IP_API_KEY switches to the pro
 * endpoint (HTTPS, unlimited, commercial use allowed).
 */

const FIELDS = "status,message,countryCode,regionName,city,lat,lon,isp";
const TIMEOUT_MS = 1500; // the visitor is waiting for the redirect
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const CACHE_MAX = 5000;
const DEFAULT_PAUSE_S = 60;

const PRIVATE_IPS = new net.BlockList();
for (const [address, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.168.0.0", 16],
]) {
  PRIVATE_IPS.addSubnet(address, prefix, "ipv4");
}
PRIVATE_IPS.addAddress("::", "ipv6");
PRIVATE_IPS.addAddress("::1", "ipv6");
PRIVATE_IPS.addSubnet("fc00::", 7, "ipv6");
PRIVATE_IPS.addSubnet("fe80::", 10, "ipv6");

/** Unwraps IPv4-mapped IPv6 and returns null for anything not public. */
function toPublicIp(value) {
  const ip = String(value || "").trim().replace(/^::ffff:(?=\d+\.)/i, "");
  const family = net.isIP(ip);
  if (!family) return null;
  return PRIVATE_IPS.check(ip, family === 4 ? "ipv4" : "ipv6") ? null : ip;
}

function createGeoLocator({ apiKey, http = axios, now = Date.now } = {}) {
  const cache = new Map(); // ip -> { location, expires }
  const pending = new Map(); // ip -> Promise, so bursts share one request
  let pausedUntil = 0;

  function remember(ip, location) {
    // Map keeps insertion order, so the first key is the oldest entry
    if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value);
    cache.set(ip, { location, expires: now() + CACHE_TTL_MS });
  }

  function trackLimit(status, headers = {}) {
    const remaining = headers["x-rl"];
    const exhausted = remaining !== undefined && Number(remaining) <= 0;
    if (status !== 429 && !exhausted) return;
    const seconds = Number(headers["x-ttl"]) || DEFAULT_PAUSE_S;
    pausedUntil = now() + seconds * 1000;
  }

  async function lookup(ip) {
    const base = apiKey ? "https://pro.ip-api.com" : "http://ip-api.com";
    try {
      const { status, headers, data } = await http.get(
        `${base}/json/${encodeURIComponent(ip)}`,
        {
          params: { fields: FIELDS, ...(apiKey ? { key: apiKey } : {}) },
          timeout: TIMEOUT_MS,
          validateStatus: (code) => code === 200 || code === 429,
        }
      );
      trackLimit(status, headers);
      if (status === 429) return null;

      const location =
        data.status === "success"
          ? {
              // ISO code, same as the values already stored for older clicks
              country: data.countryCode || null,
              region: data.regionName || null,
              city: data.city || null,
              loc: data.lat != null && data.lon != null ? `${data.lat},${data.lon}` : null,
              isp: data.isp || null,
            }
          : null; // e.g. "reserved range" — remember that it can't be located
      remember(ip, location);
      return location;
    } catch (error) {
      // error.message never contains the URL, so the API key can't leak
      console.error("IP geolocation failed:", error.message);
      return null;
    }
  }

  /**
   * Best-effort lookup. Resolves to null instead of throwing: a redirect must
   * never depend on this call.
   */
  return async function locate(rawIp) {
    const ip = toPublicIp(rawIp);
    if (!ip) return null;

    const cached = cache.get(ip);
    if (cached && cached.expires > now()) return cached.location;
    if (now() < pausedUntil) return null;

    if (!pending.has(ip)) {
      pending.set(ip, lookup(ip).finally(() => pending.delete(ip)));
    }
    return pending.get(ip);
  };
}

module.exports = { createGeoLocator, toPublicIp };
