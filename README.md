# URL Shortener & QR Code Generator

This project is a **URL Shortener** and **QR Code Generator** web application that allows users to shorten URLs, generate dynamic QR codes, and track analytics for the links. It includes a custom authentication system with **Google OAuth 2.0** integration and email/password sign-in.

## Features

### Core Features

- **URL Shortening**: Shorten any URL with optional custom aliases.
- **QR Code Generation**: Generate and manage QR codes for your links.
- **Link Analytics**: Track clicks, devices, browsers, referrers, and locations.
- **Link Lifecycle**: Links can be archived and expire automatically (enforced at redirect time).
- **Email Verification**: Email/password accounts receive a verification link.

### Authentication

- **Google Sign-In** (OAuth 2.0)
- **Email and Password Sign-In** with HTTP-only JWT cookies

> Not yet implemented: 2FA, GitHub sign-in, bulk shortening, password-protected
> links, and branded domains.

## Project Structure

Three workspaces, installed and run from the repo root:

| Directory  | What it is                                                                  |
| ---------- | --------------------------------------------------------------------------- |
| `client/`  | Next.js 14 frontend (dashboard, marketing pages, image-proxy API route)     |
| `server/`  | Express API: auth, link CRUD, analytics (`/api/auth`, `/api/url`)           |
| `_redirect/` | The redirect service that serves `/:shortId` short links and records clicks |

Short links point at the **redirect service** (`BASE_URL`), while the dashboard
talks to the **API server** (`NEXT_PUBLIC_API_BASE_URL`).

## Tech Stack

- **Frontend**: React, Next.js 14, Shadcn UI, Tailwind CSS
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose)
- **Authentication**: JWT (HTTP-only cookies) + Google OAuth via Passport
- **QR Code Generation**: `qrcode` npm package
- **Analytics**: click history, per-day trends, browser/device/location stats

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

| Variable                    | Workspace | Purpose                                              |
| --------------------------- | --------- | ---------------------------------------------------- |
| `MONGODB_URI`               | server, `_redirect` | MongoDB connection string (required)      |
| `JWT_SECRET`                | server, client | Secret for signing/verifying JWTs (required)    |
| `BASE_URL`                  | server    | Public URL of the redirect service (required)        |
| `CORS_ORIGIN`               | server    | Frontend origin allowed to call the API               |
| `NEXT_PUBLIC_API_BASE_URL`  | client    | API base URL including `/api` prefix                  |
| `IP_INFO_TOKEN`             | `_redirect` | Optional ipinfo.io token for click geolocation    |
| `EMAILJS_*`                 | server    | Optional EmailJS config for verification emails       |
| `GOOGLE_CLIENT_ID` etc.     | server    | Optional Google OAuth credentials                     |

The server fails fast at startup with a clear message if a required variable
is missing.

### 4. Run the Application

```bash
# Runs frontend (Next.js), API (Express) and redirect service concurrently
npm run dev
```

Visit the frontend at `http://localhost:3000`.

## Usage

1. **Sign Up / Sign In**: sign up with Google or email/password, then confirm
   the email via the verification link (email delivery requires EmailJS config).
2. **Shorten URL**: enter a long URL (optionally with a custom alias) and click **Shorten**.
3. **Generate QR Code**: enable the QR option when creating a link.
4. **Analytics**: track clicks, devices, browsers, referrers, and locations.
5. **Manage Links**: edit, archive, or delete your shortened links.

## Testing

```bash
# API server unit tests (Node's built-in test runner)
npm test
```

## Acknowledgments

- **OAuth 2.0**: for secure authentication
- **Lucide Icons**: for beautiful and customizable icons
- **Tailwind CSS**: for styling the frontend
- **Shadcn UI**: for components
- **MongoDB**: for storing user data and link information
- **QR Code Package**: for generating QR codes
