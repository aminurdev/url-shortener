import * as cheerio from "cheerio";
import { fetchPublic } from "./urlSafety.js";

const EMPTY = { title: null, description: null, image: null, favicon: null };

/** Resolves a possibly relative asset URL; only http(s) results are kept. */
function resolveAsset(value, pageUrl) {
  if (!value) return null;
  try {
    const url = new URL(value.trim(), pageUrl);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

/** Extracts title, description, share image and favicon from page HTML. */
export function extractMetadata(html, pageUrl) {
  const $ = cheerio.load(html);
  const meta = (...names) => {
    for (const name of names) {
      const value = $(`meta[property='${name}'], meta[name='${name}']`)
        .first()
        .attr("content")
        ?.trim();
      if (value) return value;
    }
    return null;
  };

  return {
    // `head > title`: inline SVGs also contain <title> elements
    title: $("head > title").first().text().trim() || meta("og:title", "twitter:title"),
    description: meta("og:description", "twitter:description", "description"),
    image: resolveAsset(meta("og:image", "og:image:url", "twitter:image"), pageUrl),
    favicon: resolveAsset(
      $("link[rel='icon'], link[rel='shortcut icon']").first().attr("href") ||
        $("link[rel='apple-touch-icon']").first().attr("href") ||
        "/favicon.ico",
      pageUrl
    ),
  };
}

/**
 * Best-effort metadata for a destination page. Never throws: a page that is
 * slow, private or not HTML simply yields empty metadata.
 */
export async function getMetadata(url) {
  try {
    // SSRF guard, timeout and size cap live in fetchPublic
    const { data, headers, finalUrl } = await fetchPublic(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; ShortenBot/1.0)" },
    });
    const contentType = String(headers["content-type"] || "");
    if (contentType && !contentType.includes("text/html")) return { ...EMPTY };
    return extractMetadata(data, finalUrl);
  } catch (error) {
    console.warn(`Could not read metadata for ${url}: ${error.message}`);
    return { ...EMPTY };
  }
}
