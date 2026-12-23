import { Router } from "express";
import { NewsletterSubscriber } from "../models/newsletter.model.js";
import { isValidEmail, normalizeEmail } from "../utils/password.js";
import { newsletterLimiter } from "../middlewares/rateLimit.js";

const router = Router();

router.post("/subscribe", newsletterLimiter, async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const source = String(req.body?.source || "footer").slice(0, 50);

    if (!email || !isValidEmail(email)) {
      return res
        .status(400)
        .json({ message: "Please enter a valid email address." });
    }

    const existing = await NewsletterSubscriber.findOne({ email });
    if (existing) {
      return res.status(200).json({
        message: "You're already subscribed to Shorten updates!",
        alreadySubscribed: true,
      });
    }

    await NewsletterSubscriber.create({ email, source });

    return res.status(201).json({
      message: "Thanks for subscribing! You'll receive our latest product updates.",
      alreadySubscribed: false,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(200).json({
        message: "You're already subscribed to Shorten updates!",
        alreadySubscribed: true,
      });
    }
    console.error("Error subscribing to newsletter:", error);
    return res
      .status(500)
      .json({ message: "Could not subscribe right now. Please try again later." });
  }
});

export default router;
