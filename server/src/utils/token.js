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

/**
 * Send the verification email via the EmailJS REST API (works server-side,
 * unlike the browser SDK). Never throws: returns whether the email was
 * actually delivered to EmailJS so callers can report honestly.
 *
 * @returns {Promise<boolean>}
 */
const sendVerificationEmail = async (email, verificationToken) => {
  const { publicKey, serviceId, templateId } = environment.emailjs;
  if (!publicKey || !serviceId || !templateId) {
    console.warn(
      "EmailJS is not configured (EMAILJS_PUBLIC_KEY/EMAILJS_SERVICE_ID/" +
        "EMAILJS_TEMPLATE_ID); skipping verification email."
    );
    return false;
  }

  const verificationLink = `${environment.cors.origin}/verify-email?token=${verificationToken}`;

  try {
    await axios.post(
      "https://api.emailjs.com/api/v1.0/email/send",
      {
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: {
          to_email: email,
          verification_link: verificationLink,
        },
      },
      { timeout: 10000 }
    );
    console.log(`Verification email sent to ${email}`);
    return true;
  } catch (error) {
    console.error(
      "Error sending verification email:",
      error.response?.data || error.message
    );
    return false;
  }
};

export {
  generateToken,
  cookieOptions,
  generateEmailVerificationToken,
  sendVerificationEmail,
};
