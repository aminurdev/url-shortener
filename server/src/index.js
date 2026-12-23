import express from "express";
import cors from "cors";
import session from "express-session";
import helmet from "helmet";
import mongoSanitize from "express-mongo-sanitize";
import cookieParser from "cookie-parser";

import { connectDB } from "./config/database.js";
import { configurePassport } from "./config/passport.js";
import { environment } from "./config/environment.js";
import authRoutes from "./routes/auth.routes.js";
import urlRoutes from "./routes/url.routes.js";
import newsletterRoutes from "./routes/newsletter.routes.js";

// Connect to database
connectDB();

const app = express();

// Required for correct client IPs (rate limiting) behind Vercel/proxies
app.set("trust proxy", 1);

// 2 MB limit supports base64-encoded custom link icons and user avatars
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());

app.use(helmet());
app.use(
  cors({
    origin: environment.cors.origin,
    credentials: true,
  })
);
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

app.use(mongoSanitize());

app.use(
  session({
    secret: environment.jwt.secret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: environment.nodeEnv === "production",
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);

// Initialize Passport
const passport = configurePassport();
app.use(passport.initialize());
app.use(passport.session());

// Health & root endpoints
app.get("/", (req, res) => {
  res.status(200).send({ message: "Welcome to the Shorten API!" });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/url", urlRoutes);
app.use("/api/newsletter", newsletterRoutes);

// 404 Route
app.use((req, res) => {
  res.status(404).send({ message: "404 Not Found." });
});

// Global Error Handler
app.use((err, req, res, next) => {
  if (err?.type === "entity.too.large") {
    return res
      .status(413)
      .json({ message: "Payload too large. Please use a smaller image." });
  }
  console.error(err.stack);
  res.status(500).json({
    message: "Something went wrong!",
    error: environment.nodeEnv === "development" ? err.message : {},
  });
});

// Start server
const PORT = environment.port;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
