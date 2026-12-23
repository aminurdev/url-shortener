import test from "node:test";
import assert from "node:assert/strict";
import { ensureHttp } from "../src/utils/ensureHttp.js";

test("ensureHttp leaves http URLs untouched", () => {
  assert.equal(ensureHttp("http://example.com"), "http://example.com");
});

test("ensureHttp leaves https URLs untouched", () => {
  assert.equal(ensureHttp("https://example.com/a?b=1"), "https://example.com/a?b=1");
});

test("ensureHttp prepends http:// when protocol is missing", () => {
  assert.equal(ensureHttp("example.com"), "http://example.com");
  assert.equal(ensureHttp("example.com/path"), "http://example.com/path");
});
