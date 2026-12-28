import { campaignOver, currentWeek, openWeeks, WEEKS } from "@/lib/campaign";
import { dropCommitmentAction } from "@/app/actions";
import ConfirmSubmit from "@/components/ConfirmSubmit";
import CheckinRow from "@/components/CheckinRow";
import AddPicks from "@/components/AddPicks";
import type { OptionLite } from "@/components/Picker";

export type PanelCommitment = {
  id: string;
  optionId: string | null;
  customTitle: string | null;
  note: string | null;
  startWeek: number;
  option: { title: string; detail: string } | null;
  checkins: { week: number; days: number }[];
};

export default function PersonPanel({
  person,
  options,
}: {
  person: { id: string; isChild: boolean; commitments: PanelCommitment[] };
  options: OptionLite[];
}) {
  const open = openWeeks();
  const cur = currentWeek();
  const over = campaignOver();
  return (
    <div className="space-y-5">
      {person.commitments.map((c) => {
        const title = c.option?.title ?? c.customTitle;
        const due = open.filter((w) => w >= c.startWeek);
        return (
          <article key={c.id} className="card">
            <h3 className="font-display text-xl text-navy">{title}</h3>
            {c.option?.detail && <p className="mt-1 text-sm text-ink-soft">{c.option.detail}</p>}
            {c.note && <p className="mt-2 font-medium">{c.note}</p>}

            {due.map((w) => (
              <CheckinRow
                key={w}
                commitmentId={c.id}
                week={w}
                parsha={WEEKS[w - 1].name}
                days={c.checkins.find((k) => k.week === w)?.days ?? null}
              />
            ))}
            {due.length === 0 && !over && (
              <p className="mt-4 text-sm">
                Your first check-in opens Motzei Shabbos, {WEEKS[Math.max(cur, c.startWeek) - 1].label}.
              </p>
            )}

            <ol dir="rtl" className="mt-5 flex gap-1.5" aria-label="Days kept each week">
              {WEEKS.map((w) => {
                const days = c.checkins.find((k) => k.week === w.n)?.days;
                return (
                  <li key={w.n} className="flex-1 text-center">
                    <span
                      className={`block rounded py-1 text-sm font-semibold ${days === undefined ? "bg-parchment/50 text-ink-soft" : "bg-gold-pale text-navy-deep"}`}
                    >
                      <span className="sr-only">{w.name}: </span>
                      {days === undefined ? <><span aria-hidden>·</span><span className="sr-only">no check-in</span></> : days}
                    </span>
                    <span aria-hidden lang="he" className="font-display text-ink-soft">{w.letter}</span>
                  </li>
                );
              })}
            </ol>
            {!over && (
              <form action={dropCommitmentAction} className="mt-3">
                <input type="hidden" name="id" value={c.id} />
                <ConfirmSubmit className="link text-sm" message="Stop this one? The days you kept still count.">
                  Stop this one
                </ConfirmSubmit>
              </form>
            )}
          </article>
        );
      })}
      {!over && (
        <AddPicks
          personId={person.id}
          isChild={person.isChild}
          options={options}
          have={person.commitments.flatMap((c) => (c.optionId ? [c.optionId] : []))}
          startOpen={person.commitments.length === 0}
        />
      )}
    </div>
  );
}
