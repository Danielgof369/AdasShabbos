import Link from "next/link";
import { prisma } from "@/lib/db";
import { campaignOver, currentWeek, PILLARS, SITE, WEEKS } from "@/lib/campaign";
import { getStats } from "@/lib/stats";

export const dynamic = "force-dynamic";

const STEPS = [
  ["Choose one thing", "Something practical and small enough to keep. Sign up alone or bring the whole family."],
  ["Live with it for the week", "We’ll send one short note midweek. It never says what you chose."],
  ["Count your days", "After Shabbos, tell us how many days you kept it, from 0 to 7. That works just as well for something you’re holding back from."],
];

export default async function Home({ searchParams }: { searchParams: Promise<{ removed?: string }> }) {
  const { removed } = await searchParams;
  const cur = currentWeek();
  const over = campaignOver();
  const [stats, note] = await Promise.all([
    getStats(),
    prisma.weekNote.findUnique({ where: { week: cur } }),
  ]);

  return (
    <>
      {removed && (
        <p role="status" className="bg-gold-pale px-4 py-3 text-center text-navy-deep">
          Your information has been deleted.
        </p>
      )}
      <section className="bg-navy text-cream">
        <div className="mx-auto max-w-3xl px-4 pb-10 pt-12 text-center sm:pt-16">
          <h1 className="font-display text-4xl leading-tight text-balance sm:text-6xl">
            {WEEKS.length === 6 ? "Six" : "Eight"} weeks of kedusha, one small step at a time
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-cream/85">
            Everyone at {SITE.shul} takes on one practical thing for Shovavim, from Parshas {WEEKS[0].name} to{" "}
            {WEEKS[WEEKS.length - 1].name}. What you choose stays private.
          </p>
          {over ? (
            <p className="mt-8 font-display text-2xl text-gold-soft">Shovavim is complete. Yasher koach.</p>
          ) : (
            <Link href="/signup" className="btn mt-8 text-lg">
              Choose your one thing
            </Link>
          )}
          <ol className="mx-auto mt-12 flex max-w-xl justify-between" dir="rtl" aria-label="The weeks of Shovavim">
            {WEEKS.map((w) => {
              const now = w.n === cur;
              return (
                <li key={w.n} aria-current={now ? "step" : undefined} className="flex flex-1 flex-col items-center gap-1">
                  <span
                    lang="he"
                    aria-hidden
                    className={`font-display text-4xl leading-none sm:text-6xl ${now ? "text-gold-soft" : w.n < cur ? "text-cream" : "text-cream/45"}`}
                  >
                    {w.letter}
                  </span>
                  <span className={`sr-only sm:not-sr-only sm:text-sm ${now ? "font-semibold text-gold-soft" : "text-cream/75"}`} dir="ltr">
                    {w.name}
                  </span>
                </li>
              );
            })}
          </ol>
          {!over && (
            <p className="mt-5 text-sm text-cream/80">
              This is week {cur} of {WEEKS.length}, Parshas {WEEKS[cur - 1].name}
              {cur > 1 ? ". It’s not too late to start." : "."}
            </p>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-3xl space-y-14 px-4 py-12">
        {note && !over && (
          <section>
            <h2 className="font-display text-2xl text-navy">This week, Parshas {WEEKS[cur - 1].name}</h2>
            <p className="mt-3 whitespace-pre-line text-lg leading-relaxed">{note.text}</p>
          </section>
        )}

        {stats.people >= 10 && (
          <section aria-label="Together so far" className="grid grid-cols-3 divide-x divide-parchment text-center">
            {[
              [stats.families, "families"],
              [stats.people, "people"],
              [stats.days, "days kept"],
            ].map(([n, label]) => (
              <div key={label} className="px-2">
                <div className="font-display text-4xl text-navy sm:text-5xl">{Number(n).toLocaleString("en-US")}</div>
                <div className="mt-1 text-ink-soft">{label}</div>
              </div>
            ))}
          </section>
        )}

        <section>
          <h2 className="font-display text-3xl text-navy">Three areas to grow in</h2>
          <dl className="mt-5 divide-y divide-parchment border-y border-parchment">
            {PILLARS.map((p) => (
              <div key={p.id} className="grid gap-1 py-5 sm:grid-cols-[16rem_1fr] sm:gap-6">
                <dt className="font-display text-xl text-navy">{p.name}</dt>
                <dd className="text-ink-soft">{p.line}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <h2 className="font-display text-3xl text-navy">How it works</h2>
          <ol className="mt-5 space-y-5">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="flex gap-4">
                <span aria-hidden className="w-6 shrink-0 font-display text-3xl leading-none text-[#8a6a1c]">{i + 1}</span>
                <div>
                  <h3 className="font-semibold text-navy">{title}</h3>
                  <p className="mt-1 text-ink-soft">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-2xl bg-gold-pale p-6">
          <h2 className="font-display text-2xl text-navy">What’s private</h2>
          <p className="mt-2">
            Each adult has their own page. Your choices aren’t shown to your spouse or children, and our emails never
            mention them. The shul’s admin page shows how many people chose each thing, not who. Only community totals
            are public. Parents see what they set up for
            their younger children.
          </p>
        </section>
      </div>
    </>
  );
}
