import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { environment } from "../config/environment.js";
import { sanitizeUser } from "../utils/password.js";

export const protect = async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return unauthorizedResponse(res, "Not authorized, no token");
  }

  try {
    const decoded = jwt.verify(token, environment.jwt.secret);

    const user = await User.findById(decoded.id);
    if (!user || user.isActive === false) {
      return unauthorizedResponse(res, "Not authorized, user not found");
    }

    // Invalidate tokens issued prior to a password reset or password change
    if (user.passwordChangedAt && decoded.iat) {
      const changedAtMs = new Date(user.passwordChangedAt).getTime();
      const issuedAtMs = decoded.iat * 1000;
      if (issuedAtMs + 1000 < changedAtMs) {
        return unauthorizedResponse(
          res,
          "Your password was recently changed. Please sign in again."
        );
      }
    }

    req.user = sanitizeUser(user);
    req.userDoc = user;
    next();
  } catch (error) {
    console.error("Token verification error:", error.message);
    unauthorizedResponse(res, "Not authorized, invalid or expired token");
  }
};

const unauthorizedResponse = (res, message) => {
  return res.status(401).json({ message });
};
