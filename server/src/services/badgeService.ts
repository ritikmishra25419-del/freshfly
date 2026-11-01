import prisma from "../config/prisma";
import { createNotification } from "../controllers/notificationController";

export const awardBadge = async (userId: number, key: string, silent = false) => {
  try {
    const badge = await prisma.badge.findUnique({ where: { key } });
    if (!badge) return false;

    const existing = await prisma.userBadge.findUnique({
      where: { userId_badgeId: { userId, badgeId: badge.id } },
    });
    if (existing) return false;

    await prisma.userBadge.create({ data: { userId, badgeId: badge.id } });

    if (!silent) {
      await createNotification(
        userId,
        "BADGE_EARNED",
        `${badge.icon} Badge unlocked: ${badge.name}`,
        badge.description,
        "/badges"
      );
    }
    return true;
  } catch (err) {
    console.error("Award badge error:", err);
    return false;
  }
};

export const checkJobMilestones = async (fresherId: number, silent = false) => {
  const completed = await prisma.application.count({
    where: { fresherId, status: "COMPLETED" },
  });
  if (completed >= 1) await awardBadge(fresherId, "FIRST_JOB", silent);
  if (completed >= 5) await awardBadge(fresherId, "FIVE_JOBS", silent);
};

export const checkSkillBadges = async (userId: number, silent = false) => {
  const verified = await prisma.userSkill.count({ where: { userId, verified: true } });
  if (verified >= 1) await awardBadge(userId, "FIRST_VERIFIED_SKILL", silent);
  if (verified >= 3) await awardBadge(userId, "SKILL_COLLECTOR", silent);
};