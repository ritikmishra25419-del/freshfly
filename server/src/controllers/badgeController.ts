import { Response } from "express";
import prisma from "../config/prisma";
import type { AuthRequest } from "../middleware/authMiddleware";

export const getMyBadges = async (req: AuthRequest, res: Response) => {
  try {
    const [all, earned] = await Promise.all([
      prisma.badge.findMany({ orderBy: { id: "asc" } }),
      prisma.userBadge.findMany({ where: { userId: req.userId } }),
    ]);
    const earnedMap = new Map(earned.map(e => [e.badgeId, e.awardedAt]));
    const badges = all.map(b => ({
      ...b,
      earned: earnedMap.has(b.id),
      awardedAt: earnedMap.get(b.id) ?? null,
    }));
    res.json({ badges, earnedCount: earned.length });
  } catch (err) {
    console.error("Get my badges error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};

export const getUserBadges = async (req: AuthRequest, res: Response) => {
  try {
    const userId = Number(req.params.userId);
    if (Number.isNaN(userId)) return res.status(400).json({ message: "Invalid user id." });

    const earned = await prisma.userBadge.findMany({
      where: { userId },
      include: { badge: true },
      orderBy: { awardedAt: "desc" },
    });
    res.json({
      badges: earned.map(e => ({
        id: e.badge.id,
        name: e.badge.name,
        icon: e.badge.icon,
        description: e.badge.description,
        awardedAt: e.awardedAt,
      })),
    });
  } catch (err) {
    console.error("Get user badges error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};