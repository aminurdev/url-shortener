import test from "node:test";
import assert from "node:assert/strict";
import {
  ValidationError,
  defaultExpiry,
  parseAlias,
  parseDestination,
  parseExpiry,
  parseTags,
  parseText,
} from "../src/utils/links.js";
import { safeNextPath } from "../src/utils/nextPath.js";

const BASE = "https://sho.rt";

test("parseAlias accepts valid aliases and trims them", () => {
  assert.equal(parseAlias(" summer-sale_24 "), "summer-sale_24");
});

test("parseAlias rejects bad length, characters and reserved words", () => {
  for (const alias of ["ab", "a".repeat(31), "a b c", "a/b/c", "naïve", "analytics", "ICONS"]) {
    assert.throws(() => parseAlias(alias), ValidationError, alias);
  }
});

test("parseDestination normalises valid URLs", () => {
  assert.equal(parseDestination("example.com", BASE), "http://example.com/");
  assert.equal(
    parseDestination("https://example.com:8443/a?b=1#c", BASE),
    "https://example.com:8443/a?b=1#c"
  );
});

test("parseDestination rejects malformed, scheme-smuggled and looping URLs", () => {
  for (const link of [
    "",
    "not a url",
    "localhost",
    "javascript:alert(1)",
    "mailto:me@example.com",
    "https://user:pass@example.com",
    "https://sho.rt/abc",
  ]) {
    assert.throws(() => parseDestination(link, BASE), ValidationError, link);
  }
});

test("parseText trims, empties to null and enforces the limit", () => {
  assert.equal(parseText("  hi ", 5, "title"), "hi");
  assert.equal(parseText("   ", 5, "title"), null);
  assert.equal(parseText(undefined, 5, "title"), null);
  assert.throws(() => parseText("toolong", 5, "title"), { field: "title" });
});

test("parseTags normalises and limits tags", () => {
  assert.deepEqual(parseTags([" Promo", "promo", "", "2026"]), ["promo", "2026"]);
  assert.deepEqual(parseTags(undefined), []);
  assert.throws(() => parseTags(["a", "b", "c", "d", "e", "f"]), ValidationError);
  assert.throws(() => parseTags(["x".repeat(25)]), ValidationError);
});

test("parseExpiry distinguishes omitted, never and dates", () => {
  const now = new Date("2026-01-01T00:00:00Z");
  assert.equal(parseExpiry(undefined, now), undefined);
  assert.equal(parseExpiry(null, now), null);
  assert.equal(
    parseExpiry("2026-02-01T00:00:00Z", now).toISOString(),
    "2026-02-01T00:00:00.000Z"
  );
  assert.throws(() => parseExpiry("2025-12-31T00:00:00Z", now), ValidationError);
  assert.throws(() => parseExpiry("soon", now), ValidationError);
});

test("defaultExpiry is one month out", () => {
  assert.equal(
    defaultExpiry(new Date("2026-01-10T00:00:00Z")).toISOString().slice(0, 10),
    "2026-02-10"
  );
});

test("safeNextPath only allows same-site paths", () => {
  assert.equal(safeNextPath("/dashboard/links?x=1"), "/dashboard/links?x=1");
  for (const path of ["//evil.com", "/\\evil.com", "https://evil.com", "", undefined]) {
    assert.equal(safeNextPath(path), "/dashboard");
  }
});
