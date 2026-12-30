import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { campaignOver, dayOf, isShabbos, weekBlocks, WEEKS } from "@/lib/campaign";
import { PageTop } from "@/components/art";
import AgentPrompt from "@/components/AgentPrompt";
import AddToHome from "@/components/AddToHome";
import DayMarks from "@/components/DayMarks";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ key: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { key } = await params;
  return {
    title: "Daily check-in",
    robots: { index: false },
    referrer: "no-referrer",
    manifest: `/q/${encodeURIComponent(key)}/manifest.webmanifest`,
    appleWebApp: { capable: true, title: "Shovavim" },
  };
}

/**
 * The home-screen page. Its key can only mark days, and it stays open on the
 * phone, so it never shows a name or what anyone chose.
 */
export default async function Quick({ params }: Props) {
  const { key } = await params;
  const person = await prisma.person.findUnique({
    where: { quickKey: key },
    select: {
      commitments: {
        where: { droppedAt: null },
        orderBy: { createdAt: "asc" },
        select: { id: true, startWeek: true, createdAt: true, checkins: true },
      },
    },
  });
  if (!person) notFound();
  const today = dayOf();
  const list = person.commitments.map((c) => ({ id: c.id, blocks: weekBlocks(c) }));
  const many = list.length > 1;
  return (
    <>
      <PageTop title={isShabbos() ? "Good Shabbos" : "Daily check-in"} />
      <div className="mx-auto max-w-2xl space-y-6 px-4 pb-16 pt-4">
        {isShabbos() ? (
          <p className="card">Check-ins are resting. You can mark today after Shabbos, from 7:00 pm.</p>
        ) : (
          list.map((c, i) => (
            <article key={c.id} className="card">
              {many && <h2 className="font-display text-2xl text-navy">Commitment {i + 1}</h2>}
              {c.blocks.map((b) => (
                <DayMarks key={`${b.week}-${today}`} commitmentId={c.id} block={b} today={today} quickKey={key} big={b.current} />
              ))}
              {!c.blocks.length && <p>{campaignOver() ? "Shovavim is complete. Yasher koach." : "You can mark your first day on Sunday."}</p>}
            </article>
          ))
        )}
        {!list.length && <p className="card">You haven’t taken anything on yet.</p>}
        <AddToHome />
        <p className="text-ink-soft">
          This page never says what you chose{many ? ". The numbers follow the order on your own page" : ""}.{" "}
          <Link href="/me/private" className="link">Open my page</Link>
        </p>
        <AgentPrompt ends={dayOf(WEEKS[WEEKS.length - 1].closes)} />
      </div>
    </>
  );
}
