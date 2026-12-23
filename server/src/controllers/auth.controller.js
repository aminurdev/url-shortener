import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import {
  cookieOptions,
  generateEmailVerificationToken,
  generateToken,
  sendVerificationEmail,
} from "../utils/token.js";
import { environment } from "../config/environment.js";

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Check if user already exists
    let user = await User.findOne({ email });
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
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isEmailVerified: user.isEmailVerified,
      },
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
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Check password
    const isMatch = await user.isValidPassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Generate token and set as cookie
    const token = generateToken(user);
    res.cookie("token", token, cookieOptions);

    res.json({
      message: "User logged in successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isEmailVerified: user.isEmailVerified,
      },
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

  // Redirect to frontend
  res.redirect(`${environment.cors.origin}/dashboard`);
};

export const getCurrentUser = (req, res) => {
  res.json({
    user: req.user,
  });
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
