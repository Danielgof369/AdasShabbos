import Link from "next/link";
import { prisma } from "@/lib/db";
import { campaignOver, currentWeek, PILLARS, SITE, WEEKS } from "@/lib/campaign";
import { getMe } from "@/lib/session";
import { getStats } from "@/lib/stats";
import SignupNudge from "@/components/SignupNudge";
import { HeroScene, Lamp, PillarArt, SKY, Stars, WeekScene } from "@/components/art";

export const dynamic = "force-dynamic";

const STEPS = [
  ["Choose one thing", "Something practical and small enough to keep. Sign up alone or bring the whole family."],
  ["Check in each day", "One tap: did you keep it today? That works just as well for something you’re holding back from. You can put it on your phone’s home screen, and choose how often we remind you, if at all."],
  ["Watch the week add up", "Missed a day? You have a week after Shabbos to fill it in. Check-ins rest on Shabbos."],
];
const PILLAR_BG: Record<string, string> = { yisrael: "#f6a55f", bayis: "#e2725f", machshava: "#7a5bb0" };

export default async function Home({ searchParams }: { searchParams: Promise<{ removed?: string }> }) {
  const { removed } = await searchParams;
  const cur = currentWeek();
  const over = campaignOver();
  const [me, stats, note] = await Promise.all([
    getMe(),
    getStats(),
    prisma.weekNote.findUnique({ where: { week: cur } }),
  ]);
  const together = stats.people >= 10;
  // The horizon behind the bush brightens every second week.
  const [mid, low] = SKY[over ? 7 : 3 + Math.floor((cur - 1) / 2)];

  return (
    <>
      {removed && (
        <p role="status" className="bg-gold-pale px-4 py-3 text-center text-navy-deep">
          Your information has been deleted.
        </p>
      )}
      <section
        className="relative overflow-hidden text-cream"
        style={{ background: `linear-gradient(#10153a, ${mid} 48%, ${low} 88%)` }}
      >
        <Stars count={130} gold={together ? Math.min(stats.people, 300) : 0} />
        <HeroScene />
        <div className="relative mx-auto min-h-[46rem] max-w-6xl px-4 pt-10 sm:px-8 lg:min-h-[43rem] lg:pt-24">
          <h1 className="max-w-xl font-display text-[2.6rem] leading-[1.05] text-balance sm:text-6xl">
            {WEEKS.length === 6 ? "Six" : "Eight"} weeks of kedusha, one small step at a time
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-cream/95">
            Everyone at {SITE.shul} takes on one practical thing for Shovavim. What you choose stays private.
          </p>
          {over ? (
            <p className="mt-8 font-display text-2xl text-gold-soft">Shovavim is complete. Yasher koach.</p>
          ) : (
            <>
              <Link href="/signup" data-signup className="btn mt-7 text-lg">
                Choose your one thing
              </Link>
              <p className="mt-4 max-w-sm text-cream/90">
                Week {cur} of {WEEKS.length}, Parshas {WEEKS[cur - 1].name}
                {cur > 1 ? ". It’s not too late to start." : "."}
              </p>
            </>
          )}
        </div>
      </section>

      <div className="bg-[#1f1a48] text-cream">
        {note && !over && (
          <section className="mx-auto max-w-3xl px-4 pt-14 text-center sm:px-8">
            <h2 className="font-display text-2xl text-gold-soft">This week, Parshas {WEEKS[cur - 1].name}</h2>
            <p className="mt-4 whitespace-pre-line font-display text-2xl leading-relaxed">{note.text}</p>
          </section>
        )}
        {together && (
          <section aria-label="Together so far" className="mx-auto max-w-4xl px-4 pt-14 text-center sm:px-8">
            <div className="grid grid-cols-3">
              {[
                [stats.families, "families"],
                [stats.people, "people"],
                [stats.days, "days kept"],
              ].map(([n, label]) => (
                <div key={label} className="px-1">
                  <div className="font-display text-4xl text-gold-soft sm:text-7xl">{Number(n).toLocaleString("en-US")}</div>
                  <div className="mt-1 text-cream/85">{label}</div>
                </div>
              ))}
            </div>
            {stats.people <= 300 && <p className="mt-5 text-cream/85">The gold stars at the top of this page stand for them, one for each person.</p>}
          </section>
        )}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-8 sm:py-24">
          <h2 className="max-w-2xl font-display text-4xl leading-tight text-balance sm:text-5xl">From the burning bush to the light of the Mishkan</h2>
          <p className="mt-4 max-w-xl text-lg text-cream/85">
            The first letters of these parshiyos spell the name of the season.
          </p>
          <ol dir="rtl" className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 sm:gap-x-6" aria-label="The weeks of Shovavim">
            {WEEKS.map((w) => {
              const now = w.n === cur;
              return (
                <li key={w.n} aria-current={now ? "step" : undefined}>
                  <div className={`relative aspect-[4/5] overflow-hidden rounded-b-xl rounded-t-full ${now ? "ring-4 ring-gold ring-offset-4 ring-offset-[#1f1a48]" : ""}`}>
                    <WeekScene n={w.n} />
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <span lang="he" aria-hidden className={`font-display text-5xl leading-none ${now ? "text-gold-soft" : ""}`}>{w.letter}</span>
                    <span dir="ltr" className="text-left leading-snug">
                      <span className="block font-semibold">{w.name}</span>
                      <span className={`block text-sm ${now ? "font-semibold text-gold-soft" : "text-cream/80"}`}>{now ? "This week" : w.label}</span>
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-8 sm:py-24">
        <h2 className="font-display text-4xl text-navy sm:text-5xl">Three areas to grow in</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PILLARS.map((p) => (
            <div key={p.id} className="flex flex-col overflow-hidden rounded-3xl text-navy-deep" style={{ background: PILLAR_BG[p.id] }}>
              <PillarArt id={p.id} />
              <div className="flex-1 bg-white/90 p-6">
                <h3 className="font-display text-2xl leading-tight">{p.name}</h3>
                <p className="mt-2 text-ink">{p.line}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-gold-pale">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-8 sm:py-24 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-4xl text-navy sm:text-5xl">How it works</h2>
            <ol className="mt-8 space-y-7">
              {STEPS.map(([title, text], i) => (
                <li key={title} className="flex gap-5">
                  <span aria-hidden className="w-8 shrink-0 font-display text-5xl leading-none text-[#b8472f]">{i + 1}</span>
                  <div>
                    <h3 className="text-xl font-semibold text-navy">{title}</h3>
                    <p className="mt-1 text-ink">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-3xl bg-white p-6 shadow-[0_24px_60px_-24px_rgba(60,30,60,.45)] sm:p-8">
            <p className="font-display text-2xl text-navy">A lamp for every week</p>
            <p className="mt-1 text-ink-soft">Each week’s flame grows with the days you kept. This is an example.</p>
            <ol dir="rtl" aria-hidden className="mt-6 grid grid-cols-8 gap-1 text-center">
              {WEEKS.map((w, i) => {
                const days = [3, 5, 4, 6, 7][i];
                return (
                  <li key={w.n}>
                    <Lamp days={days} />
                    <span lang="he" className="font-display text-xl text-navy">{w.letter}</span>
                    <span className="block text-sm text-ink-soft">{days ?? "·"}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      <section className="bg-navy text-cream">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1fr_1.4fr]">
          <h2 className="font-display text-4xl leading-tight sm:text-5xl">What’s private</h2>
          <div>
            <p className="text-lg leading-relaxed">
              Each adult has their own page. Your choices aren’t shown to your spouse or children, and our emails never
              mention them. The shul’s admin page shows a count for each item, never who, and only once five people have chosen it. Only community totals
              are public. Parents see what they set up for their younger children.
            </p>
            {!over && <Link href="/signup" data-signup className="btn mt-8 text-lg">Sign up</Link>}
          </div>
        </div>
      </section>
      {!over && !me && <SignupNudge />}
    </>
  );
}
