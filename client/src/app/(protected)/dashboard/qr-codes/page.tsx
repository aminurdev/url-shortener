"use client";

import React from "react";
import QRCodesGrid from "@/components/dashboard/qr-codes/qr-codes-grid";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

const QrCodesPage = () => {
  return (
    <div className="max-w-6xl mx-auto w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">QR Codes</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Download, share, and track dynamic QR codes tied to your short links.
          </p>
        </div>
        <Button asChild className="w-fit">
          <Link href="/dashboard/links/create?qrcode=true">
            <Plus className="h-4 w-4 mr-1.5" />
            Create New QR Code
          </Link>
        </Button>
      </div>

      <QRCodesGrid />
    </div>
  );
};

export default QrCodesPage;
