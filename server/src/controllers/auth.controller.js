import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import {
  cookieOptions,
  generateEmailVerificationToken,
  generateResetToken,
  generateToken,
  hashResetToken,
  sendPasswordResetEmail,
  sendVerificationEmail,
} from "../utils/token.js";
import { environment } from "../config/environment.js";
import { isGoogleConfigured } from "../config/passport.js";
import { AVATAR_MAX_BYTES, parseImageDataUrl } from "../utils/image.js";
import { ValidationError } from "../utils/links.js";
import { safeNextPath } from "../utils/nextPath.js";

const PASSWORD_MIN = 6;
const RESET_TTL_MS = 60 * 60 * 1000; // 1 hour
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * The only user fields that ever leave the server. Listing them explicitly
 * keeps secrets (password hash, verification/reset tokens) out of responses.
 */
const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar || null,
  provider: user.provider,
  hasPassword: Boolean(user.password),
  isEmailVerified: user.isEmailVerified,
  createdAt: user.createdAt,
});

/** Lets the web app hide sign-in options this server isn't set up for. */
export const getAuthConfig = (req, res) => {
  res.json({
    google: isGoogleConfigured(),
    passwordReset: Boolean(environment.emailjs.resetTemplateId),
  });
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (typeof password !== "string" || password.length < PASSWORD_MIN) {
      return res.status(400).json({
        message: `Password must be at least ${PASSWORD_MIN} characters`,
      });
    }

    // Check if user already exists
    let user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Create new user (not verified yet)
    user = new User({
      name,
      email,
      password,
      provider: "local",
    });

    // Generate email verification token and persist it so the
    // verify-email endpoint can match (and single-use) the link.
    const verificationToken = generateEmailVerificationToken(user._id);
    user.emailVerificationToken = verificationToken;

    await user.save();

    // Send verification email (returns false if delivery failed)
    const emailSent = await sendVerificationEmail(email, verificationToken);
    if (!emailSent) {
      console.warn(`Verification email could not be sent to ${email}`);
    }

    // Generate auth token
    const token = generateToken(user);

    // Set token as HTTP-only cookie
    res.cookie("token", token, cookieOptions);

    res.status(201).json({
      message: emailSent
        ? "User registered successfully. Please check your email for the verification link."
        : "User registered successfully, but the verification email could not be sent.",
      emailSent,
      user: publicUser(user),
    });
  } catch (error) {
    console.error("Error registering user:", error);
    res
      .status(500)
      .json({ message: "Error creating user. Please try again later." });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({
      email: String(email || "").toLowerCase().trim(),
    });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Check password
    const isMatch = await user.isValidPassword(String(password || ""));
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Generate token and set as cookie
    const token = generateToken(user);
    res.cookie("token", token, cookieOptions);

    res.json({
      message: "User logged in successfully",
      user: publicUser(user),
    });
  } catch (error) {
    console.error("Error logging in:", error);
    res.status(500).json({ message: "Login failed. Please try again later." });
  }
};

/**
 * Verify a user's email address from the token in the emailed link.
 * Stateless JWT signature check + single-use match against the stored token.
 */
export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;
    if (!token) {
      return res.status(400).json({ message: "Verification token is required" });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, environment.jwt.secret);
    } catch (error) {
      return res
        .status(400)
        .json({ message: "Invalid or expired verification link" });
    }

    const user = await User.findOne({
      _id: decoded.userId,
      emailVerificationToken: token,
    });
    if (!user) {
      return res
        .status(400)
        .json({ message: "Verification link is invalid or already used" });
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    await user.save();

    res.json({ message: "Email verified successfully" });
  } catch (error) {
    console.error("Error verifying email:", error);
    res.status(500).json({ message: "Failed to verify email" });
  }
};

export const googleCallback = (req, res) => {
  // Generate token and set as cookie
  const token = generateToken(req.user);
  res.cookie("token", token, cookieOptions);

  // Redirect to frontend, back to the page that asked for a sign-in
  res.redirect(`${environment.cors.origin}${safeNextPath(req.query.state)}`);
};

export const getCurrentUser = async (req, res) => {
  try {
    // `protect` strips the password hash; reload to know whether one is set
    const user = await User.findById(req.user._id);
    res.json({ user: publicUser(user) });
  } catch (error) {
    console.error("Error loading user:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

/** Issues a fresh single-use token and emails the verification link. */
const startEmailVerification = async (user) => {
  const token = generateEmailVerificationToken(user._id);
  user.emailVerificationToken = token;
  await user.save();
  return sendVerificationEmail(user.email, token);
};

export const updateProfile = async (req, res) => {
  try {
    const { name, email, avatar } = req.body;
    const user = await User.findById(req.user._id);

    if (name !== undefined) {
      const trimmed = String(name).trim();
      if (trimmed.length < 2 || trimmed.length > 60) {
        throw new ValidationError("Name must be 2–60 characters", "name");
      }
      user.name = trimmed;
    }

    if (avatar !== undefined) {
      if (avatar) {
        parseImageDataUrl(avatar, { maxBytes: AVATAR_MAX_BYTES, field: "avatar" });
      }
      user.avatar = avatar || undefined;
    }

    // A mistyped address can be corrected until it has been verified
    const nextEmail =
      email === undefined ? user.email : String(email).trim().toLowerCase();
    const emailChanged = nextEmail !== user.email;
    if (emailChanged) {
      if (user.isEmailVerified) {
        throw new ValidationError("A verified email can't be changed", "email");
      }
      if (!EMAIL.test(nextEmail)) {
        throw new ValidationError("Enter a valid email address", "email");
      }
      if (await User.exists({ email: nextEmail })) {
        throw new ValidationError("This email is already in use", "email");
      }
      user.email = nextEmail;
    }

    let emailSent;
    if (emailChanged) emailSent = await startEmailVerification(user);
    else await user.save();

    res.json({ message: "Profile updated", emailSent, user: publicUser(user) });
  } catch (error) {
    if (error instanceof ValidationError) {
      return res.status(400).json({ message: error.message, field: error.field });
    }
    if (error?.code === 11000) {
      return res
        .status(400)
        .json({ message: "This email is already in use", field: "email" });
    }
    console.error("Error updating profile:", error.message);
    res.status(500).json({ message: "Could not update your profile" });
  }
};

export const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (typeof newPassword !== "string" || newPassword.length < PASSWORD_MIN) {
      return res.status(400).json({
        message: `Password must be at least ${PASSWORD_MIN} characters`,
        field: "newPassword",
      });
    }

    const user = await User.findById(req.user._id);
    // Google accounts have no password yet, so there is nothing to confirm
    if (user.password && !(await user.isValidPassword(String(currentPassword || "")))) {
      return res.status(400).json({
        message: "Current password is incorrect",
        field: "currentPassword",
      });
    }

    user.password = newPassword;
    await user.save();
    res.json({ message: "Password updated", user: publicUser(user) });
  } catch (error) {
    console.error("Error updating password:", error.message);
    res.status(500).json({ message: "Could not update your password" });
  }
};

/**
 * Emails a password reset link. The answer is the same whether or not the
 * address has an account, so it can't be used to look people up.
 */
export const forgotPassword = async (req, res) => {
  try {
    if (!environment.emailjs.resetTemplateId) {
      return res.status(503).json({
        message: "Password reset emails aren't set up on this server yet.",
      });
    }

    const email = String(req.body.email || "").trim().toLowerCase();
    if (!EMAIL.test(email)) {
      return res.status(400).json({ message: "Enter a valid email address" });
    }

    const user = await User.findOne({ email });
    if (user) {
      const token = generateResetToken();
      user.resetPasswordToken = hashResetToken(token);
      user.resetPasswordExpires = new Date(Date.now() + RESET_TTL_MS);
      await user.save();
      // Awaited because serverless hosts can stop the process after a response
      await sendPasswordResetEmail(user.email, token);
    }

    res.json({
      message: "If that address has an account, a reset link is on its way.",
    });
  } catch (error) {
    console.error("Error requesting password reset:", error.message);
    res.status(500).json({ message: "Could not send the reset link" });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;
    if (typeof password !== "string" || password.length < PASSWORD_MIN) {
      return res.status(400).json({
        message: `Password must be at least ${PASSWORD_MIN} characters`,
      });
    }

    const user = await User.findOne({
      resetPasswordToken: hashResetToken(token || ""),
      resetPasswordExpires: { $gt: new Date() },
    });
    if (!user) {
      return res
        .status(400)
        .json({ message: "This reset link is invalid or has expired" });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    // Opening the emailed link proves the address belongs to the user
    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    await user.save();

    res.json({ message: "Password updated. You can log in now." });
  } catch (error) {
    console.error("Error resetting password:", error.message);
    res.status(500).json({ message: "Could not reset your password" });
  }
};

export const resendVerification = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user.isEmailVerified) {
      return res.status(400).json({ message: "Your email is already verified" });
    }
    if (!(await startEmailVerification(user))) {
      return res.status(503).json({
        message: "The verification email could not be sent. Try again later.",
      });
    }
    res.json({ message: `Verification email sent to ${user.email}` });
  } catch (error) {
    console.error("Error resending verification:", error.message);
    res.status(500).json({ message: "Could not send the verification email" });
  }
};

export const logout = (req, res) => {
  // Clear the token cookie (attributes must match how it was set)
  res.clearCookie("token", {
    httpOnly: true,
    secure: cookieOptions.secure,
    sameSite: cookieOptions.sameSite,
    path: "/",
  });

  // If using passport and session
  if (req.logout) {
    req.logout((err) => {
      if (err) {
        console.error("Error logging out:", err);
        return res.status(500).json({ message: "Error logging out" });
      }

      // Destroy session if using sessions
      if (req.session) {
        req.session.destroy((err) => {
          if (err) {
            console.error("Error destroying session:", err);
            return res
              .status(500)
              .json({ message: "Error destroying session" });
          }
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
