import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { environment } from "../config/environment.js";
import { User } from "../models/user.model.js";
import { normalizeEmail } from "../utils/password.js";

const googleConfigured = Boolean(
  environment.google.clientId &&
    environment.google.clientSecret &&
    environment.google.callbackUrl
);

/** Whether Google OAuth credentials are available. */
export const isGoogleConfigured = () => googleConfigured;

export const configurePassport = () => {
  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });

  if (!googleConfigured) {
    console.warn(
      "Google OAuth is not configured (GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET/" +
        "GOOGLE_CALLBACK_URL); /api/auth/google will be unavailable."
    );
    return passport;
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID: environment.google.clientId,
        clientSecret: environment.google.clientSecret,
        callbackURL: environment.google.callbackUrl,
        passReqToCallback: true,
      },
      async (req, accessToken, refreshToken, profile, done) => {
        try {
          const email = normalizeEmail(profile.emails?.[0]?.value);
          const photo = profile.photos?.[0]?.value || "";

          let user = await User.findOne({
            $or: [{ googleId: profile.id }, ...(email ? [{ email }] : [])],
          });

          if (!user) {
            user = new User({
              googleId: profile.id,
              name: profile.displayName || "Shorten User",
              email,
              avatar: photo,
              provider: "google",
              isEmailVerified: true,
              lastLoginAt: new Date(),
            });
            await user.save();
          } else {
            let changed = false;
            if (!user.googleId) {
              user.googleId = profile.id;
              user.provider = user.password ? "both" : "google";
              changed = true;
            }
            if (!user.isEmailVerified) {
              user.isEmailVerified = true;
              user.emailVerificationToken = undefined;
              user.emailVerificationTokenHash = undefined;
              user.emailVerificationExpires = undefined;
              changed = true;
            }
            if (!user.avatar && photo) {
              user.avatar = photo;
              changed = true;
            }
            user.lastLoginAt = new Date();
            user.failedLoginAttempts = 0;
            user.lockUntil = null;
            if (changed || true) {
              await user.save();
            }
          }

          return done(null, user);
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  return passport;
};
