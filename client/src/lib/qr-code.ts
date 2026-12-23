import { downloadBlob } from "./download";

/** The stored QR code (black on white SVG data URL) as recoloured SVG text. */
export function recolorQrCode(dataUrl: string, color: string): string {
  const svg = atob(dataUrl.slice(dataUrl.indexOf(",") + 1));
  return svg.replace(/#000000/g, color);
}

export const svgToDataUrl = (svg: string) => `data:image/svg+xml;base64,${btoa(svg)}`;

export const downloadQrSvg = (svg: string, name: string) =>
  downloadBlob(`${name}.svg`, new Blob([svg], { type: "image/svg+xml" }));

export async function downloadQrPng(svg: string, name: string, size = 1024) {
  const image = new Image(size, size);
  image.src = svgToDataUrl(svg);
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable");
  context.imageSmoothingEnabled = false; // keep module edges crisp
  context.drawImage(image, 0, 0, size, size);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Could not create the PNG");
  downloadBlob(`${name}.png`, blob);
}
