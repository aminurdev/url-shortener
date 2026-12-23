/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import apiInstance from "@/utils/apiInstance";
import { Loader2, Download, ExternalLink, QrCode, Search } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";

interface QRCodeData {
  _id: string;
  title: string;
  shortURL: string;
  shortId: string;
  qrCode: string;
  redirectURL: string;
  createdAt: string;
}

export default function QRCodesGrid() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [qrCodes, setQRCodes] = useState<QRCodeData[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const fetchQRCodes = async () => {
      setIsLoading(true);
      try {
        const response = await apiInstance.get("/url/all", {
          params: { status: "all" },
        });
        const allUrls = Array.isArray(response.data) ? response.data : [];
        setQRCodes(allUrls.filter((url: QRCodeData) => Boolean(url.qrCode)));
      } catch (error) {
        console.error("Error fetching QR codes:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load QR codes",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchQRCodes();
  }, [toast]);

  const filteredQRCodes = useMemo(() => {
    return qrCodes.filter((qrCode) => {
      if (!debouncedSearchQuery.trim()) return true;
      const q = debouncedSearchQuery.toLowerCase();
      return (
        qrCode.title?.toLowerCase().includes(q) ||
        qrCode.shortURL.toLowerCase().includes(q) ||
        qrCode.redirectURL.toLowerCase().includes(q) ||
        qrCode.shortId.toLowerCase().includes(q)
      );
    });
  }, [qrCodes, debouncedSearchQuery]);

  const handleDownload = (qrCode: QRCodeData) => {
    const fileName = `${(qrCode.title || qrCode.shortId).replace(
      /[^a-zA-Z0-9-_]+/g,
      "-"
    )}-qrcode.png`;
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = 1024;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast({ title: "Downloaded", description: "QR code saved as PNG." });
    };
    img.src = qrCode.qrCode;
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
        <p className="mt-3 text-sm text-muted-foreground">Loading QR codes…</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="relative max-w-xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search QR codes by title, alias, or URL..."
          className="pl-9 h-10 bg-card"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {filteredQRCodes.length === 0 ? (
        <div className="bg-card border rounded-xl flex flex-col items-center justify-center py-14 text-center px-4">
          <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-3">
            <QrCode className="h-6 w-6" />
          </div>
          {debouncedSearchQuery.trim() ? (
            <>
              <h3 className="text-base font-semibold">No matching QR codes</h3>
              <p className="text-sm text-muted-foreground mt-1">
                No QR codes match &ldquo;{debouncedSearchQuery}&rdquo;.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => setSearchQuery("")}
              >
                Clear search
              </Button>
            </>
          ) : (
            <>
              <h3 className="text-base font-semibold">No QR codes yet</h3>
              <p className="text-sm text-muted-foreground mt-1 max-w-sm">
                Enable QR Code when creating or editing any short link to manage
                and download them here.
              </p>
              <Button className="mt-4" asChild>
                <Link href="/dashboard/links/create?qrcode=true">
                  Create Link with QR Code
                </Link>
              </Button>
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredQRCodes.map((qrCode) => (
            <div
              key={qrCode._id}
              className="bg-card border rounded-xl overflow-hidden shadow-sm hover:border-primary/40 transition-all"
            >
              <div className="p-6 flex items-center justify-center bg-muted/40 border-b">
                <div className="w-40 h-40 bg-white p-2.5 rounded-xl border shadow-sm">
                  <img
                    src={qrCode.qrCode}
                    alt={`QR Code for ${qrCode.title}`}
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
              <div className="p-4 space-y-2">
                <h3
                  className="font-semibold text-base truncate"
                  title={qrCode.title}
                >
                  {qrCode.title || "Untitled Link"}
                </h3>
                <p
                  className="text-xs font-mono text-primary truncate"
                  title={qrCode.shortURL}
                >
                  <a
                    href={qrCode.shortURL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {qrCode.shortURL}
                  </a>
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Created {new Date(qrCode.createdAt).toLocaleDateString()}
                </p>
                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    onClick={() => handleDownload(qrCode)}
                    className="flex-1"
                  >
                    <Download className="mr-1.5 h-3.5 w-3.5" />
                    PNG
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1" asChild>
                    <Link href={`/dashboard/links/qr-code/${qrCode.shortId}`}>
                      <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                      Details
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
