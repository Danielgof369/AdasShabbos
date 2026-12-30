"use client";

import { useEffect, useState } from "react";

type InstallEvent = Event & { prompt: () => Promise<unknown> };

/** Android can offer a button. An iPhone has no such button, so it gets the steps. */
export default function AddToHome() {
  const [installed, setInstalled] = useState(false);
  const [offer, setOffer] = useState<InstallEvent | null>(null);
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
    <section className="card">
      <h2 className="font-display text-2xl text-navy">Put this on your home screen</h2>
      <p className="mt-1 text-ink-soft">You’ll get an icon that opens straight to this page.</p>
      {offer ? (
        <button type="button" className="btn mt-4 w-full" onClick={() => offer.prompt().finally(() => setOffer(null))}>
          Add to home screen
        </button>
      ) : (
        <dl className="mt-4 space-y-3">
          <div>
            <dt className="font-semibold text-navy">iPhone</dt>
            <dd>Open this page in Safari, tap Share, then “Add to Home Screen”.</dd>
          </div>
          <div>
            <dt className="font-semibold text-navy">Android</dt>
            <dd>Open this page in Chrome, tap the menu (⋮), then “Add to Home screen”.</dd>
          </div>
        </dl>
      )}
    </section>
  );
}
