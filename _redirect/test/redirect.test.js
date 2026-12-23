const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("../app");
const Link = require("../models/url");

const PERSON = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36";
const WHATSAPP = "WhatsApp/2.23.20.0 A";

const base = {
  _id: "665000000000000000000001",
  shortId: "sale",
  shortURL: "https://sho.rt/sale",
  redirectURL: "https://shop.example/sale?a=1&b=2",
  title: "Shop",
};
const custom = {
  ...base,
  title: 'Eid "Sale" <50% off>',
  titleIsCustom: true,
  description: "Ends Friday",
  icon: { hash: "abc123", contentType: "image/png", width: 512, height: 512 },
};

/** Serves `link` from a stubbed model; returns the response and DB writes. */
async function request(t, link, path, options = {}) {
  const writes = [];
  t.mock.method(Link, "findOne", () => ({ select: () => ({ lean: async () => link }) }));
  t.mock.method(Link, "updateOne", async (filter, update) => writes.push({ filter, update }));

  const server = app.listen(0);
  t.after(() => server.close());
  const { userAgent = PERSON, method = "GET" } = options;
  const res = await fetch(`http://127.0.0.1:${server.address().port}${path}`, {
    method,
    redirect: "manual",
    headers: { "user-agent": userAgent, referer: "https://www.google.com/" },
  });
  return { res, writes, body: await res.text() };
}

test("people are redirected and counted", async (t) => {
  const { res, writes } = await request(t, custom, "/sale");
  assert.equal(res.status, 302);
  assert.equal(res.headers.get("location"), custom.redirectURL);
  assert.equal(writes[0].update.$inc.totalClicks, 1);
  assert.equal(writes[0].update.$inc["refererStats.google%2Ecom"], 1);
  assert.equal(writes[0].update.$push.visitHistory.$each[0].os, "Linux");
});

test("chat crawlers get the custom title and icon, uncounted", async (t) => {
  const { res, writes, body } = await request(t, custom, "/sale", { userAgent: WHATSAPP });
  assert.equal(res.status, 200);
  assert.ok(body.includes('property="og:title" content="Eid &quot;Sale&quot; &lt;50% off&gt;"'));
  assert.ok(body.includes('property="og:image" content="https://sho.rt/icons/sale?v=abc123"'));
  assert.ok(body.includes('property="og:image:width" content="512"'));
  assert.ok(body.includes('name="twitter:card" content="summary"'));
  assert.ok(!body.includes("<50% off>"));
  assert.equal(writes.length, 0);
});

test("without customisation crawlers see the destination's own preview", async (t) => {
  const { res, writes } = await request(t, base, "/sale", { userAgent: WHATSAPP });
  assert.equal(res.status, 302);
  assert.equal(writes.length, 0);
});

test("a custom title alone reuses the destination's image", async (t) => {
  const link = {
    ...base,
    titleIsCustom: true,
    destinationMeta: { image: "https://shop.example/og.png", description: "All shoes" },
  };
  const { body } = await request(t, link, "/sale", { userAgent: WHATSAPP });
  assert.ok(body.includes('property="og:image" content="https://shop.example/og.png"'));
  assert.ok(body.includes('property="og:description" content="All shoes"'));
  assert.ok(body.includes('content="summary_large_image"'));
});

test("HEAD requests aren't counted", async (t) => {
  const { res, writes } = await request(t, base, "/sale", { method: "HEAD" });
  assert.equal(res.status, 302);
  assert.equal(writes.length, 0);
});

test("dead links show a page with the right status", async (t) => {
  for (const [link, status, text] of [
    [null, 404, "doesn’t exist"],
    [{ ...base, archived: true }, 410, "no longer active"],
    [{ ...base, expirationDate: new Date(0) }, 410, "has expired"],
  ]) {
    const { res, body } = await request(t, link, "/sale");
    assert.equal(res.status, status);
    assert.ok(body.includes(text), text);
    t.mock.restoreAll();
  }
});

test("icons are served with a long cache only for the current version", async (t) => {
  const link = { icon: { hash: "abc123", contentType: "image/png", data: Buffer.from("png") } };
  const current = await request(t, link, "/icons/sale?v=abc123");
  assert.equal(current.res.headers.get("content-type"), "image/png");
  assert.match(current.res.headers.get("cache-control"), /immutable/);
  assert.equal(current.body, "png");
  t.mock.restoreAll();
  const stale = await request(t, link, "/icons/sale?v=old");
  assert.doesNotMatch(stale.res.headers.get("cache-control"), /immutable/);
  t.mock.restoreAll();
  assert.equal((await request(t, {}, "/icons/sale")).res.status, 404);
});
