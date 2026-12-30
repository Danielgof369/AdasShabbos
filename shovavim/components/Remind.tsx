"use client";

import { useState, useTransition } from "react";
import { setRemindAction } from "@/app/actions";
import { REMIND, type Remind } from "@/lib/campaign";

export function RemindChoice({ value, onChange, disabled }: { value: Remind | null; onChange: (r: Remind) => void; disabled?: boolean }) {
  return (
    <fieldset disabled={disabled}>
      <legend className="font-display text-2xl text-navy">How often should we remind you?</legend>
      <p className="mt-1 text-ink-soft">By email, only as often as you choose. Reminders never say what you took on.</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {REMIND.map((r) => (
          <label
            key={r.id}
            className={`flex cursor-pointer gap-3 rounded-2xl border p-4 ${value === r.id ? "border-gold bg-gold-pale" : "border-parchment bg-white hover:border-gold hover:bg-cream"}`}
          >
            <input type="radio" name="remind" checked={value === r.id} onChange={() => onChange(r.id)} className="mt-1 size-5 shrink-0 accent-navy" />
            <span>
              <span className="block font-semibold text-navy">{r.name}</span>
              <span className="mt-0.5 block text-sm text-ink-soft">{r.line}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** On a person's own page: saves as soon as they tap. */
export default function RemindSetting({ saved }: { saved: Remind | null }) {
  const [value, setValue] = useState(saved);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  return (
    <section className="card">
      <RemindChoice
        value={value}
        disabled={busy}
        onChange={(r) => {
          const before = value;
          setValue(r);
          setMsg("");
          setError("");
          start(async () => {
            try {
              const res = await setRemindAction(r);
              if (res.error) throw new Error(res.error);
              setMsg("Saved.");
            } catch {
              setValue(before);
              setError("That didn’t save. Please try again.");
            }
          });
        }}
      />
      <p role="status" className="mt-2 min-h-6 text-sm text-ink-soft">{msg}</p>
      {error && <p role="alert" className="error">{error}</p>}
    </section>
  );
}
