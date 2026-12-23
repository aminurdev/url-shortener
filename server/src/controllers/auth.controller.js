import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import URLModel from "../models/url.model.js";
import {
  generateToken,
  getCookieOptions,
  sendPasswordResetEmail,
  sendVerificationEmail,
} from "../utils/token.js";
import {
  generateSecureToken,
  hashToken,
  isValidEmail,
  normalizeEmail,
  sanitizeUser,
  validatePasswordStrength,
} from "../utils/password.js";
import { validateImageInput } from "../utils/iconValidator.js";
import { environment } from "../config/environment.js";
import { isGoogleConfigured } from "../config/passport.js";

const MAX_FAILED_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes
const EMAIL_VERIFY_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000; // 1 hour

export const getAuthProviders = (req, res) => {
  res.json({
    google: isGoogleConfigured(),
  });
};

export const register = async (req, res) => {
  try {
    const rawName = String(req.body.name || "").trim();
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");

    if (!rawName || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email, and password are required." });
    }

    if (rawName.length < 2 || rawName.length > 80) {
      return res
        .status(400)
        .json({ message: "Name must be between 2 and 80 characters." });
    }

    if (!isValidEmail(email)) {
      return res
        .status(400)
        .json({ message: "Please provide a valid email address." });
    }

    const strength = validatePasswordStrength(password);
    if (!strength.valid) {
      return res.status(400).json({ message: strength.message });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res
        .status(409)
        .json({ message: "An account with this email already exists." });
    }

    const { rawToken, tokenHash } = generateSecureToken();

    const user = new User({
      name: rawName,
      email,
      password,
      provider: "local",
      isEmailVerified: false,
      emailVerificationTokenHash: tokenHash,
      emailVerificationExpires: new Date(Date.now() + EMAIL_VERIFY_TTL_MS),
      lastLoginAt: new Date(),
    });

    await user.save();

    const { sent: emailSent, link: verificationLink } =
      await sendVerificationEmail(email, rawToken, user.name);

    const token = generateToken(user);
    res.cookie("token", token, getCookieOptions());

    const responsePayload = {
      message: emailSent
        ? "Account created! Please check your email to verify your address."
        : "Account created successfully.",
      emailSent,
      user: sanitizeUser(user),
    };

    if (!emailSent && environment.nodeEnv === "development") {
      responsePayload.devVerificationUrl = verificationLink;
    }

    return res.status(201).json(responsePayload);
  } catch (error) {
    if (error?.code === 11000) {
      return res
        .status(409)
        .json({ message: "An account with this email already exists." });
    }
    console.error("Error registering user:", error);
    return res
      .status(500)
      .json({ message: "Error creating account. Please try again later." });
  }
};

export const login = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");
    const rememberMe = Boolean(req.body.rememberMe);

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email });
    if (!user || user.isActive === false) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // Check temporary account lockout
    if (user.isLocked()) {
      const minutesLeft = Math.max(
        1,
        Math.ceil((new Date(user.lockUntil).getTime() - Date.now()) / 60000)
      );
      return res.status(423).json({
        message: `Account temporarily locked due to too many failed attempts. Try again in ${minutesLeft} minute${
          minutesLeft === 1 ? "" : "s"
        } or reset your password.`,
      });
    }

    // Handle Google-only accounts that have not set a local password yet
    if (!user.password && user.provider === "google") {
      return res.status(400).json({
        message:
          'This account uses Google Sign-In. Continue with Google or use "Forgot password" to set a password.',
      });
    }

    const isMatch = await user.isValidPassword(password);
    if (!isMatch) {
      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
      if (user.failedLoginAttempts >= MAX_FAILED_LOGIN_ATTEMPTS) {
        user.lockUntil = new Date(Date.now() + LOCKOUT_DURATION_MS);
        await user.save();
        return res.status(423).json({
          message:
            "Too many failed login attempts. Your account is locked for 15 minutes, or you can reset your password now.",
        });
      }
      await user.save();
      const remaining = MAX_FAILED_LOGIN_ATTEMPTS - user.failedLoginAttempts;
      return res.status(401).json({
        message:
          remaining <= 2
            ? `Invalid email or password. ${remaining} attempt${
                remaining === 1 ? "" : "s"
              } remaining before temporary lockout.`
            : "Invalid email or password.",
      });
    }

    // Successful login: reset failure counters
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    user.lastLoginAt = new Date();
    await user.save();

    const token = generateToken(user, { rememberMe });
    res.cookie("token", token, getCookieOptions({ rememberMe }));

    return res.json({
      message: "Signed in successfully.",
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Error logging in:", error);
    return res
      .status(500)
      .json({ message: "Login failed. Please try again later." });
  }
};

/**
 * Initiates a password reset flow.
 * Always returns 200 OK with a generic message to prevent email enumeration.
 */
export const forgotPassword = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);

    if (!email || !isValidEmail(email)) {
      return res
        .status(400)
        .json({ message: "Please enter a valid email address." });
    }

    const genericResponse = {
      message:
        "If an account exists for that email, we've sent a password reset link.",
    };

    const user = await User.findOne({ email, isActive: { $ne: false } });
    if (!user) {
      return res.status(200).json(genericResponse);
    }

    const { rawToken, tokenHash } = generateSecureToken();
    user.resetPasswordTokenHash = tokenHash;
    user.resetPasswordExpires = new Date(Date.now() + PASSWORD_RESET_TTL_MS);
    user.resetPasswordToken = undefined;
    await user.save();

    const { sent: emailSent, link: resetLink } = await sendPasswordResetEmail(
      user.email,
      rawToken,
      user.name
    );

    const payload = { ...genericResponse, emailSent };
    if (!emailSent && environment.nodeEnv === "development") {
      payload.devResetUrl = resetLink;
    }

    return res.status(200).json(payload);
  } catch (error) {
    console.error("Error in forgotPassword:", error);
    return res.status(500).json({
      message: "Unable to process password reset request right now.",
    });
  }
};

/**
 * Validates a reset token before the user submits a new password.
 */
export const verifyResetToken = async (req, res) => {
  try {
    const token = String(req.query.token || "").trim();
    if (!token) {
      return res
        .status(400)
        .json({ valid: false, message: "Reset token is required." });
    }

    const tokenHash = hashToken(token);
    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    }).select("email name");

    if (!user) {
      return res.status(400).json({
        valid: false,
        message: "This password reset link is invalid or has expired.",
      });
    }

    return res.status(200).json({
      valid: true,
      email: user.email,
    });
  } catch (error) {
    console.error("Error verifying reset token:", error);
    return res
      .status(500)
      .json({ valid: false, message: "Failed to validate reset link." });
  }
};

/**
 * Completes the password reset, invalidates older JWT sessions, and clears lockouts.
 */
export const resetPassword = async (req, res) => {
  try {
    const token = String(req.body.token || "").trim();
    const password = String(req.body.password || "");
    const confirmPassword = req.body.confirmPassword;

    if (!token) {
      return res.status(400).json({ message: "Reset token is required." });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match." });
    }

    const strength = validatePasswordStrength(password);
    if (!strength.valid) {
      return res.status(400).json({ message: strength.message });
    }

    const tokenHash = hashToken(token);
    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({
        message:
          "This password reset link is invalid or has expired. Please request a new one.",
      });
    }

    user.password = password;
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.passwordChangedAt = new Date();
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    if (user.provider === "google") {
      user.provider = "both";
    }
    // User proved control of their inbox by opening the reset link
    user.isEmailVerified = true;
    user.emailVerificationTokenHash = undefined;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;

    await user.save();

    return res.status(200).json({
      message:
        "Password reset successfully. You can now sign in with your new password.",
    });
  } catch (error) {
    console.error("Error resetting password:", error);
    return res
      .status(500)
      .json({ message: "Failed to reset password. Please try again." });
  }
};

/**
 * Verifies a user's email address (supports both hashed random tokens and legacy JWT tokens).
 */
export const verifyEmail = async (req, res) => {
  try {
    const token = String(req.query.token || "").trim();
    if (!token) {
      return res
        .status(400)
        .json({ message: "Verification token is required." });
    }

    // 1. Try modern SHA-256 hashed random token
    const tokenHash = hashToken(token);
    let user = await User.findOne({
      emailVerificationTokenHash: tokenHash,
      emailVerificationExpires: { $gt: new Date() },
    });

    // 2. Fallback to legacy JWT verification token
    if (!user) {
      try {
        const decoded = jwt.verify(token, environment.jwt.secret);
        if (decoded?.userId) {
          user = await User.findOne({
            _id: decoded.userId,
            emailVerificationToken: token,
          });
        }
      } catch {
        // Invalid legacy JWT — handled below
      }
    }

    if (!user) {
      return res.status(400).json({
        message: "Verification link is invalid, already used, or expired.",
      });
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationTokenHash = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    return res.json({ message: "Email verified successfully." });
  } catch (error) {
    console.error("Error verifying email:", error);
    return res.status(500).json({ message: "Failed to verify email." });
  }
};

export const resendVerification = async (req, res) => {
  try {
    const user = req.userDoc;
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    if (user.isEmailVerified) {
      return res
        .status(400)
        .json({ message: "Your email address is already verified." });
    }

    const { rawToken, tokenHash } = generateSecureToken();
    user.emailVerificationTokenHash = tokenHash;
    user.emailVerificationExpires = new Date(Date.now() + EMAIL_VERIFY_TTL_MS);
    user.emailVerificationToken = undefined;
    await user.save();

    const { sent: emailSent, link: verificationLink } =
      await sendVerificationEmail(user.email, rawToken, user.name);

    const payload = {
      message: emailSent
        ? "Verification email sent! Please check your inbox."
        : "Email delivery is not configured on this server yet.",
      emailSent,
    };

    if (!emailSent && environment.nodeEnv === "development") {
      payload.devVerificationUrl = verificationLink;
    }

    return res.status(200).json(payload);
  } catch (error) {
    console.error("Error resending verification email:", error);
    return res
      .status(500)
      .json({ message: "Failed to resend verification email." });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const user = req.userDoc;
    const { name, email, avatar } = req.body;

    if (name !== undefined) {
      const cleanName = String(name).trim();
      if (cleanName.length < 2 || cleanName.length > 80) {
        return res
          .status(400)
          .json({ message: "Name must be between 2 and 80 characters." });
      }
      user.name = cleanName;
    }

    if (avatar !== undefined) {
      const avatarValidation = await validateImageInput(avatar);
      if (!avatarValidation.valid) {
        return res.status(400).json({ message: avatarValidation.message });
      }
      user.avatar = avatarValidation.value || "";
    }

    let emailChanged = false;
    let verificationInfo = null;

    if (email !== undefined) {
      const cleanEmail = normalizeEmail(email);
      if (!isValidEmail(cleanEmail)) {
        return res
          .status(400)
          .json({ message: "Please provide a valid email address." });
      }
      if (cleanEmail !== user.email) {
        const duplicate = await User.findOne({
          email: cleanEmail,
          _id: { $ne: user._id },
        });
        if (duplicate) {
          return res
            .status(409)
            .json({ message: "That email address is already in use." });
        }
        user.email = cleanEmail;
        user.isEmailVerified = false;
        const { rawToken, tokenHash } = generateSecureToken();
        user.emailVerificationTokenHash = tokenHash;
        user.emailVerificationExpires = new Date(
          Date.now() + EMAIL_VERIFY_TTL_MS
        );
        user.emailVerificationToken = undefined;
        emailChanged = true;
        verificationInfo = { rawToken };
      }
    }

    await user.save();

    let emailSent = false;
    let devVerificationUrl;
    if (emailChanged && verificationInfo) {
      const delivery = await sendVerificationEmail(
        user.email,
        verificationInfo.rawToken,
        user.name
      );
      emailSent = delivery.sent;
      if (!emailSent && environment.nodeEnv === "development") {
        devVerificationUrl = delivery.link;
      }
    }

    return res.status(200).json({
      message: emailChanged
        ? "Profile updated. Please verify your new email address."
        : "Profile updated successfully.",
      user: sanitizeUser(user),
      emailChanged,
      emailSent,
      ...(devVerificationUrl ? { devVerificationUrl } : {}),
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    return res
      .status(500)
      .json({ message: "Failed to update profile. Please try again." });
  }
};

export const changePassword = async (req, res) => {
  try {
    const user = req.userDoc;
    const currentPassword = String(req.body.currentPassword || "");
    const newPassword = String(req.body.newPassword || "");
    const confirmPassword = req.body.confirmPassword;

    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return res.status(400).json({ message: "New passwords do not match." });
    }

    const strength = validatePasswordStrength(newPassword);
    if (!strength.valid) {
      return res.status(400).json({ message: strength.message });
    }

    // If the user already has a password, require and verify the current password
    if (user.password) {
      if (!currentPassword) {
        return res
          .status(400)
          .json({ message: "Current password is required." });
      }
      const isMatch = await user.isValidPassword(currentPassword);
      if (!isMatch) {
        return res
          .status(400)
          .json({ message: "Current password is incorrect." });
      }
      const isSame = await user.isValidPassword(newPassword);
      if (isSame) {
        return res.status(400).json({
          message: "New password must be different from your current password.",
        });
      }
    }

    user.password = newPassword;
    user.passwordChangedAt = new Date();
    if (user.provider === "google") {
      user.provider = "both";
    }
    await user.save();

    // Rotate the active session cookie so the current session remains signed in
    // while any older tokens are invalidated via `passwordChangedAt`.
    const freshToken = generateToken(user);
    res.cookie("token", freshToken, getCookieOptions());

    return res.status(200).json({
      message: "Password updated successfully.",
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Error changing password:", error);
    return res
      .status(500)
      .json({ message: "Failed to update password. Please try again." });
  }
};

export const deleteAccount = async (req, res) => {
  try {
    const user = req.userDoc;
    const password = String(req.body?.password || "");

    if (user.password) {
      if (!password) {
        return res.status(400).json({
          message: "Please enter your password to confirm account deletion.",
        });
      }
      const isMatch = await user.isValidPassword(password);
      if (!isMatch) {
        return res.status(400).json({ message: "Incorrect password." });
      }
    }

    await URLModel.deleteMany({ userId: user._id });
    await User.findByIdAndDelete(user._id);

    const opts = getCookieOptions();
    res.clearCookie("token", {
      httpOnly: true,
      secure: opts.secure,
      sameSite: opts.sameSite,
      path: "/",
    });

    return res.status(200).json({ message: "Account deleted successfully." });
  } catch (error) {
    console.error("Error deleting account:", error);
    return res
      .status(500)
      .json({ message: "Failed to delete account. Please try again." });
  }
};

export const googleCallback = (req, res) => {
  const token = generateToken(req.user);
  res.cookie("token", token, getCookieOptions());
  res.redirect(`${environment.cors.origin}/dashboard`);
};

export const getCurrentUser = (req, res) => {
  res.json({
    user: req.user,
  });
};

export const logout = (req, res) => {
  const opts = getCookieOptions();
  res.clearCookie("token", {
    httpOnly: true,
    secure: opts.secure,
    sameSite: opts.sameSite,
    path: "/",
  });

  if (req.logout) {
    req.logout((err) => {
      if (err) {
        console.error("Error logging out:", err);
        return res.status(500).json({ message: "Error logging out" });
      }

      if (req.session) {
        req.session.destroy(() => {
          res.json({ message: "Logged out successfully" });
        });
      } else {
        res.json({ message: "Logged out successfully" });
      }
    });
  } else {
    res.json({ message: "Logged out successfully" });
  }
};
