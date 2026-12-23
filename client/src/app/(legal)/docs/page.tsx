import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Documentation | Shorten",
  description:
    "Learn how to create custom chat-preview short links, QR codes, and view ip-api.com geolocation analytics.",
};

export default function DocsPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-10">
      <div className="space-y-3 border-b pb-6">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          Documentation
        </h1>
        <p className="text-muted-foreground">
          Everything you need to create branded short links, custom WhatsApp and
          social chat previews, dynamic QR codes, and real-time geo analytics.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-2xl font-semibold">Getting Started</h2>
        <ol className="list-decimal pl-5 space-y-2 text-muted-foreground">
          <li>
            <Link href="/signup" className="text-primary hover:underline">
              Create a free account
            </Link>{" "}
            or sign in with Google or email and password.
          </li>
          <li>
            Open <strong>Create Link</strong> from the dashboard sidebar or
            paste a URL on the home page.
          </li>
          <li>
            Click <strong>Fetch info</strong> to auto-fill page metadata, or
            customize the title, description, and icon.
          </li>
          <li>
            Optionally set a custom alias, campaign tags, expiration date, and
            enable a dynamic QR code.
          </li>
        </ol>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">
          WhatsApp &amp; Chat Link Previews
        </h2>
        <p className="text-muted-foreground leading-relaxed">
          When you paste a Shorten link into WhatsApp, Telegram, Discord, Slack,
          Facebook Messenger, X, or iMessage, our redirect service recognizes
          the chat platform&apos;s preview crawler and serves an Open Graph HTML
          document with your custom title, description, and icon (served cleanly
          over HTTPS via <code className="text-foreground">/preview-image/:shortId</code>).
          Real human visitors are redirected immediately to your destination
          URL, and bot preview fetches never inflate your click counts.
        </p>
        <div className="rounded-xl border bg-muted/40 p-4 text-sm">
          <strong>Tip:</strong> Append <code className="font-mono">?preview=1</code>{" "}
          to any short link to visually inspect its Open Graph preview card in
          your browser.
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">
          Geolocation &amp; Click Analytics
        </h2>
        <p className="text-muted-foreground leading-relaxed">
          Every click is enriched using the{" "}
          <a
            href="https://ip-api.com/docs/api:json"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            ip-api.com JSON API
          </a>
          , capturing country, country code, region, city, timezone, ISP,
          device type, operating system, browser, and normalized referrer—with
          built-in caching and rate-limit protection so redirects stay fast and
          reliable.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Account Security</h2>
        <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
          <li>HTTP-only JWT session cookies with optional 30-day persistence.</li>
          <li>
            Full password recovery via{" "}
            <Link href="/forgot-password" className="text-primary hover:underline">
              Forgot Password
            </Link>{" "}
            using single-use SHA-256 hashed tokens.
          </li>
          <li>
            Brute-force protection with automatic temporary lockout after
            repeated failed login attempts.
          </li>
          <li>
            Instant session invalidation across older devices whenever you
            change or reset your password.
          </li>
        </ul>
      </section>

      <div className="pt-4">
        <Button asChild>
          <Link href="/dashboard">Go to Dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
