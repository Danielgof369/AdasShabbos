"use client";

import { audienceFits, PILLARS } from "@/lib/campaign";
import type { Pick } from "@/app/actions";

export type OptionLite = {
  id: string;
  pillar: string;
  title: string;
  detail: string;
  notePrompt: string | null;
  audience: string;
};

/** Choose from the list. `picks` is owned by the parent form. */
export default function Picker({
  options,
  isChild,
  picks,
  onChange,
  hide = [],
}: {
  options: OptionLite[];
  isChild: boolean;
  picks: Pick[];
  onChange: (p: Pick[]) => void;
  hide?: string[];
}) {
  const mine = options.filter((o) => audienceFits(o.audience, isChild) && !hide.includes(o.id));
  const custom = picks.find((p) => p.optionId === null);
  const toggle = (id: string | null) =>
    onChange(
      picks.some((p) => p.optionId === id)
        ? picks.filter((p) => p.optionId !== id)
        : [...picks, id ? { optionId: id } : { optionId: null, customTitle: "" }]
    );
  const row = (on: boolean) =>
    `flex cursor-pointer gap-3 rounded-lg border p-3.5 ${on ? "border-gold bg-gold-pale" : "border-parchment bg-white hover:border-gold"}`;

  return (
    <div className="space-y-6">
      {PILLARS.map((pillar) => {
        const list = mine.filter((o) => o.pillar === pillar.id);
        if (!list.length) return null;
        return (
          <fieldset key={pillar.id}>
            <legend className="mb-2 font-display text-lg text-navy">{pillar.name}</legend>
            <div className="space-y-2">
              {list.map((o) => {
                const pick = picks.find((p) => p.optionId === o.id);
                return (
                  <div key={o.id}>
                    <label className={row(!!pick)}>
                      <input type="checkbox" checked={!!pick} onChange={() => toggle(o.id)} className="mt-1 size-5 shrink-0 accent-navy" />
                      <span>
                        <span className="block font-semibold text-navy">{o.title}</span>
                        <span className="mt-0.5 block text-sm text-ink-soft">{o.detail}</span>
                      </span>
                    </label>
                    {pick && o.notePrompt && (
                      <label className="mt-2 block text-sm text-ink-soft">
                        {o.notePrompt} (optional)
                        <input
                          className="field mt-1"
                          maxLength={120}
                          value={pick.note ?? ""}
                          onChange={(e) =>
                            onChange(picks.map((p) => (p.optionId === o.id ? { ...p, note: e.target.value } : p)))
                          }
                        />
                      </label>
                    )}
                  </div>
                );
              })}
            </div>
          </fieldset>
        );
      })}
      <div>
        <label className={row(!!custom)}>
          <input type="checkbox" checked={!!custom} onChange={() => toggle(null)} className="mt-1 size-5 shrink-0 accent-navy" />
          <span className="font-semibold text-navy">Something of my own</span>
        </label>
        {custom && (
          <label className="mt-2 block text-sm text-ink-soft">
            Describe it in your own words
            <input
              className="field mt-1"
              maxLength={120}
              value={custom.customTitle ?? ""}
              onChange={(e) =>
                onChange(picks.map((p) => (p.optionId === null ? { ...p, customTitle: e.target.value } : p)))
              }
            />
          </label>
        )}
      </div>
    </div>
  );
}
