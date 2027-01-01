"use client";

import { useState, useTransition } from "react";
import Picker, { type OptionLite } from "@/components/Picker";
import { addPicksAction, type Pick } from "@/app/actions";

export default function AddPicks({
  personId,
  isChild,
  options,
  have,
  startOpen,
}: {
  personId: string;
  isChild: boolean;
  options: OptionLite[];
  have: string[];
  startOpen: boolean;
}) {
  const [open, setOpen] = useState(startOpen);
  const [picks, setPicks] = useState<Pick[]>([]);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();

  if (!open) return <button className="btn-quiet" onClick={() => setOpen(true)}>Take on something else</button>;
  return (
    <div className="card space-y-5">
      <h3 className="font-display text-2xl text-navy">Choose something to take on</h3>
      <Picker options={options} isChild={isChild} picks={picks} onChange={setPicks} hide={have} />
      {error && <p role="alert" className="error">{error}</p>}
      <div className="flex gap-3">
        <button
          className="btn"
          disabled={busy || picks.length === 0}
          onClick={() =>
            start(async () => {
              setError("");
              const r = await addPicksAction(personId, picks);
              if (r.error) return setError(r.error);
              setPicks([]);
              setOpen(false);
            })
          }
        >
          {busy ? "Saving…" : "Take it on"}
        </button>
        {!startOpen && <button className="btn-quiet" onClick={() => setOpen(false)}>Cancel</button>}
      </div>
    </div>
  );
}
