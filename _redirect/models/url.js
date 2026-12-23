const mongoose = require("mongoose");
const nanoid = require("../lib/shortId");

const urlSchema = new mongoose.Schema(
  {
    shortId: {
      type: String,
      required: true,
      unique: true,
      default: () => nanoid(8),
    },
    shortURL: {
      type: String,
      required: true,
      unique: true,
    },
    redirectURL: {
      type: String,
      required: true,
    },
    qrCode: { type: String },
    title: { type: String },
    // Favicon of the destination page
    logo: { type: String },

    // Chat preview: anything the user set here overrides the destination's
    // own Open Graph tags when the short link is pasted into a chat app.
    titleIsCustom: { type: Boolean, default: false },
    description: { type: String },
    icon: {
      // Excluded from queries unless asked for: it can be a few hundred KB
      data: { type: Buffer, select: false },
      contentType: { type: String },
      width: { type: Number },
      height: { type: Number },
      hash: { type: String },
    },
    // What the destination page said about itself when the link was saved
    destinationMeta: {
      title: { type: String },
      description: { type: String },
      image: { type: String },
    },

    tags: [{ type: String }],
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    expirationDate: { type: Date, default: null },
    archived: {
      type: Boolean,
      default: false,
    },
    totalClicks: { type: Number, default: 0 },

    visitHistory: [
      {
        timestamp: { type: Date, default: Date.now },
        ipAddress: { type: String },
        device: { type: String },
        browser: { type: String },
        os: { type: String },
        referer: { type: String },
        location: {
          city: { type: String, default: null },
          region: { type: String, default: null },
          country: { type: String, default: null },
          loc: { type: String, default: null },
          isp: { type: String, default: null },
        },
      },
    ],

    uniqueVisitors: { type: Number, default: 0 },
    uniqueVisitorIds: [{ type: String }],
    browserStats: { type: Map, of: Number, default: {} },
    osStats: { type: Map, of: Number, default: {} },
    deviceStats: { type: Map, of: Number, default: {} },
    locationStats: { type: Map, of: Number, default: {} },
    clickTrends: { type: Map, of: Number, default: {} },
    refererStats: { type: Map, of: Number, default: {} },
  },
  { timestamps: true }
);

const URL = mongoose.model("URL", urlSchema);

module.exports = URL;
