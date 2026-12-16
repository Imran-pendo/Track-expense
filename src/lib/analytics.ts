export type TrackEventProperties = Record<string, string | number | boolean>;

interface PendoAgent {
  track: (eventName: string, properties?: TrackEventProperties) => void;
}

declare global {
  interface Window {
    pendo?: PendoAgent;
  }
}

// Sends a Pendo Track Event. The Pendo agent attaches the visitor and account,
// so callers only pass event-specific properties. Tracking is best-effort and
// never interrupts the app when the agent is missing or throws.
export function trackEvent(eventName: string, properties?: TrackEventProperties): void {
  try {
    window.pendo?.track(eventName, properties);
  } catch {
    // Ignore tracking failures.
  }
}
