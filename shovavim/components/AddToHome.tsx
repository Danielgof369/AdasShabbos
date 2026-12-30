"use client";

import { useEffect, useState } from "react";

type InstallEvent = Event & { prompt: () => Promise<unknown> };
type Phone = "iphone" | "android" | "other";

function phoneKind(): Phone {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "iphone";
  return /Android/.test(ua) ? "android" : "other";
}

const ShareIcon = () => (
  <svg aria-hidden viewBox="0 0 24 24" className="mx-1 inline size-6 align-text-bottom" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 15V3M8 7L12 3L16 7M8 11H6V21H18V11H16" />
  </svg>
);

const STEPS: Record<Phone, React.ReactNode[]> = {
  iphone: [
    <>Tap Share <ShareIcon /> in Safari. On newer iPhones it’s inside the ··· menu.</>,
    <>Scroll down and tap “Add to Home Screen”.</>,
    <>Tap “Add”. The flame icon opens straight to this page.</>,
  ],
  android: [
    <>Tap the ⋮ menu in Chrome.</>,
    <>Tap “Add to Home screen”, then “Install” or “Add”.</>,
    <>The flame icon opens straight to this page.</>,
  ],
  other: [<>Open this page on your phone.</>, <>Tap “Add to home screen” there.</>],
};

/** Android can add the icon from one tap. Apple gives sites no way to do that, so an iPhone gets its three steps. */
export default function AddToHome() {
  const [installed, setInstalled] = useState(false);
  const [offer, setOffer] = useState<InstallEvent | null>(null);
  const [steps, setSteps] = useState<Phone | null>(null);
  useEffect(() => {
    const check = () => setInstalled(matchMedia("(display-mode: standalone)").matches);
    check();
    const ready = (e: Event) => {
      e.preventDefault();
      setOffer(e as InstallEvent);
    };
    const done = () => setInstalled(true);
    addEventListener("beforeinstallprompt", ready);
    addEventListener("appinstalled", done);
    return () => {
      removeEventListener("beforeinstallprompt", ready);
      removeEventListener("appinstalled", done);
    };
  }, []);
  if (installed) return null;
  return (
    <section className="rounded-3xl bg-gold-pale p-5 sm:p-7">
      <button
        type="button"
        className="btn w-full"
        aria-expanded={offer ? undefined : !!steps}
        onClick={() => (offer ? offer.prompt().finally(() => setOffer(null)) : setSteps(steps ? null : phoneKind()))}
      >
        Add to home screen
      </button>
      {steps ? (
        <ol className="mt-4 list-decimal space-y-2 pl-6 marker:font-semibold">
          {STEPS[steps].map((s, i) => <li key={i} className="pl-1">{s}</li>)}
        </ol>
      ) : (
        <p className="mt-3 text-center text-ink-soft">One tap each day, with no signing in.</p>
      )}
    </section>
  );
}
