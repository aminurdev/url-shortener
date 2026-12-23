export type ImageFit = "cover" | "contain";

/** Decoded size of a base64 data URL in bytes. */
const byteSize = (dataUrl: string) =>
  Math.floor(((dataUrl.length - dataUrl.indexOf(",") - 1) * 3) / 4);

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("This file isn't an image your browser can open."));
    };
    image.src = url;
  });
}

/**
 * Turns any image the browser can open into a square PNG or JPEG data URL
 * under `maxBytes`. Chat apps want small, opaque, square images, so
 * transparent areas become white.
 */
export async function toSquareImage(
  file: File,
  { size, maxBytes, fit = "cover" }: { size: number; maxBytes: number; fit?: ImageFit }
): Promise<string> {
  if (file.size > 15 * 1024 * 1024) {
    throw new Error("Choose an image under 15 MB.");
  }
  const image = await loadImage(file);
  // SVGs without dimensions report 0
  const width = image.naturalWidth || size;
  const height = image.naturalHeight || size;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser can't process images.");

  const scale =
    fit === "cover"
      ? size / Math.min(width, height)
      : (size * 0.88) / Math.max(width, height);
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, size, size);
  context.imageSmoothingQuality = "high";
  context.drawImage(
    image,
    (size - width * scale) / 2,
    (size - height * scale) / 2,
    width * scale,
    height * scale
  );

  const png = canvas.toDataURL("image/png");
  if (byteSize(png) <= maxBytes) return png;
  for (const quality of [0.9, 0.8, 0.65, 0.5]) {
    const jpeg = canvas.toDataURL("image/jpeg", quality);
    if (byteSize(jpeg) <= maxBytes) return jpeg;
  }
  throw new Error("This image is too detailed to shrink. Try another one.");
}
