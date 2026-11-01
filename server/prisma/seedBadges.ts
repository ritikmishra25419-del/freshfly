import prisma from "../src/config/prisma";

const badges = [
  { key: "FIRST_APPLICATION", name: "First Step", icon: "🚀", category: "Getting started", description: "You sent your first job application." },
  { key: "PORTFOLIO_STARTER", name: "Portfolio Starter", icon: "🗂️", category: "Getting started", description: "You added your first portfolio project." },
  { key: "FIRST_VERIFIED_SKILL", name: "Verified", icon: "🛡️", category: "Trust", description: "You passed your first skill assessment." },
  { key: "SKILL_COLLECTOR", name: "Skill Collector", icon: "🧰", category: "Trust", description: "You verified 3 skills." },
  { key: "FIRST_JOB", name: "First Job", icon: "✅", category: "Work", description: "You completed your first job." },
  { key: "FIVE_JOBS", name: "Five Jobs", icon: "💼", category: "Work", description: "You completed 5 jobs." },
  { key: "FIRST_REVIEW", name: "First Review", icon: "⭐", category: "Trust", description: "A mentor reviewed your work." },
  { key: "FIVE_STAR", name: "Five Star", icon: "🌟", category: "Trust", description: "You received a 5-star rating." },
  { key: "TIER_2", name: "Rising", icon: "🥈", category: "Growth", description: "You reached Tier 2." },
  { key: "TIER_3", name: "Pro", icon: "🥇", category: "Growth", description: "You reached Tier 3." },
];

async function main() {
  for (const b of badges) {
    await prisma.badge.upsert({ where: { key: b.key }, update: b, create: b });
    console.log(`✓ ${b.name}`);
  }
}

main()
  .catch(console.error)
  .finally(async () => { await prisma.$disconnect(); process.exit(0); });