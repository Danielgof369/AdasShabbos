/** Prisma include for a person's live commitments. */
export const withCommitments = {
  commitments: {
    where: { droppedAt: null },
    orderBy: { createdAt: "asc" as const },
    include: { option: { select: { title: true, detail: true } }, checkins: true },
  },
};
