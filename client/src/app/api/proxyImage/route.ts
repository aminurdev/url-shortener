import axios from "axios";
import dns from "node:dns/promises";
import net from "node:net";
import { NextResponse } from "next/server";

/**
 * SSRF-hardened image proxy: fetches favicons/logos for dashboard views.
 * Only public http(s) targets are allowed — DNS is resolved first and
 * private/loopback/link-local addresses (incl. cloud metadata) are
 * rejected. Every redirect hop is re-validated.
 */

const MAX_REDIRECTS = 3;
const TIMEOUT_MS = 5000;
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

const PRIVATE_V4_CIDRS: Array<[string, number]> = [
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

function ipv4ToInt(ip: string): number | null {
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

function isPrivateIPv4(ip: string): boolean {
  const address = ipv4ToInt(ip);
  if (address === null) return true;
  return PRIVATE_V4_CIDRS.some(([base, bits]) => {
    const baseInt = ipv4ToInt(base);
    if (baseInt === null) return true;
    const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
    return (address & mask) === (baseInt & mask);
  });
}

function isPrivateAddress(ip: string): boolean {
  const address = ip.trim().toLowerCase();
  if (net.isIPv4(address)) return isPrivateIPv4(address);
  if (net.isIPv6(address)) {
    const mapped = address.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isPrivateIPv4(mapped[1]);
    if (address === "::1" || address === "::") return true;
    if (address.startsWith("fc") || address.startsWith("fd")) return true;
    if (
      address.startsWith("fe8") ||
      address.startsWith("fe9") ||
      address.startsWith("fea") ||
      address.startsWith("feb")
    )
      return true;
    if (address.startsWith("ff")) return true;
    return false;
  }
  return true;
}

function isBlockedHostname(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/\.$/, "");
  if (!host) return true;
  if (host === "localhost" || host.endsWith(".localhost")) return true;
  if (host.endsWith(".local") || host.endsWith(".internal")) return true;
  if (host.endsWith(".lan") || host.endsWith(".home")) return true;
  return false;
}

async function isPublicHttpUrl(rawUrl: string): Promise<boolean> {
  let url: URL;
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
    return false;
  }
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const imageUrl = url.searchParams.get("imageUrl");

  if (!imageUrl) {
    return NextResponse.json(
      { error: "No image URL provided" },
      { status: 400 }
    );
  }

  try {
    let currentUrl = imageUrl;
    let response;

    // Follow redirects manually so every hop is re-validated
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      if (!(await isPublicHttpUrl(currentUrl))) {
        return NextResponse.json(
          { error: "URL not allowed" },
          { status: 400 }
        );
      }

      response = await axios.get(currentUrl, {
        responseType: "arraybuffer",
        timeout: TIMEOUT_MS,
        maxContentLength: MAX_BYTES,
        maxRedirects: 0,
        validateStatus: (status) => status >= 200 && status < 400,
      });

      if ([301, 302, 303, 307, 308].includes(response.status)) {
        const location = response.headers.location;
        if (!location) break;
        currentUrl = new URL(location, currentUrl).href;
        continue;
      }
      break;
    }

    if (!response || response.status < 200 || response.status >= 300) {
      return NextResponse.json(
        { error: "Error fetching image" },
        { status: 502 }
      );
    }

    const contentType = String(response.headers["content-type"] || "");
    if (contentType && !contentType.startsWith("image/")) {
      return NextResponse.json(
        { error: "URL did not return an image" },
        { status: 415 }
      );
    }

    return new NextResponse(response.data, {
      headers: {
        "Content-Type": contentType || "image/jpeg",
        "Cache-Control": "public, max-age=86400",
        // SVGs can hold scripts. They don't run inside <img>, but would on
        // our origin if someone opened this URL directly.
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Error fetching image" },
      { status: 500 }
    );
  }
}
