# Shorten — URL Shortener, Custom Chat Previews & QR Code Platform

**Shorten** is a full-stack URL shortener, custom chat link-preview studio, dynamic QR code generator, and real-time analytics platform built with Next.js 14, Express, and MongoDB.

## Key Features

### Link Management & Chat Previews
- **Custom Title, Description & Icon**: Upload a custom image (auto-optimized to PNG), paste an image URL, or pick from built-in icon presets.
- **WhatsApp & Chat Link Previews**: Automatically detects chat preview crawlers (WhatsApp, Telegram, Discord, Slack, iMessage, Facebook, X, LinkedIn) and serves standards-compliant Open Graph & Twitter Card metadata with a public `/preview-image/:shortId` endpoint—without inflating human click counts.
- **Live Chat Preview Simulator**: Preview how your short link renders in WhatsApp, Slack/Discord, and social cards while creating or editing a link.
- **Metadata Auto-Fetch**: Automatically pull title, description, and favicon from destination pages with SSRF protection.
- **Tags, Expiration, Archive & CSV Export**: Organize links with campaign tags, optional expiration dates, archive controls, sorting, `Ctrl+K` global quick search, and CSV export.

### Geolocation & Analytics (`ip-api.com`)
- **ip-api.com JSON API**: Replaces `ipinfo.io` with [ip-api.com](https://ip-api.com/docs/api:json), capturing country, country code, region, city, coordinates, timezone, ISP, mobile/proxy/hosting flags—with in-memory TTL caching and `X-Rl`/`X-Ttl` rate-limit backoff.
- **Interactive Dashboards**: 7d / 30d / 90d / All-Time trends, Countries, Cities, ISPs, Devices, Operating Systems, Browsers, Referrers, and Click Activity Logs.

### Dynamic QR Codes
- Generate dynamic QR codes tied to any short link and download in high-resolution PNG (1024×1024) or crisp vector SVG.

### Robust Authentication & Account Settings
- **Full Auth Lifecycle**: Sign Up (with password strength meter), Sign In (with Remember Me & brute-force lockout protection), Email Verification (with resend), Forgot Password & Reset Password (single-use SHA-256 hashed tokens + session invalidation on password change), and optional Google OAuth 2.0.
- **Account Settings Hub**: Manage profile details, upload/persist avatar, change or set password, toggle Light/Dark/System theme, and delete account safely.

## Project Structure

| Directory | Purpose |
| --- | --- |
| `client/` | Next.js 14 frontend (App Router, Tailwind CSS, Radix UI, Recharts, `next-themes`) |
| `server/` | Express REST API (`/api/auth`, `/api/url`, `/api/newsletter`) |
| `_redirect/` | High-speed redirect service, `ip-api.com` geolocation, `/preview-image/:shortId`, and Open Graph preview renderer |

## Getting Started

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Configure Environment Variables

Copy each workspace's `.env.example` to `.env`:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
cp _redirect/.env.example _redirect/.env
```

Key variables:

| Variable | Workspace | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | `server`, `_redirect` | MongoDB connection string (required) |
| `JWT_SECRET` | `server`, `client` | JWT signing/verification secret (required) |
| `BASE_URL` | `server` | Public URL of the `_redirect` service (required) |
| `CORS_ORIGIN` | `server` | Frontend origin allowed to call the API |
| `NEXT_PUBLIC_API_BASE_URL` | `client` | Express API base URL including `/api` |
| `NEXT_PUBLIC_SHORT_BASE_URL` | `client` | Display domain for custom alias & chat previews |
| `IP_API_KEY` | `_redirect` | Optional `ip-api.com` Pro key (free tier works with no key over HTTP) |
| `RESEND_API_KEY` / `EMAILJS_*` | `server` | Optional email delivery for verification & password reset emails |
| `GOOGLE_CLIENT_ID` etc. | `server` | Optional Google OAuth credentials |

### 3. Run in Development

```bash
npm run dev
```

### 4. Run Tests

```bash
# Runs unit tests for both server and _redirect
npm test
```
