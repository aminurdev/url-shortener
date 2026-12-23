const test = require("node:test");
const assert = require("node:assert/strict");
const {
  isLinkPreviewBot,
  resolvePreviewImageUrl,
  buildPreviewHtml,
  parseDataUriImage,
} = require("../lib/preview");
const {
  parseBrowser,
  parseOS,
  parseDevice,
  normalizeReferer,
  encodeMapKey,
  decodeMapKey,
} = require("../lib/analytics");

test("isLinkPreviewBot detects WhatsApp and major chat crawlers, not normal browsers", () => {
  assert.equal(isLinkPreviewBot("WhatsApp/2.23.20.0 A"), true);
  assert.equal(isLinkPreviewBot("facebookexternalhit/1.1"), true);
  assert.equal(isLinkPreviewBot("TelegramBot (like TwitterBot)"), true);
  assert.equal(isLinkPreviewBot("Slackbot-LinkExpanding 1.0"), true);
  assert.equal(isLinkPreviewBot("Mozilla/5.0 (compatible; Discordbot/2.0)"), true);
  assert.equal(isLinkPreviewBot("Twitterbot/1.0"), true);
  assert.equal(
    isLinkPreviewBot(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36"
    ),
    false
  );
});

test("resolvePreviewImageUrl maps data URIs to public /preview-image endpoint", () => {
  const entry = {
    shortId: "launch26",
    customIcon: "data:image/png;base64,iVBORw0KGgo=",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
  const url = resolvePreviewImageUrl(entry, "https://sho.rt");
  assert.match(url, /^https:\/\/sho\.rt\/preview-image\/launch26\?v=\d+$/);

  const externalEntry = {
    shortId: "ext",
    customIcon: "https://cdn.example.com/icon.png",
  };
  assert.equal(
    resolvePreviewImageUrl(externalEntry, "https://sho.rt"),
    "https://cdn.example.com/icon.png"
  );
});

test("parseDataUriImage validates and decodes base64 images", () => {
  const valid = parseDataUriImage("data:image/png;base64,aGVsbG8=");
  assert.ok(valid);
  assert.equal(valid.mimeType, "image/png");
  assert.equal(valid.buffer.toString("utf8"), "hello");

  assert.equal(parseDataUriImage("data:text/html;base64,PHNjcmlwdD4="), null);
  assert.equal(parseDataUriImage("https://example.com/a.png"), null);
});

test("buildPreviewHtml escapes HTML and embeds OG + Twitter tags", () => {
  const html = buildPreviewHtml(
    {
      shortId: "promo",
      shortURL: "https://sho.rt/promo",
      redirectURL: "https://example.com/deal",
      title: 'Summer <Sale> "50% Off"',
      description: "Grab the deal & save big",
      customIcon: "data:image/png;base64,aGVsbG8=",
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
    "https://sho.rt",
    { isPreviewInspection: true }
  );

  assert.ok(html.includes("Summer &lt;Sale&gt; &quot;50% Off&quot;"));
  assert.ok(html.includes('property="og:title"'));
  assert.ok(html.includes('property="og:image" content="https://sho.rt/preview-image/promo?v='));
  assert.ok(html.includes('name="twitter:image"'));
  assert.ok(!html.includes("<Sale>"));
  assert.ok(!html.includes("window.location.replace"));
});

test("analytics helpers accurately classify browser, OS, device, referer, and map keys", () => {
  const edgeUa =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36 Edg/124.0.0.0";
  assert.equal(parseBrowser(edgeUa), "Edge");
  assert.equal(parseOS(edgeUa), "Windows");
  assert.equal(parseDevice(edgeUa, "desktop"), "desktop");

  const iphoneUa =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1";
  assert.equal(parseBrowser(iphoneUa), "Safari");
  assert.equal(parseOS(iphoneUa), "iOS");
  assert.equal(parseDevice(iphoneUa), "mobile");

  assert.equal(normalizeReferer("https://l.facebook.com/l.php?u=123"), "facebook.com");
  assert.equal(normalizeReferer("https://t.co/abc"), "x.com");
  assert.equal(normalizeReferer(""), "direct");

  const encoded = encodeMapKey("google.com");
  assert.ok(!encoded.includes("."));
  assert.equal(decodeMapKey(encoded), "google.com");
});
