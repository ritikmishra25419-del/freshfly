import { Response } from "express";
import prisma from "../config/prisma";
import type { AuthRequest } from "../middleware/authMiddleware";
import { sanitize } from "../utils/sanitize";

const CATEGORIES = ["BUG", "IDEA", "OTHER"];

export const submitFeedback = async (req: AuthRequest, res: Response) => {
  try {
    const { category, message, page } = req.body;

    const clean = sanitize(message);
    if (clean.length < 5) {
      return res.status(400).json({ message: "Please write at least a few words." });
    }
    if (clean.length > 2000) {
      return res.status(400).json({ message: "Please keep feedback under 2000 characters." });
    }

    // Simple spam guard: max 5 feedback messages per user per hour
    const recent = await prisma.feedback.count({
      where: {
        userId: req.userId,
        createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) },
      },
    });
    if (recent >= 5) {
      return res.status(429).json({ message: "You've sent a lot of feedback. Please try again later." });
    }

    await prisma.feedback.create({
      data: {
        userId: req.userId!,
        category: (CATEGORIES.includes(category) ? category : "OTHER") as any,
        message: clean,
        page: page ? sanitize(page).slice(0, 200) : null,
      },
    });

    res.status(201).json({ message: "Thanks! Your feedback was sent." });
  } catch (err) {
    console.error("Submit feedback error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};