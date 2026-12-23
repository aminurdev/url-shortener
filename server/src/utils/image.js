import { createHash } from "node:crypto";
import { ValidationError } from "./links.js";

/**
 * Validates images uploaded as data URLs. The declared MIME type is never
 * trusted: the format is read from the file's magic bytes. Only PNG and JPEG
 * are accepted because those are the formats every chat app renders in link
 * previews (SVG/ICO/WebP are commonly ignored), and neither can carry script.
 */

// WhatsApp drops preview images that are too heavy, so stay well below that.
export const ICON_MAX_BYTES = 300 * 1024;
export const AVATAR_MAX_BYTES = 100 * 1024;

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function readPng(data) {
  if (data.length < 24 || !data.subarray(0, 8).equals(PNG_SIGNATURE)) return null;
  return {
    contentType: "image/png",
    width: data.readUInt32BE(16),
    height: data.readUInt32BE(20),
  };
}

function readJpeg(data) {
  if (data.length < 4 || data[0] !== 0xff || data[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 9 < data.length) {
    if (data[offset] !== 0xff) return null;
    const marker = data[offset + 1];
    // SOF0–SOF15 hold the dimensions, except DHT (C4), JPG (C8) and DAC (CC)
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return {
        contentType: "image/jpeg",
        height: data.readUInt16BE(offset + 5),
        width: data.readUInt16BE(offset + 7),
      };
    }
    offset += 2 + data.readUInt16BE(offset + 2);
  }
  return null;
}

/**
 * @param {string} dataUrl
 * @param {{ maxBytes: number, field: string }} options
 * @returns {{ data: Buffer, contentType: string, width: number, height: number, hash: string }}
 */
export function parseImageDataUrl(dataUrl, { maxBytes, field }) {
  const match = /^data:image\/[a-z+.-]+;base64,([a-z0-9+/=]+)$/i.exec(
    String(dataUrl || "")
  );
  if (!match) throw new ValidationError("Upload a PNG or JPEG image", field);

  const data = Buffer.from(match[1], "base64");
  if (data.length > maxBytes) {
    throw new ValidationError(
      `Image must be smaller than ${Math.round(maxBytes / 1024)} KB`,
      field
    );
  }
  const image = readPng(data) || readJpeg(data);
  if (!image || !image.width || !image.height) {
    throw new ValidationError("Upload a PNG or JPEG image", field);
  }
  return {
    data,
    ...image,
    hash: createHash("sha256").update(data).digest("hex").slice(0, 12),
  };
}
