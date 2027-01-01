"use client";

import { useActionState } from "react";
import { requestLinkAction } from "@/app/actions";

export default function SigninForm() {
  const [state, action, busy] = useActionState(requestLinkAction, {});
  if (state.ok) return <p role="status" className="card">{state.ok}</p>;
  return (
    <form action={action} className="space-y-4">
      <label className="block text-sm font-medium">
        Email
        <input name="email" type="email" autoComplete="email" required className="field mt-1" />
      </label>
      {state.error && <p role="alert" className="error">{state.error}</p>}
      <button className="btn w-full" disabled={busy}>{busy ? "Sending…" : "Email me my link"}</button>
    </form>
  );
}
