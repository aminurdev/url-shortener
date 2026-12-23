import { Subscriber } from "../models/subscriber.model.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const subscribe = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    if (email.length > 254 || !EMAIL.test(email)) {
      return res.status(400).json({ message: "Enter a valid email address" });
    }

    // Upsert so repeat sign-ups succeed without revealing who is on the list
    await Subscriber.updateOne(
      { email },
      { $setOnInsert: { email } },
      { upsert: true }
    );
    res.status(201).json({ message: "You're subscribed" });
  } catch (error) {
    console.error("Error subscribing:", error.message);
    res.status(500).json({ message: "Could not subscribe. Try again later." });
  }
};
