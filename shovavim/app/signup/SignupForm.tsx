"use client";

import { useState, useTransition } from "react";
import Picker, { type OptionLite } from "@/components/Picker";
import { RemindChoice } from "@/components/Remind";
import type { Remind } from "@/lib/campaign";
import { signupAction, type Pick } from "@/app/actions";

type Other = { key: number; firstName: string; isChild: boolean; email: string; picks: Pick[] };

export default function SignupForm({ options }: { options: OptionLite[] }) {
  const [familyName, setFamilyName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [picks, setPicks] = useState<Pick[]>([]);
  const [others, setOthers] = useState<Other[]>([]);
  const [remind, setRemind] = useState<Remind | null>(null);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();

  const patch = (key: number, p: Partial<Other>) =>
    setOthers((os) => os.map((o) => (o.key === key ? { ...o, ...p } : o)));
  const add = (isChild: boolean) =>
    setOthers((os) => [
      ...os,
      { key: Math.max(0, ...os.map((o) => o.key)) + 1, firstName: "", isChild, email: "", picks: [] },
    ]);

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        start(async () => {
          const r = await signupAction({
            familyName,
            firstName,
            email,
            remind,
            picks,
            others: others.map((o) => ({ firstName: o.firstName, isChild: o.isChild, email: o.email, picks: o.picks })),
          });
          if (r?.error) setError(r.error);
        });
      }}
    >
      <section className="card space-y-4">
        <h2 className="font-display text-2xl text-navy">You</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            First name
            <input className="field mt-1" autoComplete="given-name" required maxLength={40} value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          </label>
          <label className="block text-sm font-medium">
            Family name
            <input className="field mt-1" autoComplete="family-name" required maxLength={40} value={familyName} onChange={(e) => setFamilyName(e.target.value)} />
          </label>
        </div>
        <label className="block text-sm font-medium">
          Your email
          <input className="field mt-1" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <span className="mt-1 block font-normal text-ink-soft">
            Your private link goes here, so use an inbox only you read.
          </span>
        </label>
      </section>

      <section className="card">
        <h2 className="mb-4 font-display text-2xl text-navy">What will you take on?</h2>
        <Picker options={options} isChild={false} picks={picks} onChange={setPicks} />
      </section>

      <section className="card">
        <RemindChoice value={remind} onChange={setRemind} />
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl text-navy">Your family</h2>
          <p className="text-ink-soft">
            Optional. Adults get an invitation to choose privately. You choose together with younger children, from a
            children’s list.
          </p>
        </div>
        {others.map((o) => (
          <div key={o.key} className="card space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-navy">{o.isChild ? "Child" : "Adult"}</h3>
              <button type="button" className="link text-sm" onClick={() => setOthers((os) => os.filter((x) => x.key !== o.key))}>
                Remove
              </button>
            </div>
            <label className="block text-sm font-medium">
              First name
              <input className="field mt-1" required maxLength={40} value={o.firstName} onChange={(e) => patch(o.key, { firstName: e.target.value })} />
            </label>
            <label className="block text-sm font-medium">
              {o.isChild ? "Their email (optional, for older children)" : "Their email"}
              <input className="field mt-1" type="email" required={!o.isChild} value={o.email} onChange={(e) => patch(o.key, { email: e.target.value })} />
              <span className="mt-1 block font-normal text-ink-soft">
                {o.isChild
                  ? "With an email, they get their own private page and choose for themselves."
                  : "We’ll send them their own link. You won’t see what they choose."}
              </span>
            </label>
            {o.isChild && !o.email.trim() && (
              <Picker options={options} isChild picks={o.picks} onChange={(p) => patch(o.key, { picks: p })} />
            )}
          </div>
        ))}
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn-quiet" onClick={() => add(false)}>Add an adult</button>
          <button type="button" className="btn-quiet" onClick={() => add(true)}>Add a child</button>
        </div>
      </section>

      {error && <p role="alert" className="error">{error}</p>}
      <button className="btn w-full text-lg" disabled={busy}>{busy ? "Signing up…" : "Sign up"}</button>
      <p className="text-center text-sm text-ink-soft">
        You can change or stop reminders anytime.
      </p>
    </form>
  );
}
