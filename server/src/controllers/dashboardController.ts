import { Response } from "express";
import prisma from "../config/prisma";
import type { AuthRequest } from "../middleware/authMiddleware";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

// Keep these numbers in sync with checkAndUpgradeTier in reviewController.ts
const TIER_RULES: Record<number, { jobs: number; rating: number; reviews: number }> = {
  1: { jobs: 3, rating: 4.0, reviews: 1 },
  2: { jobs: 8, rating: 4.5, reviews: 3 },
};

export const getFresherDashboard = async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      include: { role: true, profile: true },
    });

    if (!user) return res.status(404).json({ message: "User not found." });
    if (user.role.name !== "FRESHER") {
      return res.status(403).json({ message: "The fresher dashboard is only for freshers." });
    }

    const profile = user.profile as any;
    const tier: number = profile?.tier || 1;
    const weekAgo = new Date(Date.now() - WEEK_MS);

    const [apps, reviews, userSkills, portfolioCount, recommended, allBadges, earned] =
      await Promise.all([
        prisma.application.findMany({
          where: { fresherId: user.id },
          include: {
            job: { select: { title: true, budget: true, client: { select: { name: true } } } },
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.mentorReview.findMany({ where: { fresherId: user.id }, select: { rating: true } }),
        prisma.userSkill.findMany({ where: { userId: user.id }, select: { verified: true } }),
        prisma.portfolioItem.count({ where: { userId: user.id } }),
        prisma.job.findMany({
          where: {
            status: "OPEN",
            tierRequired: { lte: tier },
            applications: { none: { fresherId: user.id } },
          },
          include: { client: { select: { id: true, name: true, emailVerified: true } } },
          orderBy: { createdAt: "desc" },
          take: 3,
        }),
        prisma.badge.findMany({ orderBy: { id: "asc" } }),
        prisma.userBadge.findMany({ where: { userId: user.id }, select: { badgeId: true } }),
      ]);

    // ---------- Stats ----------
    const completed = apps.filter(a => a.status === "COMPLETED");
    const avgRating = reviews.length
      ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10
      : null;

    // "completedThisWeek" uses updatedAt, so a late client rating can count a job as recent. Close enough for a trend hint.
    const stats = {
      applications: apps.length,
      applicationsThisWeek: apps.filter(a => a.createdAt >= weekAgo).length,
      completed: completed.length,
      completedThisWeek: completed.filter(a => a.updatedAt >= weekAgo).length,
      avgRating,
      reviewCount: reviews.length,
      tier,
    };

    // ---------- Profile completion ----------
    const verifiedSkills = userSkills.filter(s => s.verified).length;
    const items = [
      { id: "bio", label: "Add a short bio", done: !!profile?.bio?.trim(), path: "/settings" },
      { id: "education", label: "Add your education", done: !!profile?.education?.trim(), path: "/settings" },
      { id: "rate", label: "Set your hourly rate", done: Number(profile?.hourlyRate ?? 0) > 0, path: "/settings" },
      { id: "skill", label: "Add a skill", done: userSkills.length > 0, path: "/skills" },
      { id: "verified", label: "Verify a skill", done: verifiedSkills > 0, path: "/skills" },
      { id: "project", label: "Add a portfolio project", done: portfolioCount > 0, path: "/portfolio" },
    ];
    const doneCount = items.filter(i => i.done).length;
    const completion = {
      percent: Math.round((doneCount / items.length) * 100),
      done: doneCount,
      total: items.length,
      items,
    };

    // ---------- Progress to the next tier ----------
    const rule = TIER_RULES[tier];
    let tierProgress: null | {
      currentTier: number;
      nextTier: number;
      percent: number;
      remaining: number;
      requirements: { id: string; label: string; display: string; detail: string; done: boolean }[];
    } = null;

    if (rule) {
      const avg = avgRating ?? 0;
      const jobsDone = completed.length >= rule.jobs;
      const ratingDone = reviews.length > 0 && avg >= rule.rating;
      const reviewsDone = reviews.length >= rule.reviews;

      const parts = [
        Math.min(1, completed.length / rule.jobs),
        reviews.length ? Math.min(1, avg / rule.rating) : 0,
        Math.min(1, reviews.length / rule.reviews),
      ];

      const requirements = [
        {
          id: "jobs",
          label: "Jobs",
          display: `${Math.min(completed.length, rule.jobs)}/${rule.jobs}`,
          detail: `Complete ${rule.jobs} jobs`,
          done: jobsDone,
        },
        {
          id: "rating",
          label: "Rating",
          display: `${avg.toFixed(1)}/${rule.rating.toFixed(1)}`,
          detail: `Average mentor rating of ${rule.rating.toFixed(1)} or higher`,
          done: ratingDone,
        },
        {
          id: "reviews",
          label: "Reviews",
          display: `${Math.min(reviews.length, rule.reviews)}/${rule.reviews}`,
          detail: `Get ${rule.reviews} mentor review${rule.reviews > 1 ? "s" : ""}`,
          done: reviewsDone,
        },
      ];

      tierProgress = {
        currentTier: tier,
        nextTier: tier + 1,
        percent: Math.round((parts.reduce((a, b) => a + b, 0) / parts.length) * 100),
        remaining: requirements.filter(r => !r.done).length,
        requirements,
      };
    }

    // ---------- Missions (rewards are badges, not points) ----------
    const missions = [
      {
        id: "profile",
        label: "Complete your profile",
        done: completion.percent === 100,
        reward: null as string | null,
        progress: `${doneCount}/${items.length}`,
        path: "/settings",
      },
      { id: "verify", label: "Verify a skill", done: verifiedSkills > 0, reward: "Verified badge", progress: null, path: "/skills" },
      { id: "apply", label: "Apply to your first job", done: apps.length > 0, reward: "First Step badge", progress: null, path: "/jobs" },
      { id: "project", label: "Add a portfolio project", done: portfolioCount > 0, reward: "Portfolio Starter badge", progress: null, path: "/portfolio" },
    ];

    // ---------- Badges: earned first, then locked ----------
    const earnedIds = new Set(earned.map(e => e.badgeId));
    const badgeItems = allBadges.map(b => ({
      id: b.id,
      name: b.name,
      icon: b.icon,
      earned: earnedIds.has(b.id),
    }));
    const badges = {
      earnedCount: earnedIds.size,
      total: allBadges.length,
      items: [
        ...badgeItems.filter(b => b.earned),
        ...badgeItems.filter(b => !b.earned),
      ].slice(0, 5),
    };

    res.json({
      profile: { name: user.name, tier },
      stats,
      completion,
      tierProgress,
      missions,
      recommended: recommended.map(j => ({
        id: j.id,
        title: j.title,
        description: j.description,
        budget: j.budget,
        tierRequired: j.tierRequired,
        isRemote: j.isRemote,
        category: j.category,
        duration: (j as any).duration ?? null,
        client: j.client,
      })),
      recentApplications: apps.slice(0, 4).map(a => ({
        id: a.id,
        status: a.status,
        createdAt: a.createdAt,
        title: a.job.title,
        budget: a.job.budget,
        client: a.job.client.name,
      })),
      badges,
    });
  } catch (err) {
    console.error("Fresher dashboard error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};
export const getClientDashboard = async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      include: { role: true, profile: true },
    });

    if (!user) return res.status(404).json({ message: "User not found." });
    if (user.role.name !== "CLIENT") {
      return res.status(403).json({ message: "The client dashboard is only for clients." });
    }

    const profile = user.profile as any;
    const weekAgo = new Date(Date.now() - WEEK_MS);

    const jobs = await prisma.job.findMany({
      where: { clientId: user.id },
      include: {
        applications: {
          select: {
            id: true,
            status: true,
            createdAt: true,
            clientRating: true,
            fresher: { select: { name: true, profile: { select: { tier: true } } } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const allApps = jobs.flatMap(j => j.applications.map(a => ({ ...a, jobTitle: j.title })));
    const pending = allApps.filter(a => a.status === "PENDING").length;
    const inProgress = allApps.filter(a => a.status === "ACCEPTED").length;
    const completedApps = allApps.filter(a => a.status === "COMPLETED");
    const toRate = completedApps.filter(a => !a.clientRating).length;
    const reviewedAny = allApps.some(a => a.status !== "PENDING");

    const stats = {
      jobsPosted: jobs.length,
      jobsThisWeek: jobs.filter(j => j.createdAt >= weekAgo).length,
      openJobs: jobs.filter(j => j.status === "OPEN").length,
      pendingApplicants: pending,
      inProgress,
      completed: completedApps.length,
    };

    const items = [
      { id: "profile", label: "Add a short bio", done: !!profile?.bio?.trim(), path: "/settings" },
      { id: "job", label: "Post your first job", done: jobs.length > 0, path: "/jobs" },
      { id: "review", label: "Review your first applicant", done: reviewedAny, path: "/applications" },
      { id: "complete", label: "Complete your first job", done: completedApps.length > 0, path: "/applications" },
    ];
    const doneCount = items.filter(i => i.done).length;
    const setup = {
      percent: Math.round((doneCount / items.length) * 100),
      done: doneCount,
      total: items.length,
      items,
    };

    const attention = [
      {
        id: "pending",
        label: pending === 1 ? "Applicant waiting for your review" : "Applicants waiting for your review",
        count: pending,
        path: "/applications",
      },
      {
        id: "progress",
        label: inProgress === 1
          ? "Job in progress. Mark it complete when delivered"
          : "Jobs in progress. Mark them complete when delivered",
        count: inProgress,
        path: "/applications",
      },
      {
        id: "rate",
        label: toRate === 1 ? "Completed job to rate" : "Completed jobs to rate",
        count: toRate,
        path: "/applications",
      },
    ].filter(a => a.count > 0);

    const listings = jobs.slice(0, 4).map(j => ({
      id: j.id,
      title: j.title,
      category: j.category,
      status: j.status,
      tierRequired: j.tierRequired,
      budget: j.budget,
      createdAt: j.createdAt,
      applicants: j.applications.length,
      pending: j.applications.filter(a => a.status === "PENDING").length,
    }));

    const recentApplicants = [...allApps]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 5)
      .map(a => ({
        id: a.id,
        status: a.status,
        createdAt: a.createdAt,
        fresherName: a.fresher.name,
        tier: a.fresher.profile?.tier ?? 1,
        jobTitle: a.jobTitle,
      }));

    res.json({
      profile: { name: user.name },
      stats,
      setup,
      attention,
      listings,
      recentApplicants,
    });
  } catch (err) {
    console.error("Client dashboard error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};