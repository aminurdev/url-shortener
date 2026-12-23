import { rateLimit } from "express-rate-limit";

const message = { message: "Too many requests, please try again later." };

/** Strict limiter for login/register endpoints (brute-force protection). */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 25,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message,
});

/** Extra-strict limiter for password reset & verification email triggers. */
export const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 8,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    message:
      "Too many reset or verification attempts. Please wait a few minutes and try again.",
  },
});

/** Limiter for the outbound-metadata endpoint (SSRF/abuse protection). */
export const metadataLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message,
});

/** Limiter for public newsletter subscriptions. */
export const newsletterLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message,
});
