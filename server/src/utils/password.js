import crypto from "node:crypto";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

export function isValidEmail(email) {
  return EMAIL_REGEX.test(normalizeEmail(email));
}

/**
 * Enforces strong password hygiene across registration, password resets,
 * and password changes.
 */
export function validatePasswordStrength(password) {
  const value = String(password || "");
  if (value.length < 8) {
    return {
      valid: false,
      message: "Password must be at least 8 characters long.",
    };
  }
  if (value.length > 128) {
    return {
      valid: false,
      message: "Password must be 128 characters or fewer.",
    };
  }
  if (!/[a-z]/.test(value)) {
    return {
      valid: false,
      message: "Password must include at least one lowercase letter.",
    };
  }
  if (!/[A-Z]/.test(value)) {
    return {
      valid: false,
      message: "Password must include at least one uppercase letter.",
    };
  }
  if (!/\d/.test(value)) {
    return {
      valid: false,
      message: "Password must include at least one number.",
    };
  }
  return { valid: true, message: "" };
}

/**
 * Generates a cryptographically strong random token and its SHA-256 hash.
 * Only the hash is stored in MongoDB so database reads never reveal active tokens.
 */
export function generateSecureToken(bytes = 32) {
  const rawToken = crypto.randomBytes(bytes).toString("hex");
  const tokenHash = hashToken(rawToken);
  return { rawToken, tokenHash };
}

export function hashToken(rawToken) {
  return crypto
    .createHash("sha256")
    .update(String(rawToken || ""))
    .digest("hex");
}

/**
 * Strips sensitive fields (password hash, token hashes, secrets) before returning a user.
 */
export function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user._id,
    _id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar || "",
    provider: user.provider || "local",
    role: user.role || "user",
    isEmailVerified: Boolean(user.isEmailVerified),
    hasPassword: Boolean(user.password),
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt || null,
  };
}
