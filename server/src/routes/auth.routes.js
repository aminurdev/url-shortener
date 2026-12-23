import { Router } from "express";
import passport from "passport";
import {
  register,
  login,
  forgotPassword,
  verifyResetToken,
  resetPassword,
  verifyEmail,
  resendVerification,
  updateProfile,
  changePassword,
  deleteAccount,
  googleCallback,
  getCurrentUser,
  getAuthProviders,
  logout,
} from "../controllers/auth.controller.js";
import { protect } from "../middlewares/auth.middleware.js";
import {
  authLimiter,
  passwordResetLimiter,
} from "../middlewares/rateLimit.js";
import { environment } from "../config/environment.js";
import { isGoogleConfigured } from "../config/passport.js";

const router = Router();

// Public auth configuration
router.get("/providers", getAuthProviders);

// Local authentication (rate-limited for brute-force protection)
router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);

// Password recovery
router.post("/forgot-password", passwordResetLimiter, forgotPassword);
router.get("/verify-reset-token", verifyResetToken);
router.post("/reset-password", passwordResetLimiter, resetPassword);

// Email verification
router.get("/verify-email", verifyEmail);
router.post(
  "/resend-verification",
  protect,
  passwordResetLimiter,
  resendVerification
);

// Account & profile management
router.get("/me", protect, getCurrentUser);
router.put("/profile", protect, updateProfile);
router.put("/change-password", protect, changePassword);
router.delete("/account", protect, deleteAccount);

// Logout (clears cookie cleanly even if token expired)
router.post("/logout", logout);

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

export default router;
