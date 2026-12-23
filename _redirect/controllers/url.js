const nanoid = require("../lib/shortId");
const ensureHttp = require("../lib/urlChecker");
const URL = require("../models/url");
const QRCode = require("qrcode");
const getLocationFromIP = require("./getAddress");
const {
  isLinkPreviewBot,
  parseDataUriImage,
  getSafeOrigin,
  buildPreviewHtml,
  buildStatusHtml,
} = require("../lib/preview");
const {
  encodeMapKey,
  parseBrowser,
  parseOS,
  parseDevice,
  normalizeReferer,
} = require("../lib/analytics");

const HOME_URL = process.env.FRONTEND_URL || "https://shorten-x.vercel.app";

function wantsJson(req) {
  const accept = String(req.headers.accept || "");
  return accept.includes("application/json") && !accept.includes("text/html");
}

function sendErrorResponse(req, res, statusCode, title, message) {
  if (wantsJson(req)) {
    return res.status(statusCode).json({ message });
  }
  return res
    .status(statusCode)
    .set("Content-Type", "text/html; charset=utf-8")
    .send(buildStatusHtml({ statusCode, title, message, homeUrl: HOME_URL }));
}

async function handleGenerateNewShortUrl(req, res) {
  const url = req.body.url;

  if (!url) {
    return res.status(400).json({
      error: "url is required",
    });
  }
  const validUrl = ensureHttp(url);

  let shortId;
  let isUnique = false;

  while (!isUnique) {
    shortId = nanoid();
    const exist = await URL.findOne({ shortId });
    if (!exist) {
      isUnique = true;
    }
  }

  const svg = await QRCode.toString(validUrl, { type: "svg" });
  const base64Svg = Buffer.from(svg).toString("base64");

  const result = await URL.create({
    shortId,
    qrCode: `data:image/svg+xml;base64,${base64Svg}`,
    redirectURL: validUrl,
    visitHistory: [],
  });
  if (result) {
    return res.json({ data: result });
  } else {
    return res.status(500).json({
      message: "Internal server error.",
    });
  }
}

async function handleGetAnalytics(req, res) {
  const shortId = req.params.shortId;
  const result = await URL.findOne({ shortId });

  if (result) {
    return res.status(200).json({
      totalClicks: result.visitHistory.length,
      analytics: result.visitHistory,
    });
  } else {
    return res.status(404).json({
      message: "Data not found.",
    });
  }
}

/**
 * Serves the custom icon (or logo) for a short link as an HTTP image response
 * so WhatsApp, Telegram, Discord, Slack, and other chat apps can fetch `og:image`.
 */
async function handleGetPreviewImage(req, res) {
  try {
    const shortId = req.params.shortId;
    const entry = await URL.findOne({ shortId }).select(
      "customIcon logo archived expirationDate"
    );

    if (!entry || entry.archived) {
      return res.status(404).send("Not found");
    }
    if (entry.expirationDate && new Date(entry.expirationDate) <= new Date()) {
      return res.status(410).send("Expired");
    }

    const iconSource = entry.customIcon || entry.logo;
    if (!iconSource) {
      return res.status(404).send("No preview icon");
    }

    if (iconSource.startsWith("data:image/")) {
      const parsed = parseDataUriImage(iconSource);
      if (!parsed) {
        return res.status(400).send("Invalid preview icon");
      }
      res.set("Content-Type", parsed.mimeType);
      res.set("Content-Length", String(parsed.buffer.length));
      res.set("Cache-Control", "public, max-age=86400, immutable");
      res.set("X-Content-Type-Options", "nosniff");
      if (req.method === "HEAD") {
        return res.status(200).end();
      }
      return res.status(200).send(parsed.buffer);
    }

    if (/^https?:\/\//i.test(iconSource)) {
      return res.redirect(302, iconSource);
    }

    return res.status(404).send("No preview icon");
  } catch (error) {
    console.error("Preview image error:", error);
    return res.status(500).send("Internal server error");
  }
}

async function handleGetRedirect(req, res) {
  try {
    const shortId = req.params.shortId;

    // Look the link up first — never hit the geolocation API for
    // unknown short codes, and never let geo failures break redirects.
    const entry = await URL.findOne({ shortId });

    if (!entry) {
      return sendErrorResponse(
        req,
        res,
        404,
        "Link not found",
        "This short link does not exist or may have been deleted."
      );
    }

    // Enforce the link lifecycle that the API server writes
    if (entry.archived) {
      return sendErrorResponse(
        req,
        res,
        410,
        "Link archived",
        "This short link has been archived by its owner and is no longer active."
      );
    }
    if (entry.expirationDate && new Date(entry.expirationDate) <= new Date()) {
      return sendErrorResponse(
        req,
        res,
        410,
        "Link expired",
        "This short link has passed its expiration date."
      );
    }

    const userAgent = req.headers["user-agent"] || "";
    const isPreviewInspection = req.query.preview === "1";

    // Serve rich Open Graph & Twitter Card metadata to WhatsApp / chat crawlers
    // (or when ?preview=1 is requested) without inflating human click counts.
    if (isPreviewInspection || isLinkPreviewBot(userAgent)) {
      const origin = getSafeOrigin(req);
      const html = buildPreviewHtml(entry, origin, { isPreviewInspection });
      res.set("Content-Type", "text/html; charset=utf-8");
      res.set("Cache-Control", "public, max-age=300");
      if (req.method === "HEAD") {
        return res.status(200).end();
      }
      return res.status(200).send(html);
    }

    // Do not count pure HEAD probes as visits
    if (req.method === "HEAD") {
      return res.redirect(302, entry.redirectURL);
    }

    // Best-effort analytics: record the visit but never fail the redirect.
    try {
      await recordVisit(req, entry);
    } catch (analyticsError) {
      console.error("Failed to record visit:", analyticsError);
    }

    return res.redirect(302, entry.redirectURL);
  } catch (error) {
    console.error("Redirect error:", error);
    return sendErrorResponse(
      req,
      res,
      500,
      "Something went wrong",
      "We ran into an unexpected issue redirecting this link. Please try again."
    );
  }
}

async function recordVisit(req, entry) {
  const userAgent = req.headers["user-agent"] || "";
  const deviceType = parseDevice(userAgent, req.device?.type);
  const browser = parseBrowser(userAgent);
  const os = parseOS(userAgent);
  const referer = normalizeReferer(req.headers.referer || req.headers.referrer);

  // Extract client IP cleanly (x-forwarded-for may be a comma-separated chain)
  const rawIp =
    req.headers["cf-connecting-ip"] ||
    req.headers["x-real-ip"] ||
    req.headers["x-forwarded-for"] ||
    req.ip ||
    req.socket?.remoteAddress ||
    "";
  const ipAddress = getLocationFromIP.normalizeIp(String(rawIp));

  const location = (await getLocationFromIP(ipAddress)) || {};

  const uniqueId = `${ipAddress || "anon"}-${userAgent}`;
  const isNewVisitor = !(entry.uniqueVisitorIds || []).includes(uniqueId);

  const dateKey = new Date().toISOString().slice(0, 13);

  const countryKey = encodeMapKey(location.country, "Unknown");
  const browserKey = encodeMapKey(browser, "Other");
  const deviceKey = encodeMapKey(deviceType, "unknown");
  const osKey = encodeMapKey(os, "Other");
  const refererKey = encodeMapKey(referer, "direct");

  const incUpdate = {
    totalClicks: 1,
    [`browserStats.${browserKey}`]: 1,
    [`deviceStats.${deviceKey}`]: 1,
    [`osStats.${osKey}`]: 1,
    [`locationStats.${countryKey}`]: 1,
    [`clickTrends.${dateKey}`]: 1,
    [`refererStats.${refererKey}`]: 1,
  };

  if (location.city) {
    const cityLabel = location.countryCode
      ? `${location.city}, ${location.countryCode}`
      : location.city;
    incUpdate[`cityStats.${encodeMapKey(cityLabel, "Unknown")}`] = 1;
  }

  if (location.isp) {
    incUpdate[`ispStats.${encodeMapKey(location.isp, "Unknown")}`] = 1;
  }

  if (isNewVisitor) {
    incUpdate.uniqueVisitors = 1;
  }

  await URL.findByIdAndUpdate(entry._id, {
    $push: {
      visitHistory: {
        timestamp: Date.now(),
        location: {
          city: location.city || null,
          region: location.region || null,
          regionCode: location.regionCode || null,
          country: location.country || null,
          countryCode: location.countryCode || null,
          zip: location.zip || null,
          lat: location.lat ?? null,
          lon: location.lon ?? null,
          loc: location.loc || null,
          timezone: location.timezone || null,
          isp: location.isp || null,
          org: location.org || null,
          as: location.as || null,
          mobile: Boolean(location.mobile),
          proxy: Boolean(location.proxy),
          hosting: Boolean(location.hosting),
        },
        ipAddress,
        device: deviceType,
        browser,
        os,
        referer,
      },
    },
    $inc: incUpdate,
    ...(isNewVisitor ? { $addToSet: { uniqueVisitorIds: uniqueId } } : {}),
  });
}

module.exports = {
  handleGenerateNewShortUrl,
  handleGetAnalytics,
  handleGetRedirect,
  handleGetPreviewImage,
};
