type Tracker = { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[] };

/**
 * Sends an event to Google Analytics 4. It shows up in GA4 → Reports →
 * Realtime within seconds and in Reports → Engagement → Events later. Uses gtag
 * when the Google tag is installed (Site settings → Analytics), otherwise Google
 * Tag Manager's dataLayer; does nothing when neither is set up.
 */
export function trackEvent(name: string, params: Record<string, string | number>) {
  if (typeof window === "undefined") return;
  const w = window as unknown as Tracker;
  if (typeof w.gtag === "function") w.gtag("event", name, params);
  else if (Array.isArray(w.dataLayer)) w.dataLayer.push({ event: name, ...params });
}
