import { Router } from "express";
import passport from "passport";
import {
  register,
  login,
  verifyEmail,
  googleCallback,
  getCurrentUser,
  logout,
} from "../controllers/auth.controller.js";
import { protect } from "../middlewares/auth.middleware.js";
import { authLimiter } from "../middlewares/rateLimit.js";
import { environment } from "../config/environment.js";
import { isGoogleConfigured } from "../config/passport.js";

const router = Router();

// Local Authentication Routes (rate-limited: brute-force protection)
router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);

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

router.get(
  "/google",
  requireGoogle,
  passport.authenticate("google", {
    scope: ["profile", "email"],
  })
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

export default router;
