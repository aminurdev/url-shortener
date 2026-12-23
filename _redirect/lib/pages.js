/** HTML served by the redirect service. All dynamic values are escaped. */

const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ENTITIES[char]);

/**
 * Whether the owner customised how this link looks when shared. If not,
 * crawlers are redirected so chats show the destination's own preview.
 */
const hasCustomPreview = (link) =>
  Boolean(link.titleIsCustom || link.description || link.icon?.hash);

/** Resolves what a chat app should show for a link. */
function getPreview(link) {
  const meta = link.destinationMeta || {};
  const preview = {
    url: link.shortURL,
    destination: link.redirectURL,
    title: link.title || meta.title || new URL(link.redirectURL).hostname,
    description: link.description || meta.description || "",
    image: null,
  };

  if (link.icon?.hash) {
    const origin = new URL(link.shortURL).origin;
    preview.image = {
      url: `${origin}/icons/${encodeURIComponent(link.shortId)}?v=${link.icon.hash}`,
      type: link.icon.contentType,
      width: link.icon.width,
      height: link.icon.height,
    };
  } else if (meta.image) {
    preview.image = { url: meta.image };
  }
  return preview;
}

/** Encodes a string for use inside an inline <script>. */
const toScriptString = (value) => JSON.stringify(String(value)).replace(/</g, "\\u003c");

/**
 * Open Graph document for link-preview crawlers. Crawlers don't run scripts,
 * so the script only moves on a person whose browser was mistaken for one.
 */
function renderPreview(link) {
  const { url, destination, title, description, image } = getPreview(link);
  const tags = [
    ["og:type", "website"],
    ["og:url", url],
    ["og:title", title],
    ["og:description", description],
    ["og:image", image?.url],
    ["og:image:secure_url", image?.url.startsWith("https:") ? image.url : null],
    ["og:image:type", image?.type],
    ["og:image:width", image?.width],
    ["og:image:height", image?.height],
    ["og:image:alt", image ? title : null],
  ]
    .filter(([, content]) => content)
    .map(([name, content]) => `<meta property="${name}" content="${escapeHtml(content)}">`);

  // A square icon belongs in the compact card, a destination banner in the big one
  const card = image && !link.icon?.hash ? "summary_large_image" : "summary";

  return `<!doctype html>
<html lang="en" prefix="og: https://ogp.me/ns#">
<head>
<meta charset="utf-8">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
${tags.join("\n")}
<meta name="twitter:card" content="${card}">
<meta name="twitter:title" content="${escapeHtml(title)}">
${description ? `<meta name="twitter:description" content="${escapeHtml(description)}">\n` : ""}${
    image
      ? `<meta name="twitter:image" content="${escapeHtml(image.url)}">
<link rel="icon" href="${escapeHtml(image.url)}">\n`
      : ""
  }<meta name="robots" content="noindex">
</head>
<body>
<a href="${escapeHtml(destination)}">${escapeHtml(title)}</a>
<script>location.replace(${toScriptString(destination)})</script>
</body>
</html>
`;
}

const MESSAGES = {
  notFound: {
    status: 404,
    title: "This link doesn’t exist",
    text: "Check the address for typos, or ask whoever shared it for a new link.",
  },
  archived: {
    status: 410,
    title: "This link is no longer active",
    text: "Its owner has turned it off. Ask them for an up-to-date link.",
  },
  expired: {
    status: 410,
    title: "This link has expired",
    text: "It was only available for a limited time. Ask whoever shared it for a new one.",
  },
  error: {
    status: 500,
    title: "Something went wrong",
    text: "The link couldn’t be opened. Try again in a moment.",
  },
};

/** Page for a visitor whose link can't be opened. */
function renderMessage(kind, homeUrl) {
  const { title, text } = MESSAGES[kind];
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${title}</title>
<style>
  :root { color-scheme: light dark; --bg: #f5f7fa; --fg: #0f1a2e; --muted: #5b6678; --accent: #2563eb; --line: #d9dfe8; }
  @media (prefers-color-scheme: dark) { :root { --bg: #0b1220; --fg: #eef2f8; --muted: #9aa6b8; --accent: #6ea0ff; --line: #263044; } }
  body { margin: 0; min-height: 100vh; display: flex; flex-direction: column; background: var(--bg); color: var(--fg); font: 16px/1.6 system-ui, -apple-system, "Segoe UI", sans-serif; }
  main { margin: auto; max-width: 26rem; padding: 2rem 1.5rem; }
  h1 { margin: 0 0 .5rem; font-size: 1.625rem; line-height: 1.25; letter-spacing: -.02em; }
  p { margin: 0; color: var(--muted); }
  footer { padding: 1.25rem 1.5rem; border-top: 1px solid var(--line); text-align: center; font-size: .875rem; }
  a { color: var(--accent); }
</style>
</head>
<body>
<main><h1>${title}</h1><p>${text}</p></main>
<footer><a href="${escapeHtml(homeUrl)}">Make your own short link with Shorten</a></footer>
</body>
</html>
`;
}

module.exports = { MESSAGES, escapeHtml, getPreview, hasCustomPreview, renderMessage, renderPreview };
