/* eslint-disable @next/next/no-img-element -- QR codes are data URLs */
"use client";

import { Download, Loader2, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState, ErrorState } from "@/components/dashboard/states";
import { LinkIcon } from "@/components/links/link-icon";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { toast } from "@/hooks/use-toast";
import { displayUrl, linkTitle } from "@/lib/format";
import { downloadQrPng, recolorQrCode } from "@/lib/qr-code";
import { ShortLink } from "@/types";
import apiInstance, { getErrorMessage } from "@/utils/apiInstance";

const matches = (link: ShortLink, search: string) =>
  `${linkTitle(link)} ${link.shortURL}`.toLowerCase().includes(search.trim().toLowerCase());

export function QrCodesList() {
  const { data: links, setData: setLinks, error, reload } = useApi<ShortLink[]>(
    "/url/all?status=active"
  );
  const [search, setSearch] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  if (error && !links) return <ErrorState message={error} onRetry={reload} />;
  const withCode = links?.filter((link) => link.qrCode) ?? [];
  const shown = withCode.filter((link) => matches(link, search));

  return (
    <div className="space-y-5">
      <PageHeader title="QR codes" description="Each code opens its short link, so scans count as clicks.">
        <Button onClick={() => setIsAdding(true)} disabled={!links}>
          <Plus /> Add QR code
        </Button>
      </PageHeader>

      {withCode.length > 6 && (
        <Input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search QR codes"
          aria-label="Search QR codes"
          className="max-w-sm"
        />
      )}

      {!links ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="overflow-hidden rounded-lg border bg-card">
              <div className="flex items-center justify-center p-6">
                <Skeleton className="aspect-square w-40 rounded-md" />
              </div>
              <div className="flex items-center gap-3 border-t p-4">
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-3 w-36" />
                </div>
                <Skeleton className="h-9 w-9 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      ) : !shown.length ? (
        <div className="rounded-lg border bg-card">
          <EmptyState
            title={search ? "No QR codes match" : "No QR codes yet"}
            description={
              search
                ? "Try a different search."
                : "Add a code to any of your links, then print it on a poster, menu or business card."
            }
          />
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((link) => (
            <li key={link._id} className="overflow-hidden rounded-lg border bg-card">
              <Link
                href={`/dashboard/links/qr-code/${link.shortId}`}
                className="block bg-white p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              >
                <img
                  src={link.qrCode!}
                  alt={`QR code for ${linkTitle(link)}`}
                  className="mx-auto aspect-square w-full max-w-[11rem]"
                />
              </Link>
              <div className="flex items-center gap-2 border-t p-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{linkTitle(link)}</p>
                  <p className="truncate font-mono text-xs text-muted-foreground">
                    {displayUrl(link.shortURL)}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={`Download QR code for ${linkTitle(link)}`}
                  onClick={() =>
                    downloadQrPng(recolorQrCode(link.qrCode!, "#000000"), `qr-${link.shortId}`)
                  }
                >
                  <Download />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AddQrCodeDialog
        open={isAdding}
        onOpenChange={setIsAdding}
        links={links?.filter((link) => !link.qrCode) ?? []}
        onAdded={(added) =>
          setLinks((links ?? []).map((link) => (link._id === added._id ? added : link)))
        }
      />
    </div>
  );
}

function AddQrCodeDialog({
  open,
  onOpenChange,
  links,
  onAdded,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  links: ShortLink[];
  onAdded: (link: ShortLink) => void;
}) {
  const [search, setSearch] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const shown = links.filter((link) => matches(link, search));

  const add = async (link: ShortLink) => {
    setSavingId(link._id);
    try {
      const { data } = await apiInstance.put(`/url/${link.shortId}`, { isQrCode: true });
      onAdded(data.data);
      onOpenChange(false);
      toast({ description: "QR code added" });
    } catch (error) {
      toast({ variant: "destructive", description: getErrorMessage(error) });
    } finally {
      setSavingId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add a QR code</DialogTitle>
          <DialogDescription>
            {links.length
              ? "Choose the link it should open."
              : "All your links already have one. Create a new link first."}
          </DialogDescription>
        </DialogHeader>
        {links.length > 5 && (
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search links"
            aria-label="Search links"
          />
        )}
        {shown.length > 0 && (
          <ul className="-mx-2 max-h-72 overflow-y-auto">
            {shown.map((link) => (
              <li key={link._id}>
                <button
                  type="button"
                  disabled={savingId !== null}
                  onClick={() => add(link)}
                  className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                >
                  <LinkIcon link={link} className="h-8 w-8 rounded-md" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{linkTitle(link)}</span>
                    <span className="block truncate font-mono text-xs text-muted-foreground">
                      {displayUrl(link.shortURL)}
                    </span>
                  </span>
                  {savingId === link._id && <Loader2 className="h-4 w-4 animate-spin" />}
                </button>
              </li>
            ))}
          </ul>
        )}
        <Button variant="outline" asChild>
          <Link href="/dashboard/links/create">Create a new link</Link>
        </Button>
      </DialogContent>
    </Dialog>
  );
}
