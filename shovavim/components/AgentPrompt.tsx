"use client";

import { useState, useSyncExternalStore } from "react";
import { agentPrompt } from "@/lib/campaign";

const never = () => () => {};

/** A message to paste into someone's own AI agent. The link in it can only mark days. */
export default function AgentPrompt({ ends }: { ends: string }) {
  const href = useSyncExternalStore(never, () => window.location.href, () => "");
  const [msg, setMsg] = useState("");
  const text = agentPrompt(href, ends);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMsg("Copied. Paste it into your agent.");
    } catch {
      setMsg("Copying didn’t work here. Select the message below and copy it.");
    }
  }
  if (!href) return null;
  return (
    <section className="card">
      <h2 className="font-display text-2xl text-navy">Have your AI agent remind you</h2>
      <p className="mt-1 text-ink-soft">
        If you use one that can send reminders, such as ChatGPT or Claude, paste this message into it.
      </p>
      <button type="button" className="btn mt-4 w-full" onClick={copy}>Copy the message</button>
      <p role="status" className="mt-2 min-h-6 text-sm text-ink-soft">{msg}</p>
      <details>
        <summary className="link cursor-pointer">Read it first</summary>
        <p className="mt-3 select-all whitespace-pre-wrap break-words rounded-2xl bg-cream p-4 text-sm">{text}</p>
      </details>
      <p className="mt-3 text-sm text-ink-soft">
        It includes your check-in link, which can mark your days but doesn’t show your name or what you chose. Share it only with an agent you trust.
      </p>
    </section>
  );
}
