import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeEmail,
  isValidEmail,
  validatePasswordStrength,
  generateSecureToken,
  hashToken,
  sanitizeUser,
} from "../src/utils/password.js";
import {
  validateImageInput,
  validateCustomAlias,
  normalizeTags,
  mapToPlainObject,
  maskIpAddress,
} from "../src/utils/iconValidator.js";

test("password strength enforces length, upper, lower, and digit", () => {
  assert.equal(validatePasswordStrength("short1A").valid, false);
  assert.equal(validatePasswordStrength("alllowercase1").valid, false);
  assert.equal(validatePasswordStrength("ALLUPPERCASE1").valid, false);
  assert.equal(validatePasswordStrength("NoNumbersHere").valid, false);
  assert.equal(validatePasswordStrength("StrongPass1").valid, true);
});

test("generateSecureToken returns deterministic SHA-256 hash", () => {
  const { rawToken, tokenHash } = generateSecureToken();
  assert.equal(rawToken.length, 64);
  assert.equal(tokenHash, hashToken(rawToken));
  assert.notEqual(rawToken, tokenHash);
});

test("email normalization and validation", () => {
  assert.equal(normalizeEmail("  User@Example.COM "), "user@example.com");
  assert.equal(isValidEmail("user@example.com"), true);
  assert.equal(isValidEmail("not-an-email"), false);
});

test("sanitizeUser hides password hash and exposes hasPassword flag", () => {
  const clean = sanitizeUser({
    _id: "123",
    name: "Jane",
    email: "jane@example.com",
    password: "$2a$12$hashedvalue",
    provider: "local",
    isEmailVerified: true,
  });
  assert.equal(clean.hasPassword, true);
  assert.equal("password" in clean, false);
});

test("validateCustomAlias rejects invalid characters and reserved routes", () => {
  assert.equal(validateCustomAlias("").valid, true);
  assert.equal(validateCustomAlias("ab").valid, false);
  assert.equal(validateCustomAlias("bad alias!").valid, false);
  assert.equal(validateCustomAlias("health").valid, false);
  assert.equal(validateCustomAlias("preview-image").valid, false);
  assert.equal(validateCustomAlias("summer-launch_26").valid, true);
});

test("validateImageInput accepts PNG data URI and rejects SVG/HTML/private URLs", async () => {
  const pngResult = await validateImageInput("data:image/png;base64,aGVsbG8=");
  assert.equal(pngResult.valid, true);

  const svgResult = await validateImageInput(
    "data:image/svg+xml;base64,PHN2Zz48L3N2Zz4="
  );
  assert.equal(svgResult.valid, false);

  const privateUrlResult = await validateImageInput(
    "http://127.0.0.1/icon.png"
  );
  assert.equal(privateUrlResult.valid, false);

  const emptyResult = await validateImageInput("");
  assert.equal(emptyResult.valid, true);
  assert.equal(emptyResult.value, null);
});

test("normalizeTags deduplicates and trims string and object tags", () => {
  const tags = normalizeTags([
    "Marketing",
    { id: 1, text: " marketing " },
    { id: 2, text: "Launch 2026" },
    "",
  ]);
  assert.deepEqual(tags, ["Marketing", "Launch 2026"]);
});

test("mapToPlainObject handles Mongoose Map instances and decodes keys", () => {
  const mongooseLikeMap = new Map([
    ["google__dot__com", 5],
    ["whatsapp__dot__com", 3],
    ["zero", 0],
  ]);
  assert.deepEqual(mapToPlainObject(mongooseLikeMap, true), {
    "google.com": 5,
    "whatsapp.com": 3,
  });
});

test("maskIpAddress masks the last segment of IPv4 and IPv6 addresses", () => {
  assert.equal(maskIpAddress("203.0.113.42"), "203.0.113.xxx");
  assert.equal(maskIpAddress("2606:4700:4700::1111"), "2606:4700:4700:xxxx");
});
