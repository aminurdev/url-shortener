require("dotenv").config();

module.exports = {
  PORT: process.env.PORT || 8000,
  MONGODB_URI: process.env.MONGODB_URI,
  APP_URL: process.env.APP_URL || "https://shorten-x.vercel.app",
  IP_API_KEY: process.env.IP_API_KEY,
};
