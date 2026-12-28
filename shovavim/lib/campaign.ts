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
  /** Motzei Shabbos: this week ends and its check-in opens. */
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

/** Weeks accepting check-ins: from Motzei Shabbos for 8 days (14 for the last). */
export function openWeeks(now = new Date()): number[] {
  return WEEKS.filter((w) => {
    const days = w.n === WEEKS.length ? 14 : 8;
    return now >= w.closes && now.getTime() <= w.closes.getTime() + days * DAY_MS;
  }).map((w) => w.n);
}

export const PILLARS = [
  { id: "yisrael", name: "Kedushas Yisrael", line: "How we speak, learn, make a bracha and use our phones." },
  { id: "bayis", name: "Kedusha v’Shalom Habayis", line: "How we treat the people we live with." },
  { id: "machshava", name: "Kedushas Hamachshava", line: "What we let in, and what we think about." },
] as const;

export function audienceFits(audience: string, isChild: boolean): boolean {
  return audience === "both" || audience === (isChild ? "child" : "adult");
}
