import { Response } from "express";
import prisma from "../config/prisma";
import type { AuthRequest } from "../middleware/authMiddleware";

export const getReports = async (req: AuthRequest, res: Response) => {
  try {
    const reports = await prisma.report.findMany({
      where: { status: "OPEN" },
      include: {
        reporter: { select: { id: true, name: true } },
        post: {
          select: {
            id: true,
            title: true,
            content: true,
            user: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    res.json({ reports });
  } catch (err) {
    console.error("Get reports error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};

export const resolveReport = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);

    const report = await prisma.report.findUnique({ where: { id } });
    if (!report) return res.status(404).json({ message: "Report not found." });

    await prisma.report.update({ where: { id }, data: { status: "RESOLVED" } });
    res.json({ message: "Report dismissed." });
  } catch (err) {
    console.error("Resolve report error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};

export const getFeedback = async (req: AuthRequest, res: Response) => {
  try {
    const items = await prisma.feedback.findMany({
      include: {
        user: { select: { id: true, name: true, role: { select: { name: true } } } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    res.json({
      feedback: items.map(f => ({
        id: f.id,
        category: f.category,
        message: f.message,
        page: f.page,
        handled: f.handled,
        createdAt: f.createdAt,
        user: { id: f.user.id, name: f.user.name, role: f.user.role.name },
      })),
    });
  } catch (err) {
    console.error("Get feedback error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};

export const setFeedbackHandled = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { handled } = req.body;

    if (typeof handled !== "boolean") {
      return res.status(400).json({ message: "handled must be true or false." });
    }

    const item = await prisma.feedback.findUnique({ where: { id } });
    if (!item) return res.status(404).json({ message: "Feedback not found." });

    await prisma.feedback.update({ where: { id }, data: { handled } });
    res.json({ message: "Updated." });
  } catch (err) {
    console.error("Set feedback handled error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};