"use client";

import React from "react";
import Link from "next/link";
import { InfiniteSlider } from "../ui/inifinite-slider";
import MaxWidthWrapper from "./MaxWidthWrapper";
import { Button } from "../ui/button";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

const testimonials = [
  {
    quote:
      "Custom WhatsApp link previews doubled our campaign click-through rate. Every link looks like it belongs to our brand.",
    name: "Nadia Rahman",
    title: "Growth Lead at PulseCommerce",
  },
  {
    quote:
      "Having real city and ISP analytics alongside dynamic QR codes replaced three separate tools for our marketing team.",
    name: "Sarah Lee",
    title: "Digital Strategist at MediaPro",
  },
  {
    quote:
      "I love how fast it is to drop in a custom icon and share straight to Telegram and Discord communities.",
    name: "James Smith",
    title: "Creator at SocialBuzz",
  },
  {
    quote:
      "Updating destination URLs on printed event flyers without reprinting QR codes has saved us countless times.",
    name: "Emily Brown",
    title: "Brand Manager at Creativex",
  },
  {
    quote:
      "Clean interface, instant Ctrl+K link search, and rock-solid uptime. Exactly what a modern link platform should feel like.",
    name: "Michael Johnson",
    title: "Founder at TechSolutions",
  },
  {
    quote:
      "CSV exports and tag filtering make reporting weekly campaign metrics to stakeholders effortless.",
    name: "Olivia Garcia",
    title: "Operations Manager at InnovateLabs",
  },
  {
    quote:
      "Filtering out chat preview bots from real clicks means we finally trust our engagement numbers.",
    name: "David Wilson",
    title: "Performance Marketer at GlobalReach",
  },
  {
    quote:
      "Link expiration controls are super helpful for limited-time offers and private beta invites.",
    name: "Sophia Martinez",
    title: "Product Manager at WebCore",
  },
];

function getInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export function Testimonials() {
  const { isAuthenticated } = useAuth();

  return (
    <section className="py-20 bg-background overflow-hidden">
      <MaxWidthWrapper className="text-center mb-10 space-y-4">
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
          Loved by marketers, creators, and teams
        </h2>
        <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
          Teams use Shorten every day to ship clean links, branded previews, and
          measurable QR campaigns.
        </p>
        <div className="pt-2">
          <Button size="lg" asChild>
            <Link href={isAuthenticated ? "/dashboard" : "/signup"}>
              {isAuthenticated ? "Open Workspace" : "Get started for free"}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </MaxWidthWrapper>

      <div className="flex gap-6 flex-col relative mx-auto max-w-7xl overflow-hidden [mask-image:linear-gradient(to_right,transparent,white_12%,white_88%,transparent)]">
        <InfiniteSlider durationOnHover={80} duration={55} gap={20} reverse>
          {testimonials.slice(0, 4).map((item) => (
            <div
              className="w-[330px] sm:w-[400px] rounded-2xl border bg-card p-6 shadow-sm flex-shrink-0"
              key={item.name}
            >
              <p className="text-sm leading-relaxed text-foreground/90">
                &ldquo;{item.quote}&rdquo;
              </p>
              <div className="mt-5 flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-primary/10 text-primary font-semibold text-xs flex items-center justify-center">
                  {getInitials(item.name)}
                </div>
                <div>
                  <p className="text-sm font-semibold">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.title}</p>
                </div>
              </div>
            </div>
          ))}
        </InfiniteSlider>

        <InfiniteSlider durationOnHover={80} duration={55} gap={20}>
          {testimonials.slice(4, 8).map((item) => (
            <div
              className="w-[330px] sm:w-[400px] rounded-2xl border bg-card p-6 shadow-sm flex-shrink-0"
              key={item.name}
            >
              <p className="text-sm leading-relaxed text-foreground/90">
                &ldquo;{item.quote}&rdquo;
              </p>
              <div className="mt-5 flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-primary/10 text-primary font-semibold text-xs flex items-center justify-center">
                  {getInitials(item.name)}
                </div>
                <div>
                  <p className="text-sm font-semibold">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.title}</p>
                </div>
              </div>
            </div>
          ))}
        </InfiniteSlider>
      </div>
    </section>
  );
}
