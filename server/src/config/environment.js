import dotenv from "dotenv";

dotenv.config();

// Fail fast with a clear message instead of cryptic runtime errors
// (e.g. jsonwebtoken "secretOrPrivateKey must have a value").
const REQUIRED_VARS = ["MONGODB_URI", "JWT_SECRET", "BASE_URL"];
const missing = REQUIRED_VARS.filter((name) => !process.env[name]);
if (missing.length > 0) {
  throw new Error(
    `Missing required environment variables: ${missing.join(", ")}. ` +
      `Copy the .env.example file in this package and fill in the values.`
  );
}

if (!process.env.CORS_ORIGIN) {
  console.warn(
    "CORS_ORIGIN is not set; defaulting to http://localhost:3000. " +
      "Set it explicitly in production."
  );
}

export const environment = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || "development",

  database: {
    uri: process.env.MONGODB_URI,
  },

  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  },

  // Public base URL of the redirect service; short links are built from it.
  baseUrl: process.env.BASE_URL.replace(/\/$/, ""),

  google: {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackUrl: process.env.GOOGLE_CALLBACK_URL,
  },

  email: {
    from: process.env.EMAIL_FROM || "Shorten <no-reply@shorten.local>",
    resendApiKey: process.env.RESEND_API_KEY,
  },

  emailjs: {
    publicKey: process.env.EMAILJS_PUBLIC_KEY,
    privateKey: process.env.EMAILJS_PRIVATE_KEY,
    serviceId: process.env.EMAILJS_SERVICE_ID,
    templateId: process.env.EMAILJS_TEMPLATE_ID,
    resetTemplateId:
      process.env.EMAILJS_RESET_TEMPLATE_ID || process.env.EMAILJS_TEMPLATE_ID,
  },

  cors: {
    origin: (process.env.CORS_ORIGIN || "http://localhost:3000").replace(
      /\/$/,
      ""
    ),
  },
};
