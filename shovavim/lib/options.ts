import { prisma } from "@/lib/db";

export async function liveOptions(isChildOnly = false) {
  const list = await prisma.option.findMany({
    where: { active: true, ...(isChildOnly ? { audience: { in: ["child", "both"] } } : {}) },
    orderBy: { sortOrder: "asc" },
    select: { id: true, pillar: true, title: true, detail: true, notePrompt: true, audience: true, ideas: true, childIdeas: true },
  });
  // Never send the adult examples to a child's page.
  return isChildOnly ? list.map((o) => ({ ...o, ideas: [] })) : list;
}
