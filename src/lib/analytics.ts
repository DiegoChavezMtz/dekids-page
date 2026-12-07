export type AnalyticsEventData = Record<string, string | number | boolean>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackAnalyticsEvent(eventName: string, data: AnalyticsEventData = {}) {
  if (typeof window === "undefined") return;

  window.gtag?.("event", eventName, data);
}
