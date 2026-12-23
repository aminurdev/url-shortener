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

// Connect to database
connectDB();

const app = express();

// Required for correct client IPs (rate limiting) behind Vercel/proxies
app.set("trust proxy", 1);

app.use(express.json());
app.use(cookieParser());

app.use(helmet());
app.use(
  cors({
    origin: environment.cors.origin,
    credentials: true,
  })
);
app.use(express.urlencoded({ extended: true }));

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

// Home page
app.get("/", (req, res) => {
  res.status(200).send({ message: "Welcome to our web app!" });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/url", urlRoutes);

// 404 Route
app.use((req, res) => {
  res.status(404).send({ message: "404 Not Found." });
});

// Global Error Handler (must be registered after routes; Express 4 only
// forwards synchronous errors here, so route handlers still use try/catch)
app.use((err, req, res, next) => {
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
