import React from "react";
import Link from "next/link";
import { ArrowRight, QrCode } from "lucide-react";
import Image from "next/image";
import MaxWidthWrapper from "./MaxWidthWrapper";
import { Button } from "../ui/button";

const QRCodeSection = () => {
  return (
    <section className="py-20 bg-muted/30 border-y">
      <MaxWidthWrapper>
        <div className="flex w-full justify-between items-center gap-12 max-md:flex-col">
          <div className="space-y-6 md:w-1/2">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-3.5 py-1.5 text-xs font-semibold">
              <QrCode className="w-4 h-4" />
              <span>Dynamic QR Code Studio</span>
            </div>

            <h2 className="text-3xl md:text-4xl font-bold tracking-tight leading-tight">
              Generate crisp, scannable{" "}
              <span className="text-primary">dynamic QR codes</span> for print
              and mobile.
            </h2>

            <p className="text-muted-foreground text-base leading-relaxed max-w-xl">
              Every short link can generate a dynamic QR code on demand. Export
              print-ready 1024px PNG or vector SVG files, track every scan in
              real time, and update the destination URL later without reprinting.
            </p>

            <div>
              <Button asChild size="lg">
                <Link href="/dashboard/links/create?qrcode=true">
                  Create a QR Code Link
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="md:w-1/2 flex flex-col items-center gap-4">
            <div className="rounded-2xl border bg-card p-6 shadow-lg flex flex-col items-center gap-4 max-w-sm w-full">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Scan to experience live
              </p>
              <div className="bg-white p-4 rounded-xl border shadow-sm">
                <Image
                  className="w-44 h-44 object-contain"
                  src="/assets/Shortener.webp"
                  height={240}
                  width={240}
                  alt="Sample Shorten QR Code"
                />
              </div>
              <Image
                className="hidden sm:block rounded-lg opacity-90"
                src="/assets/img_qr_1.png"
                height={180}
                width={320}
                alt="QR code workflow preview"
              />
            </div>
          </div>
        </div>
      </MaxWidthWrapper>
    </section>
  );
};

export default QRCodeSection;
