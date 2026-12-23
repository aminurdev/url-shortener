import jwt from "jsonwebtoken";
import axios from "axios";
import { environment } from "../config/environment.js";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * ONE_DAY_MS;

const generateToken = (user, { rememberMe = false } = {}) => {
  return jwt.sign({ id: user._id }, environment.jwt.secret, {
    expiresIn: rememberMe ? "30d" : environment.jwt.expiresIn,
  });
};

const getCookieOptions = ({ rememberMe = false } = {}) => {
  const isProd = environment.nodeEnv === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "None" : "Lax",
    path: "/",
    maxAge: rememberMe ? THIRTY_DAYS_MS : ONE_DAY_MS,
  };
};

const cookieOptions = getCookieOptions();

const generateEmailVerificationToken = (userId) => {
  return jwt.sign({ userId }, environment.jwt.secret, { expiresIn: "24h" });
};

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildEmailHtml({ title, greeting, body, ctaLabel, ctaUrl, footnote }) {
  return `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:0;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width:520px;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;padding:32px;">
          <tr>
            <td>
              <div style="font-size:20px;font-weight:700;color:#2563eb;margin-bottom:20px;">Shorten</div>
              <h1 style="font-size:22px;margin:0 0 12px;color:#0f172a;">${escapeHtml(title)}</h1>
              <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 12px;">${escapeHtml(greeting)}</p>
              <p style="font-size:15px;line-height:1.6;color:#475569;margin:0 0 24px;">${escapeHtml(body)}</p>
              <a href="${escapeHtml(ctaUrl)}" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 24px;border-radius:8px;">${escapeHtml(ctaLabel)}</a>
              <p style="font-size:12px;line-height:1.5;color:#64748b;margin:24px 0 0;">${escapeHtml(footnote)}</p>
              <p style="font-size:12px;word-break:break-all;color:#94a3b8;margin:8px 0 0;">${escapeHtml(ctaUrl)}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function deliverEmail({
  to,
  subject,
  html,
  text,
  emailJsTemplateId,
  emailJsParams,
}) {
  // Provider 1: Resend REST API
  if (environment.email.resendApiKey) {
    try {
      await axios.post(
        "https://api.resend.com/emails",
        {
          from: environment.email.from,
          to: [to],
          subject,
          html,
          text,
        },
        {
          headers: {
            Authorization: `Bearer ${environment.email.resendApiKey}`,
            "Content-Type": "application/json",
          },
          timeout: 10000,
        }
      );
      return true;
    } catch (error) {
      console.error(
        "Resend email delivery failed:",
        error.response?.data || error.message
      );
      return false;
    }
  }

  // Provider 2: EmailJS REST API
  const { publicKey, privateKey, serviceId } = environment.emailjs;
  if (publicKey && serviceId && emailJsTemplateId) {
    try {
      const payload = {
        service_id: serviceId,
        template_id: emailJsTemplateId,
        user_id: publicKey,
        template_params: emailJsParams,
      };
      if (privateKey) {
        payload.accessToken = privateKey;
      }
      await axios.post("https://api.emailjs.com/api/v1.0/email/send", payload, {
        timeout: 10000,
      });
      return true;
    } catch (error) {
      console.error(
        "EmailJS delivery failed:",
        error.response?.data || error.message
      );
      return false;
    }
  }

  console.warn(
    `No email provider configured (set RESEND_API_KEY or EMAILJS_*). Skipping email "${subject}" to ${to}.`
  );
  return false;
}

const sendVerificationEmail = async (email, verificationToken, userName = "") => {
  const verificationLink = `${environment.cors.origin}/verify-email?token=${encodeURIComponent(
    verificationToken
  )}`;

  const sent = await deliverEmail({
    to: email,
    subject: "Verify your Shorten email address",
    html: buildEmailHtml({
      title: "Verify your email",
      greeting: userName ? `Hi ${userName},` : "Hi there,",
      body: "Thanks for signing up for Shorten. Confirm your email address to secure your account and unlock full account recovery.",
      ctaLabel: "Verify email address",
      ctaUrl: verificationLink,
      footnote:
        "This link expires in 24 hours. If you did not create a Shorten account, you can safely ignore this email.",
    }),
    text: `Verify your Shorten email address: ${verificationLink}`,
    emailJsTemplateId: environment.emailjs.templateId,
    emailJsParams: {
      to_email: email,
      user_name: userName,
      verification_link: verificationLink,
    },
  });

  if (!sent && environment.nodeEnv === "development") {
    console.info(`[DEV] Email verification link for ${email}: ${verificationLink}`);
  }

  return { sent, link: verificationLink };
};

const sendPasswordResetEmail = async (email, resetToken, userName = "") => {
  const resetLink = `${environment.cors.origin}/reset-password?token=${encodeURIComponent(
    resetToken
  )}`;

  const sent = await deliverEmail({
    to: email,
    subject: "Reset your Shorten password",
    html: buildEmailHtml({
      title: "Reset your password",
      greeting: userName ? `Hi ${userName},` : "Hi there,",
      body: "We received a request to reset your Shorten password. Click the button below to choose a new password.",
      ctaLabel: "Reset password",
      ctaUrl: resetLink,
      footnote:
        "This link expires in 1 hour and can only be used once. If you didn't request a password reset, you can safely ignore this email.",
    }),
    text: `Reset your Shorten password: ${resetLink}`,
    emailJsTemplateId: environment.emailjs.resetTemplateId,
    emailJsParams: {
      to_email: email,
      user_name: userName,
      reset_link: resetLink,
      verification_link: resetLink,
    },
  });

  if (!sent && environment.nodeEnv === "development") {
    console.info(`[DEV] Password reset link for ${email}: ${resetLink}`);
  }

  return { sent, link: resetLink };
};

export {
  generateToken,
  cookieOptions,
  getCookieOptions,
  generateEmailVerificationToken,
  sendVerificationEmail,
  sendPasswordResetEmail,
};
