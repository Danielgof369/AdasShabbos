/** Site identity and the Shovavim calendar. No database access here. */

export const SITE = {
  name: "The Shovavim Project",
  shul: "Adas Torah",
  city: "Los Angeles",
};

export function baseUrl(): string {
  return (process.env.NEXT_PUBLIC_BASE_URL?.trim() || "http://localhost:3000").replace(/\/$/, "");
}

const DAY_MS = 86_400_000;
const TIMEZONE = "America/Los_Angeles";
// Los Angeles is on standard time for the whole of Shovavim.
// 7pm is safely after nightfall there on every Motzei Shabbos in the range.
const CLOSE = "T19:00:00-08:00";

const PARSHIYOS = [
  { name: "Shemos", letter: "ש", hebrew: "שמות" },
  { name: "Va’era", letter: "ו", hebrew: "וארא" },
  { name: "Bo", letter: "ב", hebrew: "בא" },
  { name: "Beshalach", letter: "ב", hebrew: "בשלח" },
  { name: "Yisro", letter: "י", hebrew: "יתרו" },
  { name: "Mishpatim", letter: "ם", hebrew: "משפטים" },
  { name: "Terumah", letter: "ת", hebrew: "תרומה" },
  { name: "Tetzaveh", letter: "ת", hebrew: "תצוה" },
];

// 5787 is a leap year, so Shovavim Tat: eight weeks, through Tetzaveh.
const DEFAULT_DATES =
  "2027-01-02,2027-01-09,2027-01-16,2027-01-23,2027-01-30,2027-02-06,2027-02-13,2027-02-20";

export type Week = {
  n: number;
  name: string;
  letter: string;
  hebrew: string;
  /** Motzei Shabbos: this week ends and the next begins. */
  closes: Date;
  label: string;
};

export const WEEKS: Week[] = (process.env.CAMPAIGN_SHABBOS_DATES?.trim() || DEFAULT_DATES)
  .split(",")
  .map((d) => new Date(`${d.trim()}${CLOSE}`))
  .filter((d) => !Number.isNaN(d.getTime()))
  .slice(0, PARSHIYOS.length)
  .map((closes, i) => ({
    n: i + 1,
    ...PARSHIYOS[i],
    closes,
    label: closes.toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: TIMEZONE }),
  }));

/** 1-based week in progress; WEEKS.length + 1 once the last Shabbos is out. */
export function currentWeek(now = new Date()): number {
  const i = WEEKS.findIndex((w) => now < w.closes);
  return i === -1 ? WEEKS.length + 1 : i + 1;
}

export function campaignOver(now = new Date()): boolean {
  return currentWeek(now) > WEEKS.length;
}

/** Finished weeks whose days can still be filled in: 8 days from Motzei Shabbos (14 for the last). */
export function openWeeks(now = new Date()): number[] {
  return WEEKS.filter((w) => {
    const days = w.n === WEEKS.length ? 14 : 8;
    return now >= w.closes && now.getTime() <= w.closes.getTime() + days * DAY_MS;
  }).map((w) => w.n);
}

/** Calendar date in Los Angeles, e.g. "2027-01-03". */
export function dayOf(d = new Date()): string {
  return d.toLocaleDateString("en-CA", { timeZone: TIMEZONE });
}

/** Friday 4:30pm to Motzei Shabbos 7pm, Los Angeles. Nobody is asked to check in then. */
export function isShabbos(now = new Date()): boolean {
  const la = new Date(now.getTime() - 8 * 3_600_000);
  const minutes = la.getUTCHours() * 60 + la.getUTCMinutes();
  return (la.getUTCDay() === 5 && minutes >= 16 * 60 + 30) || (la.getUTCDay() === 6 && minutes < 19 * 60);
}

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Shabbos"];

type Marked = { startWeek: number; createdAt: Date; checkins: { day: string; week: number; kept: boolean }[] };
export type WeekBlock = {
  week: number;
  name: string;
  current: boolean;
  days: { day: string; name: string; open: boolean; kept: boolean | null }[];
};

/** The weeks a commitment can be marked in now: this one, then any still open from before. */
export function weekBlocks(c: Marked, now = new Date()): WeekBlock[] {
  if (isShabbos(now)) return [];
  const cur = currentWeek(now);
  const today = dayOf(now);
  const from = dayOf(c.createdAt);
  return [cur, ...openWeeks(now).reverse()]
    .filter((n) => n <= WEEKS.length && n >= c.startWeek)
    .map((n) => ({
      week: n,
      name: WEEKS[n - 1].name,
      current: n === cur,
      days: DAY_NAMES.map((name, i) => {
        const day = dayOf(new Date(WEEKS[n - 1].closes.getTime() - (6 - i) * DAY_MS));
        const mark = c.checkins.find((k) => k.day === day);
        return { day, name, open: day >= from && day <= today, kept: mark ? mark.kept : null };
      }),
    }))
    .filter((b) => b.days.some((d) => d.open));
}

/** Days kept in a week, or undefined if nothing was marked. */
export function daysKept(checkins: { week: number; kept: boolean }[], week: number): number | undefined {
  const marks = checkins.filter((k) => k.week === week);
  return marks.length ? marks.filter((k) => k.kept).length : undefined;
}

export const PILLARS = [
  { id: "yisrael", name: "Kedushas Yisrael", line: "How we speak, learn, make a bracha and use our phones." },
  { id: "bayis", name: "Kedusha v’Shalom Habayis", line: "How we treat the people we live with." },
  { id: "machshava", name: "Kedushas Hamachshava", line: "What we let in, and what we think about." },
] as const;

export function audienceFits(audience: string, isChild: boolean): boolean {
  return audience === "both" || audience === (isChild ? "child" : "adult");
}
