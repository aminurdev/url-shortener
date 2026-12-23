const express = require("express");
require("dotenv").config();
const { connectToMongoDB } = require("./connect");
const {
  handleGetRedirect,
  handleGetPreviewImage,
} = require("./controllers/url");
const device = require("express-device");

const app = express();
const PORT = process.env.PORT || 8000;
const FRONTEND_URL = process.env.FRONTEND_URL || "https://shorten-x.vercel.app";

// Trust reverse proxies (Vercel / Nginx / Cloudflare) for accurate IPs & protocol
app.set("trust proxy", 1);

app.use(express.json());
app.use(device.capture());

connectToMongoDB(process.env.MONGODB_URI)
  .then(() => {
    console.log("mongodb connected");
  })
  .catch((err) => {
    console.error("mongodb connection error:", err.message);
  });

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", geoProvider: "ip-api.com" });
});

// Public image endpoint for WhatsApp / Slack / Discord / Telegram OG link previews
app.get("/preview-image/:shortId", handleGetPreviewImage);
app.head("/preview-image/:shortId", handleGetPreviewImage);

// Primary short link redirect & chat preview handler
app.get("/:shortId", handleGetRedirect);
app.head("/:shortId", handleGetRedirect);

app.get("/", (req, res) => {
  res.status(200).redirect(FRONTEND_URL);
});

app.use((req, res) => {
  res.status(404).send("404 Not Found.");
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`Redirect service running on port ${PORT}`));
}

module.exports = app;
