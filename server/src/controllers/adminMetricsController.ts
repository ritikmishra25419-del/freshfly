import { Response } from "express";
import prisma from "../config/prisma";
import type { AuthRequest } from "../middleware/authMiddleware";

const DAY = 24 * 60 * 60 * 1000;

// Days are grouped in UTC. That's fine for trends, but a late-night IST signup may land on the next UTC day.
const dayKey = (d: Date) => d.toISOString().slice(0, 10);

const buildSeries = (dates: Date[], days: number, start: Date) => {
  const map = new Map<string, number>();
  for (let i = 0; i < days; i++) {
    map.set(dayKey(new Date(start.getTime() + i * DAY)), 0);
  }
  for (const d of dates) {
    const k = dayKey(d);
    if (map.has(k)) map.set(k, (map.get(k) || 0) + 1);
  }
  return Array.from(map.entries()).map(([date, count]) => ({ date, count }));
};

export const getMetrics = async (req: AuthRequest, res: Response) => {
  try {
    const days = Math.min(Math.max(Number(req.query.days) || 14, 7), 90);

    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    const seriesStart = new Date(start.getTime() - (days - 1) * DAY);

    const [freshers, clients, mentorCount] = await Promise.all([
      prisma.user.findMany({
        where: { role: { name: "FRESHER" } },
        select: { id: true, createdAt: true, emailVerified: true },
      }),
      prisma.user.findMany({
        where: { role: { name: "CLIENT" } },
        select: { id: true },
      }),
      prisma.user.count({ where: { role: { name: "MENTOR" } } }),
    ]);

    const fresherIds = new Set(freshers.map(f => f.id));
    const clientIds = new Set(clients.map(c => c.id));
    const countIn = (ids: number[], set: Set<number>) => ids.filter(id => set.has(id)).length;

    const [
      skillAdders,
      skillVerifiers,
      portfolioOwners,
      applicants,
      accepted,
      completed,
      firstApps,
    ] = await Promise.all([
      prisma.userSkill.groupBy({ by: ["userId"] }),
      prisma.userSkill.groupBy({ by: ["userId"], where: { verified: true } }),
      prisma.portfolioItem.groupBy({ by: ["userId"] }),
      prisma.application.groupBy({ by: ["fresherId"] }),
      prisma.application.groupBy({
        by: ["fresherId"],
        where: { status: { in: ["ACCEPTED", "COMPLETED"] } },
      }),
      prisma.application.groupBy({ by: ["fresherId"], where: { status: "COMPLETED" } }),
      prisma.application.groupBy({ by: ["fresherId"], _min: { createdAt: true } }),
    ]);

    const fresherFunnel = [
      { label: "Signed up", count: freshers.length },
      { label: "Applied to a job", count: countIn(applicants.map(r => r.fresherId), fresherIds) },
      { label: "Got accepted", count: countIn(accepted.map(r => r.fresherId), fresherIds) },
      { label: "Completed a job", count: countIn(completed.map(r => r.fresherId), fresherIds) },
    ];

    const fresherSignals = [
      { label: "Verified email", count: freshers.filter(f => f.emailVerified).length },
      { label: "Added a skill", count: countIn(skillAdders.map(r => r.userId), fresherIds) },
      { label: "Verified a skill", count: countIn(skillVerifiers.map(r => r.userId), fresherIds) },
      { label: "Added a portfolio project", count: countIn(portfolioOwners.map(r => r.userId), fresherIds) },
    ];

    // Activation: of freshers who signed up 7+ days ago, how many applied within 7 days?
    const firstAppMap = new Map<number, Date | null>(
      firstApps.map(r => [r.fresherId, r._min.createdAt])
    );
    const eligible = freshers.filter(f => Date.now() - f.createdAt.getTime() >= 7 * DAY);
    const activated = eligible.filter(f => {
      const first = firstAppMap.get(f.id);
      return !!first && first.getTime() - f.createdAt.getTime() <= 7 * DAY;
    });

    const [posters, withApplicants, withAccepted, withCompleted] = await Promise.all([
      prisma.job.groupBy({ by: ["clientId"] }),
      prisma.job.findMany({
        where: { applications: { some: {} } },
        select: { clientId: true },
        distinct: ["clientId"],
      }),
      prisma.job.findMany({
        where: { applications: { some: { status: { in: ["ACCEPTED", "COMPLETED"] } } } },
        select: { clientId: true },
        distinct: ["clientId"],
      }),
      prisma.job.findMany({
        where: { applications: { some: { status: "COMPLETED" } } },
        select: { clientId: true },
        distinct: ["clientId"],
      }),
    ]);

    const clientFunnel = [
      { label: "Signed up", count: clients.length },
      { label: "Posted a job", count: countIn(posters.map(r => r.clientId), clientIds) },
      { label: "Got an applicant", count: countIn(withApplicants.map(r => r.clientId), clientIds) },
      { label: "Accepted a fresher", count: countIn(withAccepted.map(r => r.clientId), clientIds) },
      { label: "Job completed", count: countIn(withCompleted.map(r => r.clientId), clientIds) },
    ];

    const [
      totalJobs,
      openJobs,
      staleJobs,
      totalApps,
      completedApps,
      acceptedApps,
      reviewsWaiting,
    ] = await Promise.all([
      prisma.job.count(),
      prisma.job.count({ where: { status: "OPEN" } }),
      prisma.job.count({
        where: {
          status: "OPEN",
          createdAt: { lte: new Date(Date.now() - 3 * DAY) },
          applications: { none: {} },
        },
      }),
      prisma.application.count(),
      prisma.application.count({ where: { status: "COMPLETED" } }),
      prisma.application.count({ where: { status: { in: ["ACCEPTED", "COMPLETED"] } } }),
      prisma.application.count({ where: { status: "COMPLETED", review: null } }),
    ]);

    const [recentUsers, recentApps] = await Promise.all([
      prisma.user.findMany({
        where: { createdAt: { gte: seriesStart } },
        select: { createdAt: true },
      }),
      prisma.application.findMany({
        where: { createdAt: { gte: seriesStart } },
        select: { createdAt: true },
      }),
    ]);

    res.json({
      days,
      totals: { freshers: freshers.length, clients: clients.length, mentors: mentorCount },
      fresherFunnel,
      fresherSignals,
      clientFunnel,
      activation: {
        eligible: eligible.length,
        activated: activated.length,
        rate: eligible.length > 0 ? Math.round((activated.length / eligible.length) * 100) : null,
      },
      health: {
        totalJobs,
        openJobs,
        staleJobs,
        avgApplicationsPerJob: totalJobs > 0 ? Math.round((totalApps / totalJobs) * 10) / 10 : null,
        completionRate: acceptedApps > 0 ? Math.round((completedApps / acceptedApps) * 100) : null,
        reviewsWaiting,
      },
      signups: buildSeries(recentUsers.map(u => u.createdAt), days, seriesStart),
      applications: buildSeries(recentApps.map(a => a.createdAt), days, seriesStart),
    });
  } catch (err) {
    console.error("Metrics error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};