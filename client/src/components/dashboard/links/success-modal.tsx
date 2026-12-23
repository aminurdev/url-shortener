/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Mail,
} from "lucide-react";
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

type LinkAlertDialogProps = {
  isOpen: boolean;
  closeDialog: () => void;
  shortUrl: string;
  shortId?: string;
  title?: string;
  qrCode?: string | null;
};

export function LinkAlertDialog({
  isOpen,
  closeDialog,
  shortUrl,
  shortId,
  title,
  qrCode,
}: LinkAlertDialogProps) {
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

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeDialog()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle>Your short link is live!</DialogTitle>
              <DialogDescription>
                Copy or share it directly to WhatsApp and social channels.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2 rounded-lg border bg-muted/50 p-2 pl-3">
            <p className="text-sm font-mono font-semibold text-primary truncate flex-1">
              {shortUrl}
            </p>
            <Button size="sm" onClick={handleCopy}>
              {copied ? (
                <>
                  <Check className="mr-1.5 h-3.5 w-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="mr-1.5 h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </Button>
          </div>

          {qrCode && (
            <div className="flex flex-col items-center gap-2 rounded-xl border bg-background p-4">
              <div className="h-36 w-36 bg-white p-2 rounded-lg border">
                <img
                  src={qrCode}
                  alt="Generated QR code"
                  className="h-full w-full object-contain"
                />
              </div>
              {shortId && (
                <Button variant="link" size="sm" asChild className="h-auto p-0">
                  <Link href={`/dashboard/links/qr-code/${shortId}`}>
                    Open full QR Code & Download PNG
                  </Link>
                </Button>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" asChild>
              <Link
                href={
                  shortId ? `/dashboard/links/${shortId}` : "/dashboard/links"
                }
              >
                <BarChart3 className="mr-2 h-4 w-4" />
                Link Analytics
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <a
                href={`${shortUrl}?preview=1`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                Chat Preview
              </a>
            </Button>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t">
            <Button
              variant="outline"
              size="icon"
              className="flex-1 h-10 hover:bg-emerald-500/10"
              onClick={() =>
                window.open(
                  `https://wa.me/?text=${encodeURIComponent(shareText)}`,
                  "_blank",
                  "noopener,noreferrer"
                )
              }
              aria-label="Share on WhatsApp"
            >
              <FaWhatsapp className="h-5 w-5 text-emerald-500" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="flex-1 h-10 hover:bg-sky-500/10"
              onClick={() =>
                window.open(
                  `https://t.me/share/url?url=${encodeURIComponent(shortUrl)}`,
                  "_blank",
                  "noopener,noreferrer"
                )
              }
              aria-label="Share on Telegram"
            >
              <FaTelegram className="h-5 w-5 text-sky-500" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="flex-1 h-10 hover:bg-blue-500/10"
              onClick={() =>
                window.open(
                  `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                    shortUrl
                  )}`,
                  "_blank",
                  "noopener,noreferrer"
                )
              }
              aria-label="Share on Facebook"
            >
              <FaFacebook className="h-5 w-5 text-blue-600" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="flex-1 h-10 hover:bg-muted"
              onClick={() =>
                window.open(
                  `https://twitter.com/intent/tweet?url=${encodeURIComponent(
                    shortUrl
                  )}`,
                  "_blank",
                  "noopener,noreferrer"
                )
              }
              aria-label="Share on X"
            >
              <FaXTwitter className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="flex-1 h-10 hover:bg-blue-700/10"
              onClick={() =>
                window.open(
                  `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                    shortUrl
                  )}`,
                  "_blank",
                  "noopener,noreferrer"
                )
              }
              aria-label="Share on LinkedIn"
            >
              <FaLinkedin className="h-5 w-5 text-blue-700" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="flex-1 h-10 hover:bg-muted"
              onClick={() =>
                window.open(
                  `mailto:?subject=${encodeURIComponent(
                    title || "Check this out"
                  )}&body=${encodeURIComponent(shareText)}`
                )
              }
              aria-label="Share via Email"
            >
              <Mail className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
