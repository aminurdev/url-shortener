import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import axios from "axios";
import { environment } from "../config/environment.js";

const generateToken = (user) => {
  return jwt.sign({ id: user._id }, environment.jwt.secret, {
    expiresIn: environment.jwt.expiresIn,
  });
};

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "None" : "Strict",
  maxAge: 24 * 60 * 60 * 1000, // 24 hours
};

// Generate email verification token (expires in 1 hour)
const generateEmailVerificationToken = (userId) => {
  return jwt.sign({ userId }, environment.jwt.secret, { expiresIn: "1h" });
};

/** Random token for a password reset link. Only its hash is stored. */
const generateResetToken = () => crypto.randomBytes(32).toString("hex");
const hashResetToken = (token) =>
  crypto.createHash("sha256").update(String(token)).digest("hex");

/**
 * Sends a template through the EmailJS REST API (works server-side, unlike
 * the browser SDK). Never throws: returns whether EmailJS accepted the email
 * so callers can report honestly.
 *
 * @returns {Promise<boolean>}
 */
const sendEmail = async (templateId, templateParams) => {
  const { publicKey, serviceId } = environment.emailjs;
  if (!publicKey || !serviceId || !templateId) {
    console.warn("EmailJS is not configured; skipping email.");
    return false;
  }

  try {
    await axios.post(
      "https://api.emailjs.com/api/v1.0/email/send",
      {
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: templateParams,
      },
      { timeout: 10000 }
    );
    return true;
  } catch (error) {
    console.error("Error sending email:", error.response?.data || error.message);
    return false;
  }
};

const sendVerificationEmail = (email, token) =>
  sendEmail(environment.emailjs.templateId, {
    to_email: email,
    verification_link: `${environment.cors.origin}/verify-email?token=${token}`,
  });

const sendPasswordResetEmail = (email, token) =>
  sendEmail(environment.emailjs.resetTemplateId, {
    to_email: email,
    reset_link: `${environment.cors.origin}/reset-password?token=${token}`,
  });

export {
  generateToken,
  cookieOptions,
  generateEmailVerificationToken,
  generateResetToken,
  hashResetToken,
  sendPasswordResetEmail,
  sendVerificationEmail,
};
