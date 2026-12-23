const axios = require("axios");
const net = require("node:net");
require("dotenv").config();

/**
 * Geolocation client powered by ip-api.com JSON API.
 * Docs: https://ip-api.com/docs/api:json
 *
 * - Free tier uses HTTP (`http://ip-api.com/json/{query}`), 45 req/min.
 * - Optional Pro tier (`IP_API_KEY`) uses HTTPS (`https://pro.ip-api.com/json/{query}?key=...`).
 * - Respects `X-Rl` and `X-Ttl` rate-limit headers to avoid 429s and IP bans.
 * - Caches lookups in memory with a TTL to cut redundant API calls and speed up redirects.
 * - Never throws: always returns null on failure so redirects remain rock-solid.
 */

const IP_API_FIELDS = [
  "status",
  "message",
  "country",
  "countryCode",
  "region",
  "regionName",
  "city",
  "zip",
  "lat",
  "lon",
  "timezone",
  "isp",
  "org",
  "as",
  "mobile",
  "proxy",
  "hosting",
  "query",
].join(",");

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
const CACHE_MAX_ENTRIES = 2000;
const REQUEST_TIMEOUT_MS = 2000;

const PRIVATE_V4_CIDRS = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
];

const geoCache = new Map();
let rateLimitResetAt = 0;

function ipv4ToInt(ip) {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  const octets = parts.map(Number);
  if (octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
  return (
    ((octets[0] << 24) |
      (octets[1] << 16) |
      (octets[2] << 8) |
      octets[3]) >>>
    0
  );
}

function isPrivateIPv4(ip) {
  const address = ipv4ToInt(ip);
  if (address === null) return true;
  return PRIVATE_V4_CIDRS.some(([base, bits]) => {
    const baseInt = ipv4ToInt(base);
    const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
    return (address & mask) === (baseInt & mask);
  });
}

/**
 * Normalizes a raw IP header/socket value into a clean IPv4 or IPv6 literal.
 */
function normalizeIp(rawIp) {
  if (!rawIp || typeof rawIp !== "string") return "";
  let ip = rawIp.split(",")[0].trim();

  // Strip surrounding brackets on IPv6 (e.g. "[2001:db8::1]:443")
  if (ip.startsWith("[")) {
    const closeIdx = ip.indexOf("]");
    if (closeIdx !== -1) {
      ip = ip.slice(1, closeIdx);
    }
  } else if (/^\d+\.\d+\.\d+\.\d+:\d+$/.test(ip)) {
    // Strip port from IPv4:port
    ip = ip.split(":")[0];
  }

  // Unwrap IPv4-mapped IPv6 addresses (e.g. "::ffff:8.8.8.8" -> "8.8.8.8")
  const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  if (mapped) {
    ip = mapped[1];
  }

  return ip.trim();
}

/**
 * Returns true when an IP is empty, unparseable, loopback, private, or reserved.
 */
function isPrivateOrLocalIp(rawIp) {
  const ip = normalizeIp(rawIp).toLowerCase();
  if (!ip || ip === "localhost") return true;

  if (net.isIPv4(ip)) {
    return isPrivateIPv4(ip);
  }

  if (net.isIPv6(ip)) {
    if (ip === "::1" || ip === "::") return true;
    if (ip.startsWith("fc") || ip.startsWith("fd")) return true; // ULA fc00::/7
    if (
      ip.startsWith("fe8") ||
      ip.startsWith("fe9") ||
      ip.startsWith("fea") ||
      ip.startsWith("feb")
    ) {
      return true; // Link-local fe80::/10
    }
    if (ip.startsWith("ff")) return true; // Multicast ff00::/8
    return false;
  }

  return true;
}

function getCachedLocation(ip) {
  const entry = geoCache.get(ip);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    geoCache.delete(ip);
    return undefined;
  }
  return entry.value;
}

function setCachedLocation(ip, value) {
  if (geoCache.size >= CACHE_MAX_ENTRIES) {
    const oldestKey = geoCache.keys().next().value;
    if (oldestKey !== undefined) geoCache.delete(oldestKey);
  }
  geoCache.set(ip, {
    value,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

function buildIpApiUrl(ip, proKey = process.env.IP_API_KEY) {
  const encodedIp = encodeURIComponent(ip);
  if (proKey && String(proKey).trim()) {
    return `https://pro.ip-api.com/json/${encodedIp}?key=${encodeURIComponent(
      String(proKey).trim()
    )}&fields=${IP_API_FIELDS}`;
  }
  return `http://ip-api.com/json/${encodedIp}?fields=${IP_API_FIELDS}`;
}

function updateRateLimitFromHeaders(headers = {}) {
  const remainingRaw = headers["x-rl"] ?? headers["X-Rl"];
  const ttlRaw = headers["x-ttl"] ?? headers["X-Ttl"];

  const remaining =
    remainingRaw !== undefined ? Number.parseInt(String(remainingRaw), 10) : NaN;
  const ttl =
    ttlRaw !== undefined ? Number.parseInt(String(ttlRaw), 10) : NaN;

  if (!Number.isNaN(remaining) && remaining <= 0) {
    const waitSeconds = !Number.isNaN(ttl) && ttl > 0 ? ttl : 60;
    rateLimitResetAt = Date.now() + waitSeconds * 1000;
  }
}

/**
 * Fetches rich geolocation details for a public IP address via ip-api.com.
 *
 * @param {string} rawIp
 * @param {{ httpClient?: typeof axios, proKey?: string }} [options]
 * @returns {Promise<object|null>}
 */
async function getLocationFromIP(rawIp, options = {}) {
  const ip = normalizeIp(rawIp);
  if (!ip || isPrivateOrLocalIp(ip)) {
    return null;
  }

  const cached = getCachedLocation(ip);
  if (cached !== undefined) {
    return cached;
  }

  // Respect ip-api.com rate-limit cooldown window so we never trigger a ban.
  if (Date.now() < rateLimitResetAt) {
    return null;
  }

  const httpClient = options.httpClient || axios;
  const endpoint = buildIpApiUrl(ip, options.proKey);

  try {
    const response = await httpClient.get(endpoint, {
      timeout: REQUEST_TIMEOUT_MS,
      validateStatus: (status) => status >= 200 && status < 500,
    });

    updateRateLimitFromHeaders(response.headers);

    if (response.status === 429) {
      if (Date.now() >= rateLimitResetAt) {
        rateLimitResetAt = Date.now() + 60 * 1000;
      }
      console.warn("ip-api.com rate limit reached (HTTP 429); backing off.");
      return null;
    }

    if (response.status !== 200 || !response.data) {
      return null;
    }

    const data = response.data;
    if (data.status !== "success") {
      if (data.message) {
        console.warn(`ip-api.com lookup failed for ${ip}: ${data.message}`);
      }
      // Cache failed lookups briefly only for private/reserved queries
      if (
        data.message === "private range" ||
        data.message === "reserved range"
      ) {
        setCachedLocation(ip, null);
      }
      return null;
    }

    const lat = typeof data.lat === "number" ? data.lat : null;
    const lon = typeof data.lon === "number" ? data.lon : null;

    const location = {
      city: data.city || null,
      region: data.regionName || data.region || null,
      regionCode: data.region || null,
      country: data.country || null,
      countryCode: data.countryCode || null,
      zip: data.zip || null,
      lat,
      lon,
      loc: lat !== null && lon !== null ? `${lat},${lon}` : null,
      timezone: data.timezone || null,
      isp: data.isp || null,
      org: data.org || null,
      as: data.as || null,
      mobile: Boolean(data.mobile),
      proxy: Boolean(data.proxy),
      hosting: Boolean(data.hosting),
      query: data.query || ip,
    };

    setCachedLocation(ip, location);
    return location;
  } catch (error) {
    console.error("Error fetching IP location from ip-api.com:", error.message);
    return null;
  }
}

function clearGeoCache() {
  geoCache.clear();
  rateLimitResetAt = 0;
}

function getRateLimitResetAt() {
  return rateLimitResetAt;
}

getLocationFromIP.normalizeIp = normalizeIp;
getLocationFromIP.isPrivateOrLocalIp = isPrivateOrLocalIp;
getLocationFromIP.buildIpApiUrl = buildIpApiUrl;
getLocationFromIP.clearGeoCache = clearGeoCache;
getLocationFromIP.getRateLimitResetAt = getRateLimitResetAt;
getLocationFromIP.IP_API_FIELDS = IP_API_FIELDS;

module.exports = getLocationFromIP;
