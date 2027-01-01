"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const KEY = "shov-nudge-off";

// Storage can be blocked in private browsing. The card still works, it just can't remember.
const isOff = () => {
  try {
    return !!localStorage.getItem(KEY);
  } catch {
    return false;
  }
};
const turnOff = () => {
  try {
    localStorage.setItem(KEY, "1");
  } catch {}
};

/** Sign-in lasts two hours, so this remembers that someone here has already joined. */
export function NoNudge() {
  useEffect(turnOff, []);
  return null;
}

/** Shows between the two sign-up buttons marked data-signup, never beside one. Closing it is for good. */
export default function SignupNudge() {
  const [show, setShow] = useState(false);
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    if (closed || isOff()) return;
    const check = () => {
      const [top, bottom] = [...document.querySelectorAll("[data-signup]")].map((b) => b.getBoundingClientRect());
      setShow(!!top && !!bottom && top.bottom < 0 && bottom.top > innerHeight);
    };
    check();
    addEventListener("scroll", check, { passive: true });
    addEventListener("resize", check);
    return () => {
      removeEventListener("scroll", check);
      removeEventListener("resize", check);
    };
  }, [closed]);
  if (!show || closed) return null;
  return (
    <aside
      aria-label="Sign up"
      className="rise fixed inset-x-3 bottom-[max(.75rem,env(safe-area-inset-bottom))] z-20 rounded-3xl bg-white p-4 text-ink shadow-[0_18px_50px_-10px_rgba(16,21,58,.6)] sm:left-auto sm:right-6 sm:w-96 sm:p-5"
    >
      <p className="pr-10 font-display text-xl leading-tight text-navy sm:text-2xl">Take on one thing for Shovavim</p>
      <p className="mt-1 text-ink-soft">Small enough to keep, and private to you.</p>
      <Link href="/signup" className="btn mt-3 w-full">Sign up</Link>
      <button
        type="button"
        aria-label="Close"
        className="absolute right-2 top-2 grid size-11 cursor-pointer place-items-center rounded-full text-ink-soft hover:bg-gold-pale"
        onClick={() => {
          turnOff();
          setClosed(true);
        }}
      >
        <svg aria-hidden viewBox="0 0 24 24" className="size-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6L18 18M18 6L6 18" /></svg>
      </button>
    </aside>
  );
}
