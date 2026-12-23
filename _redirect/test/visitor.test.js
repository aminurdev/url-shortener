const test = require("node:test");
const assert = require("node:assert/strict");
const { getBrowser, getOs, getReferrer, isBot, isPreviewBot, toStatKey } = require("../lib/visitor");

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)";

test("recognises link-preview crawlers", () => {
  for (const userAgent of [
    "WhatsApp/2.23.20.0 A",
    "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
    "TelegramBot (like TwitterBot)",
    "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)",
    "Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)",
    "LinkedInBot/1.0 (compatible; Mozilla/5.0)",
    // iMessage
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_11_1) AppleWebKit/601.2.4 (KHTML, like Gecko) Version/9.0.1 Safari/601.2.4 facebookexternalhit/1.1 Facebot Twitterbot/1.0",
  ]) {
    assert.ok(isPreviewBot(userAgent), userAgent);
  }
});

test("treats people as people, including in-app browsers", () => {
  for (const userAgent of [
    CHROME,
    `${IPHONE} Mobile/15E148 [FBAN/FBIOS;FBAV/468.0.0.41.105;FBDV/iPhone14,5]`,
    `${IPHONE} Mobile/21F90 Instagram 334.0.4.32.98`,
    `${IPHONE} Mobile/15E148 Twitter for iPhone/10.45`,
    "Mozilla/5.0 (Linux; Android 11; CUBOT KING KONG 5) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36",
    undefined,
  ]) {
    assert.ok(!isBot(userAgent), userAgent);
  }
});

test("search crawlers and scripts aren't clicks or preview crawlers", () => {
  for (const userAgent of ["Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", "curl/8.4.0"]) {
    assert.ok(isBot(userAgent) && !isPreviewBot(userAgent), userAgent);
  }
});

test("detects browser and operating system", () => {
  assert.equal(getBrowser(CHROME), "Chrome");
  assert.equal(getBrowser(`${CHROME} Edg/126.0.0.0`), "Edge");
  assert.equal(getBrowser(`${CHROME} OPR/112.0.0.0`), "Opera");
  assert.equal(getBrowser(`${IPHONE} CriOS/126.0 Mobile/15E148 Safari/604.1`), "Chrome");
  assert.equal(getBrowser(`${IPHONE} Version/17.5 Mobile/15E148 Safari/604.1`), "Safari");
  assert.equal(getOs(CHROME), "Windows");
  assert.equal(getOs(IPHONE), "iOS");
  assert.equal(getOs("Mozilla/5.0 (Linux; Android 14; Pixel 8)"), "Android");
});

test("referrers become hostnames and safe counter keys", () => {
  assert.equal(getReferrer("https://www.google.com/search?q=x"), "google.com");
  assert.equal(getReferrer(undefined), "direct");
  assert.equal(getReferrer("garbage"), "direct");
  assert.equal(toStatKey("news.google.com"), "news%2Egoogle%2Ecom");
});
