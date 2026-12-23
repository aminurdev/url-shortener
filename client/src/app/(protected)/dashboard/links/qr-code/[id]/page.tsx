import React from "react";
import QRCodeView from "@/components/dashboard/links/qr-code-view";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface QRCodePageProps {
  params: {
    id: string;
  };
}

const QRCodePage = ({ params }: QRCodePageProps) => {
  return (
    <div className="max-w-3xl mx-auto w-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">QR Code</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Download in high-resolution PNG or crisp vector SVG.
          </p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard/links">
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Back to Links
          </Link>
        </Button>
      </div>
      <QRCodeView id={params.id} />
    </div>
  );
};

export default QRCodePage;
