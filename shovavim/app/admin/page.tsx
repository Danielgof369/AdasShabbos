import { prisma } from "@/lib/db";
import { PILLARS, WEEKS } from "@/lib/campaign";
import { getStats } from "@/lib/stats";
import { isAdmin } from "@/lib/session";
import ConfirmSubmit from "@/components/ConfirmSubmit";
import { loginAction, logoutAction, removeFamilyAction, runAction, saveNoteAction, saveOptionAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin", robots: { index: false } };

type Opt = { id: string; pillar: string; title: string; detail: string; notePrompt: string | null; audience: string; active: boolean; ideas: string[]; childIdeas: string[] };

function OptionForm({ o }: { o?: Opt }) {
  return (
    <form action={saveOptionAction} className="space-y-3 pt-3">
      <input type="hidden" name="id" value={o?.id ?? ""} />
      <label className="block text-sm">Title<input name="title" required maxLength={120} defaultValue={o?.title} className="field mt-1" /></label>
      <label className="block text-sm">Description (add a web link at the end to show it as a button)<textarea name="detail" rows={3} maxLength={400} defaultValue={o?.detail} className="field mt-1" /></label>
      <label className="block text-sm">Question for specifics (optional)<input name="notePrompt" maxLength={80} defaultValue={o?.notePrompt ?? ""} className="field mt-1" /></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">Examples for adults, one per line<textarea name="ideas" rows={5} defaultValue={o?.ideas.join("\n")} className="field mt-1" /></label>
        <label className="block text-sm">Examples for children, one per line<textarea name="childIdeas" rows={5} defaultValue={o?.childIdeas.join("\n")} className="field mt-1" /></label>
        <label className="block text-sm">Area
          <select name="pillar" defaultValue={o?.pillar} className="field mt-1">
            {PILLARS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
        <label className="block text-sm">Who sees it
          <select name="audience" defaultValue={o?.audience ?? "adult"} className="field mt-1">
            <option value="adult">Adults only</option>
            <option value="child">Children only</option>
            <option value="both">Everyone</option>
          </select>
        </label>
      </div>
      <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={o?.active} className="size-5" /> Show on the site</label>
      <button className="btn-quiet">Save</button>
    </form>
  );
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ bad?: string; ran?: string }> }) {
  const q = await searchParams;
  if (!(await isAdmin())) {
    return (
      <form action={loginAction} className="mx-auto max-w-sm space-y-4 px-4 py-12">
        <h1 className="font-display text-4xl text-navy">Admin</h1>
        <label className="block text-sm">Password<input name="password" type="password" required className="field mt-1" /></label>
        {q.bad && <p role="alert" className="error">That password didn’t work.</p>}
        <button className="btn w-full">Sign in</button>
      </form>
    );
  }

  const [stats, options, notes, families] = await Promise.all([
    getStats(),
    prisma.option.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { commitments: { where: { droppedAt: null } } } } },
    }),
    prisma.weekNote.findMany(),
    // Names and emails only. Commitments are deliberately never loaded here.
    prisma.family.findMany({
      orderBy: { name: "asc" },
      include: { people: { select: { id: true, firstName: true, email: true, isChild: true, joinedAt: true, remind: true } } },
    }),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-12 px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl text-navy">Admin</h1>
        <form action={logoutAction}><button className="link text-sm">Sign out</button></form>
      </div>
      <p>{stats.families} families, {stats.people} people joined, {stats.days} days kept.</p>

      <section>
        <h2 className="font-display text-2xl text-navy">Reminders</h2>
        <p className="mb-3 text-ink-soft">These go out by themselves: Sunday and Wednesday mornings, and every evening but Friday for people who asked for daily. Nobody gets the same one twice.</p>
        {q.ran && <p role="status" className="card mb-3">{q.ran}</p>}
        <div className="flex flex-wrap gap-3">
          {[["checkin", "Send check-in emails now"], ["midweek", "Send midweek emails now"], ["daily", "Send today’s daily emails now"]].map(([k, label]) => (
            <form key={k} action={runAction}>
              <input type="hidden" name="kind" value={k} />
              <ConfirmSubmit className="btn-quiet" message="Send this email to everyone who is due for it?">{label}</ConfirmSubmit>
            </form>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl text-navy">Weekly message</h2>
        <p className="mb-3 text-ink-soft">Shows on the homepage and in Wednesday’s email that week. Leave blank for none.</p>
        {WEEKS.map((w) => {
          const text = notes.find((n) => n.week === w.n)?.text ?? "";
          return (
            <details key={w.n} className="border-t border-parchment py-3">
              <summary className="cursor-pointer">{w.name}, Shabbos {w.label}{text ? "" : " (blank)"}</summary>
              <form action={saveNoteAction} className="space-y-3 pt-3">
                <input type="hidden" name="week" value={w.n} />
                <textarea name="text" aria-label={`Message for ${w.name}`} rows={5} maxLength={2000} defaultValue={text} className="field" />
                <button className="btn-quiet">Save</button>
              </form>
            </details>
          );
        })}
      </section>

      <section>
        <h2 className="font-display text-2xl text-navy">Commitments</h2>
        <p className="mb-3 text-ink-soft">The number is how many people hold each one now. Names are never shown with choices.</p>
        {options.map((o) => (
          <details key={o.id} className="border-t border-parchment py-3">
            <summary className="cursor-pointer">
              {o.title} <span className="text-sm text-ink-soft">({!o.active ? "hidden" : o._count.commitments < 5 ? "fewer than 5" : o._count.commitments}, {o.audience === "both" ? "everyone" : o.audience === "child" ? "children" : "adults"})</span>
            </summary>
            <OptionForm o={o} />
          </details>
        ))}
        <details className="border-y border-parchment py-3">
          <summary className="cursor-pointer font-semibold text-navy">Add a new one</summary>
          <OptionForm />
        </details>
      </section>

      <section>
        <h2 className="mb-3 font-display text-2xl text-navy">Families</h2>
        {families.length === 0 && <p>No one has signed up yet.</p>}
        {families.map((f) => (
          <div key={f.id} className="flex items-start justify-between gap-4 border-t border-parchment py-3">
            <div>
              <div className="font-semibold text-navy">{f.name}</div>
              <ul className="text-sm text-ink-soft">
                {f.people.map((p) => (
                  <li key={p.id} className="break-all">
                    {p.firstName}{p.isChild ? " (child)" : ""}{p.email ? `, ${p.email}` : ""}
                    {p.joinedAt ? "" : ", invited"}{p.remind && p.remind !== "none" ? "" : ", no reminders"}
                  </li>
                ))}
              </ul>
            </div>
            <form action={removeFamilyAction}>
              <input type="hidden" name="id" value={f.id} />
              <ConfirmSubmit className="link text-sm" message={`Permanently delete the ${f.name} family and all their check-ins?`}>Remove</ConfirmSubmit>
            </form>
          </div>
        ))}
      </section>
    </div>
  );
}
