"use client";

import { Mail, Share2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FaFacebookF, FaLinkedinIn, FaTelegram, FaWhatsapp, FaXTwitter } from "react-icons/fa6";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { linkTitle } from "@/lib/format";
import { previewOf } from "@/lib/link-preview";
import { ShortLink } from "@/types";
import { ChatPreview } from "./chat-preview";
import { CopyButton } from "./copy-button";

function ensureAbsoluteUrl(raw: string): string {
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

interface ShareTarget {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  external: boolean;
  href: (url: string, title: string) => string;
}

const TARGETS: ShareTarget[] = [
  {
    name: "WhatsApp",
    icon: FaWhatsapp,
    external: true,
    href: (url, title) =>
      `https://api.whatsapp.com/send?text=${encodeURIComponent(title ? `${title} ${url}` : url)}`,
  },
  {
    name: "Telegram",
    icon: FaTelegram,
    external: true,
    href: (url, title) =>
      `https://t.me/share/url?url=${encodeURIComponent(url)}${title ? `&text=${encodeURIComponent(title)}` : ""}`,
  },
  {
    name: "Facebook",
    icon: FaFacebookF,
    external: true,
    href: (url) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  },
  {
    name: "X",
    icon: FaXTwitter,
    external: true,
    href: (url, title) =>
      `https://x.com/intent/tweet?url=${encodeURIComponent(url)}${title ? `&text=${encodeURIComponent(title)}` : ""}`,
  },
  {
    name: "LinkedIn",
    icon: FaLinkedinIn,
    external: true,
    href: (url) =>
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  },
  {
    name: "Email",
    icon: Mail,
    external: false,
    href: (url, title) =>
      `mailto:?subject=${encodeURIComponent(title || "Shared link")}&body=${encodeURIComponent(url)}`,
  },
];

interface ShareDialogProps {
  link: ShortLink | null;
  onClose: () => void;
  /** Shown right after creating the link. */
  isNew?: boolean;
}

export function ShareDialog({ link, onClose, isNew }: ShareDialogProps) {
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare(typeof navigator.share === "function"), []);

  // Keeps the content in place while the closing animation runs
  const [shown, setShown] = useState(link);
  useEffect(() => {
    if (link) setShown(link);
  }, [link]);

  const shareUrl = shown ? ensureAbsoluteUrl(shown.shortURL) : "";
  const shareTitle = shown ? linkTitle(shown) : "";

  return (
    <Dialog open={Boolean(link)} onOpenChange={(open) => !open && onClose()}>
      {shown && (
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isNew ? "Your link is ready" : "Share link"}</DialogTitle>
            <DialogDescription>
              {isNew
                ? "Copy it or share it directly."
                : "Preview how this link appears when shared."}
            </DialogDescription>
          </DialogHeader>

          <div className="flex gap-2">
            <Input
              readOnly
              value={shown.shortURL}
              aria-label="Short link"
              className="font-mono"
              onFocus={(event) => event.target.select()}
            />
            <CopyButton value={shown.shortURL} variant="default" size="default" />
          </div>

          <div className="rounded-lg bg-chat-wall p-4">
            <ChatPreview preview={previewOf(shown)} shortURL={shown.shortURL} />
          </div>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {TARGETS.map(({ name, icon: Icon, external, href }) => (
              <a
                key={name}
                href={href(shareUrl, shareTitle)}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
                aria-label={`Share on ${name}`}
                className="flex flex-col items-center gap-1.5 rounded-md border bg-card px-2 py-2.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Icon className="h-4 w-4 shrink-0 text-foreground" />
                <span className="truncate">{name}</span>
              </a>
            ))}
          </div>

          {(canShare || isNew) && (
            <div className="flex flex-wrap gap-2">
              {canShare && (
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() =>
                    // Rejects when the user closes the share sheet
                    navigator
                      .share({ title: shareTitle, url: shareUrl })
                      .catch(() => {})
                  }
                >
                  <Share2 /> More apps
                </Button>
              )}
              {isNew && (
                <Button variant="outline" className="flex-1" asChild>
                  <Link href={`/dashboard/links/${shown.shortId}`}>View link</Link>
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      )}
    </Dialog>
  );
}
