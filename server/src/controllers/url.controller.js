import QRCode from "qrcode";
import { nanoid } from "nanoid";
import * as cheerio from "cheerio";
import URLScheme from "../models/url.model.js";
import { ensureHttp } from "../utils/ensureHttp.js";
import { fetchPublic, isPublicHttpUrl } from "../utils/urlSafety.js";
import {
  validateImageInput,
  validateCustomAlias,
  normalizeTags,
  mapToPlainObject,
  maskIpAddress,
} from "../utils/iconValidator.js";
import { environment } from "../config/environment.js";

function resolveRelativeUrl(candidate, baseUrl) {
  if (!candidate) return null;
  try {
    return new URL(candidate, baseUrl).href;
  } catch {
    return null;
  }
}

export const getMetadata = async (url) => {
  try {
    const normalizedUrl = ensureHttp(String(url || "").trim());

    // SSRF guard: only public http(s) targets, with timeout/size cap and
    // per-hop validation of every redirect.
    if (!(await isPublicHttpUrl(normalizedUrl))) {
      console.warn(`Blocked metadata fetch for non-public URL: ${normalizedUrl}`);
      return { title: null, description: null, favicon: null, ogImage: null };
    }

    const { data, headers } = await fetchPublic(normalizedUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; ShortenMetadataBot/1.0; +https://shorten-x.vercel.app)",
      },
    });

    const contentType = String(headers["content-type"] || "");
    if (contentType && !contentType.includes("text/html")) {
      return { title: null, description: null, favicon: null, ogImage: null };
    }

    const $ = cheerio.load(data);
    const title =
      $("meta[property='og:title']").attr("content")?.trim() ||
      $("meta[name='twitter:title']").attr("content")?.trim() ||
      $("title").text().trim() ||
      "";

    const description =
      $("meta[property='og:description']").attr("content")?.trim() ||
      $("meta[name='description']").attr("content")?.trim() ||
      $("meta[name='twitter:description']").attr("content")?.trim() ||
      "";

    const rawOgImage =
      $("meta[property='og:image']").attr("content")?.trim() ||
      $("meta[name='twitter:image']").attr("content")?.trim() ||
      "";

    const rawFavicon =
      $("link[rel='apple-touch-icon']").attr("href")?.trim() ||
      $("link[rel='icon']").attr("href")?.trim() ||
      $("link[rel='shortcut icon']").attr("href")?.trim() ||
      "/favicon.ico";

    const origin = new URL(normalizedUrl).origin;
    const favicon = resolveRelativeUrl(rawFavicon, origin);
    const ogImage = rawOgImage ? resolveRelativeUrl(rawOgImage, normalizedUrl) : null;

    return {
      title: title || null,
      description: description ? description.slice(0, 300) : null,
      favicon,
      ogImage,
    };
  } catch (error) {
    console.error("Error fetching metadata:", error.message);
    return { title: null, description: null, favicon: null, ogImage: null };
  }
};

function parseExpirationDate(rawExpiration) {
  if (
    rawExpiration === null ||
    rawExpiration === undefined ||
    rawExpiration === "" ||
    rawExpiration === "never"
  ) {
    return { valid: true, value: null };
  }
  const date = new Date(rawExpiration);
  if (Number.isNaN(date.getTime())) {
    return { valid: false, message: "Invalid expiration date." };
  }
  return { valid: true, value: date };
}

export const createUrl = async (req, res) => {
  try {
    const {
      link,
      customAlias,
      isQrCode,
      tags,
      title,
      description,
      customIcon,
      expirationDate: rawExpiration,
    } = req.body;
    const userId = req.user._id;

    if (!link || !String(link).trim()) {
      return res.status(400).json({ message: "Destination URL is required." });
    }
    const validUrl = ensureHttp(String(link).trim());

    try {
      new URL(validUrl);
    } catch {
      return res
        .status(400)
        .json({ message: "Please enter a valid destination URL." });
    }

    // Validate custom alias
    const aliasCheck = validateCustomAlias(customAlias);
    if (!aliasCheck.valid) {
      return res.status(400).json({ message: aliasCheck.message });
    }
    const cleanAlias = aliasCheck.value;

    if (cleanAlias) {
      const existingAlias = await URLScheme.findOne({ shortId: cleanAlias });
      if (existingAlias) {
        return res.status(400).json({ message: "Custom alias already exists" });
      }
    }

    // Validate custom icon (base64 PNG/JPG/WebP/GIF or public HTTPS URL)
    const iconCheck = await validateImageInput(customIcon);
    if (!iconCheck.valid) {
      return res.status(400).json({ message: iconCheck.message });
    }

    // Validate optional expiration date
    const expirationCheck = parseExpirationDate(rawExpiration);
    if (!expirationCheck.valid) {
      return res.status(400).json({ message: expirationCheck.message });
    }

    const shortId = cleanAlias || nanoid(8);
    const shortURL = `${environment.baseUrl}/${shortId}`;

    // Fetch destination metadata to fill in blanks cleanly
    const metadata = await getMetadata(validUrl);

    const cleanTitle =
      typeof title === "string" && title.trim()
        ? title.trim().slice(0, 140)
        : metadata.title || new URL(validUrl).hostname;

    const cleanDescription =
      typeof description === "string" && description.trim()
        ? description.trim().slice(0, 300)
        : metadata.description || "";

    const cleanTags = normalizeTags(tags);

    let generatedQrCode = null;
    if (isQrCode) {
      const svg = await QRCode.toString(shortURL, { type: "svg", margin: 2 });
      const base64Svg = Buffer.from(svg).toString("base64");
      generatedQrCode = `data:image/svg+xml;base64,${base64Svg}`;
    }

    const newURL = new URLScheme({
      title: cleanTitle,
      description: cleanDescription,
      shortId,
      shortURL,
      redirectURL: validUrl,
      qrCode: generatedQrCode,
      tags: cleanTags,
      expirationDate: expirationCheck.value,
      userId,
      logo: metadata.favicon || metadata.ogImage || null,
      customIcon: iconCheck.value,
    });

    await newURL.save();

    return res.status(201).json({
      message: "Short URL created successfully",
      data: {
        _id: newURL._id,
        shortId: newURL.shortId,
        shortURL: newURL.shortURL,
        redirectURL: newURL.redirectURL,
        title: newURL.title,
        description: newURL.description,
        logo: newURL.logo,
        customIcon: newURL.customIcon,
        qrCode: newURL.qrCode,
        tags: newURL.tags,
        expirationDate: newURL.expirationDate,
        createdAt: newURL.createdAt,
      },
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(400).json({ message: "Custom alias already exists" });
    }
    console.error("Error creating URL:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getUrls = async (req, res) => {
  try {
    const userId = req.user._id;
    const { status, tag, search, sort } = req.query;

    const query = { userId };

    if (status === "archived") {
      query.archived = true;
    } else if (status === "active") {
      query.archived = false;
    } else if (status === "expired") {
      query.expirationDate = { $ne: null, $lte: new Date() };
    }

    if (tag && String(tag).trim()) {
      query.tags = String(tag).trim();
    }

    if (search && String(search).trim()) {
      const escaped = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      query.$or = [
        { title: regex },
        { description: regex },
        { shortId: regex },
        { shortURL: regex },
        { redirectURL: regex },
        { tags: regex },
      ];
    }

    let sortObj = { createdAt: -1 };
    if (sort === "oldest") sortObj = { createdAt: 1 };
    else if (sort === "clicks") sortObj = { totalClicks: -1, createdAt: -1 };
    else if (sort === "title") sortObj = { title: 1 };

    const urls = await URLScheme.find(query)
      .select("-visitHistory -uniqueVisitorIds")
      .sort(sortObj);

    return res.status(200).json(urls);
  } catch (error) {
    console.error("Error fetching URLs:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const toggleArchiveStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const url = await URLScheme.findOne({ _id: id, userId });

    if (!url) {
      return res.status(404).json({ message: "URL not found" });
    }

    url.archived = !url.archived;
    await url.save();

    return res.status(200).json({
      message: `URL ${url.archived ? "archived" : "unarchived"} successfully`,
      archived: url.archived,
    });
  } catch (error) {
    console.error("Error toggling archive status:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const deleteUrl = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const url = await URLScheme.findOne({ _id: id, userId });

    if (!url) {
      return res.status(404).json({ message: "URL not found" });
    }

    await URLScheme.findByIdAndDelete(id);

    return res.status(200).json({
      message: "URL deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting URL:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getUrlById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const url = await URLScheme.findOne({ shortId: id, userId }).select(
      "-uniqueVisitorIds"
    );

    if (!url) {
      return res.status(404).json({ message: "URL not found" });
    }

    return res.status(200).json(url);
  } catch (error) {
    console.error("Error fetching URL:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const updateUrl = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const {
      title,
      description,
      customAlias,
      isQrCode,
      link,
      customIcon,
      tags,
      expirationDate: rawExpiration,
    } = req.body;

    const url = await URLScheme.findOne({ shortId: id, userId });

    if (!url) {
      return res.status(404).json({ message: "URL not found" });
    }

    let aliasChanged = false;
    let linkChanged = false;

    if (customAlias !== undefined && customAlias !== null && customAlias !== "") {
      const aliasCheck = validateCustomAlias(customAlias);
      if (!aliasCheck.valid) {
        return res.status(400).json({ message: aliasCheck.message });
      }
      if (aliasCheck.value && aliasCheck.value !== url.shortId) {
        const existingAlias = await URLScheme.findOne({
          shortId: aliasCheck.value,
        });
        if (existingAlias) {
          return res.status(400).json({ message: "Custom alias already exists" });
        }
        url.shortId = aliasCheck.value;
        url.shortURL = `${environment.baseUrl}/${aliasCheck.value}`;
        aliasChanged = true;
      }
    }

    if (title !== undefined) {
      url.title = typeof title === "string" ? title.trim().slice(0, 140) : "";
    }

    if (description !== undefined) {
      url.description =
        typeof description === "string" ? description.trim().slice(0, 300) : "";
    }

    if (customIcon !== undefined) {
      const iconCheck = await validateImageInput(customIcon);
      if (!iconCheck.valid) {
        return res.status(400).json({ message: iconCheck.message });
      }
      url.customIcon = iconCheck.value;
    }

    if (tags !== undefined) {
      url.tags = normalizeTags(tags);
    }

    if (rawExpiration !== undefined) {
      const expirationCheck = parseExpirationDate(rawExpiration);
      if (!expirationCheck.valid) {
        return res.status(400).json({ message: expirationCheck.message });
      }
      url.expirationDate = expirationCheck.value;
    }

    if (link !== undefined) {
      const validUrl = ensureHttp(String(link).trim());
      try {
        new URL(validUrl);
      } catch {
        return res
          .status(400)
          .json({ message: "Please enter a valid destination URL." });
      }
      if (validUrl !== url.redirectURL) {
        url.redirectURL = validUrl;
        linkChanged = true;
      }
    }

    if (linkChanged) {
      const metadata = await getMetadata(url.redirectURL);
      if ((title === undefined || !url.title) && metadata.title) {
        url.title = metadata.title;
      }
      if (metadata.favicon) {
        url.logo = metadata.favicon;
      }
    }

    if (typeof isQrCode === "boolean") {
      if (isQrCode) {
        if (!url.qrCode || aliasChanged) {
          const svg = await QRCode.toString(url.shortURL, {
            type: "svg",
            margin: 2,
          });
          const base64Svg = Buffer.from(svg).toString("base64");
          url.qrCode = `data:image/svg+xml;base64,${base64Svg}`;
        }
      } else {
        url.qrCode = null;
      }
    } else if (aliasChanged && url.qrCode) {
      // Regenerate existing QR code if the short URL changed
      const svg = await QRCode.toString(url.shortURL, {
        type: "svg",
        margin: 2,
      });
      const base64Svg = Buffer.from(svg).toString("base64");
      url.qrCode = `data:image/svg+xml;base64,${base64Svg}`;
    }

    await url.save();

    return res.status(200).json({
      message: "URL updated successfully",
      data: url,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(400).json({ message: "Custom alias already exists" });
    }
    console.error("Error updating URL:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

function resolveRangeDays(rangeParam) {
  switch (String(rangeParam || "30d").toLowerCase()) {
    case "7d":
      return { days: 7, key: "7d" };
    case "90d":
      return { days: 90, key: "90d" };
    case "all":
      return { days: 365, key: "all" };
    case "30d":
    default:
      return { days: 30, key: "30d" };
  }
}

function buildDailyClickBuckets(urls, days) {
  const today = new Date();
  today.setUTCHours(23, 59, 59, 999);
  const startDate = new Date(today);
  startDate.setUTCDate(today.getUTCDate() - (days - 1));
  startDate.setUTCHours(0, 0, 0, 0);

  const dateMap = {};
  for (let i = 0; i < days; i++) {
    const d = new Date(startDate);
    d.setUTCDate(startDate.getUTCDate() + i);
    dateMap[d.toISOString().split("T")[0]] = 0;
  }

  for (const url of urls) {
    const history = Array.isArray(url.visitHistory) ? url.visitHistory : [];
    if (history.length > 0) {
      for (const visit of history) {
        if (!visit?.timestamp) continue;
        const visitDate = new Date(visit.timestamp);
        if (visitDate >= startDate && visitDate <= today) {
          const dateStr = visitDate.toISOString().split("T")[0];
          if (dateMap[dateStr] !== undefined) {
            dateMap[dateStr]++;
          }
        }
      }
    } else {
      const trends = mapToPlainObject(url.clickTrends, false);
      for (const [dateHour, count] of Object.entries(trends)) {
        const dateStr = dateHour.split("T")[0];
        if (dateMap[dateStr] !== undefined) {
          dateMap[dateStr] += count;
        }
      }
    }
  }

  const clicksData = Object.entries(dateMap)
    .map(([date, clicks]) => ({ date, clicks }))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  return { clicksData, clicksPerDay: dateMap, startDate };
}

function mergeStats(target, sourceMap) {
  const plain = mapToPlainObject(sourceMap, true);
  for (const [key, count] of Object.entries(plain)) {
    target[key] = (target[key] || 0) + count;
  }
}

function serializeRecentVisit(visit, linkMeta = null) {
  const loc = visit.location || {};
  return {
    timestamp: visit.timestamp,
    city: loc.city || null,
    region: loc.region || null,
    country: loc.country || null,
    countryCode: loc.countryCode || null,
    isp: loc.isp || null,
    timezone: loc.timezone || null,
    mobile: Boolean(loc.mobile),
    proxy: Boolean(loc.proxy),
    hosting: Boolean(loc.hosting),
    device: visit.device || "unknown",
    browser: visit.browser || "Other",
    os: visit.os || "Other",
    referer: visit.referer || "direct",
    maskedIp: maskIpAddress(visit.ipAddress),
    ...(linkMeta ? { linkTitle: linkMeta.title, shortId: linkMeta.shortId } : {}),
  };
}

export const getAllLinksAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;
    const { days, key: timeFrame } = resolveRangeDays(req.query.range);

    const urls = await URLScheme.find({ userId });

    const totalClicks = urls.reduce(
      (sum, url) => sum + (url.totalClicks || 0),
      0
    );
    const totalUniqueVisitors = urls.reduce(
      (sum, url) => sum + (url.uniqueVisitors || 0),
      0
    );
    const qrLinksCount = urls.filter((url) => Boolean(url.qrCode)).length;
    const archivedLinksCount = urls.filter((url) => Boolean(url.archived)).length;
    const activeLinksCount = urls.length - archivedLinksCount;

    const topLinks = [...urls]
      .sort((a, b) => (b.totalClicks || 0) - (a.totalClicks || 0))
      .slice(0, 6)
      .map((url) => ({
        _id: url._id,
        title: url.title || url.redirectURL,
        shortURL: url.shortURL,
        shortId: url.shortId,
        logo: url.customIcon || url.logo || null,
        clicks: url.totalClicks || 0,
        uniqueVisitors: url.uniqueVisitors || 0,
      }));

    const { clicksData, clicksPerDay } = buildDailyClickBuckets(urls, days);

    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const linksThisMonth = urls.filter(
      (url) => new Date(url.createdAt) >= firstDayOfMonth
    ).length;

    const browserStats = {};
    const deviceStats = {};
    const osStats = {};
    const locationStats = {};
    const cityStats = {};
    const ispStats = {};
    const refererStats = {};
    const allVisits = [];

    for (const url of urls) {
      mergeStats(browserStats, url.browserStats);
      mergeStats(deviceStats, url.deviceStats);
      mergeStats(osStats, url.osStats);
      mergeStats(locationStats, url.locationStats);
      mergeStats(cityStats, url.cityStats);
      mergeStats(ispStats, url.ispStats);
      mergeStats(refererStats, url.refererStats);

      if (Array.isArray(url.visitHistory)) {
        for (const visit of url.visitHistory.slice(-20)) {
          if (visit?.timestamp) {
            allVisits.push(
              serializeRecentVisit(visit, {
                title: url.title || url.shortId,
                shortId: url.shortId,
              })
            );
          }
        }
      }
    }

    const recentVisits = allVisits
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 20);

    return res.status(200).json({
      totalLinks: urls.length,
      activeLinksCount,
      archivedLinksCount,
      qrLinksCount,
      totalClicks,
      totalUniqueVisitors,
      topLinks,
      clicksData,
      clicksPerDay,
      linksThisMonth,
      browserData: browserStats,
      deviceData: deviceStats,
      osData: osStats,
      locationData: locationStats,
      cityData: cityStats,
      ispData: ispStats,
      refererData: refererStats,
      recentVisits,
      timeFrame,
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    return res.status(500).json({ message: "Failed to fetch analytics data" });
  }
};

export const getSingleLinkAnalytics = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const { days, key: timeFrame } = resolveRangeDays(req.query.range);

    const link = await URLScheme.findOne({ _id: id, userId });

    if (!link) {
      return res.status(404).json({ message: "URL not found" });
    }

    const { clicksData, clicksPerDay, startDate } = buildDailyClickBuckets(
      [link],
      days
    );

    const history = Array.isArray(link.visitHistory) ? link.visitHistory : [];
    const recentRangeVisits = history.filter(
      (visit) => visit?.timestamp && new Date(visit.timestamp) >= startDate
    );

    const uniqueIPs = new Set();
    for (const visit of recentRangeVisits) {
      if (visit.ipAddress) uniqueIPs.add(visit.ipAddress);
    }

    const recentVisits = [...history]
      .filter((v) => v?.timestamp)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 25)
      .map((visit) => serializeRecentVisit(visit));

    return res.status(200).json({
      linkId: link._id,
      shortId: link.shortId,
      title: link.title || link.redirectURL,
      description: link.description || "",
      shortURL: link.shortURL,
      redirectURL: link.redirectURL,
      totalClicks: link.totalClicks || 0,
      uniqueVisitors: link.uniqueVisitors || 0,
      recentClicks: recentRangeVisits.length,
      recentUniqueVisitors: uniqueIPs.size,
      clicksData,
      clicksPerDay,
      deviceData: mapToPlainObject(link.deviceStats, true),
      browserData: mapToPlainObject(link.browserStats, true),
      osData: mapToPlainObject(link.osStats, true),
      locationData: mapToPlainObject(link.locationStats, true),
      cityData: mapToPlainObject(link.cityStats, true),
      ispData: mapToPlainObject(link.ispStats, true),
      refererData: mapToPlainObject(link.refererStats, true),
      recentVisits,
      logo: link.logo || null,
      customIcon: link.customIcon || null,
      tags: link.tags || [],
      expirationDate: link.expirationDate || null,
      createdAt: link.createdAt,
      qrCode: link.qrCode || null,
      archived: Boolean(link.archived),
      timeFrame,
    });
  } catch (error) {
    console.error("Error fetching link analytics:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
