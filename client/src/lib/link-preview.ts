import { ShortLink } from "@/types";
import { hostOf } from "./format";

export interface LinkPreview {
  title: string;
  description: string | null;
  image: string | null;
  /** An uploaded icon is a square; a destination's own image is a banner. */
  imageKind: "icon" | "banner";
}

/** Loads third-party images through our own origin (SSRF-checked). */
export const proxied = (url: string) =>
  `/api/proxyImage?imageUrl=${encodeURIComponent(url)}`;

/**
 * What a chat app shows for a link. Mirrors getPreview() in the redirect
 * service: the owner's values win, the destination's own fill the gaps.
 */
export function resolvePreview(link: {
  redirectURL: string;
  title?: string | null;
  description?: string | null;
  icon?: string | null;
  meta?: ShortLink["destinationMeta"] | null;
}): LinkPreview {
  const { meta } = link;
  return {
    title: link.title || meta?.title || hostOf(link.redirectURL),
    description: link.description || meta?.description || null,
    image: link.icon || (meta?.image ? proxied(meta.image) : null),
    imageKind: link.icon ? "icon" : "banner",
  };
}

export const previewOf = (link: ShortLink) =>
  resolvePreview({ ...link, icon: link.iconUrl, meta: link.destinationMeta });
