import { isPublicHttpUrl } from "./urlSafety.js";

const SAFE_DATA_IMAGE_RE =
  /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;
const MAX_BASE64_BYTES = 750 * 1024; // 750 KB decoded image cap
const ALIAS_RE = /^[a-zA-Z0-9_-]{3,32}$/;

const RESERVED_ALIASES = new Set([
  "api",
  "auth",
  "health",
  "preview-image",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
  "login",
  "signup",
  "dashboard",
  "admin",
  "settings",
  "docs",
  "terms",
  "privacy",
  "url",
]);

/**
 * Validates an optional custom icon or user avatar.
 * Accepts:
 * - null / "" (clears the field)
 * - base64 PNG/JPEG/WebP/GIF data URI up to 750 KB
 * - public http(s):// image URL (SSRF-checked)
 */
export async function validateImageInput(rawValue) {
  if (rawValue === null || rawValue === undefined || rawValue === "") {
    return { valid: true, value: null };
  }

  if (typeof rawValue !== "string") {
    return { valid: false, message: "Image must be a URL or uploaded image." };
  }

  const trimmed = rawValue.trim();
  if (!trimmed) {
    return { valid: true, value: null };
  }

  if (trimmed.startsWith("data:")) {
    if (!SAFE_DATA_IMAGE_RE.test(trimmed)) {
      return {
        valid: false,
        message: "Only PNG, JPEG, WebP, or GIF images are supported.",
      };
    }
    const base64Part = trimmed.split(",")[1]?.replace(/\s+/g, "") || "";
    const byteLength = Buffer.byteLength(base64Part, "base64");
    if (byteLength === 0 || byteLength > MAX_BASE64_BYTES) {
      return {
        valid: false,
        message: "Uploaded image must be smaller than 750 KB.",
      };
    }
    return { valid: true, value: trimmed };
  }

  if (/^https?:\/\//i.test(trimmed)) {
    if (trimmed.length > 2048) {
      return { valid: false, message: "Image URL is too long." };
    }
    const isPublic = await isPublicHttpUrl(trimmed);
    if (!isPublic) {
      return {
        valid: false,
        message: "Image URL must point to a valid public http(s) address.",
      };
    }
    return { valid: true, value: trimmed };
  }

  return {
    valid: false,
    message: "Please enter a valid http(s) image URL or upload an image file.",
  };
}

/**
 * Validates custom aliases (3-32 alphanumeric/hyphen/underscore chars, non-reserved).
 */
export function validateCustomAlias(rawAlias) {
  if (rawAlias === null || rawAlias === undefined || rawAlias === "") {
    return { valid: true, value: null };
  }
  const alias = String(rawAlias).trim();
  if (!alias) {
    return { valid: true, value: null };
  }
  if (!ALIAS_RE.test(alias)) {
    return {
      valid: false,
      message:
        "Custom alias must be 3–32 characters using only letters, numbers, hyphens, and underscores.",
    };
  }
  if (RESERVED_ALIASES.has(alias.toLowerCase())) {
    return {
      valid: false,
      message: "That custom alias is reserved. Please choose another.",
    };
  }
  return { valid: true, value: alias };
}

/**
 * Normalizes tag input from either `string[]` or `{ id, text }[]` into clean unique strings.
 */
export function normalizeTags(rawTags) {
  if (!Array.isArray(rawTags)) return [];
  const seen = new Set();
  const result = [];

  for (const item of rawTags) {
    const text =
      typeof item === "string"
        ? item.trim()
        : item && typeof item.text === "string"
        ? item.text.trim()
        : "";
    if (!text) continue;
    const clipped = text.slice(0, 30);
    const key = clipped.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(clipped);
    }
    if (result.length >= 10) break;
  }

  return result;
}

export function decodeMapKey(key) {
  return String(key || "")
    .replace(/__dot__/g, ".")
    .replace(/__dollar__/g, "$");
}

/**
 * Safely converts a Mongoose Map OR plain object into a plain object with decoded keys.
 */
export function mapToPlainObject(mapOrObj, decodeKeys = true) {
  const out = {};
  if (!mapOrObj) return out;

  const entries =
    mapOrObj instanceof Map
      ? Array.from(mapOrObj.entries())
      : typeof mapOrObj.toJSON === "function"
      ? Object.entries(mapOrObj.toJSON())
      : Object.entries(mapOrObj);

  for (const [rawKey, rawVal] of entries) {
    const count = Number(rawVal);
    if (!Number.isFinite(count) || count <= 0) continue;
    const key = decodeKeys ? decodeMapKey(rawKey) : String(rawKey);
    out[key] = (out[key] || 0) + count;
  }

  return out;
}

/**
 * Masks the last segment of an IP address for privacy-friendly analytics display.
 */
export function maskIpAddress(ip) {
  if (!ip || typeof ip !== "string") return "";
  const clean = ip.trim();
  if (clean.includes(".")) {
    const parts = clean.split(".");
    if (parts.length === 4) {
      return `${parts[0]}.${parts[1]}.${parts[2]}.xxx`;
    }
  }
  if (clean.includes(":")) {
    const parts = clean.split(":");
    return `${parts.slice(0, 3).join(":")}:xxxx`;
  }
  return "";
}
