import test from "node:test";
import assert from "node:assert/strict";
import { buildAnalytics, normalizeReferrer } from "../src/utils/analytics.js";

const now = new Date("2026-03-10T12:00:00Z");
const visit = (timestamp, extra = {}) => ({
  timestamp: new Date(timestamp),
  ipAddress: "203.0.113.7",
  device: "desktop",
  browser: "Chrome",
  os: "Windows",
  referer: "direct",
  location: { country: "BD", city: "Dhaka", region: "Dhaka Division" },
  ...extra,
});
const link = (visitHistory, extra = {}) => ({ shortId: "abc", title: "Link", visitHistory, ...extra });

test("counts clicks per day and compares with the previous period", () => {
  const result = buildAnalytics(
    [
      link([visit("2026-03-10T01:00:00Z"), visit("2026-03-09T01:00:00Z")]),
      link([visit("2026-03-10T02:00:00Z"), visit("2026-03-01T01:00:00Z")]),
      link([visit("2025-01-01T01:00:00Z")]), // outside both periods
    ],
    { range: "7d", now }
  );
  assert.equal(result.clicksData.length, 7);
  assert.deepEqual(result.clicksData.at(-1), { date: "2026-03-10", clicks: 2 });
  assert.deepEqual(result.clicksData[0], { date: "2026-03-04", clicks: 0 });
  assert.equal(result.periodClicks, 3);
  assert.equal(result.previousClicks, 1);
});

test("groups days in the viewer's time zone", () => {
  // 20:00 UTC on the 9th is already the 10th in Dhaka (UTC+6)
  const links = [link([visit("2026-03-09T20:00:00Z")])];
  const inDhaka = buildAnalytics(links, { range: "7d", timeZone: "Asia/Dhaka", now });
  const inUtc = buildAnalytics(links, { range: "7d", now });
  assert.equal(inDhaka.clicksData.at(-1).clicks, 1);
  assert.equal(inUtc.clicksData.at(-1).clicks, 0);
  assert.equal(inUtc.clicksData.at(-2).clicks, 1);
});

test("uses hourly counters when visit history was capped", () => {
  const { periodClicks } = buildAnalytics(
    [link([visit("2026-03-10T01:00:00Z")], { clickTrends: { "2026-03-10T01": 40 } })],
    { range: "7d", now }
  );
  assert.equal(periodClicks, 40);
});

test("breaks down visits and never exposes IP addresses", () => {
  const result = buildAnalytics(
    [
      link([
        visit("2026-03-10T01:00:00Z", { referer: "https://www.google.com/search?q=x" }),
        visit("2026-03-10T02:00:00Z", { referer: "https://google.com/" }),
        visit("2026-03-10T03:00:00Z", { browser: "Edge", location: {}, ipAddress: "203.0.113.8" }),
      ]),
    ],
    { range: "7d", now }
  );
  assert.deepEqual(result.breakdown.referrers, [
    { name: "google.com", value: 2 },
    { name: "direct", value: 1 },
  ]);
  assert.deepEqual(result.breakdown.countries, [
    { name: "BD", value: 2 },
    { name: "unknown", value: 1 },
  ]);
  assert.deepEqual(result.breakdown.cities, [{ name: "Dhaka, BD", value: 2 }]);
  assert.equal(result.periodUniqueVisitors, 2);
  assert.equal(result.recentVisits[0].browser, "Edge");
  assert.ok(!JSON.stringify(result).includes("203.0.113"));
});

test("falls back to defaults for unknown range and time zone", () => {
  const result = buildAnalytics([], { range: "toString", timeZone: "Mars/Base", now });
  assert.equal(result.range, "30d");
  assert.equal(result.clicksData.length, 30);
});

test("normalizeReferrer handles every stored format", () => {
  assert.equal(normalizeReferrer("https://www.facebook.com/x"), "facebook.com");
  assert.equal(normalizeReferrer("l%2Einstagram%2Ecom"), "l.instagram.com");
  assert.equal(normalizeReferrer("android-app://com.whatsapp/"), "com.whatsapp");
  assert.equal(normalizeReferrer("direct"), "direct");
  assert.equal(normalizeReferrer(undefined), "direct");
});
