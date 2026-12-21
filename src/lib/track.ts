// Sends a custom event to Plausible when its script is on the page. Does nothing otherwise,
// so no event is "tracked" unless analytics is actually configured.
type Plausible = (event: string, opts?: { props?: Record<string, string> }) => void;

export function track(event: string, props?: Record<string, string>) {
  if (typeof window === "undefined") return;
  const p = (window as unknown as { plausible?: Plausible }).plausible;
  if (typeof p === "function") p(event, props ? { props } : undefined);
}
