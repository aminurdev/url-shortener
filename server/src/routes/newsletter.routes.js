import { Router } from "express";
import { subscribe } from "../controllers/newsletter.controller.js";
import { publicFormLimiter } from "../middlewares/rateLimit.js";

const router = Router();

router.post("/subscribe", publicFormLimiter, subscribe);

export default router;
