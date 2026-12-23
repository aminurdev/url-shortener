/* eslint-disable @next/next/no-img-element -- QR codes are data URLs */
"use client";

import { Check, Download, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState, ErrorState } from "@/components/dashboard/states";
import { CopyButton } from "@/components/links/copy-button";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { toast } from "@/hooks/use-toast";
import { displayUrl, linkTitle } from "@/lib/format";
import { downloadQrPng, downloadQrSvg, recolorQrCode, svgToDataUrl } from "@/lib/qr-code";
import { ShortLink } from "@/types";
import apiInstance, { getErrorMessage } from "@/utils/apiInstance";

// Dark enough on white for every scanner
const COLORS = [
  { name: "Black", value: "#000000" },
  { name: "Navy", value: "#14213d" },
  { name: "Blue", value: "#1d4ed8" },
  { name: "Green", value: "#166534" },
  { name: "Plum", value: "#701a75" },
  { name: "Red", value: "#991b1b" },
];

export function QrCodeDetails({ shortId }: { shortId: string }) {
  const { data: link, setData: setLink, error, reload } = useApi<ShortLink>(
    `/url/${encodeURIComponent(shortId)}`
  );
  const [color, setColor] = useState(COLORS[0].value);
  const [isSaving, setIsSaving] = useState(false);

  if (error && !link) return <ErrorState message={error} onRetry={reload} />;
  if (!link) return <Skeleton className="h-96" />;

  const setQrCode = async (isQrCode: boolean) => {
    setIsSaving(true);
    try {
      const { data } = await apiInstance.put(`/url/${link.shortId}`, { isQrCode });
      setLink(data.data);
    } catch (cause) {
      toast({ variant: "destructive", description: getErrorMessage(cause) });
    } finally {
      setIsSaving(false);
    }
  };

  const svg = link.qrCode && recolorQrCode(link.qrCode, color);
  const fileName = `qr-${link.shortId}`;

  return (
    <div className="space-y-5">
      <PageHeader title="QR code" description={linkTitle(link)}>
        <Button variant="outline" asChild>
          <Link href={`/dashboard/links/${link.shortId}`}>View link</Link>
        </Button>
      </PageHeader>

      {!svg ? (
        <div className="rounded-lg border bg-card">
          <EmptyState
            title="This link has no QR code"
            description="Add one to print it or show it on a screen. Scans count as clicks."
          >
            <Button onClick={() => setQrCode(true)} disabled={isSaving}>
              {isSaving && <Loader2 className="animate-spin" />} Add QR code
            </Button>
          </EmptyState>
        </div>
      ) : (
        <div className="grid grid-cols-1 overflow-hidden rounded-lg border bg-card md:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
          <div className="flex items-center justify-center border-b bg-white p-8 md:border-b-0 md:border-r">
            <img
              src={svgToDataUrl(svg)}
              alt={`QR code for ${displayUrl(link.shortURL)}`}
              className="aspect-square w-full max-w-[18rem]"
            />
          </div>
          <div className="space-y-6 p-6">
            <div>
              <h2 className="text-sm font-medium">Opens</h2>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="min-w-0 truncate font-mono text-primary">
                  {displayUrl(link.shortURL)}
                </span>
                <CopyButton value={link.shortURL} iconOnly variant="ghost" />
              </div>
            </div>
            <fieldset>
              <legend className="text-sm font-medium">Colour</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {COLORS.map(({ name, value }) => (
                  <button
                    key={value}
                    type="button"
                    aria-label={name}
                    aria-pressed={color === value}
                    onClick={() => setColor(value)}
                    style={{ backgroundColor: value }}
                    className="flex h-9 w-9 items-center justify-center rounded-md border text-white ring-offset-2 ring-offset-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:ring-2 aria-pressed:ring-foreground"
                  >
                    {color === value && <Check className="h-4 w-4" />}
                  </button>
                ))}
              </div>
            </fieldset>
            <div>
              <h2 className="text-sm font-medium">Download</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button onClick={() => downloadQrPng(svg, fileName)}>
                  <Download /> PNG
                </Button>
                <Button variant="outline" onClick={() => downloadQrSvg(svg, fileName)}>
                  <Download /> SVG for print
                </Button>
              </div>
            </div>
            <div className="border-t pt-4">
              <Button
                variant="ghost"
                size="sm"
                className="-ml-3 text-muted-foreground"
                onClick={() => setQrCode(false)}
                disabled={isSaving}
              >
                Remove QR code
              </Button>
              <p className="mt-1 text-xs text-muted-foreground">
                Codes you’ve already printed keep working as long as the link does.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
