const test = require("node:test");
const assert = require("node:assert/strict");
const getLocationFromIP = require("../controllers/getAddress");

const {
  normalizeIp,
  isPrivateOrLocalIp,
  buildIpApiUrl,
  clearGeoCache,
  getRateLimitResetAt,
} = getLocationFromIP;

test("normalizeIp strips IPv4-mapped IPv6 prefix, chains, and ports", () => {
  assert.equal(normalizeIp("::ffff:8.8.8.8"), "8.8.8.8");
  assert.equal(normalizeIp("203.0.113.5, 10.0.0.1"), "203.0.113.5");
  assert.equal(normalizeIp("203.0.113.5:54321"), "203.0.113.5");
  assert.equal(normalizeIp("[2606:4700:4700::1111]:443"), "2606:4700:4700::1111");
});

test("isPrivateOrLocalIp detects private and loopback addresses", () => {
  assert.equal(isPrivateOrLocalIp("127.0.0.1"), true);
  assert.equal(isPrivateOrLocalIp("::1"), true);
  assert.equal(isPrivateOrLocalIp("::ffff:127.0.0.1"), true);
  assert.equal(isPrivateOrLocalIp("10.0.0.2"), true);
  assert.equal(isPrivateOrLocalIp("192.168.1.5"), true);
  assert.equal(isPrivateOrLocalIp("172.16.0.1"), true);
  assert.equal(isPrivateOrLocalIp("fc00::1"), true);
  assert.equal(isPrivateOrLocalIp("8.8.8.8"), false);
  assert.equal(isPrivateOrLocalIp("2606:4700:4700::1111"), false);
});

test("buildIpApiUrl uses free HTTP endpoint by default and Pro HTTPS with key", () => {
  const freeUrl = buildIpApiUrl("208.80.152.201", "");
  assert.match(freeUrl, /^http:\/\/ip-api\.com\/json\/208\.80\.152\.201\?fields=/);
  assert.ok(freeUrl.includes("countryCode"));
  assert.ok(freeUrl.includes("regionName"));
  assert.ok(freeUrl.includes("isp"));

  const proUrl = buildIpApiUrl("208.80.152.201", "secret-key");
  assert.match(
    proUrl,
    /^https:\/\/pro\.ip-api\.com\/json\/208\.80\.152\.201\?key=secret-key&fields=/
  );
});

test("getLocationFromIP parses ip-api.com success response and caches it", async () => {
  clearGeoCache();
  let calls = 0;

  const mockHttp = {
    async get(url) {
      calls++;
      assert.ok(url.includes("ip-api.com/json/208.80.152.201"));
      return {
        status: 200,
        headers: { "x-rl": "44", "x-ttl": "59" },
        data: {
          status: "success",
          country: "United States",
          countryCode: "US",
          region: "CA",
          regionName: "California",
          city: "San Francisco",
          zip: "94105",
          lat: 37.7898,
          lon: -122.3942,
          timezone: "America/Los_Angeles",
          isp: "Wikimedia Foundation Inc.",
          org: "Wikimedia",
          as: "AS14907 Wikimedia Foundation Inc.",
          mobile: false,
          proxy: false,
          hosting: true,
          query: "208.80.152.201",
        },
      };
    },
  };

  const first = await getLocationFromIP("::ffff:208.80.152.201", {
    httpClient: mockHttp,
    proKey: "",
  });
  const second = await getLocationFromIP("208.80.152.201", {
    httpClient: mockHttp,
    proKey: "",
  });

  assert.equal(calls, 1);
  assert.equal(first.country, "United States");
  assert.equal(first.countryCode, "US");
  assert.equal(first.region, "California");
  assert.equal(first.city, "San Francisco");
  assert.equal(first.loc, "37.7898,-122.3942");
  assert.equal(first.isp, "Wikimedia Foundation Inc.");
  assert.equal(first.hosting, true);
  assert.deepEqual(second, first);
});

test("getLocationFromIP handles status=fail and respects X-Rl/X-Ttl backoff", async () => {
  clearGeoCache();
  let calls = 0;

  const failHttp = {
    async get() {
      calls++;
      return {
        status: 200,
        headers: { "x-rl": "0", "x-ttl": "30" },
        data: { status: "fail", message: "invalid query" },
      };
    },
  };

  const result = await getLocationFromIP("8.8.4.4", {
    httpClient: failHttp,
    proKey: "",
  });
  assert.equal(result, null);
  assert.equal(calls, 1);
  assert.ok(getRateLimitResetAt() > Date.now());

  // Subsequent call during cooldown must not hit the network
  const skipped = await getLocationFromIP("1.1.1.1", {
    httpClient: failHttp,
    proKey: "",
  });
  assert.equal(skipped, null);
  assert.equal(calls, 1);
  clearGeoCache();
});

test("getLocationFromIP returns null on private IPs without calling network", async () => {
  clearGeoCache();
  let calls = 0;
  const mockHttp = {
    async get() {
      calls++;
      throw new Error("Should not be called");
    },
  };
  const result = await getLocationFromIP("192.168.0.10", {
    httpClient: mockHttp,
  });
  assert.equal(result, null);
  assert.equal(calls, 0);
});
