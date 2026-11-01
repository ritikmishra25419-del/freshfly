import { Response } from "express";
import prisma from "../config/prisma";
import type { AuthRequest } from "../middleware/authMiddleware";
import { createNotification } from "./notificationController";
import { createConversation } from "./messageController";
import { awardBadge, checkJobMilestones } from "../services/badgeService";

export const applyToJob = async (req: AuthRequest, res: Response) => {
  try {
    const jobId = Number(req.params.jobId);
    const { coverLetter } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      include: { role: true },
    });

    if (!user || user.role.name !== "FRESHER") {
      return res.status(403).json({ message: "Only freshers can apply to jobs." });
    }

    const job = await prisma.job.findUnique({ where: { id: jobId } });
    if (!job) return res.status(404).json({ message: "Job not found." });
    if (job.status !== "OPEN") {
      return res.status(400).json({ message: "This job is no longer open." });
    }

    const existing = await prisma.application.findUnique({
      where: { jobId_fresherId: { jobId, fresherId: req.userId! } },
    });
    if (existing) {
      return res.status(409).json({ message: "You already applied to this job." });
    }

    const application = await prisma.application.create({
      data: { jobId, fresherId: req.userId!, coverLetter },
      include: {
        job: { select: { id: true, title: true, budget: true } },
        fresher: { select: { id: true, name: true, email: true } },
      },
    });

    await createNotification(
      job.clientId,
      "NEW_APPLICANT",
      "👤 New applicant!",
      `Someone applied to your job "${job.title}". Review their application now.`,
      "/applications"
    );

    // BADGE: first application
    await awardBadge(req.userId!, "FIRST_APPLICATION");

    res.status(201).json({ message: "Application submitted.", application });
  } catch (err) {
    console.error("Apply error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};

export const getMyApplications = async (req: AuthRequest, res: Response) => {
  try {
    const applications = await prisma.application.findMany({
      where: { fresherId: req.userId },
      include: {
        job: {
          select: {
            id: true,
            title: true,
            budget: true,
            skills: true,
            client: { select: { id: true, name: true } },
          },
        },
        review: true,
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ applications });
  } catch (err) {
    console.error("Get my applications error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};

export const getJobApplications = async (req: AuthRequest, res: Response) => {
  try {
    const jobId = Number(req.params.jobId);

    const job = await prisma.job.findUnique({ where: { id: jobId } });
    if (!job) return res.status(404).json({ message: "Job not found." });
    if (job.clientId !== req.userId) {
      return res
        .status(403)
        .json({ message: "You can only view applications for your own jobs." });
    }

    const applications = await prisma.application.findMany({
      where: { jobId },
      include: {
        fresher: {
          select: {
            id: true,
            name: true,
            email: true,
            profile: { select: { tier: true, bio: true, hourlyRate: true } },
          },
        },
        review: true,
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ applications });
  } catch (err) {
    console.error("Get job applications error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};

export const updateApplicationStatus = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;

    const validStatuses = ["ACCEPTED", "REJECTED", "COMPLETED"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status." });
    }

    const application = await prisma.application.findUnique({
      where: { id },
      include: { job: true },
    });

    if (!application) return res.status(404).json({ message: "Application not found." });
    if (application.job.clientId !== req.userId) {
      return res
        .status(403)
        .json({ message: "You can only update applications for your own jobs." });
    }

    const updated = await prisma.application.update({
      where: { id },
      data: { status },
      include: {
        fresher: { select: { id: true, name: true, email: true } },
        job: { select: { id: true, title: true } },
      },
    });

    if (status === "ACCEPTED") {
      await createNotification(
        updated.fresher.id,
        "APPLICATION_ACCEPTED",
        "🎉 Application accepted!",
        `Your application for "${updated.job.title}" has been accepted. Get ready to start work!`,
        "/applications"
      );
      await createConversation(id, updated.fresher.id, req.userId!);
    } else if (status === "REJECTED") {
      await createNotification(
        updated.fresher.id,
        "APPLICATION_REJECTED",
        "Application update",
        `Your application for "${updated.job.title}" was not selected this time. Keep applying!`,
        "/applications"
      );
    } else if (status === "COMPLETED") {
      await createNotification(
        updated.fresher.id,
        "APPLICATION_COMPLETED",
        "✅ Job marked as completed!",
        `"${updated.job.title}" has been marked complete. A mentor will review your work soon.`,
        "/applications"
      );

      // BADGES: First Job (1 completed) and Five Jobs (5 completed)
      await checkJobMilestones(updated.fresher.id);
    }

    res.json({ message: `Application ${status.toLowerCase()}.`, application: updated });
  } catch (err) {
    console.error("Update application status error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};

export const rateApplication = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { clientRating, clientReview } = req.body;

    if (!clientRating || clientRating < 1 || clientRating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5." });
    }

    const application = await prisma.application.findUnique({
      where: { id },
      include: { job: true },
    });

    if (!application) return res.status(404).json({ message: "Application not found." });
    if (application.job.clientId !== req.userId) {
      return res.status(403).json({ message: "You can only rate your own jobs." });
    }
    if (application.status !== "COMPLETED") {
      return res.status(400).json({ message: "Can only rate completed applications." });
    }
    if (application.clientRating) {
      return res.status(409).json({ message: "You already rated this application." });
    }

    const updated = await prisma.application.update({
      where: { id },
      data: { clientRating: Number(clientRating), clientReview: clientReview || null },
    });

    await createNotification(
      application.fresherId,
      "APPLICATION_COMPLETED",
      "⭐ Client left you a rating!",
      `You received a ${clientRating}-star rating from the client. Check your applications!`,
      "/applications"
    );

    // BADGE: five-star rating from a client
    if (Number(clientRating) === 5) {
      await awardBadge(application.fresherId, "FIVE_STAR");
    }

    res.json({ message: "Rating submitted.", application: updated });
  } catch (err) {
    console.error("Rate application error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};