const axios = require("axios");
require("dotenv").config();

const API_KEY = process.env.IP_INFO_TOKEN;

/** Simple check so we never call ipinfo for obviously-local addresses. */
function isLocalIp(ip) {
  return (
    !ip ||
    ip === "::1" ||
    ip === "::" ||
    ip === "0.0.0.0" ||
    ip === "localhost" ||
    ip.startsWith("127.") ||
    ip.startsWith("::ffff:127.")
  );
}

/**
 * Best-effort geolocation for an IP address.
 * Returns null on any failure (missing token, local IP, ipinfo outage)
 * instead of throwing — the redirect must never depend on this call.
 */
async function getLocationFromIP(ip) {
  if (!API_KEY || isLocalIp(ip)) {
    return null;
  }

  try {
    const response = await axios.get(
      `https://ipinfo.io/${encodeURIComponent(ip)}?token=${API_KEY}`,
      { timeout: 3000 }
    );
    const data = response.data;

    // Extract the desired information
    const { city, region, country, loc } = data;

    return {
      city,
      region,
      country,
      loc,
    };
  } catch (error) {
    console.error("Error fetching IP location:", error.message);
    return null;
  }
}

module.exports = getLocationFromIP;
