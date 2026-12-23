/**
 * The browser talks to the API through this app ("/api/…"), so there are no
 * CORS or third-party-cookie issues. API_URL is where the Express server runs.
 */
const API_URL = (process.env.API_URL || "http://localhost:4000").replace(/\/+$/, "");

/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [{ source: "/user/settings", destination: "/dashboard/settings", permanent: true }];
  },
  async rewrites() {
    return ["auth", "url", "newsletter"].map((group) => ({
      source: `/api/${group}/:path*`,
      destination: `${API_URL}/api/${group}/:path*`,
    }));
  },
};

export default nextConfig;
