"use client";

import { GoogleAnalytics } from "@next/third-parties/google";
import { useEffect } from "react";

import { trackEvent } from "@/lib/analytics";

/**
 * Google Analytics 4 for the public site. Page views (including client-side navigation) come
 * from GA's enhanced measurement; on top of that, every WhatsApp and phone link click is sent
 * as `whatsapp_click` / `phone_click`, wherever the link is on the page.
 */
export function Analytics({ gaId }: { gaId: string }) {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      const href = link.href;
      const params = { page_path: window.location.pathname };
      if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href))
        trackEvent("whatsapp_click", params);
      else if (href.startsWith("tel:")) trackEvent("phone_click", params);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return <GoogleAnalytics gaId={gaId} />;
}
