const test = require("node:test");
const assert = require("node:assert/strict");
const { createGeoLocator, toPublicIp } = require("../lib/geo");

const dhaka = {
  status: "success",
  countryCode: "BD",
  regionName: "Dhaka Division",
  city: "Dhaka",
  lat: 23.8,
  lon: 90.4,
  isp: "Link3 Technologies",
};

/** Fake axios that records calls and replies with `reply(callNumber)`. */
function fakeHttp(reply) {
  const calls = [];
  return {
    calls,
    get: async (url, config) => {
      calls.push({ url, config });
      return { status: 200, headers: { "x-rl": "44", "x-ttl": "60" }, data: dhaka, ...reply?.(calls.length) };
    },
  };
}

test("toPublicIp keeps public addresses only", () => {
  assert.equal(toPublicIp("::ffff:8.8.8.8"), "8.8.8.8");
  assert.equal(toPublicIp("2001:4860:4860::8888"), "2001:4860:4860::8888");
  for (const ip of ["127.0.0.1", "::1", "10.1.2.3", "192.168.0.4", "172.20.0.1", "fe80::1", "fd00::1", "nope", ""]) {
    assert.equal(toPublicIp(ip), null, ip);
  }
});

test("maps the ip-api.com response and caches it", async () => {
  const http = fakeHttp();
  const locate = createGeoLocator({ http });
  const expected = {
    country: "BD",
    region: "Dhaka Division",
    city: "Dhaka",
    loc: "23.8,90.4",
    isp: "Link3 Technologies",
  };
  assert.deepEqual(await locate("8.8.8.8"), expected);
  assert.deepEqual(await locate("8.8.8.8"), expected);
  assert.equal(http.calls.length, 1);
  assert.equal(http.calls[0].url, "http://ip-api.com/json/8.8.8.8");
});

test("shares one request between concurrent lookups", async () => {
  const http = fakeHttp();
  const locate = createGeoLocator({ http });
  await Promise.all([locate("8.8.8.8"), locate("8.8.8.8"), locate("8.8.8.8")]);
  assert.equal(http.calls.length, 1);
});

test("never sends private addresses", async () => {
  const http = fakeHttp();
  assert.equal(await createGeoLocator({ http })("192.168.1.5"), null);
  assert.equal(http.calls.length, 0);
});

test("stops when X-Rl reaches 0 and resumes after X-Ttl", async () => {
  let time = 0;
  const http = fakeHttp((n) => (n === 1 ? { headers: { "x-rl": "0", "x-ttl": "30" } } : {}));
  const locate = createGeoLocator({ http, now: () => time });

  assert.equal((await locate("8.8.8.8")).city, "Dhaka"); // last allowed request
  time = 29_000;
  assert.equal(await locate("1.1.1.1"), null);
  assert.equal(http.calls.length, 1);
  time = 30_000;
  assert.equal((await locate("1.1.1.1")).city, "Dhaka");
  assert.equal(http.calls.length, 2);
});

test("backs off on 429 without caching the failure", async () => {
  let time = 0;
  const http = fakeHttp((n) => (n === 1 ? { status: 429, headers: { "x-ttl": "10" }, data: "" } : {}));
  const locate = createGeoLocator({ http, now: () => time });
  assert.equal(await locate("8.8.8.8"), null);
  time = 10_000;
  assert.equal((await locate("8.8.8.8")).city, "Dhaka");
});

test("returns null for failed lookups and network errors", async () => {
  const failed = fakeHttp(() => ({ data: { status: "fail", message: "reserved range" } }));
  assert.equal(await createGeoLocator({ http: failed })("8.8.8.8"), null);
  const broken = { get: async () => { throw new Error("timeout"); } };
  assert.equal(await createGeoLocator({ http: broken })("8.8.8.8"), null);
});

test("uses the HTTPS pro endpoint when a key is set", async () => {
  const http = fakeHttp();
  await createGeoLocator({ http, apiKey: "secret" })("8.8.8.8");
  assert.equal(http.calls[0].url, "https://pro.ip-api.com/json/8.8.8.8");
  assert.equal(http.calls[0].config.params.key, "secret");
});
