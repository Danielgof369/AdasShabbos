"use client";

import { useState } from "react";
import ItemLink from "@/components/ItemLink";
import { splitLink } from "@/lib/link";
import { audienceFits, PILLARS } from "@/lib/campaign";
import type { Pick } from "@/app/actions";

export type OptionLite = {
  id: string;
  pillar: string;
  title: string;
  detail: string;
  notePrompt: string | null;
  audience: string;
  ideas: string[];
  childIdeas: string[];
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
  const [writing, setWriting] = useState<string[]>([]);
  const custom = picks.find((p) => p.optionId === null);
  const toggle = (id: string | null) =>
    onChange(
      picks.some((p) => p.optionId === id)
        ? picks.filter((p) => p.optionId !== id)
        : [...picks, id ? { optionId: id } : { optionId: null, customTitle: "" }]
    );
  const row = (on: boolean) =>
    `flex cursor-pointer gap-3 rounded-2xl border p-4 ${on ? "border-gold bg-gold-pale" : "border-parchment bg-white hover:border-gold hover:bg-cream"}`;

  const chip = (on: boolean) =>
    `min-h-11 cursor-pointer rounded-full border px-4 py-2 text-left text-sm ${on ? "border-navy bg-navy text-cream" : "border-[#8b8778] bg-white text-navy hover:bg-gold-pale"}`;

  return (
    <div className="space-y-6">
      {PILLARS.map((pillar) => {
        const list = mine.filter((o) => o.pillar === pillar.id);
        if (!list.length) return null;
        return (
          <fieldset key={pillar.id}>
            <legend className="mb-2 font-display text-xl text-navy">{pillar.name}</legend>
            <div className="space-y-2">
              {list.map((o) => {
                const pick = picks.find((p) => p.optionId === o.id);
                const ideas = isChild ? o.childIdeas : o.ideas;
                const own = writing.includes(o.id);
                const setOwn = (on: boolean) => setWriting((w) => (on ? [...w, o.id] : w.filter((x) => x !== o.id)));
                const setNote = (note: string) =>
                  onChange(picks.map((p) => (p.optionId === o.id ? { ...p, note } : p)));
                return (
                  <div key={o.id}>
                    <label className={row(!!pick)}>
                      <input type="checkbox" checked={!!pick} onChange={() => {
                          setOwn(false);
                          toggle(o.id);
                        }} className="mt-1 size-5 shrink-0 accent-navy" />
                      <span>
                        <span className="block font-semibold text-navy">{o.title}</span>
                        <span className="mt-0.5 block text-sm text-ink-soft">{splitLink(o.detail).text}</span>
                      </span>
                    </label>
                    {pick && <ItemLink detail={o.detail} />}
                    {pick && (
                      <div role="group" aria-label={`Make it specific: ${o.title}`} className="mt-3">
                        <p className="text-sm text-ink-soft">Make it specific, if you’d like. Tap one or write your own:</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {ideas.map((idea) => {
                            const on = !own && pick.note === idea;
                            return (
                              <button
                                key={idea}
                                type="button"
                                aria-pressed={on}
                                onClick={() => {
                                  setOwn(false);
                                  setNote(on ? "" : idea);
                                }}
                                className={chip(on)}
                              >
                                {idea}
                              </button>
                            );
                          })}
                          <button
                            type="button"
                            aria-pressed={own}
                            onClick={() => {
                              setOwn(!own);
                              setNote("");
                            }}
                            className={chip(own)}
                          >
                            Write my own
                          </button>
                        </div>
                        {own && (
                          <label className="mt-3 block text-sm text-ink-soft">
                            {o.notePrompt ?? "In your own words"}
                            <input
                              autoFocus
                              className="field mt-1"
                              maxLength={120}
                              value={pick.note ?? ""}
                              onChange={(e) => setNote(e.target.value)}
                            />
                            <span className="mt-1 block">
                              {isChild ? "Parents and your child will see this on the children’s page." : "On the site, only you can see this."}
                            </span>
                          </label>
                        )}
                      </div>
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
