"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Copy, ExternalLink, Mail } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  FaFacebook,
  FaXTwitter,
  FaLinkedin,
  FaWhatsapp,
  FaTelegram,
} from "react-icons/fa6";

type ShareModalProps = {
  isOpen: boolean;
  closeDialog: () => void;
  shortUrl: string;
  title?: string;
};

export function ShareModal({
  isOpen,
  closeDialog,
  shortUrl,
  title,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  const shareText = title ? `${title} — ${shortUrl}` : shortUrl;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const platforms = [
    {
      label: "WhatsApp",
      icon: FaWhatsapp,
      className: "text-emerald-600 hover:bg-emerald-500/10 hover:border-emerald-500/40",
      href: `https://wa.me/?text=${encodeURIComponent(shareText)}`,
    },
    {
      label: "Telegram",
      icon: FaTelegram,
      className: "text-sky-500 hover:bg-sky-500/10 hover:border-sky-500/40",
      href: `https://t.me/share/url?url=${encodeURIComponent(
        shortUrl
      )}&text=${encodeURIComponent(title || "")}`,
    },
    {
      label: "X",
      icon: FaXTwitter,
      className: "text-foreground hover:bg-muted",
      href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(
        shortUrl
      )}&text=${encodeURIComponent(title || "")}`,
    },
    {
      label: "Facebook",
      icon: FaFacebook,
      className: "text-blue-600 hover:bg-blue-600/10 hover:border-blue-600/40",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
        shortUrl
      )}`,
    },
    {
      label: "LinkedIn",
      icon: FaLinkedin,
      className: "text-blue-700 hover:bg-blue-700/10 hover:border-blue-700/40",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
        shortUrl
      )}`,
    },
    {
      label: "Email",
      icon: Mail,
      className: "text-muted-foreground hover:bg-muted",
      href: `mailto:?subject=${encodeURIComponent(
        title || "Check out this link"
      )}&body=${encodeURIComponent(shareText)}`,
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeDialog()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share short link</DialogTitle>
          <DialogDescription>
            Share your link across chat apps with your custom title and icon
            preview.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-1">
          <div className="flex items-center gap-2 rounded-lg border bg-muted/50 p-2 pl-3">
            <p className="text-sm font-mono font-medium truncate flex-1">
              {shortUrl}
            </p>
            <Button size="sm" variant="secondary" onClick={handleCopy}>
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 mr-1.5 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 mr-1.5" />
                  Copy
                </>
              )}
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {platforms.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => window.open(p.href, "_blank", "noopener,noreferrer")}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border py-3 px-2 transition-colors ${p.className}`}
              >
                <p.icon className="h-5 w-5" />
                <span className="text-xs font-medium text-foreground">
                  {p.label}
                </span>
              </button>
            ))}
          </div>

          {shortUrl && (
            <div className="pt-2 border-t flex justify-end">
              <a
                href={`${shortUrl}?preview=1`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
              >
                Inspect Open Graph preview card
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
