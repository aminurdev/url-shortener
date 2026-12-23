# Shorten

A URL shortener with custom link previews, QR codes and click analytics.

## Features

- **Your own link preview**: give a short link a title, description and icon.
  WhatsApp, Messenger, Telegram, Slack and other chat apps show them when the
  link is sent. The form previews the card while you type.
- **Links**: custom address, expiry date, tags, search, archive, edit the
  destination later, CSV export.
- **QR codes**: six colours, PNG and SVG download.
- **Analytics**: clicks per day, visitors, countries and cities, sources,
  devices, browsers, per link and for the whole account. Bots and chat apps
  loading a preview aren't counted.
- **Accounts**: email and password or Google sign-in, email verification,
  password reset, profile and photo.
- Light and dark theme, keyboard search (Ctrl/⌘ K), works on phones.

> Not implemented: 2FA, bulk shortening, password-protected links, branded
> domains.

## How link previews work

Chat apps fetch a link and read its Open Graph tags. When one of them opens a
short link that has a custom title, description or icon, the redirect service
answers with a small page holding those tags. Everyone else is redirected
straight away. Links without customisation redirect the chat app too, so it
shows the destination's own preview.

- Preview icons must be reachable over public HTTPS, so previews don't work for
  links on `localhost`.
- Chat apps cache previews. After an edit, add something like `?2` to the link
  to see the new one.

## Project Structure

Three workspaces, installed and run from the repo root:

| Directory  | What it is                                                                  |
| ---------- | --------------------------------------------------------------------------- |
| `client/`  | Next.js 14 frontend (dashboard, marketing pages, image-proxy API route)     |
| `server/`  | Express API: accounts, links, analytics, newsletter (`/api/*`)              |
| `_redirect/` | The redirect service that serves `/:shortId` short links and records clicks |

The browser calls `/api` on the web app, which proxies to the API server
(`API_URL`), so there are no CORS or third-party cookie problems. Short links
point at the redirect service (`BASE_URL`).

The link schema exists twice, in `server/src/models/url.model.js` and
`_redirect/models/url.js`. Keep them in sync.

## Tech Stack

- **Frontend**: React, Next.js 14, Shadcn UI, Tailwind CSS
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose)
- **Authentication**: JWT (HTTP-only cookies) + Google OAuth via Passport
- **QR Code Generation**: `qrcode` npm package
- **Click locations**: [ip-api.com](https://ip-api.com/docs/api:json)

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/aminurdev/url-shortener.git
cd url-shortener
```

### 2. Install Dependencies

```bash
# Installs root, client, server and _redirect dependencies
npm run install:all
```

### 3. Set Up Environment Variables

Each workspace ships an `.env.example` — copy it to `.env` and fill in the values:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
cp _redirect/.env.example _redirect/.env
```

Key variables:

| Variable | Workspace | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | server, `_redirect` | MongoDB connection string (required, same database for both) |
| `JWT_SECRET` | server | Secret for signing JWTs (required) |
| `BASE_URL` | server | Public URL of the redirect service (required) |
| `CORS_ORIGIN` | server | URL of the web app, also used in emailed links |
| `EMAILJS_*` | server | Optional: verification and password reset emails |
| `GOOGLE_CLIENT_ID` etc. | server | Optional: Google sign-in |
| `API_URL` | client | Where the API server runs |
| `NEXT_PUBLIC_API_BASE_URL` | client | Optional: call the API directly instead of through the proxy |
| `NEXT_PUBLIC_APP_URL` | client | Public URL of the web app |
| `APP_URL` | `_redirect` | URL of the web app, linked from the not-found and expired pages |
| `IP_API_KEY` | `_redirect` | Optional: ip-api.com pro key |

Password reset needs a second EmailJS template (`EMAILJS_RESET_TEMPLATE_ID`)
with the variables `{{to_email}}` and `{{reset_link}}`. "Forgot your password?"
is hidden until it's set.

**ip-api.com:** the free endpoint needs no key, allows 45 lookups a minute and is
for **non-commercial use only**. Clicks over the limit are still counted, without
a location. For commercial use, set `IP_API_KEY`.

The server fails fast at startup with a clear message if a required variable
is missing.

### 4. Run the Application

```bash
# Runs frontend (Next.js), API (Express) and redirect service concurrently
npm run dev
```

The web app runs on `http://localhost:3000`, the API on port 4000 and short links
on port 8000.

## Testing

```bash
# API server and redirect service (Node's built-in test runner)
npm test

# Web app
cd client && npm run lint && npx tsc --noEmit && npm run build
```

## Acknowledgments

- **OAuth 2.0**: for secure authentication
- **Lucide Icons**: for beautiful and customizable icons
- **Tailwind CSS**: for styling the frontend
- **Shadcn UI**: for components
- **MongoDB**: for storing user data and link information
- **QR Code Package**: for generating QR codes
