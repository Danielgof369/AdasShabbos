"use client";

import { useState, useTransition } from "react";
import { markDayAction } from "@/app/actions";
import type { WeekBlock } from "@/lib/campaign";
import { Flame } from "@/components/art";

/** One question, "did you keep it?", for the chosen day. Fits both doing something and refraining from it. */
export default function DayMarks({
  commitmentId,
  block,
  today,
  quickKey,
  big = false,
}: {
  commitmentId: string;
  block: WeekBlock;
  today: string;
  /** Set on the home-screen page, where there is no sign-in. */
  quickKey?: string;
  big?: boolean;
}) {
  const [marks, setMarks] = useState<Record<string, boolean | null>>(() =>
    Object.fromEntries(block.days.map((d) => [d.day, d.kept]))
  );
  const open = block.days.filter((d) => d.open);
  const [day, setDay] = useState(
    () => (open.find((d) => d.day === today) ?? open.find((d) => d.kept === null) ?? open[open.length - 1]).day
  );
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const chosen = block.days.find((d) => d.day === day)!;
  const when = day === today ? "today" : `on ${chosen.name}`;

  const save = (kept: boolean) => {
    const before = marks[day];
    const next = { ...marks, [day]: kept };
    setMarks(next);
    setMsg("");
    setError("");
    start(async () => {
      try {
        const r = await markDayAction(commitmentId, day, kept, quickKey);
        if (r.error) throw new Error(r.error);
        const all = block.days.every((d) => next[d.day]);
        const gap = block.current ? undefined : open.find((d) => next[d.day] === null);
        setMsg(
          all
            ? "Saved. Every single day. Yasher koach!"
            : `Saved for ${day === today ? "today" : chosen.name}.${kept ? "" : " Thank you for being honest."}${gap ? ` Now ${gap.name}.` : ""}`
        );
        if (gap) setDay(gap.day);
      } catch (e) {
        setMarks((m) => ({ ...m, [day]: before }));
        setError(e instanceof Error ? e.message : "That didn’t save. Please try again.");
      }
    });
  };

  const answer = (kept: boolean, label: string) => (
    <button
      type="button"
      disabled={busy}
      aria-pressed={marks[day] === kept}
      onClick={() => save(kept)}
      className={`${big ? "min-h-20 text-2xl" : "min-h-14 text-lg"} cursor-pointer rounded-2xl border font-semibold ${
        marks[day] === kept
          ? "border-navy bg-navy text-cream"
          : kept
            ? "border-gold bg-gold text-navy-deep hover:bg-gold-soft"
            : "border-[#8b8778] bg-white text-navy hover:bg-gold-pale"
      }`}
    >
      {label}
    </button>
  );

  return (
    <section className="mt-6" aria-label={block.current ? "This week" : `Parshas ${block.name}`}>
      {!block.current && <p className="text-ink-soft">Still open from Parshas {block.name}</p>}
      <p className={`font-semibold text-navy ${big ? "text-2xl" : "text-lg"}`}>Did you keep it {when}?</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {answer(true, "Yes")}
        {answer(false, day === today ? "Not today" : "No")}
      </div>
      <p role="status" className="mt-2 min-h-6 text-sm text-ink-soft">{msg}</p>
      {error && <p role="alert" className="error">{error}</p>}
      <div className="mt-1 grid grid-cols-7 gap-1" role="group" aria-label="Choose a day">
        {block.days.map((d) => {
          const kept = marks[d.day];
          return (
            <button
              key={d.day}
              type="button"
              disabled={!d.open}
              aria-pressed={d.day === day}
              aria-label={`${d.name}, ${!d.open ? "not open" : kept === null ? "not marked" : kept ? "kept" : "not kept"}`}
              onClick={() => {
                setDay(d.day);
                setMsg("");
              }}
              className={`flex min-h-16 flex-col items-center justify-between rounded-xl py-1.5 text-[13px] ${
                d.day === day ? "bg-gold-pale font-semibold text-navy-deep ring-2 ring-navy" : "text-ink-soft"
              } ${d.open ? "cursor-pointer hover:bg-gold-pale" : "opacity-45"}`}
            >
              {d.name === "Shabbos" ? <span lang="he">שבת</span> : d.name.slice(0, 3)}
              <svg aria-hidden viewBox="0 0 32 32" className="size-8">
                {kept ? (
                  <Flame x={16} y={29} s={0.27} />
                ) : kept === false ? (
                  <path d="M10 16H22" stroke="#5f5870" strokeWidth="3" strokeLinecap="round" />
                ) : (
                  <circle cx={16} cy={16} r={9} fill="none" stroke="#8b8778" strokeWidth="2" strokeDasharray="3 3" />
                )}
              </svg>
            </button>
          );
        })}
      </div>
    </section>
  );
}
