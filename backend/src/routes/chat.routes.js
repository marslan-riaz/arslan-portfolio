import { Router } from "express";
import rateLimit from "express-rate-limit";
import { handleChat, handleAction } from "../controllers/chat.controller.js";

const router = Router();

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10, // 10 questions per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { code: "slow_down", error: "You're sending messages a little fast. Please wait a moment and try again." },
});

const actionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5, // confirmed emails/calls per hour per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: "failed", message: "Too many requests from your network. Please try again later." },
});

router.post("/chat", chatLimiter, handleChat);
router.post("/chat/actions", actionLimiter, handleAction);

export default router;
