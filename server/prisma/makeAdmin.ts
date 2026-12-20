import prisma from "../src/config/prisma";

async function main() {
  const email = process.argv[2];
  if (!email) {
    console.log("Usage: npx ts-node prisma/makeAdmin.ts your@email.com");
    return;
  }

  const role = await prisma.role.upsert({
    where: { name: "ADMIN" },
    update: {},
    create: { name: "ADMIN" },
  });

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    console.log("No user with that email. Sign up first, then run this again.");
    return;
  }

  await prisma.user.update({ where: { id: user.id }, data: { roleId: role.id } });
  console.log(`${email} is now an ADMIN. Log out and log in again to see it.`);
}

main()
  .catch(console.error)
  .finally(async () => { await prisma.$disconnect(); process.exit(0); });