import test from "node:test";
import assert from "node:assert/strict";
import { parseImageDataUrl } from "../src/utils/image.js";
import { ValidationError } from "../src/utils/links.js";

const options = { maxBytes: 1024, field: "icon" };
const toDataUrl = (type, data) => `data:${type};base64,${data.toString("base64")}`;

const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  Buffer.from([0, 0, 0, 13]),
  Buffer.from("IHDR"),
  Buffer.from([0, 0, 2, 0, 0, 0, 1, 0]), // 512 x 256
]);
const jpeg = Buffer.from([
  0xff, 0xd8, // SOI
  0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, // APP0, skipped
  0xff, 0xc0, 0x00, 0x0b, 0x08, 0x01, 0x00, 0x02, 0x00, 0x03, // SOF0 256 x 512
  0x00, 0x00, 0x00,
]);

test("reads format and size from the file itself", () => {
  const image = parseImageDataUrl(toDataUrl("image/png", png), options);
  assert.deepEqual(
    [image.contentType, image.width, image.height],
    ["image/png", 512, 256]
  );
  assert.match(image.hash, /^[0-9a-f]{12}$/);
});

test("ignores a wrong declared type", () => {
  const image = parseImageDataUrl(toDataUrl("image/png", jpeg), options);
  assert.deepEqual(
    [image.contentType, image.width, image.height],
    ["image/jpeg", 512, 256]
  );
});

test("rejects SVG, junk, truncated and oversized uploads", () => {
  const svg = Buffer.from("<svg onload='alert(1)' xmlns='http://www.w3.org/2000/svg'/>");
  for (const value of [
    toDataUrl("image/svg+xml", svg),
    toDataUrl("image/png", svg),
    toDataUrl("image/png", png.subarray(0, 12)),
    toDataUrl("image/jpeg", jpeg.subarray(0, 6)),
    toDataUrl("image/png", Buffer.concat([png, Buffer.alloc(2048)])),
    "https://example.com/icon.png",
    "",
    null,
  ]) {
    assert.throws(() => parseImageDataUrl(value, options), ValidationError);
  }
});
