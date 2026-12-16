import type { ReactNode } from "react";

// Small solid-stroke icons for the homepage. Drawn on a 24px grid at a
// 2px stroke so they read at 20–36px next to bold type — the thin 1.2px
// line icons in components/icons are for the service pages' larger marks.

const P: Record<string, ReactNode> = {
  water: <path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z" />,
  fire: <path d="M12 3c1 4 5 5.5 5 10.5a5 5 0 0 1-10 0c0-2.5 1.5-3.8 2.3-5 .4 1.8 1.4 2.6 2.2 2.8C11 8.5 11 5.5 12 3z" />,
  mold: <><circle cx="8" cy="9" r="3" /><circle cx="16" cy="8" r="2" /><circle cx="14.5" cy="16" r="3.5" /><circle cx="6.5" cy="17" r="1.5" /></>,
  storm: <path d="M7 15H6a4 4 0 0 1 0-8 6 6 0 0 1 11.5 1.5A3.5 3.5 0 0 1 17 15h-1M12.5 12 10 17h4l-2.5 5" />,
  sewage: <path d="M3 8h9a4 4 0 0 1 4 4v9M3 13h7a1 1 0 0 1 1 1v7M20 3v4M18 5h4" />,
  rebuild: <path d="M3 11 12 4l9 7M5.5 9.5V20h13V9.5M10 20v-5h4v5" />,
  chat: <><path d="M4 5h16v11H9l-5 4z" /><path d="M9 10.5h.01M12.5 10.5h.01M16 10.5h.01" strokeWidth={2.6} /></>,
  phone: <path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  doc: <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />,
  extractor: <><path d="M7 9h10v9a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z" /><path d="M9 9V6a3 3 0 0 1 6 0M17 12h2a2 2 0 0 1 2 2v4" /></>,
  fan: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="1.6" /><path d="M12 10.4c-1-3-.2-5 1.8-5.2 2 .2 1.6 3.3-.4 5.4M13.6 12.4c3 .6 4.4 2.3 3.6 4.1-1.2 1.6-3.6-.4-4.3-3.2M10.5 12.8c-2.2 2.2-4.4 2.4-5.4.7-.6-1.9 2.4-2.8 5-2" /></>,
  dehumidifier: <><rect x="5" y="3" width="14" height="16" rx="2" /><path d="M8 7h8M8 10h8M12 13s-2 2.1-2 3.2a2 2 0 0 0 4 0C14 15.1 12 13 12 13zM7 19v2M17 19v2" /></>,
  thermal: <><rect x="3" y="5" width="18" height="13" rx="2" /><circle cx="12" cy="11.5" r="3.5" /><path d="M8 21h8" /></>,
  meter: <><rect x="6" y="7" width="12" height="14" rx="2" /><path d="M9 7V3M15 7V3M9 11h6v4H9z" /></>,
  air: <path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7" />,
};

// Service slugs and the request card's ids both map onto the same marks.
const ALIAS: Record<string, string> = {
  "water-damage": "water",
  "fire-damage": "fire",
  "mold-removal": "mold",
  "storm-damage": "storm",
  remodeling: "rebuild",
};

/** The kit row on the homepage, in order: extractors, air movers, dehumidifiers, thermal camera, meters, HEPA. */
export const KIT_ICONS = ["extractor", "fan", "dehumidifier", "thermal", "meter", "air"];

export function HomeIcon({ name, className = "h-6 w-6" }: { name: string; className?: string }) {
  const d = P[ALIAS[name] ?? name];
  if (!d) return null;
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      {d}
    </svg>
  );
}
