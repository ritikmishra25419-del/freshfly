import { Response, NextFunction } from "express";
import prisma from "../config/prisma";
import type { AuthRequest } from "./authMiddleware";

// Checks the database, not the token, so a stale token can't grant admin access.
export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      include: { role: true },
    });

    if (!user || user.role.name !== "ADMIN") {
      return res.status(403).json({ message: "Admin access required." });
    }
    next();
  } catch (err) {
    console.error("Admin check error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};