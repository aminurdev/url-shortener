"use client";

import React, { useState } from "react";
import MaxWidthWrapper from "./MaxWidthWrapper";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import Image from "next/image";
import { BorderBeam } from "../ui/border-beam";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import {
  ArrowRight,
  CheckCircle2,
  Globe2,
  Link2,
  MessageSquareShare,
  QrCode,
  Sparkles,
} from "lucide-react";

const Hero = () => {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [urlInput, setUrlInput] = useState("");
  const [inputError, setInputError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setInputError("Paste a URL to get started.");
      return;
    }

    const urlPattern = /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(:\d+)?(\/\S*)?$/i;
    if (!urlPattern.test(trimmed)) {
      setInputError("Please enter a valid web URL (e.g. https://example.com).");
      return;
    }

    setInputError("");
    const targetPath = `/dashboard/links/create?url=${encodeURIComponent(
      trimmed
    )}`;

    if (isAuthenticated) {
      router.push(targetPath);
    } else {
      router.push(`/signup?redirect=${encodeURIComponent(targetPath)}`);
    }
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primary/[0.06] via-background to-background pt-14 pb-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[420px] w-[780px] rounded-full bg-indigo-500/10 blur-3xl"
      />

      <MaxWidthWrapper className="relative z-10 text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 rounded-full border bg-card/80 backdrop-blur px-3.5 py-1.5 text-xs font-medium text-foreground shadow-sm mb-6">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          <span>
            Custom WhatsApp &amp; Chat Previews · ip-api.com Geo Analytics
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl max-w-4xl mx-auto font-extrabold tracking-tight leading-[1.1] mb-5">
          <span className="hero-text block">Short links built to perform</span>
          <span className="text-foreground block mt-1.5">
            with custom chat previews
          </span>
        </h1>

        <p className="text-pretty text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
          Turn long URLs into branded short links with custom titles and icons
          that stand out in WhatsApp, Slack, and Discord—complete with dynamic
          QR codes and live location analytics.
        </p>

        {/* Functional Quick-Shorten Form */}
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-2xl mt-9 space-y-2"
          noValidate
        >
          <div className="flex flex-col sm:flex-row gap-2 p-2 rounded-2xl border bg-card shadow-lg shadow-primary/5">
            <div className="relative flex-1">
              <Link2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="url"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  if (inputError) setInputError("");
                }}
                placeholder="Paste your long URL here (e.g. https://your-site.com/launch)"
                className="pl-10 h-12 border-0 shadow-none focus-visible:ring-0 text-base bg-transparent"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              className="h-12 px-6 rounded-xl font-semibold shrink-0"
            >
              Shorten link
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
          {inputError && (
            <p className="text-xs text-destructive text-left pl-3">
              {inputError}
            </p>
          )}
        </form>

        {/* Trust / Capability Strip */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mt-6 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <MessageSquareShare className="h-3.5 w-3.5 text-emerald-500" />
            Custom WhatsApp icons &amp; titles
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Globe2 className="h-3.5 w-3.5 text-primary" />
            Live ip-api.com city &amp; ISP analytics
          </span>
          <span className="inline-flex items-center gap-1.5">
            <QrCode className="h-3.5 w-3.5 text-violet-500" />
            High-res PNG &amp; SVG QR codes
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-sky-500" />
            Free to start
          </span>
        </div>

        {/* Product Showcase Frame */}
        <div className="relative w-full max-w-5xl mt-14">
          <div className="relative rounded-2xl border bg-card p-2 shadow-2xl shadow-black/10 overflow-hidden">
            <Image
              src="/assets/hero-img.png"
              width={1200}
              height={750}
              alt="Shorten dashboard preview"
              className="rounded-xl w-full h-auto"
              priority
            />
            <BorderBeam size={260} duration={12} />
          </div>
        </div>
      </MaxWidthWrapper>
    </section>
  );
};

export default Hero;
