import test from "node:test";
import assert from "node:assert/strict";
import { extractMetadata } from "../src/utils/metadata.js";

test("reads title, description, image and favicon, resolving relative URLs", () => {
  const html = `<html><head>
    <title> Acme — Home </title>
    <meta name="description" content="Fallback">
    <meta property="og:description" content="We make everything">
    <meta property="og:image" content="/share.png">
    <link rel="icon" href="img/fav.png">
  </head><body><svg><title>Menu icon</title></svg></body></html>`;
  assert.deepEqual(extractMetadata(html, "https://acme.test/shop/index.html"), {
    title: "Acme — Home",
    description: "We make everything",
    image: "https://acme.test/share.png",
    favicon: "https://acme.test/shop/img/fav.png",
  });
});

test("falls back sensibly and drops non-http assets", () => {
  const html = `<head><meta property="og:title" content="Only OG">
    <meta property="og:image" content="javascript:alert(1)">
    <link rel="icon" href="data:image/png;base64,AAAA"></head>`;
  const meta = extractMetadata(html, "https://acme.test/");
  assert.equal(meta.title, "Only OG");
  assert.equal(meta.description, null);
  assert.equal(meta.image, null);
  assert.equal(meta.favicon, null);
  assert.equal(
    extractMetadata("<p>hi</p>", "https://acme.test/a/b").favicon,
    "https://acme.test/favicon.ico"
  );
});
