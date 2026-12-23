import { Router } from "express";
import passport from "passport";
import {
  register,
  login,
  verifyEmail,
  googleCallback,
  forgotPassword,
  getAuthConfig,
  getCurrentUser,
  logout,
  resendVerification,
  resetPassword,
  updatePassword,
  updateProfile,
} from "../controllers/auth.controller.js";
import { protect } from "../middlewares/auth.middleware.js";
import {
  loginLimiter,
  passwordLimiter,
  publicFormLimiter,
  resetEmailLimiter,
  verificationEmailLimiter,
} from "../middlewares/rateLimit.js";
import { environment } from "../config/environment.js";
import { isGoogleConfigured } from "../config/passport.js";
import { safeNextPath } from "../utils/nextPath.js";

const router = Router();

router.get("/config", getAuthConfig);

// Local Authentication Routes (rate-limited: brute-force protection)
router.post("/register", publicFormLimiter, register);
router.post("/login", loginLimiter, login);

// Email verification (called from the emailed link)
router.get("/verify-email", verifyEmail);

// Logout Route
router.post("/logout", protect, logout);

// Google OAuth Routes
const requireGoogle = (req, res, next) => {
  if (!isGoogleConfigured()) {
    return res
      .status(503)
      .json({ message: "Google sign-in is not configured on this server." });
  }
  next();
};

// `state` carries the page to return to; it is re-validated in the callback
router.get("/google", requireGoogle, (req, res, next) =>
  passport.authenticate("google", {
    scope: ["profile", "email"],
    state: safeNextPath(req.query.next),
  })(req, res, next)
);

router.get(
  "/google/callback",
  requireGoogle,
  passport.authenticate("google", {
    failureRedirect: `${environment.cors.origin}/login`,
    session: false,
  }),
  googleCallback
);

// Get current user profile
router.get("/me", protect, getCurrentUser);

// Password recovery
router.post("/forgot-password", resetEmailLimiter, forgotPassword);
router.post("/reset-password", publicFormLimiter, resetPassword);

// Account settings
router.patch("/profile", protect, updateProfile);
router.put("/password", protect, passwordLimiter, updatePassword);
router.post(
  "/resend-verification",
  protect,
  verificationEmailLimiter,
  resendVerification
);

export default router;
