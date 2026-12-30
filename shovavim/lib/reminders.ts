import { prisma } from "@/lib/db";
import { currentWeek, dayOf, isShabbos, openWeeks, weekBlocks, WEEKS, SITE } from "@/lib/campaign";
import { personalLink, sendEmail } from "@/lib/email";
import { canManage } from "@/lib/session";

export const KINDS = ["checkin", "midweek", "daily"] as const;
export type Kind = (typeof KINDS)[number];

const GETS: Record<Kind, string[]> = { checkin: ["weekly", "twice"], midweek: ["twice"], daily: ["daily"] };
export type RunResult = { sent: number; failed: number; skipped: number; note?: string };

/** Safe to run twice: SendLog allows one email per person, kind and week. */
export async function runReminders(kind: Kind, now = new Date()): Promise<RunResult> {
  const result: RunResult = { sent: 0, failed: 0, skipped: 0 };
  const cur = currentWeek(now);
  const last = cur - 1;
  const checkinOpen = openWeeks(now).includes(last);
  const today = dayOf(now);
  if (isShabbos(now)) return { ...result, note: "Nothing is sent on Shabbos." };
  if (kind === "checkin" && !checkinOpen) return { ...result, note: "No check-in is open." };
  if (kind === "midweek" && cur > WEEKS.length) return { ...result, note: "The campaign is over." };

  const week = kind === "daily" ? Number(today.replaceAll("-", "")) : kind === "checkin" ? last : cur;
  const noteText = (await prisma.weekNote.findUnique({ where: { week: cur } }))?.text;
  const everyone = await prisma.person.findMany({
    include: { commitments: { where: { droppedAt: null }, include: { checkins: true } } },
  });

  const jobs: { person: (typeof everyone)[number]; subject: string; body: string }[] = [];
  for (const p of everyone) {
    if (!p.email || !GETS[kind].includes(p.remind ?? "") || !p.joinedAt) continue;
    const blocks = everyone
      .filter((q) => canManage(p, q))
      .flatMap((q) => q.commitments)
      .flatMap((c) => weekBlocks(c, now));
    const waiting =
      checkinOpen &&
      blocks
        .some((b) => b.week === last && b.days.some((d) => d.open && d.kept === null));
    const link = personalLink(p.token);
    if (kind === "daily") {
      if (!blocks.some((b) => b.days.some((d) => d.day === today && d.open && d.kept === null))) {
        result.skipped++;
        continue;
      }
      const motzei = new Date(`${today}T12:00:00Z`).getUTCDay() === 6;
      jobs.push({
        person: p,
        subject: motzei ? "Gut voch: your check-in" : "Your evening check-in",
        body: `Hi ${p.firstName},\n\n${motzei ? "Friday and Shabbos can be marked now." : "Did you keep it today? It takes one tap."}\n${link}`,
      });
    } else if (kind === "checkin") {
      if (!waiting) {
        result.skipped++;
        continue;
      }
      const lastOne = last === WEEKS.length ? "That was the final week. " : "";
      jobs.push({
        person: p,
        subject: "Gut voch: your weekly check-in",
        body: `Hi ${p.firstName},\n\n${lastOne}You have some days from last week that aren't marked yet. It takes ten seconds:\n${link}\n\nWhatever the answer is, it's a good one to give. Every day counted.`,
      });
    } else {
      jobs.push({
        person: p,
        subject: `Week ${cur} of ${WEEKS.length}: a midweek note`,
        body:
          `Hi ${p.firstName},\n\nIt's the week of Parshas ${WEEKS[cur - 1].name}, week ${cur} of ${WEEKS.length} of ${SITE.name}.` +
          (noteText ? `\n\n${noteText}` : " Keep going. Today is a new day either way.") +
          (waiting ? `\n\nYou can still fill in last week:\n${link}` : `\n\nYour page:\n${link}`),
      });
    }
  }

  // Five a second keeps us under the email provider's limit.
  for (let i = 0; i < jobs.length; i += 5) {
    const started = Date.now();
    await Promise.all(
      jobs.slice(i, i + 5).map(async ({ person, subject, body }) => {
        const key = { personId: person.id, kind, week };
        // Claim first, so two overlapping runs can't both send.
        const claimed = await prisma.sendLog.createMany({ data: [key], skipDuplicates: true });
        if (claimed.count === 0) {
          result.skipped++;
          return;
        }
        if (await sendEmail(person, subject, body)) {
          result.sent++;
        } else {
          result.failed++;
          await prisma.sendLog.deleteMany({ where: key });
        }
      })
    );
    const wait = 1000 - (Date.now() - started);
    if (i + 5 < jobs.length && wait > 0) await new Promise((r) => setTimeout(r, wait));
  }
  return result;
}
