/**
 * Privacy-friendly event tracking. Events are forwarded to Plausible only
 * after the visitor has accepted measurement (see ConsentBanner); otherwise
 * they are dropped. Event names map to the KPIs of the brief (§15).
 */
export type AnalyticsEvent =
  | "look_view"
  | "garment_swap"
  | "product_click"
  | "favorite_add"
  | "share"
  | "whatsapp_click"
  | "newsletter_signup"
  | "contact_submit"
  | "collection_view";

type Plausible = (event: string, options?: { props?: Record<string, string | number> }) => void;

export const CONSENT_KEY = "consent:analytics";

export function hasAnalyticsConsent(): boolean {
  try {
    return localStorage.getItem(CONSENT_KEY) === "granted";
  } catch {
    return false;
  }
}

export function track(event: AnalyticsEvent, props?: Record<string, string | number>) {
  if (typeof window === "undefined" || !hasAnalyticsConsent()) return;
  const plausible = (window as unknown as { plausible?: Plausible }).plausible;
  plausible?.(event, props ? { props } : undefined);
}
