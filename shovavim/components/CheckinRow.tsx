"use client";

import { useState, useTransition } from "react";
import { checkinAction } from "@/app/actions";

const REPLY = (d: number) =>
  d === 0
    ? "Saved. Thank you for being honest. This week starts fresh."
    : d === 7
      ? "Saved. Every single day. Yasher koach!"
      : `Saved. ${d} ${d === 1 ? "day" : "days"} of kedusha.`;

export default function CheckinRow({
  commitmentId,
  week,
  parsha,
  days,
}: {
  commitmentId: string;
  week: number;
  parsha: string;
  days: number | null;
}) {
  const [value, setValue] = useState(days);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, start] = useTransition();

  const choose = (d: number) => {
    const before = value;
    setValue(d);
    setMsg("");
    setError("");
    start(async () => {
      try {
        const r = await checkinAction(commitmentId, week, d);
        if (r.error) throw new Error(r.error);
        setMsg(REPLY(d));
      } catch (e) {
        setValue(before);
        setError(e instanceof Error ? e.message : "That didn’t save. Please try again.");
      }
    });
  };

  return (
    <fieldset className="mt-5" disabled={busy}>
      <legend className="font-semibold text-navy">
        In the week of {parsha}, how many days did you keep it?
      </legend>
      <div className="mt-2 grid grid-cols-8 gap-1.5">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={value === d}
            onClick={() => choose(d)}
            className={`min-h-11 cursor-pointer rounded-xl border text-lg font-semibold ${value === d ? "border-navy bg-navy text-cream" : "border-[#8b8778] bg-white text-navy hover:bg-gold-pale"}`}
          >
            {d}
          </button>
        ))}
      </div>
      <p role="status" className="mt-2 min-h-5 text-sm text-ink-soft">{msg}</p>
      {error && <p role="alert" className="error">{error}</p>}
    </fieldset>
  );
}
