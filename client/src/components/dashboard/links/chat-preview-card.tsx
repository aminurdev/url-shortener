/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState } from "react";
import { CheckCheck, Globe, MessageCircle, Share2, Sparkles } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getShortDomainDisplay,
  resolveDisplayIconSrc,
} from "@/utils/iconHelpers";

interface ChatPreviewCardProps {
  title?: string;
  description?: string;
  destinationUrl?: string;
  customAlias?: string;
  customIcon?: string | null;
  fallbackLogo?: string | null;
}

function extractDomain(url?: string): string {
  if (!url) return "example.com";
  try {
    const normalized = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    return new URL(normalized).hostname.replace(/^www\./, "");
  } catch {
    return "example.com";
  }
}

export function ChatPreviewCard({
  title,
  description,
  destinationUrl,
  customAlias,
  customIcon,
  fallbackLogo,
}: ChatPreviewCardProps) {
  const [platform, setPlatform] = useState("whatsapp");

  const shortDomain = getShortDomainDisplay();
  const displayShortUrl = `${shortDomain}${customAlias?.trim() || "your-link"}`;
  const targetHost = extractDomain(destinationUrl);
  const displayTitle = title?.trim() || targetHost || "Your custom link title";
  const displayDesc =
    description?.trim() ||
    `Open ${displayTitle} via Shorten (${targetHost})`;
  const previewImg = resolveDisplayIconSrc(customIcon, fallbackLogo);

  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Live Chat Preview</h3>
            <p className="text-[11px] text-muted-foreground">
              How your short link looks when shared
            </p>
          </div>
        </div>
      </div>

      <Tabs value={platform} onValueChange={setPlatform}>
        <TabsList className="grid grid-cols-3 w-full h-9">
          <TabsTrigger value="whatsapp" className="text-xs gap-1.5">
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </TabsTrigger>
          <TabsTrigger value="slack" className="text-xs gap-1.5">
            <Globe className="h-3.5 w-3.5" />
            Slack / Discord
          </TabsTrigger>
          <TabsTrigger value="social" className="text-xs gap-1.5">
            <Share2 className="h-3.5 w-3.5" />
            X / Social
          </TabsTrigger>
        </TabsList>

        {/* WHATSAPP CHAT BUBBLE PREVIEW */}
        <TabsContent value="whatsapp" className="mt-4">
          <div className="rounded-xl bg-[#e5ddd5] dark:bg-[#0b141a] p-4 border">
            <div className="ml-auto max-w-[320px] rounded-xl rounded-tr-none bg-[#d9fdd3] dark:bg-[#005c4b] p-2 shadow-sm space-y-2">
              <div className="rounded-lg bg-black/[0.05] dark:bg-black/25 overflow-hidden flex items-stretch gap-2.5 p-2">
                <div className="h-14 w-14 rounded-lg bg-white/80 dark:bg-slate-800 border border-black/5 shrink-0 flex items-center justify-center overflow-hidden">
                  {previewImg ? (
                    <img
                      src={previewImg}
                      alt={displayTitle}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Globe className="h-6 w-6 text-slate-400" />
                  )}
                </div>
                <div className="min-w-0 flex-1 flex flex-col justify-center">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 line-clamp-1">
                    {displayTitle}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-snug mt-0.5">
                    {displayDesc}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {targetHost}
                  </p>
                </div>
              </div>
              <div className="px-1 flex items-end justify-between gap-2">
                <span className="text-xs text-[#027eb5] dark:text-[#53bdeb] underline break-all">
                  https://{displayShortUrl}
                </span>
                <span className="inline-flex items-center gap-0.5 text-[10px] text-slate-500 dark:text-emerald-200/80 shrink-0">
                  19:42
                  <CheckCheck className="h-3 w-3 text-[#53bdeb]" />
                </span>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* SLACK / DISCORD EMBED PREVIEW */}
        <TabsContent value="slack" className="mt-4">
          <div className="rounded-xl bg-muted/50 border p-4 space-y-2">
            <p className="text-xs text-primary underline break-all">
              https://{displayShortUrl}
            </p>
            <div className="border-l-4 border-primary pl-3 py-1 flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <p className="text-[11px] font-medium text-muted-foreground">
                  {targetHost}
                </p>
                <p className="text-sm font-semibold text-primary line-clamp-1">
                  {displayTitle}
                </p>
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {displayDesc}
                </p>
              </div>
              <div className="h-14 w-14 rounded-lg border bg-background shrink-0 overflow-hidden flex items-center justify-center">
                {previewImg ? (
                  <img
                    src={previewImg}
                    alt={displayTitle}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Globe className="h-5 w-5 text-muted-foreground" />
                )}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* SOCIAL / OPEN GRAPH CARD PREVIEW */}
        <TabsContent value="social" className="mt-4">
          <div className="rounded-xl border bg-background overflow-hidden shadow-sm">
            <div className="h-32 bg-gradient-to-br from-primary/10 via-muted to-secondary flex items-center justify-center overflow-hidden">
              {previewImg ? (
                <img
                  src={previewImg}
                  alt={displayTitle}
                  className="h-24 w-24 rounded-2xl object-cover shadow-md border bg-background"
                />
              ) : (
                <Globe className="h-10 w-10 text-muted-foreground/50" />
              )}
            </div>
            <div className="p-3.5 space-y-1 border-t">
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                {targetHost}
              </p>
              <p className="text-sm font-semibold line-clamp-1">{displayTitle}</p>
              <p className="text-xs text-muted-foreground line-clamp-2">
                {displayDesc}
              </p>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <p className="text-[11px] text-muted-foreground leading-relaxed">
        When pasted into WhatsApp, Telegram, Discord, Slack, or iMessage, our
        redirect service serves your custom title, description, and icon
        directly to chat preview crawlers while redirecting real visitors
        instantly.
      </p>
    </div>
  );
}
