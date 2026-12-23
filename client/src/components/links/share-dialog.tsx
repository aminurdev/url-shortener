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

// Only WhatsApp, X and email need text; the others build a card themselves
const TARGETS = [
  { name: "WhatsApp", icon: FaWhatsapp, href: (url: string) => `https://wa.me/?text=${url}` },
  { name: "Telegram", icon: FaTelegram, href: (url: string) => `https://t.me/share/url?url=${url}` },
  { name: "Facebook", icon: FaFacebookF, href: (url: string) => `https://www.facebook.com/sharer/sharer.php?u=${url}` },
  { name: "X", icon: FaXTwitter, href: (url: string) => `https://twitter.com/intent/tweet?url=${url}` },
  { name: "LinkedIn", icon: FaLinkedinIn, href: (url: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${url}` },
  { name: "Email", icon: Mail, href: (url: string, title: string) => `mailto:?subject=${title}&body=${url}` },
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

  return (
    <Dialog open={Boolean(link)} onOpenChange={(open) => !open && onClose()}>
      {shown && (
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isNew ? "Your link is ready" : "Share link"}</DialogTitle>
            <DialogDescription>
              {isNew
                ? "Copy it, or send it straight to a chat."
                : "This is how it appears when you send it in a chat."}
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

          <div className="grid grid-cols-6 gap-1">
            {TARGETS.map(({ name, icon: Icon, href }) => (
              <a
                key={name}
                href={href(
                  encodeURIComponent(shown.shortURL),
                  encodeURIComponent(linkTitle(shown))
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center gap-1.5 rounded-md py-2 text-xs text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Icon className="h-5 w-5 text-foreground" />
                {name}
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
                      .share({ title: linkTitle(shown), url: shown.shortURL })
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
