/* eslint-disable @next/next/no-img-element */
/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import React, { useEffect, useState, useMemo } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  Archive,
  Calendar,
  ChartNoAxesCombined,
  Clock,
  Download,
  Edit3,
  ExternalLink,
  Link2,
  MoreHorizontal,
  MousePointerClick,
  Plus,
  QrCode as QrCodeIcon,
  Search,
  Share2,
  Sparkles,
  Tag as TagIcon,
  Trash2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import apiInstance from "@/utils/apiInstance";
import CopyBtn from "./copy-btn";
import { useDialog } from "@/hooks/use-dialog";
import { ShareModal } from "./share-modal";
import { useToast } from "@/hooks/use-toast";
import { LinkItem } from "@/types";
import { resolveDisplayIconSrc } from "@/utils/iconHelpers";

const Links = () => {
  const [data, setData] = useState<LinkItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<string>("active");
  const [sortBy, setSortBy] = useState<string>("newest");
  const [selectedTag, setSelectedTag] = useState<string>("");
  const { isOpen, openDialog, closeDialog } = useDialog();
  const { toast } = useToast();
  const [deleteTarget, setDeleteTarget] = useState<LinkItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [shareTarget, setShareTarget] = useState<{
    url: string;
    title: string;
  }>({ url: "", title: "" });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchData = async (status?: string, sort?: string): Promise<void> => {
    try {
      setIsLoading(true);
      const response = await apiInstance.get<LinkItem[]>("/url/all", {
        params: { status, sort },
      });
      setData(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load links. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData(viewMode, sortBy);
  }, [viewMode, sortBy]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    data.forEach((item) => {
      (item.tags || []).forEach((t) => set.add(t));
    });
    return Array.from(set).sort();
  }, [data]);

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      if (selectedTag && !(item.tags || []).includes(selectedTag)) {
        return false;
      }
      if (!debouncedSearchQuery.trim()) return true;
      const q = debouncedSearchQuery.toLowerCase();
      return (
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.shortURL.toLowerCase().includes(q) ||
        item.redirectURL.toLowerCase().includes(q) ||
        item.shortId.toLowerCase().includes(q) ||
        (item.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [data, debouncedSearchQuery, selectedTag]);

  const toggleArchive = async (id: string) => {
    try {
      const response = await apiInstance.put(`/url/toggle-archive/${id}`);
      if (response.status === 200) {
        fetchData(viewMode, sortBy);
        toast({
          title: "Updated",
          description: response.data.message,
        });
      }
    } catch {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update archive status",
      });
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;
    setIsDeleting(true);
    try {
      const response = await apiInstance.delete(
        `/url/delete/${deleteTarget._id}`
      );
      if (response.status === 200) {
        setData((prev) => prev.filter((item) => item._id !== deleteTarget._id));
        toast({
          title: "Link deleted",
          description: "The shortened URL and its analytics have been deleted.",
        });
        setDeleteTarget(null);
      }
    } catch {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete URL",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportCsv = () => {
    if (filteredData.length === 0) return;
    const headers = [
      "Title",
      "Short URL",
      "Destination URL",
      "Clicks",
      "Unique Visitors",
      "Tags",
      "Status",
      "Created At",
    ];
    const escapeCsv = (val: string | number) =>
      `"${String(val ?? "").replace(/"/g, '""')}"`;

    const rows = filteredData.map((item) => [
      item.title || item.shortId,
      item.shortURL,
      item.redirectURL,
      item.totalClicks ?? 0,
      item.uniqueVisitors ?? 0,
      (item.tags || []).join("; "),
      item.archived ? "Archived" : "Active",
      new Date(item.createdAt).toISOString(),
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `shorten-links-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "CSV exported",
      description: `Exported ${filteredData.length} link${
        filteredData.length === 1 ? "" : "s"
      }.`,
    });
  };

  const handleShareClick = (item: LinkItem) => {
    setShareTarget({ url: item.shortURL, title: item.title || "" });
    openDialog();
  };

  const removeProtocol = (url: string) => url.replace(/^https?:\/\//, "");

  return (
    <div className="space-y-5 mt-6">
      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-xl">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by title, alias, URL, or tag..."
            className="pl-9 h-10 bg-card"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 px-2 text-xs"
              onClick={() => setSearchQuery("")}
            >
              Clear
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select onValueChange={setViewMode} value={viewMode}>
            <SelectTrigger className="w-[140px] h-10 bg-card">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
              <SelectItem value="all">All Links</SelectItem>
            </SelectContent>
          </Select>

          <Select onValueChange={setSortBy} value={sortBy}>
            <SelectTrigger className="w-[150px] h-10 bg-card">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="clicks">Most clicked</SelectItem>
              <SelectItem value="oldest">Oldest first</SelectItem>
              <SelectItem value="title">Title (A–Z)</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="sm"
            className="h-10 bg-card"
            disabled={filteredData.length === 0}
            onClick={handleExportCsv}
          >
            <Download className="h-4 w-4 mr-1.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Tag Filter Pills */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted-foreground mr-1 inline-flex items-center gap-1">
            <TagIcon className="h-3.5 w-3.5" />
            Tags:
          </span>
          <Badge
            variant={selectedTag === "" ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setSelectedTag("")}
          >
            All
          </Badge>
          {allTags.map((tag) => (
            <Badge
              key={tag}
              variant={selectedTag === tag ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() =>
                setSelectedTag((prev) => (prev === tag ? "" : tag))
              }
            >
              {tag}
            </Badge>
          ))}
        </div>
      )}

      {/* Results Count */}
      {(debouncedSearchQuery.trim() || selectedTag) && (
        <div className="text-xs text-muted-foreground">
          Showing {filteredData.length}{" "}
          {filteredData.length === 1 ? "link" : "links"}
          {debouncedSearchQuery.trim() && ` for "${debouncedSearchQuery}"`}
          {selectedTag && ` tagged "${selectedTag}"`}
        </div>
      )}

      {/* Link Cards */}
      <div className="space-y-3.5">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="custom-loader" />
          </div>
        ) : filteredData.length > 0 ? (
          filteredData.map((item) => {
            const formattedDate = new Date(item.createdAt).toLocaleDateString();
            const iconSrc = resolveDisplayIconSrc(item.customIcon, item.logo);
            const isExpired =
              Boolean(item.expirationDate) &&
              new Date(item.expirationDate!) <= new Date();

            return (
              <div
                key={item._id}
                className="bg-card border rounded-xl p-5 shadow-sm hover:border-primary/30 transition-all flex flex-col lg:flex-row lg:items-start gap-4"
              >
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-muted/60 flex items-center justify-center border shrink-0 overflow-hidden">
                    {iconSrc ? (
                      <img
                        src={iconSrc}
                        alt={item.title || "Link icon"}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "/assets/favicon.png";
                        }}
                      />
                    ) : (
                      <Link2 className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold hover:text-primary transition-colors truncate max-w-full">
                        <Link href={`/dashboard/links/${item.shortId}`}>
                          {item.title || item.shortId}
                        </Link>
                      </h2>
                      {item.customIcon && (
                        <Badge
                          variant="secondary"
                          className="text-[11px] gap-1 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300"
                        >
                          <Sparkles className="h-3 w-3" />
                          Custom preview
                        </Badge>
                      )}
                      {item.archived && (
                        <Badge variant="outline" className="text-[11px]">
                          Archived
                        </Badge>
                      )}
                      {isExpired && (
                        <Badge variant="destructive" className="text-[11px]">
                          Expired
                        </Badge>
                      )}
                    </div>

                    <div className="mt-1 space-y-0.5">
                      <a
                        href={item.shortURL}
                        className="text-sm font-mono font-medium text-primary hover:underline inline-flex items-center gap-1"
                        target="_blank"
                        rel="noreferrer"
                      >
                        {removeProtocol(item.shortURL)}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <p className="text-xs text-muted-foreground truncate">
                        {item.redirectURL}
                      </p>
                    </div>

                    {item.description && (
                      <p className="text-xs text-muted-foreground mt-2 line-clamp-1">
                        {item.description}
                      </p>
                    )}

                    {/* Meta Badges & Tags */}
                    <div className="flex flex-wrap items-center gap-2 mt-4">
                      <Badge
                        variant="secondary"
                        className="gap-1.5 font-medium"
                      >
                        <MousePointerClick className="h-3.5 w-3.5 text-primary" />
                        {(item.totalClicks ?? 0).toLocaleString()} clicks
                      </Badge>

                      <Link href={`/dashboard/links/${item.shortId}`}>
                        <Badge
                          variant="outline"
                          className="gap-1.5 hover:border-primary hover:text-primary transition-colors cursor-pointer"
                        >
                          <ChartNoAxesCombined className="h-3.5 w-3.5" />
                          Analytics
                        </Badge>
                      </Link>

                      <Link href={`/dashboard/links/qr-code/${item.shortId}`}>
                        <Badge
                          variant="outline"
                          className="gap-1.5 hover:border-primary hover:text-primary transition-colors cursor-pointer"
                        >
                          <QrCodeIcon className="h-3.5 w-3.5" />
                          {item.qrCode ? "QR Code" : "Generate QR"}
                        </Badge>
                      </Link>

                      <Badge
                        variant="outline"
                        className="gap-1.5 text-muted-foreground font-normal"
                      >
                        <Calendar className="h-3 w-3" />
                        {formattedDate}
                      </Badge>

                      {item.expirationDate && !isExpired && (
                        <Badge
                          variant="outline"
                          className="gap-1.5 text-amber-700 dark:text-amber-300 border-amber-500/30 font-normal"
                        >
                          <Clock className="h-3 w-3" />
                          Expires{" "}
                          {new Date(item.expirationDate).toLocaleDateString()}
                        </Badge>
                      )}

                      {(item.tags || []).map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="text-[11px] cursor-pointer hover:bg-primary/15"
                          onClick={() => setSelectedTag(tag)}
                        >
                          #{tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2 items-center justify-end shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0">
                  <CopyBtn url={item.shortURL} />
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleShareClick(item)}
                  >
                    <Share2 className="mr-1.5 h-3.5 w-3.5" />
                    Share
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="px-2.5">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">More actions</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem asChild className="cursor-pointer">
                        <Link
                          href={`/dashboard/links/edit/${item.shortId}`}
                          className="flex items-center gap-2"
                        >
                          <Edit3 className="h-4 w-4" />
                          Edit link &amp; preview
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="cursor-pointer">
                        <a
                          href={`${item.shortURL}?preview=1`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2"
                        >
                          <ExternalLink className="h-4 w-4" />
                          Test chat preview
                        </a>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="flex items-center gap-2 cursor-pointer"
                        onClick={() => toggleArchive(item._id)}
                      >
                        <Archive className="h-4 w-4" />
                        {item.archived ? "Unarchive link" : "Archive link"}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="flex items-center gap-2 text-destructive focus:text-destructive cursor-pointer"
                        onClick={() => setDeleteTarget(item)}
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete permanently
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            );
          })
        ) : debouncedSearchQuery.trim() || selectedTag ? (
          <div className="bg-card border rounded-xl flex flex-col items-center justify-center py-14 text-center px-4">
            <Search className="h-10 w-10 text-muted-foreground mb-3 opacity-40" />
            <h3 className="text-base font-semibold">No matching links</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Try adjusting your search query or clearing active filters.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setSearchQuery("");
                setSelectedTag("");
              }}
            >
              Reset filters
            </Button>
          </div>
        ) : (
          <div className="bg-card border rounded-xl flex flex-col items-center justify-center py-16 text-center px-4">
            <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-3">
              <Link2 className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-semibold">No links here yet</h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-sm">
              Create your first short link with a custom icon and title for
              WhatsApp, Slack, and social chat previews.
            </p>
            <Button className="mt-5" asChild>
              <Link href="/dashboard/links/create">
                <Plus className="h-4 w-4 mr-1.5" />
                Create your first link
              </Link>
            </Button>
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete shortened link?</DialogTitle>
            <DialogDescription>
              This action cannot be undone.{" "}
              <strong className="text-foreground">
                {deleteTarget?.title || deleteTarget?.shortId}
              </strong>{" "}
              will immediately stop redirecting and all click analytics will be
              permanently removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting…" : "Delete link"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ShareModal
        isOpen={isOpen}
        closeDialog={closeDialog}
        shortUrl={shareTarget.url}
        title={shareTarget.title}
      />
    </div>
  );
};

export default Links;
