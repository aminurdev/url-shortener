import { rateLimit } from "express-rate-limit";

/** Shared 503-style message so clients can surface a friendly error. */
const message = { message: "Too many requests, please try again later." };

/** Strict limiter for credential endpoints (brute-force protection). */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 20, // 20 attempts per window per IP
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message,
});

/** Limiter for the outbound-metadata endpoint (SSRF/abuse protection). */
export const metadataLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  limit: 30, // 30 fetches per minute per IP
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message,
});
