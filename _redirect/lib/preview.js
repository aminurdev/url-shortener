/**
 * Open Graph / Social Chat Link Preview engine.
 *
 * Detects link-preview crawlers (WhatsApp, Telegram, Discord, Slack, iMessage,
 * Facebook, X/Twitter, LinkedIn, etc.) so they receive custom title, description,
 * and icon metadata instead of being blindly 302-redirected to the target site.
 */

const BOT_UA_PATTERNS = [
  /whatsapp/i,
  /facebookexternalhit/i,
  /facebot/i,
  /meta-externalagent/i,
  /twitterbot/i,
  /telegrambot/i,
  /discordbot/i,
  /slackbot/i,
  /slack-imgproxy/i,
  /linkedinbot/i,
  /skypeuripreview/i,
  /viber/i,
  /line\//i,
  /line-poker/i,
  /kakaotalk/i,
  /snapchat/i,
  /pinterest/i,
  /redditbot/i,
  /applebot/i,
  /imessage/i,
  /signal/i,
  /microsoft\s?teams/i,
  /mattermost/i,
  /rocketchat/i,
  /embedly/i,
  /quora link preview/i,
  /outbrain/i,
  /vkshare/i,
  /w3c_validator/i,
  /bingpreview/i,
  /google-inspectiontool/i,
  /googleother/i,
  /developers\.google\.com\/\+\/web\/snippet/i,
  /iframely/i,
  /unfurl/i,
  /linkpreview/i,
];

const DATA_URI_IMAGE_RE =
  /^data:(image\/(?:png|jpeg|jpg|webp|gif|svg\+xml|x-icon|vnd\.microsoft\.icon));base64,([A-Za-z0-9+/=\s]+)$/i;

const MAX_ICON_BYTES = 1024 * 1024; // 1 MB safety cap

function isLinkPreviewBot(userAgent = "") {
  if (!userAgent || typeof userAgent !== "string") return false;
  return BOT_UA_PATTERNS.some((pattern) => pattern.test(userAgent));
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function parseDataUriImage(dataUri) {
  if (!dataUri || typeof dataUri !== "string") return null;
  const match = dataUri.trim().match(DATA_URI_IMAGE_RE);
  if (!match) return null;

  const mimeType =
    match[1].toLowerCase() === "image/jpg" ? "image/jpeg" : match[1].toLowerCase();
  const base64Body = match[2].replace(/\s+/g, "");
  const buffer = Buffer.from(base64Body, "base64");

  if (!buffer.length || buffer.length > MAX_ICON_BYTES) {
    return null;
  }

  return { mimeType, buffer };
}

function getSafeOrigin(req) {
  const protoHeader = String(req.headers["x-forwarded-proto"] || "")
    .split(",")[0]
    .trim();
  const protocol = protoHeader || req.protocol || "https";
  const host =
    String(req.headers["x-forwarded-host"] || req.get("host") || "")
      .split(",")[0]
      .trim();

  if (host) {
    return `${protocol}://${host}`;
  }
  return (process.env.PUBLIC_BASE_URL || "").replace(/\/$/, "");
}

function getDisplayHost(urlString) {
  try {
    return new URL(urlString).hostname.replace(/^www\./, "");
  } catch {
    return "Shorten";
  }
}

/**
 * Resolves the publicly fetchable HTTPS/HTTP image URL for OG tags.
 * Chat platforms (WhatsApp, Slack, Discord, Telegram) ignore `data:` URIs in
 * `og:image`, so base64 custom icons are served via `/preview-image/:shortId`.
 */
function resolvePreviewImageUrl(entry, publicOrigin) {
  const candidate = entry.customIcon || entry.logo || "";
  if (!candidate) return null;

  if (candidate.startsWith("data:image/")) {
    const version = entry.updatedAt
      ? new Date(entry.updatedAt).getTime()
      : Date.now();
    const base = (publicOrigin || "").replace(/\/$/, "");
    if (!base) return null;
    return `${base}/preview-image/${encodeURIComponent(
      entry.shortId
    )}?v=${version}`;
  }

  if (/^https?:\/\//i.test(candidate)) {
    return candidate;
  }

  return null;
}

/**
 * Renders an Open Graph + Twitter Card HTML document for chat/social link previews.
 * When `isPreviewInspection` is false, a lightweight JS redirect ensures any
 * misidentified regular browser still lands on the destination immediately while
 * crawlers (which do not execute JS) read the custom metadata cleanly.
 */
function buildPreviewHtml(entry, publicOrigin, options = {}) {
  const { isPreviewInspection = false } = options;

  const destinationHost = getDisplayHost(entry.redirectURL);
  const title = (entry.title && entry.title.trim()) || destinationHost;
  const description =
    (entry.description && entry.description.trim()) ||
    `Open ${title} via Shorten (${destinationHost})`;
  const imageUrl = resolvePreviewImageUrl(entry, publicOrigin);
  const canonicalUrl =
    entry.shortURL ||
    (publicOrigin ? `${publicOrigin}/${entry.shortId}` : entry.redirectURL);
  const redirectUrl = entry.redirectURL;

  const escapedTitle = escapeHtml(title);
  const escapedDesc = escapeHtml(description);
  const escapedCanonical = escapeHtml(canonicalUrl);
  const escapedRedirect = escapeHtml(redirectUrl);
  const escapedSiteName = escapeHtml(destinationHost);
  const escapedImage = imageUrl ? escapeHtml(imageUrl) : "";
  const safeJsonRedirect = JSON.stringify(redirectUrl).replace(/</g, "\\u003c");

  const imageMetaTags = escapedImage
    ? `
    <link rel="icon" href="${escapedImage}" />
    <link rel="apple-touch-icon" href="${escapedImage}" />
    <meta property="og:image" content="${escapedImage}" />
    <meta property="og:image:secure_url" content="${escapedImage}" />
    <meta property="og:image:alt" content="${escapedTitle}" />
    <meta name="twitter:image" content="${escapedImage}" />
    <meta itemprop="image" content="${escapedImage}" />`
    : "";

  const jsRedirectScript = isPreviewInspection
    ? ""
    : `<script>window.location.replace(${safeJsonRedirect});</script>`;

  return `<!DOCTYPE html>
<html lang="en" prefix="og: https://ogp.me/ns#">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapedTitle}</title>
  <meta name="description" content="${escapedDesc}" />
  <meta itemprop="name" content="${escapedTitle}" />
  <meta itemprop="description" content="${escapedDesc}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="${escapedSiteName}" />
  <meta property="og:url" content="${escapedCanonical}" />
  <meta property="og:title" content="${escapedTitle}" />
  <meta property="og:description" content="${escapedDesc}" />${imageMetaTags}
  <meta name="twitter:card" content="${escapedImage ? "summary_large_image" : "summary"}" />
  <meta name="twitter:title" content="${escapedTitle}" />
  <meta name="twitter:description" content="${escapedDesc}" />
  ${jsRedirectScript}
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #f8fafc;
      color: #0f172a;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      max-width: 480px;
      width: 100%;
      padding: 28px;
      box-shadow: 0 10px 30px -12px rgba(15, 23, 42, 0.12);
    }
    .header {
      display: flex;
      align-items: center;
      gap: 14px;
      margin-bottom: 14px;
    }
    .icon {
      width: 52px;
      height: 52px;
      border-radius: 12px;
      object-fit: cover;
      border: 1px solid #e2e8f0;
      background: #f1f5f9;
      flex-shrink: 0;
    }
    .title {
      font-size: 18px;
      font-weight: 600;
      line-height: 1.3;
      color: #0f172a;
    }
    .host {
      font-size: 12px;
      color: #64748b;
      margin-top: 2px;
    }
    .desc {
      font-size: 14px;
      line-height: 1.5;
      color: #475569;
      margin-bottom: 20px;
    }
    .cta {
      display: inline-block;
      background: #2563eb;
      color: #ffffff;
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      padding: 10px 18px;
      border-radius: 8px;
    }
  </style>
</head>
<body>
  <main class="card">
    <div class="header">
      ${
        escapedImage
          ? `<img class="icon" src="${escapedImage}" alt="${escapedTitle}" />`
          : ""
      }
      <div>
        <h1 class="title">${escapedTitle}</h1>
        <p class="host">${escapedSiteName}</p>
      </div>
    </div>
    <p class="desc">${escapedDesc}</p>
    <a class="cta" href="${escapedRedirect}" rel="noopener noreferrer">Continue to destination</a>
  </main>
</body>
</html>`;
}

function buildStatusHtml({ statusCode, title, message, homeUrl }) {
  const safeTitle = escapeHtml(title);
  const safeMessage = escapeHtml(message);
  const safeHome = escapeHtml(homeUrl || "/");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle} — Shorten</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #f8fafc;
      color: #0f172a;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .box {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      max-width: 440px;
      width: 100%;
      padding: 36px 28px;
      text-align: center;
      box-shadow: 0 10px 30px -12px rgba(15, 23, 42, 0.12);
    }
    .code {
      display: inline-block;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.08em;
      color: #2563eb;
      background: #eff6ff;
      padding: 4px 10px;
      border-radius: 999px;
      margin-bottom: 14px;
    }
    h1 { font-size: 22px; font-weight: 700; margin-bottom: 8px; }
    p { font-size: 14px; color: #475569; line-height: 1.5; margin-bottom: 24px; }
    a {
      display: inline-block;
      background: #0f172a;
      color: #ffffff;
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      padding: 10px 20px;
      border-radius: 8px;
    }
  </style>
</head>
<body>
  <main class="box">
    <span class="code">HTTP ${statusCode}</span>
    <h1>${safeTitle}</h1>
    <p>${safeMessage}</p>
    <a href="${safeHome}">Go to Shorten</a>
  </main>
</body>
</html>`;
}

module.exports = {
  isLinkPreviewBot,
  escapeHtml,
  parseDataUriImage,
  getSafeOrigin,
  resolvePreviewImageUrl,
  buildPreviewHtml,
  buildStatusHtml,
};
