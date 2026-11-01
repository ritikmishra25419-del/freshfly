import prisma from "../src/config/prisma";
import { awardBadge, checkJobMilestones, checkSkillBadges } from "../src/services/badgeService";

async function main() {
  const freshers = await prisma.user.findMany({
    where: { role: { name: "FRESHER" } },
    include: { profile: true },
  });

  for (const f of freshers) {
    const applied = await prisma.application.count({ where: { fresherId: f.id } });
    if (applied > 0) await awardBadge(f.id, "FIRST_APPLICATION", true);

    await checkJobMilestones(f.id, true);
    await checkSkillBadges(f.id, true);

    const projects = await prisma.portfolioItem.count({ where: { userId: f.id } });
    if (projects > 0) await awardBadge(f.id, "PORTFOLIO_STARTER", true);

    const reviews = await prisma.mentorReview.findMany({ where: { fresherId: f.id } });
    if (reviews.length > 0) await awardBadge(f.id, "FIRST_REVIEW", true);
    if (reviews.some(r => r.rating === 5)) await awardBadge(f.id, "FIVE_STAR", true);

    const tier = f.profile?.tier ?? 1;
    if (tier >= 2) await awardBadge(f.id, "TIER_2", true);
    if (tier >= 3) await awardBadge(f.id, "TIER_3", true);
  }
  console.log("Backfill done");
}

main()
  .catch(console.error)
  .finally(async () => { await prisma.$disconnect(); process.exit(0); });