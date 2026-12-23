const { APP_URL, IP_API_KEY } = require("../config");
const { createGeoLocator } = require("../lib/geo");
const {
  MESSAGES,
  hasCustomPreview,
  renderMessage,
  renderPreview,
} = require("../lib/pages");
const {
  getBrowser,
  getClientIp,
  getOs,
  getReferrer,
  isBot,
  isPreviewBot,
  toStatKey,
} = require("../lib/visitor");
const Link = require("../models/url");

const locate = createGeoLocator({ apiKey: IP_API_KEY });

// Individual visits kept per link. Counters keep the full history, and the
// cap stops a busy link from reaching MongoDB's 16 MB document limit.
const MAX_VISITS = 5000;

const REDIRECT_FIELDS =
  "shortId shortURL redirectURL title titleIsCustom description " +
  "icon.hash icon.contentType icon.width icon.height destinationMeta " +
  "archived expirationDate";

const sendMessage = (res, kind) =>
  res
    .status(MESSAGES[kind].status)
    .set("Cache-Control", "no-store")
    .send(renderMessage(kind, APP_URL));

async function handleRedirect(req, res) {
  try {
    const link = await Link.findOne({ shortId: req.params.shortId })
      .select(REDIRECT_FIELDS)
      .lean();

    if (!link) return sendMessage(res, "notFound");
    if (link.archived) return sendMessage(res, "archived");
    if (link.expirationDate && new Date(link.expirationDate) <= new Date()) {
      return sendMessage(res, "expired");
    }

    const userAgent = req.headers["user-agent"];
    // The same URL answers crawlers and people differently
    res.set("Vary", "User-Agent");

    if (isPreviewBot(userAgent) && hasCustomPreview(link)) {
      return res.set("Cache-Control", "public, max-age=300").send(renderPreview(link));
    }

    // Best-effort analytics: record the visit but never fail the redirect.
    // It's awaited because serverless hosts freeze once a response is sent.
    if (req.method === "GET" && !isBot(userAgent)) {
      try {
        await recordVisit(req, link);
      } catch (error) {
        console.error("Failed to record visit:", error);
      }
    }

    // Links can be edited or expire at any time, so never cache the redirect
    return res.set("Cache-Control", "no-store").redirect(link.redirectURL);
  } catch (error) {
    console.error("Redirect error:", error);
    return sendMessage(res, "error");
  }
}

async function recordVisit(req, link) {
  const userAgent = req.headers["user-agent"] || "unknown";
  const ipAddress = getClientIp(req);
  const device = req.device.type || "unknown";
  const browser = getBrowser(userAgent);
  const os = getOs(userAgent);
  const referer = getReferrer(req.headers.referer);
  const location = (await locate(ipAddress)) || {};
  const now = new Date();
  const hour = now.toISOString().slice(0, 13);

  await Link.updateOne(
    { _id: link._id },
    {
      $push: {
        visitHistory: {
          $each: [
            { timestamp: now, location, ipAddress, device, browser, os, referer },
          ],
          $slice: -MAX_VISITS,
        },
      },
      $inc: {
        totalClicks: 1,
        [`browserStats.${toStatKey(browser)}`]: 1,
        [`osStats.${toStatKey(os)}`]: 1,
        [`deviceStats.${toStatKey(device)}`]: 1,
        [`locationStats.${toStatKey(location.country || "unknown")}`]: 1,
        [`clickTrends.${hour}`]: 1,
        [`refererStats.${toStatKey(referer)}`]: 1,
      },
    },
    { timestamps: false } // a click isn't an edit
  );

  // Only matches when the visitor is new, so concurrent clicks can't count
  // the same person twice.
  const visitorId = `${ipAddress}-${userAgent}`;
  await Link.updateOne(
    { _id: link._id, uniqueVisitorIds: { $ne: visitorId } },
    { $addToSet: { uniqueVisitorIds: visitorId }, $inc: { uniqueVisitors: 1 } },
    { timestamps: false }
  );
}

/** Custom link icons, public because chat apps have to fetch them. */
async function handleGetIcon(req, res) {
  try {
    const link = await Link.findOne({ shortId: req.params.shortId })
      .select("+icon.data icon.contentType icon.hash")
      .lean();
    if (!link?.icon?.data) return res.status(404).end();

    // The URL carries the content hash, so a versioned URL never goes stale
    const isVersioned = req.query.v === link.icon.hash;
    res.set({
      "Content-Type": link.icon.contentType,
      "Cache-Control": isVersioned
        ? "public, max-age=31536000, immutable"
        : "public, max-age=300",
      "Cross-Origin-Resource-Policy": "cross-origin",
      "X-Content-Type-Options": "nosniff",
    });
    // lean() returns the driver's Binary type rather than a Buffer
    const { data } = link.icon;
    return res.send(Buffer.isBuffer(data) ? data : Buffer.from(data.buffer));
  } catch (error) {
    console.error("Icon error:", error);
    return res.status(500).end();
  }
}

module.exports = { handleGetIcon, handleRedirect };
