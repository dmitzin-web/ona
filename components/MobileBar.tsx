"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";
import { chrome } from "@/lib/chrome";

// The bar fixed to the bottom of the screen on phones and tablets: Call
// with the number in figures, and Text a photo — on remodeling pages the
// second button opens the project form instead, because a remodel is a
// considered purchase, not an emergency. 56px tall plus the iPhone's
// home-indicator area, shown from the first paint (no layout shift), real
// tel:/sms: links, 8px between the two targets. globals.css pads the body
// while it is on the page so it never covers the footer.
// Words: content/chrome.json → mobileBar.
export function MobileBar() {
  const pathname = usePathname() ?? "/";
  if (pathname.startsWith("/admin")) return null;
  const t = chrome.mobileBar;
  // The project form is offered only from its own page: /api/start-project just
  // logs what is sent and nobody is told, so remodeling pages use a text.
  const remodel = pathname.startsWith("/start-project");
  const second = "flex h-14 flex-[35] items-center justify-center rounded-[4px] border-2 border-white/70 px-3 text-[16px] font-bold text-white";

  return (
    <nav
      data-mobile-bar
      aria-label={t.call}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-brand px-2 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] lg:hidden"
    >
      <div className="flex gap-2">
        <a href={`tel:${site.phone}`} className="flex h-14 flex-[65] items-center justify-center gap-2 rounded-[4px] bg-lamp px-3 text-[#1d1305]">
          <span className="text-[16px] font-bold">{t.call}</span>
          <span className="whitespace-nowrap font-cond text-[24px] font-bold leading-none tracking-[0.01em]">{site.phoneDisplay}</span>
        </a>
        {remodel ? (
          <Link href="/start-project" className={second}>{t.project}</Link>
        ) : (
          <a href={`sms:${site.phone}?&body=${encodeURIComponent(`${t.textBody} `)}`} className={second}>{t.text}</a>
        )}
      </div>
    </nav>
  );
}
