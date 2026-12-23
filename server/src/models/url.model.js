import mongoose, { Schema } from "mongoose";
import { nanoid } from "nanoid";

const urlSchema = new Schema(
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
    description: { type: String, default: "" },
    logo: { type: String },
    customIcon: { type: String, default: null },
    tags: [{ type: String, trim: true }],
    archived: {
      type: Boolean,
      default: false,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    expirationDate: { type: Date, default: null },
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
          regionCode: { type: String, default: null },
          country: { type: String, default: null },
          countryCode: { type: String, default: null },
          zip: { type: String, default: null },
          lat: { type: Number, default: null },
          lon: { type: Number, default: null },
          loc: { type: String, default: null },
<<<<<<< HEAD
          isp: { type: String, default: null },
=======
          timezone: { type: String, default: null },
          isp: { type: String, default: null },
          org: { type: String, default: null },
          as: { type: String, default: null },
          mobile: { type: Boolean, default: false },
          proxy: { type: Boolean, default: false },
          hosting: { type: Boolean, default: false },
>>>>>>> 9fff1dd0bef20d5a120e3c532d4f429ec0c5b138
        },
      },
    ],

    uniqueVisitors: { type: Number, default: 0 },
    uniqueVisitorIds: [{ type: String }],

    browserStats: { type: Map, of: Number, default: {} },
    deviceStats: { type: Map, of: Number, default: {} },
    osStats: { type: Map, of: Number, default: {} },
    locationStats: { type: Map, of: Number, default: {} },
    cityStats: { type: Map, of: Number, default: {} },
    ispStats: { type: Map, of: Number, default: {} },
    clickTrends: { type: Map, of: Number, default: {} },
    refererStats: { type: Map, of: Number, default: {} },
  },
  { timestamps: true }
);

urlSchema.index({ userId: 1, createdAt: -1 });

const URL = mongoose.model("URL", urlSchema);

export default URL;
