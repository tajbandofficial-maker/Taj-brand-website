import { sendGAEvent } from "@next/third-parties/google";

/**
 * Sends a Google Analytics 4 event. Does nothing when GA isn't loaded (no NEXT_PUBLIC_GA_ID,
 * the admin, or an ad blocker), so callers never need to check.
 */
export function trackEvent(name: string, params: Record<string, string | number> = {}): void {
  if (typeof window === "undefined" || !window.dataLayer) return;
  sendGAEvent("event", name, params);
}
