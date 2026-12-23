import { rateLimit } from "express-rate-limit";

const MINUTE = 60 * 1000;

const limiter = (options) =>
  rateLimit({
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { message: "Too many requests, please try again later." },
    ...options,
  });

/**
 * The web app proxies the browser's requests, so many visitors can share one
 * IP address here. Strict limits therefore count per account, and the limits
 * per IP are wide enough for a whole site.
 */
const byEmail = (req) =>
  `email:${String(req.body?.email || "").trim().toLowerCase().slice(0, 254)}`;
const byUser = (req) => `user:${req.user._id}`; // use after `protect`

const perIp = limiter({ windowMs: 15 * MINUTE, limit: 300 });

/** Log in: stops guessing one account's password. Only failures count. */
export const loginLimiter = [
  perIp,
  limiter({
    windowMs: 15 * MINUTE,
    limit: 20,
    keyGenerator: byEmail,
    skipSuccessfulRequests: true,
  }),
];

/** Public forms that create something or check a secret token. */
export const publicFormLimiter = perIp;

/** Password reset emails: a few per address. */
export const resetEmailLimiter = [
  perIp,
  limiter({ windowMs: 15 * MINUTE, limit: 5, keyGenerator: byEmail }),
];

/** Verification emails a signed-in user asks for. */
export const verificationEmailLimiter = limiter({
  windowMs: 15 * MINUTE,
  limit: 5,
  keyGenerator: byUser,
});

/** Password changes: stops guessing the current one in an open session. */
export const passwordLimiter = limiter({
  windowMs: 15 * MINUTE,
  limit: 20,
  keyGenerator: byUser,
});

/** Outbound metadata fetches (SSRF/abuse protection). */
export const metadataLimiter = limiter({
  windowMs: MINUTE,
  limit: 30,
  keyGenerator: byUser,
});
