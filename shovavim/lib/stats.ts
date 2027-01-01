import { prisma } from "@/lib/db";

/** Whole-community totals only. Nothing here can point to a person. */
export async function getStats() {
  const joined = { joinedAt: { not: null } };
  const [people, families, days] = await Promise.all([
    prisma.person.count({ where: joined }),
    prisma.family.count({ where: { people: { some: joined } } }),
    prisma.checkin.count({ where: { kept: true } }),
  ]);
  return { people, families, days };
}
