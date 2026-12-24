import Link from "next/link";
import { site } from "@/lib/site";
import { areaProfiles } from "@/lib/areas";
import { youngSerif } from "@/app/font-serif";
import { chrome } from "@/lib/chrome";
import { PhoneLink } from "@/components/contact/ContactLinks";

// What the mold and remodeling pages share. Words, not boxes: no cards,
// icons or numbered tiles — see the homepage note in app/page.tsx.
export const serif = `${youngSerif.className} tracking-[-0.015em] text-balance`;
export const serifClass = youngSerif.className;
export const wrap = "mx-auto w-full max-w-[1280px] px-[5vw] xl:px-10";
export const h2 = `${serif} text-[clamp(34px,4vw,58px)] leading-[1.06]`;
export const body = "text-[19px] leading-[1.55]";
export const link = "font-bold underline underline-offset-[6px] hover:text-teal";

export const sms = (text: string) => `sms:${site.phone}?&body=${encodeURIComponent(`${text} `)}`;

export function Ways({ photo, smsBody }: { photo: string; smsBody: string }) {
  return (
    <>
      <PhoneLink className="inline-flex gap-2 whitespace-nowrap rounded-[4px] bg-lamp px-6 py-4 text-[clamp(20px,1.7vw,24px)] font-extrabold text-[#1d1305] transition hover:bg-lamp-soft">
        <span>{chrome.mobileBar.call}</span>
        <span>{site.phoneDisplay}</span>
      </PhoneLink>
      <a href={sms(smsBody)} className="text-[18px] font-bold underline underline-offset-[6px]">{photo}</a>
    </>
  );
}

export function Steps({ steps }: { steps: { step: string; text: string }[] }) {
  return (
    <ol className="grid gap-8">
      {steps.map((s, i) => (
        <li key={s.step} className="grid grid-cols-[2.2ch_1fr] gap-x-4">
          <span aria-hidden="true" className={`${serifClass} text-[clamp(24px,2.2vw,32px)] leading-[1.2] text-teal`}>{i + 1}</span>
          <div>
            <h3 className="text-[clamp(21px,1.9vw,26px)] font-bold leading-[1.25]">{s.step.replace(/^\d+\.\s*/, "")}</h3>
            <p className="mt-1.5 text-[18px] leading-normal text-warm-gray">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function Questions({ title, faqs }: { title: string; faqs: { q: string; a: string }[] }) {
  return (
    <section className={`${wrap} grid gap-8 py-20 lg:grid-cols-[5fr_7fr] lg:gap-[6vw] lg:py-32`}>
      <h2 className={h2}>{title}</h2>
      <div>
        {faqs.map((f) => (
          <details key={f.q} className="group border-b border-ivory/20">
            <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4 py-5 text-[20px] font-bold [&::-webkit-details-marker]:hidden">
              <span>{f.q}</span>
              <span aria-hidden="true" className="text-[24px] font-normal transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="max-w-[62ch] pb-6 text-[18px] leading-relaxed text-warm-gray">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

/** "We do … in Vancouver, Camas, …" — one link per city × service page. */
export function Towns({ service, before, other }: { service: string; before: string; other: string }) {
  return (
    <section className={`${wrap} pb-20 lg:pb-32`}>
      <p className={`${serifClass} text-[clamp(26px,3.2vw,48px)] leading-[1.32] tracking-[-0.015em]`}>
        <span>{before}</span>{" "}
        {areaProfiles.map((a, i) => (
          <span key={a.slug}>
            <Link href={`/services/${service}/${a.slug}`} className="underline decoration-ivory/25 decoration-1 underline-offset-[8px] transition hover:text-teal">{a.name}</Link>
            <span>{i < areaProfiles.length - 1 ? ", " : "."}</span>
          </span>
        ))}
      </p>
      <p className="mt-6 text-[18px] text-warm-gray">{other}</p>
    </section>
  );
}

export function Closing({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <section className="bg-brand text-white">
      <div className={`${wrap} py-24 lg:py-36`}>
        <h2 className={`${serif} max-w-[16ch] text-[clamp(40px,5.6vw,82px)] leading-[1.03]`}>{title}</h2>
        <p className="mt-6 max-w-[44ch] text-[20px] leading-normal text-warm-gray-deep">{text}</p>
        <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">{children}</div>
      </div>
    </section>
  );
}
