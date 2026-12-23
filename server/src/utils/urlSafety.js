import dns from "node:dns/promises";
import net from "node:net";
import axios from "axios";

/**
 * Helpers that prevent SSRF: outbound fetches must target public http(s)
 * hosts only. DNS is resolved before the request and private/loopback/
 * link-local addresses are rejected.
 *
 * Note: DNS rebinding between the check and the request is still possible;
 * this closes the direct (IP-literal and obvious internal-hostname) holes
 * which are the realistic threat for this app.
 */

/** Private/reserved IPv4 CIDRs that outbound fetches must never reach. */
const PRIVATE_V4_CIDRS = [
  ["0.0.0.0", 8], // "this network"
  ["10.0.0.0", 8], // private
  ["100.64.0.0", 10], // CGNAT
  ["127.0.0.0", 8], // loopback
  ["169.254.0.0", 16], // link-local (incl. cloud metadata endpoints)
  ["172.16.0.0", 12], // private
  ["192.0.0.0", 24], // IETF protocol assignments
  ["192.0.2.0", 24], // TEST-NET-1
  ["192.168.0.0", 16], // private
  ["198.18.0.0", 15], // benchmarking
  ["224.0.0.0", 4], // multicast
  ["240.0.0.0", 4], // reserved + broadcast
];

function ipv4ToInt(ip) {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  const octets = parts.map(Number);
  if (octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
  return ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
}

function isPrivateIPv4(ip) {
  const address = ipv4ToInt(ip);
  if (address === null) return true; // unparseable -> treat as unsafe
  return PRIVATE_V4_CIDRS.some(([base, bits]) => {
    const baseInt = ipv4ToInt(base);
    const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
    return (address & mask) === (baseInt & mask);
  });
}

/** Returns true when the IP address is private/loopback/reserved. */
export function isPrivateAddress(ip) {
  if (!ip || typeof ip !== "string") return true;
  const address = ip.trim().toLowerCase();

  if (net.isIPv4(address)) return isPrivateIPv4(address);

  if (net.isIPv6(address)) {
    // IPv4-mapped IPv6 (::ffff:127.0.0.1) -> check the embedded IPv4
    const mapped = address.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isPrivateIPv4(mapped[1]);
    if (address === "::1" || address === "::") return true;
    if (address.startsWith("fc") || address.startsWith("fd")) return true; // fc00::/7 ULA
    if (address.startsWith("fe8") || address.startsWith("fe9") ||
        address.startsWith("fea") || address.startsWith("feb")) return true; // fe80::/10 link-local
    if (address.startsWith("ff")) return true; // ff00::/8 multicast
    return false;
  }

  return true; // not an IP literal we understand -> unsafe
}

/** Hostnames that must never be fetched, even before DNS resolution. */
export function isBlockedHostname(hostname) {
  const host = String(hostname || "").trim().toLowerCase().replace(/\.$/, "");
  if (!host) return true;
  if (host === "localhost" || host.endsWith(".localhost")) return true;
  if (host.endsWith(".local") || host.endsWith(".internal")) return true;
  if (host.endsWith(".lan") || host.endsWith(".home")) return true;
  return false;
}

/**
 * Resolves the URL and verifies it targets a public http(s) host.
 * @param {string} rawUrl
 * @returns {Promise<boolean>}
 */
export async function isPublicHttpUrl(rawUrl) {
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    return false;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;

  const hostname = url.hostname.replace(/^\[|\]$/g, "");
  if (isBlockedHostname(hostname)) return false;

  if (net.isIP(hostname)) return !isPrivateAddress(hostname);

  try {
    const results = await dns.lookup(hostname, { all: true });
    if (!results.length) return false;
    return results.every((entry) => !isPrivateAddress(entry.address));
  } catch {
    return false; // DNS failure -> not fetchable anyway
  }
}

/**
 * GET an external URL with SSRF protections, a timeout and a size cap.
 * Follows up to `maxRedirects` redirects, validating every hop.
 *
 * @param {string} rawUrl
 * @param {{ maxRedirects?: number, timeout?: number, maxContentLength?: number, headers?: object }} [options]
 * @returns {Promise<import("axios").AxiosResponse & { finalUrl: string }>}
 */
export async function fetchPublic(rawUrl, options = {}) {
  const {
    maxRedirects = 3,
    timeout = 5000,
    maxContentLength = 2 * 1024 * 1024,
    headers = {},
  } = options;

  let currentUrl = rawUrl;
  for (let hop = 0; hop <= maxRedirects; hop++) {
    if (!(await isPublicHttpUrl(currentUrl))) {
      throw new Error("Blocked: URL targets a non-public address");
    }
    const response = await axios.get(currentUrl, {
      timeout,
      maxContentLength,
      maxRedirects: 0,
      responseType: "text",
      headers,
      validateStatus: (status) => status >= 200 && status < 400,
    });

    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.location;
      if (!location) throw new Error("Redirect response without Location header");
      currentUrl = new URL(location, currentUrl).href;
      continue;
    }
    // Relative assets must resolve against the page we actually landed on
    return Object.assign(response, { finalUrl: currentUrl });
  }
  throw new Error("Blocked: too many redirects");
}
