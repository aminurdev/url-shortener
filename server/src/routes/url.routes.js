import { Router } from "express";
import {
  checkAlias,
  createUrl,
  deleteUrl,
  fetchMetadata,
  getAllLinksAnalytics,
  getConfig,
  getSingleLinkAnalytics,
  getUrlById,
  getUrls,
  toggleArchiveStatus,
  updateUrl,
} from "../controllers/url.controller.js";
import { protect } from "../middlewares/auth.middleware.js";
import { metadataLimiter } from "../middlewares/rateLimit.js";

const router = Router();

// Outbound fetch of arbitrary URLs -> authenticated + rate-limited (SSRF/abuse)
router.post("/get-metadata", protect, metadataLimiter, fetchMetadata);

// Fixed paths come before "/:id"; keep them in sync with RESERVED_ALIASES
router.get("/config", protect, getConfig);
router.get("/check-alias/:alias", protect, checkAlias);
router.post("/create", protect, createUrl);
router.get("/all", protect, getUrls);
router.get("/analytics", protect, getAllLinksAnalytics);
router.get("/:id/analytics", protect, getSingleLinkAnalytics);
router.get("/:id", protect, getUrlById);
router.put("/:id", protect, updateUrl);
router.put("/toggle-archive/:id", protect, toggleArchiveStatus);
router.delete("/delete/:id", protect, deleteUrl);

export default router;
