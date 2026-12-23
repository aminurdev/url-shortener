import QRCode from "qrcode";
import { nanoid } from "nanoid";
import URLScheme from "../models/url.model.js";
import { environment } from "../config/environment.js";
import { buildAnalytics } from "../utils/analytics.js";
import { ICON_MAX_BYTES, parseImageDataUrl } from "../utils/image.js";
import {
  DESCRIPTION_MAX,
  TITLE_MAX,
  ValidationError,
  defaultExpiry,
  parseAlias,
  parseDestination,
  parseExpiry,
  parseTags,
  parseText,
} from "../utils/links.js";
import { getMetadata } from "../utils/metadata.js";

const ALIAS_TAKEN = "Custom alias already exists";

/** Click data is large and never needed to render a link itself. */
const WITHOUT_CLICK_DATA =
  "-visitHistory -uniqueVisitorIds -browserStats -deviceStats -osStats " +
  "-locationStats -clickTrends -refererStats";

const shortUrlFor = (shortId) => `${environment.baseUrl}/${shortId}`;

const generateQrCode = async (shortURL) => {
  const svg = await QRCode.toString(shortURL, { type: "svg" });
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
};

/** The shape every endpoint returns for a link. */
const toLink = (url) => ({
  _id: url._id,
  shortId: url.shortId,
  shortURL: url.shortURL,
  redirectURL: url.redirectURL,
  title: url.title || null,
  titleIsCustom: Boolean(url.titleIsCustom),
  description: url.description || null,
  logo: url.logo || null,
  iconUrl: url.icon?.hash
    ? `${environment.baseUrl}/icons/${url.shortId}?v=${url.icon.hash}`
    : null,
  destinationMeta: {
    title: url.destinationMeta?.title || null,
    description: url.destinationMeta?.description || null,
    image: url.destinationMeta?.image || null,
  },
  tags: url.tags || [],
  qrCode: url.qrCode || null,
  archived: Boolean(url.archived),
  expirationDate: url.expirationDate || null,
  isExpired: Boolean(
    url.expirationDate && new Date(url.expirationDate) <= new Date()
  ),
  totalClicks: url.totalClicks || 0,
  uniqueVisitors: url.uniqueVisitors || 0,
  createdAt: url.createdAt,
  updatedAt: url.updatedAt,
});

const applyMetadata = (url, metadata) => {
  url.logo = metadata.favicon;
  url.destinationMeta = {
    title: metadata.title,
    description: metadata.description,
    image: metadata.image,
  };
};

/** Maps known failures to 400s and logs everything else as a 500. */
const handleError = (res, error, action) => {
  if (error instanceof ValidationError) {
    return res.status(400).json({ message: error.message, field: error.field });
  }
  // Unique-index race: someone claimed the alias between check and save
  if (error?.code === 11000) {
    return res.status(400).json({ message: ALIAS_TAKEN, field: "customAlias" });
  }
  // Malformed ObjectId in the path
  if (error?.name === "CastError") {
    return res.status(404).json({ message: "Link not found" });
  }
  console.error(`Error ${action}:`, error);
  return res.status(500).json({ message: "Server error" });
};

export const getConfig = (req, res) => {
  res.json({ shortBaseUrl: environment.baseUrl });
};

export const fetchMetadata = async (req, res) => {
  try {
    const url = parseDestination(req.body.url, environment.baseUrl);
    res.json(await getMetadata(url));
  } catch (error) {
    handleError(res, error, "fetching metadata");
  }
};

export const checkAlias = async (req, res) => {
  try {
    const alias = parseAlias(req.params.alias);
    const taken = await URLScheme.exists({ shortId: alias });
    res.json({
      available: !taken,
      message: taken ? "This alias is already taken" : "Available",
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      return res.json({ available: false, message: error.message });
    }
    handleError(res, error, "checking alias");
  }
};

export const createUrl = async (req, res) => {
  try {
    const { body } = req;
    const link = parseDestination(body.link, environment.baseUrl);
    const alias = body.customAlias ? parseAlias(body.customAlias) : null;
    const title = parseText(body.title, TITLE_MAX, "title");
    const description = parseText(body.description, DESCRIPTION_MAX, "description");
    const tags = parseTags(body.tags);
    const expiresAt = parseExpiry(body.expiresAt);
    const icon = body.icon
      ? parseImageDataUrl(body.icon, { maxBytes: ICON_MAX_BYTES, field: "icon" })
      : undefined;

    if (alias && (await URLScheme.exists({ shortId: alias }))) {
      throw new ValidationError(ALIAS_TAKEN, "customAlias");
    }

    const shortId = alias || nanoid(8);
    const shortURL = shortUrlFor(shortId);
    const metadata = await getMetadata(link);

    const url = new URLScheme({
      shortId,
      shortURL,
      redirectURL: link,
      title: title || metadata.title,
      titleIsCustom: Boolean(title),
      description,
      icon,
      tags,
      qrCode: body.isQrCode ? await generateQrCode(shortURL) : null,
      expirationDate: expiresAt === undefined ? defaultExpiry() : expiresAt,
      userId: req.user._id,
    });
    applyMetadata(url, metadata);
    await url.save();

    res
      .status(201)
      .json({ message: "Short URL created successfully", data: toLink(url) });
  } catch (error) {
    handleError(res, error, "creating URL");
  }
};

export const getUrls = async (req, res) => {
  try {
    const { status } = req.query;
    const query = { userId: req.user._id };
    if (status === "archived") query.archived = true;
    else if (status === "active") query.archived = false;

    const urls = await URLScheme.find(query)
      .select(WITHOUT_CLICK_DATA)
      .sort({ createdAt: -1 })
      .lean();
    res.json(urls.map(toLink));
  } catch (error) {
    handleError(res, error, "listing URLs");
  }
};

export const getUrlById = async (req, res) => {
  try {
    const url = await URLScheme.findOne({
      shortId: req.params.id,
      userId: req.user._id,
    })
      .select(WITHOUT_CLICK_DATA)
      .lean();
    if (!url) return res.status(404).json({ message: "Link not found" });
    res.json(toLink(url));
  } catch (error) {
    handleError(res, error, "fetching URL");
  }
};

/** Partial update: only the fields present in the body are changed. */
export const updateUrl = async (req, res) => {
  try {
    const { body } = req;
    const url = await URLScheme.findOne({
      shortId: req.params.id,
      userId: req.user._id,
    }).select(WITHOUT_CLICK_DATA);
    if (!url) return res.status(404).json({ message: "Link not found" });

    const alias =
      body.customAlias && body.customAlias !== url.shortId
        ? parseAlias(body.customAlias)
        : null;
    if (alias) {
      if (await URLScheme.exists({ shortId: alias })) {
        throw new ValidationError(ALIAS_TAKEN, "customAlias");
      }
      url.shortId = alias;
      url.shortURL = shortUrlFor(alias);
    }

    if (body.link !== undefined) {
      const link = parseDestination(body.link, environment.baseUrl);
      if (link !== url.redirectURL) {
        url.redirectURL = link;
        const metadata = await getMetadata(link);
        applyMetadata(url, metadata);
        if (!url.titleIsCustom) url.title = metadata.title;
      }
    }

    if (body.title !== undefined) {
      const title = parseText(body.title, TITLE_MAX, "title");
      if (!title && !url.destinationMeta?.title) {
        // Links saved before previews existed have no stored metadata yet
        applyMetadata(url, await getMetadata(url.redirectURL));
      }
      // Clearing the title goes back to the destination's own title
      url.title = title || url.destinationMeta?.title || null;
      url.titleIsCustom = Boolean(title);
    }
    if (body.description !== undefined) {
      url.description = parseText(body.description, DESCRIPTION_MAX, "description");
    }
    if (body.icon !== undefined) {
      url.icon = body.icon
        ? parseImageDataUrl(body.icon, { maxBytes: ICON_MAX_BYTES, field: "icon" })
        : undefined;
    }
    if (body.tags !== undefined) url.tags = parseTags(body.tags);

    // An unchanged expiry is accepted even when it's already in the past, so
    // an expired link can still have its title fixed.
    if (body.expiresAt !== undefined) {
      const current = url.expirationDate?.getTime() ?? null;
      const requested = body.expiresAt ? new Date(body.expiresAt).getTime() : null;
      if (requested !== current) url.expirationDate = parseExpiry(body.expiresAt);
    }

    if (body.isQrCode === false) {
      url.qrCode = null;
    } else if ((body.isQrCode && !url.qrCode) || (alias && url.qrCode)) {
      // The QR code encodes the short URL, so a new alias needs a new code
      url.qrCode = await generateQrCode(url.shortURL);
    }

    await url.save();
    res.json({ message: "URL updated successfully", data: toLink(url) });
  } catch (error) {
    handleError(res, error, "updating URL");
  }
};

export const toggleArchiveStatus = async (req, res) => {
  try {
    const url = await URLScheme.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).select("archived");
    if (!url) return res.status(404).json({ message: "Link not found" });

    url.archived = !url.archived;
    await url.save();
    res.json({
      message: url.archived ? "Link archived" : "Link restored",
      archived: url.archived,
    });
  } catch (error) {
    handleError(res, error, "toggling archive status");
  }
};

export const deleteUrl = async (req, res) => {
  try {
    const { deletedCount } = await URLScheme.deleteOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deletedCount) return res.status(404).json({ message: "Link not found" });
    res.json({ message: "Link deleted" });
  } catch (error) {
    handleError(res, error, "deleting URL");
  }
};

// Analytics reads use lean(): Mongoose Maps don't survive Object.entries().
const ANALYTICS_FIELDS =
  "shortId shortURL redirectURL title logo icon.hash totalClicks uniqueVisitors " +
  "createdAt visitHistory clickTrends";

export const getAllLinksAnalytics = async (req, res) => {
  try {
    const { range, tz } = req.query;
    const links = await URLScheme.find({ userId: req.user._id })
      .select(ANALYTICS_FIELDS)
      .lean();

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    res.json({
      totalLinks: links.length,
      totalClicks: links.reduce((sum, link) => sum + (link.totalClicks || 0), 0),
      linksThisMonth: links.filter((link) => link.createdAt >= startOfMonth).length,
      topLinks: [...links]
        .sort((a, b) => (b.totalClicks || 0) - (a.totalClicks || 0))
        .slice(0, 5)
        .map(toLink),
      ...buildAnalytics(links, { range, timeZone: tz, now }),
    });
  } catch (error) {
    handleError(res, error, "fetching analytics");
  }
};

export const getSingleLinkAnalytics = async (req, res) => {
  try {
    const { range, tz } = req.query;
    const link = await URLScheme.findOne({
      _id: req.params.id,
      userId: req.user._id,
    })
      .select(ANALYTICS_FIELDS)
      .lean();
    if (!link) return res.status(404).json({ message: "Link not found" });

    res.json({
      totalClicks: link.totalClicks || 0,
      uniqueVisitors: link.uniqueVisitors || 0,
      ...buildAnalytics([link], { range, timeZone: tz }),
    });
  } catch (error) {
    handleError(res, error, "fetching link analytics");
  }
};
