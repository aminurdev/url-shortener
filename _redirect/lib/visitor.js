/** Everything we derive from a visitor's request headers. */

// Fetchers that build link previews. In-app browsers used by real people
// (FBAN/FBAV, Instagram, LinkedInApp, …) must not match.
const PREVIEW_BOTS =
  /whatsapp|facebookexternalhit|facebot|meta-externalagent|twitterbot|telegrambot|linkedinbot|slackbot|slack-imgproxy|discordbot|skypeuripreview|microsoft teams|viber|line-poker|kakaotalk-scrap|vkshare|pinterestbot|pinterest\/0|redditbot|snap url preview|google-pagerenderer|googlemessages|embedly|iframely|mastodon|bluesky|cardyb|zalo.*bot/i;

// Other automated traffic: gets redirected, but isn't a click.
// (Cubot is a phone brand, not a bot.)
const OTHER_BOTS =
  /(?<!cu)bot\b|crawler|spider|crawling|headlesschrome|lighthouse|pingdom|uptimerobot|curl\/|wget\/|python-requests|axios\/|node-fetch|go-http-client/i;

const isPreviewBot = (userAgent) => PREVIEW_BOTS.test(userAgent || "");
const isBot = (userAgent) =>
  isPreviewBot(userAgent) || OTHER_BOTS.test(userAgent || "");

// Order matters: Chromium-based browsers also claim "Chrome" and "Safari"
const BROWSERS = [
  ["Edge", /\bEdg(e|A|iOS)?\//],
  ["Opera", /\b(OPR|Opera|OPiOS)\//],
  ["Samsung Internet", /SamsungBrowser\//],
  ["UC Browser", /UCBrowser\//],
  ["Firefox", /\b(Firefox|FxiOS)\//],
  ["Chrome", /\b(Chrome|CriOS|Chromium)\//],
  ["Safari", /\bSafari\//],
];

const SYSTEMS = [
  ["iOS", /iPhone|iPad|iPod/],
  ["Android", /Android/],
  ["Windows", /Windows/],
  ["macOS", /Macintosh|Mac OS X/],
  ["ChromeOS", /CrOS/],
  ["Linux", /Linux/],
];

const firstMatch = (table, userAgent) =>
  table.find(([, pattern]) => pattern.test(userAgent))?.[0] || "Other";

const getBrowser = (userAgent = "") => firstMatch(BROWSERS, userAgent);
const getOs = (userAgent = "") => firstMatch(SYSTEMS, userAgent);

/** Referring hostname, or "direct" when there is none. */
function getReferrer(referer) {
  try {
    return new URL(referer).hostname.replace(/^www\./, "") || "direct";
  } catch {
    return "direct";
  }
}

/** x-forwarded-for can hold a chain; the first entry is the client. */
function getClientIp(req) {
  const raw =
    req.headers["cf-connecting-ip"] ||
    req.headers["x-real-ip"] ||
    req.headers["x-forwarded-for"] ||
    req.socket.remoteAddress ||
    "";
  return String(raw).split(",")[0].trim();
}

/**
 * MongoDB reads dots in update paths as nesting, which used to turn
 * "google.com" into { google: { com: 1 } } and break the whole counter map.
 */
const toStatKey = (value) => String(value).replace(/\./g, "%2E").replace(/^\$/, "%24");

module.exports = {
  getBrowser,
  getClientIp,
  getOs,
  getReferrer,
  isBot,
  isPreviewBot,
  toStatKey,
};
