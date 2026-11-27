"use client";

import Script from "next/script";
import { useSyncExternalStore } from "react";
import { CONSENT_KEY } from "@/lib/analytics";

/**
 * Consent banner + analytics loader. Nothing is loaded and no event is sent
 * before the visitor accepts. Only rendered when an analytics domain is set.
 */
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
const read = () => {
  try {
    return localStorage.getItem(CONSENT_KEY);
  } catch {
    return "denied";
  }
};
const setConsent = (value: "granted" | "denied") => {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
};

export function ConsentAndAnalytics({ domain }: { domain?: string }) {
  const consent = useSyncExternalStore(subscribe, read, () => "pending");
  if (!domain) return null;
  return (
    <>
      {consent === "granted" && (
        <Script defer data-domain={domain} src="https://plausible.io/js/script.tagged-events.js" strategy="afterInteractive" />
      )}
      {consent === null && (
        <div
          role="region"
          aria-label="Mesure d'audience"
          className="fixed inset-x-3 bottom-3 z-40 max-w-md border border-line bg-cream p-5 text-sm shadow-lg md:left-8 md:bottom-8"
        >
          <p>
            Nous aimerions mesurer l&apos;audience du site de façon anonyme, sans cookie publicitaire.{" "}
            <a href="/privacy" className="underline">
              En savoir plus
            </a>
          </p>
          <div className="mt-4 flex gap-3">
            <button type="button" onClick={() => setConsent("granted")} className="min-h-10 bg-ink px-5 text-xs uppercase tracking-[0.16em] text-cream">
              Accepter
            </button>
            <button type="button" onClick={() => setConsent("denied")} className="min-h-10 border border-ink px-5 text-xs uppercase tracking-[0.16em]">
              Refuser
            </button>
          </div>
        </div>
      )}
    </>
  );
}
