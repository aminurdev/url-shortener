"use client";

import {
  Archive,
  ArchiveRestore,
  BarChart3,
  ExternalLink,
  MoreHorizontal,
  Pencil,
  QrCode,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/hooks/use-toast";
import { displayUrl, plural } from "@/lib/format";
import { ShortLink } from "@/types";
import apiInstance, { getErrorMessage } from "@/utils/apiInstance";

interface LinkActionsProps {
  link: ShortLink;
  onChange: (link: ShortLink) => void;
  onDelete: (link: ShortLink) => void;
  /** Leave out the entry for the page the menu is on. */
  onDetailsPage?: boolean;
}

export function LinkActions({ link, onChange, onDelete, onDetailsPage }: LinkActionsProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const run = async (action: () => Promise<void>) => {
    setIsBusy(true);
    try {
      await action();
    } catch (error) {
      toast({ variant: "destructive", description: getErrorMessage(error) });
    } finally {
      setIsBusy(false);
    }
  };

  const toggleArchive = () =>
    run(async () => {
      const { data } = await apiInstance.put(`/url/toggle-archive/${link._id}`);
      onChange({ ...link, archived: data.archived });
      toast({
        description: data.archived ? "Link archived. It no longer opens." : "Link restored.",
      });
    });

  const remove = () =>
    run(async () => {
      await apiInstance.delete(`/url/delete/${link._id}`);
      setIsConfirming(false);
      onDelete(link);
      toast({ description: "Link deleted" });
    });

  const base = `/dashboard/links`;
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" disabled={isBusy} aria-label="More actions">
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem asChild>
            <a href={link.redirectURL} target="_blank" rel="noopener noreferrer">
              <ExternalLink /> Open destination
            </a>
          </DropdownMenuItem>
          {!onDetailsPage && (
            <>
              <DropdownMenuItem asChild>
                <Link href={`${base}/${link.shortId}`}>
                  <BarChart3 /> Analytics
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`${base}/edit/${link.shortId}`}>
                  <Pencil /> Edit
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`${base}/qr-code/${link.shortId}`}>
                  <QrCode /> QR code
                </Link>
              </DropdownMenuItem>
            </>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={toggleArchive}>
            {link.archived ? <ArchiveRestore /> : <Archive />}
            {link.archived ? "Restore" : "Archive"}
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onSelect={() => setIsConfirming(true)}
          >
            <Trash2 /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={isConfirming} onOpenChange={setIsConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this link?</AlertDialogTitle>
            <AlertDialogDescription>
              <span className="break-all font-mono text-foreground">
                {displayUrl(link.shortURL)}
              </span>{" "}
              will stop working everywhere it’s been shared, and its{" "}
              {plural(link.totalClicks, "click")} of history will be gone. This can’t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep link</AlertDialogCancel>
            <Button variant="destructive" onClick={remove} disabled={isBusy}>
              Delete link
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
