import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { BarChart3, Globe2, MessageSquareShare, QrCode } from "lucide-react";

const highlights = [
  {
    icon: MessageSquareShare,
    title: "Rich Chat Link Previews",
    description:
      "Customize link titles, descriptions, and icons that appear directly inside WhatsApp, Slack, and Discord.",
  },
  {
    icon: Globe2,
    title: "Real-Time Geolocation",
    description:
      "Track visitor cities, countries, ISPs, devices, and browsers accurately via ip-api.com.",
  },
  {
    icon: QrCode,
    title: "Instant Dynamic QR Codes",
    description:
      "Generate crisp high-resolution QR codes tied to every short link and update destinations anytime.",
  },
  {
    icon: BarChart3,
    title: "Actionable Link Analytics",
    description:
      "Monitor trends across 7, 30, and 90-day windows with clean charts and click-by-click logs.",
  },
];

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-background">
      {/* Form Column */}
      <div className="lg:col-span-7 flex flex-col min-h-screen">
        <header className="flex items-center justify-between px-6 sm:px-10 py-6">
          <Link href="/" aria-label="Shorten Home">
            <BrandLogo />
          </Link>
          <ThemeToggle />
        </header>
        <div className="flex-1 flex items-center justify-center px-5 sm:px-10 pb-12">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>

      {/* Product Showcase Column */}
      <div className="hidden lg:flex lg:col-span-5 relative overflow-hidden bg-gradient-to-br from-indigo-600 via-blue-600 to-sky-600 dark:from-indigo-950 dark:via-slate-900 dark:to-blue-950 text-white p-12 flex-col justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-sky-300/20 blur-3xl"
        />

        <div className="relative z-10">
          <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
            Shorten Connections Platform
          </span>
          <h2 className="mt-5 text-3xl font-bold tracking-tight leading-snug">
            Every short link, branded and measurable.
          </h2>
          <p className="mt-3 text-sm text-blue-100 leading-relaxed">
            Turn long URLs into clean, share-ready links with custom WhatsApp
            previews, dynamic QR codes, and real-time global insights.
          </p>
        </div>

        <div className="relative z-10 space-y-4 my-8">
          {highlights.map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-3.5 rounded-xl bg-white/10 border border-white/15 p-4 backdrop-blur-sm"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <item.icon className="h-4 w-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">{item.title}</h3>
                <p className="text-xs text-blue-100/90 mt-0.5 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-blue-100/80 border-t border-white/15 pt-5">
          <span>Trusted link management</span>
          <span>HTTP-only JWT security</span>
        </div>
      </div>
    </div>
  );
}
