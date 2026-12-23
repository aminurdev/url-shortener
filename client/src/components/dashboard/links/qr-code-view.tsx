/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import apiInstance from "@/utils/apiInstance";
import { Loader2, Download, Share2, FileCode2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDialog } from "@/hooks/use-dialog";
import { ShareModal } from "./share-modal";

interface QRCodeViewProps {
  id: string;
}

export default function QRCodeView({ id }: QRCodeViewProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [qrCodeData, setQrCodeData] = useState<{
    title: string;
    shortURL: string;
    qrCode: string | null;
    redirectURL: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { isOpen, openDialog, closeDialog } = useDialog();

  useEffect(() => {
    const fetchQRCode = async () => {
      setIsLoading(true);
      try {
        const response = await apiInstance.get(`/url/${id}`);
        const data = response.data;

        if (!data.qrCode) {
          const updateResponse = await apiInstance.put(`/url/${id}`, {
            isQrCode: true,
          });
          setQrCodeData({
            title: updateResponse.data.data.title || "Untitled Link",
            shortURL: updateResponse.data.data.shortURL,
            qrCode: updateResponse.data.data.qrCode,
            redirectURL: updateResponse.data.data.redirectURL,
          });
        } else {
          setQrCodeData({
            title: data.title || "Untitled Link",
            shortURL: data.shortURL,
            qrCode: data.qrCode,
            redirectURL: data.redirectURL,
          });
        }
      } catch (err) {
        console.error("Error fetching QR code:", err);
        setError("Failed to load QR code data");
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load QR code",
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchQRCode();
    }
  }, [id, toast]);

  const safeFileBase = (qrCodeData?.title || "shorten-link")
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .toLowerCase();

  const handleDownloadPng = () => {
    if (!qrCodeData?.qrCode) return;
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
      link.download = `${safeFileBase}-qrcode.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast({ title: "Downloaded", description: "High-res PNG QR code saved." });
    };
    img.src = qrCodeData.qrCode;
  };

  const handleDownloadSvg = () => {
    if (!qrCodeData?.qrCode) return;
    const link = document.createElement("a");
    link.href = qrCodeData.qrCode;
    link.download = `${safeFileBase}-qrcode.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: "Downloaded", description: "Vector SVG QR code saved." });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-sm text-muted-foreground">Loading QR code…</p>
      </div>
    );
  }

  if (error || !qrCodeData) {
    return (
      <div className="py-10 text-center text-destructive space-y-4">
        <p>{error || "Unable to load QR code data"}</p>
        <Button onClick={() => router.push("/dashboard/links")}>Go Back</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <ShareModal
        isOpen={isOpen}
        closeDialog={closeDialog}
        shortUrl={qrCodeData.shortURL}
        title={qrCodeData.title}
      />

      <div className="bg-card border rounded-2xl p-6 sm:p-8 shadow-sm w-full max-w-md mx-auto text-center space-y-5">
        <div>
          <h2 className="text-xl font-bold">{qrCodeData.title}</h2>
          <a
            href={qrCodeData.shortURL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-mono text-primary hover:underline break-all mt-1 inline-block"
          >
            {qrCodeData.shortURL}
          </a>
        </div>

        <div className="flex justify-center">
          <div className="bg-white p-5 rounded-xl border shadow-inner">
            {qrCodeData.qrCode && (
              <img
                src={qrCodeData.qrCode}
                alt={`QR Code for ${qrCodeData.title}`}
                className="w-60 h-60 object-contain"
              />
            )}
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-2.5">
          <Button onClick={handleDownloadPng}>
            <Download className="mr-1.5 h-4 w-4" />
            PNG
          </Button>
          <Button variant="secondary" onClick={handleDownloadSvg}>
            <FileCode2 className="mr-1.5 h-4 w-4" />
            SVG
          </Button>
          <Button variant="outline" onClick={openDialog}>
            <Share2 className="mr-1.5 h-4 w-4" />
            Share
          </Button>
        </div>

        <div className="pt-4 border-t text-xs text-muted-foreground">
          <p className="mb-1">Destination URL</p>
          <a
            href={qrCodeData.redirectURL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline break-all"
          >
            {qrCodeData.redirectURL}
          </a>
        </div>
      </div>
    </div>
  );
}
