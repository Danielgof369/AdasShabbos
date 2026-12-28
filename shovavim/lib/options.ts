import { prisma } from "@/lib/db";

export function liveOptions(isChildOnly = false) {
  return prisma.option.findMany({
    where: { active: true, ...(isChildOnly ? { audience: { in: ["child", "both"] } } : {}) },
    orderBy: { sortOrder: "asc" },
    select: { id: true, pillar: true, title: true, detail: true, notePrompt: true, audience: true },
  });
}
