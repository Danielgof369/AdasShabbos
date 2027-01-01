import ItemLink from "@/components/ItemLink";
import { splitLink } from "@/lib/link";
import { campaignOver, dayOf, daysKept, isShabbos, weekBlocks, WEEKS } from "@/lib/campaign";
import { dropCommitmentAction } from "@/app/actions";
import { Lamp } from "@/components/art";
import ConfirmSubmit from "@/components/ConfirmSubmit";
import DayMarks from "@/components/DayMarks";
import AddPicks from "@/components/AddPicks";
import type { OptionLite } from "@/components/Picker";

export type PanelCommitment = {
  id: string;
  optionId: string | null;
  customTitle: string | null;
  note: string | null;
  startWeek: number;
  option: { title: string; detail: string } | null;
  createdAt: Date;
  checkins: { day: string; week: number; kept: boolean }[];
};

export default function PersonPanel({
  person,
  options,
}: {
  person: { id: string; isChild: boolean; commitments: PanelCommitment[] };
  options: OptionLite[];
}) {
  const today = dayOf();
  const over = campaignOver();
  return (
    <div className="space-y-5">
      {person.commitments.map((c) => {
        const title = c.option?.title ?? c.customTitle;
        const blocks = weekBlocks(c);
        return (
          <article key={c.id} className="card">
            <h3 className="font-display text-2xl text-navy">{title}</h3>
            {c.option?.detail && <p className="mt-1 text-sm text-ink-soft">{splitLink(c.option.detail).text}</p>}
            {c.note && <p className="mt-2 font-medium">{c.note}</p>}
            {c.option && <ItemLink detail={c.option.detail} />}

            {blocks.map((b) => (
              <DayMarks key={`${b.week}-${today}`} commitmentId={c.id} block={b} today={today} />
            ))}
            {!blocks.length && !over && (
              <p className="mt-4">
                {isShabbos() ? "Good Shabbos. You can mark today after Shabbos, from 7:00 pm." : "You can mark your first day on Sunday."}
              </p>
            )}

            <ol dir="rtl" className="mt-6 grid grid-cols-8 gap-1 rounded-2xl bg-cream px-1 py-3" aria-label="Days kept each week">
              {WEEKS.map((w) => {
                const days = daysKept(c.checkins, w.n);
                return (
                  <li key={w.n} className="text-center">
                    <Lamp days={days} />
                    <span aria-hidden lang="he" className="font-display text-lg text-navy">{w.letter}</span>
                    <span className={`block text-sm ${days === undefined ? "text-ink-soft" : "font-semibold text-navy-deep"}`}>
                      <span className="sr-only">{w.name}: </span>
                      {days === undefined ? <><span aria-hidden>·</span><span className="sr-only">no check-in</span></> : days}
                    </span>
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
