import test from "node:test";
import assert from "node:assert/strict";
import {
  isPrivateAddress,
  isBlockedHostname,
  isPublicHttpUrl,
} from "../src/utils/urlSafety.js";

test("isPrivateAddress flags loopback and private IPv4", () => {
  assert.equal(isPrivateAddress("127.0.0.1"), true);
  assert.equal(isPrivateAddress("10.1.2.3"), true);
  assert.equal(isPrivateAddress("172.16.0.1"), true);
  assert.equal(isPrivateAddress("172.31.255.255"), true);
  assert.equal(isPrivateAddress("192.168.1.1"), true);
  assert.equal(isPrivateAddress("169.254.169.254"), true); // cloud metadata
  assert.equal(isPrivateAddress("0.0.0.0"), true);
  assert.equal(isPrivateAddress("100.64.0.1"), true); // CGNAT
  assert.equal(isPrivateAddress("255.255.255.255"), true);
});

test("isPrivateAddress allows public IPv4", () => {
  assert.equal(isPrivateAddress("8.8.8.8"), false);
  assert.equal(isPrivateAddress("93.184.216.34"), false);
  assert.equal(isPrivateAddress("172.15.255.255"), false); // just below 172.16/12
  assert.equal(isPrivateAddress("172.32.0.1"), false); // just above 172.16/12
});

test("isPrivateAddress flags loopback/private IPv6 and IPv4-mapped", () => {
  assert.equal(isPrivateAddress("::1"), true);
  assert.equal(isPrivateAddress("::"), true);
  assert.equal(isPrivateAddress("fc00::1"), true);
  assert.equal(isPrivateAddress("fe80::1"), true);
  assert.equal(isPrivateAddress("::ffff:127.0.0.1"), true);
  assert.equal(isPrivateAddress("2606:4700:4700::1111"), false);
});

test("isPrivateAddress treats garbage as unsafe", () => {
  assert.equal(isPrivateAddress(""), true);
  assert.equal(isPrivateAddress("not-an-ip"), true);
  assert.equal(isPrivateAddress(undefined), true);
});

test("isBlockedHostname blocks local hostnames", () => {
  assert.equal(isBlockedHostname("localhost"), true);
  assert.equal(isBlockedHostname("foo.localhost"), true);
  assert.equal(isBlockedHostname("printer.local"), true);
  assert.equal(isBlockedHostname("db.internal"), true);
  assert.equal(isBlockedHostname("example.com"), false);
});

test("isPublicHttpUrl rejects non-http(s) and local targets without DNS", async () => {
  assert.equal(await isPublicHttpUrl("ftp://example.com"), false);
  assert.equal(await isPublicHttpUrl("file:///etc/passwd"), false);
  assert.equal(await isPublicHttpUrl("not a url"), false);
  assert.equal(await isPublicHttpUrl("http://localhost:8080"), false);
  assert.equal(await isPublicHttpUrl("http://127.0.0.1/admin"), false);
  assert.equal(await isPublicHttpUrl("http://169.254.169.254/latest/meta-data/"), false);
  assert.equal(await isPublicHttpUrl("http://192.168.0.10/router"), false);
});
