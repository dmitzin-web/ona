import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { workItems } from "@/lib/work";
import { areaProfiles } from "@/lib/areas";
import { JsonLd } from "@/components/JsonLd";
import { faqJsonLd } from "@/lib/jsonld";
import { fillPlaceholdersDeep } from "@/lib/placeholders";
import content from "@/content/pages/new.json";

// The homepage, December 2026, after the design research in
// reports/ ("documentary local contractor"): the first screen reads like
// the door of a work truck — what we do, the phone number (in the
// condensed sign face), the state registration; then a second, quieter door
// for rebuild and remodel; what happens when you call, in plain prose;
// our own rooms; insurance in the approved words; where we go; questions.
// No stock photos, no reviews we don't have, no counts or response times
// we can't back up, and no row of identical icon cards. Section shapes
// differ on purpose; they are divided by heavy rules like a printed
// leaflet, not by coloured bands. Every word is in content/pages/new.json.
const t = fillPlaceholdersDeep(content);

export const metadata: Metadata = buildMetadata({
  title: t.seo.title,
  description: t.seo.description,
  path: "/",
});

// Our own finished work (content/work).
const pick = (s: string) => workItems.find((w) => w.slug === s);
const DOOR = pick("full-kitchen");
const WORK = ["full-bath-layout", "kitchen-through-to-living", "powder-room"]
  .map(pick)
  .filter((w): w is NonNullable<typeof w> => Boolean(w));

const WA = areaProfiles.filter((a) => a.region === "WA");
const OR = areaProfiles.filter((a) => a.region !== "WA");

const sms = (body: string) => `sms:${site.phone}?&body=${encodeURIComponent(`${body} `)}`;
const wrap = "mx-auto w-full max-w-[1200px] px-5 lg:px-10";
const h2 = "text-[clamp(30px,3.4vw,44px)] font-black leading-[1.05] tracking-[-0.025em]";
// Each section opens with a heavy rule, like a printed leaflet, instead of
// alternating coloured bands.
const sect = "border-t-[3px] border-ivory pt-8 lg:pt-10";
const LNI = "https://secure.lni.wa.gov/verify/";

export default function HomePage() {
  return (
    <div data-page="home">
      {/* ── the truck door ── */}
      <section className="bg-brand text-charcoal">
        <div className={`${wrap} pt-12 lg:pt-16`}>
          <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-16">
            <div className="min-w-0">
              <h1 className="text-[clamp(48px,6.6vw,92px)] font-black leading-[0.98] tracking-[-0.04em]">{t.hero.title}</h1>
              <p className="mt-6 max-w-[34ch] text-[20px] font-medium leading-snug text-white">{t.hero.sub}</p>
            </div>
            <div id="hero-actions" className="min-w-0 lg:pb-2">
              <a href={`tel:${site.phone}`} className="group block w-fit">
                <span className="block text-[18px] font-bold text-coral-bright">{t.hero.call}</span>
                <span className="block whitespace-nowrap font-cond text-[clamp(54px,6.4vw,84px)] font-bold leading-[0.95] tracking-[0.01em] decoration-coral-bright decoration-[3px] underline-offset-8 group-hover:underline">{site.phoneDisplay}</span>
              </a>
              <a href={sms(t.hero.smsBody)} className="mt-4 inline-block text-[17px] font-bold underline decoration-white/40 underline-offset-4 hover:decoration-white">{t.hero.text}</a>
              <p className="mt-8 max-w-[38ch] text-[16px] leading-relaxed text-warm-gray-deep">{t.hero.what}</p>
              <p className="mt-1 text-[16px] font-bold">{t.hero.where}</p>
            </div>
          </div>
        </div>
        <div className="mt-12 border-t border-white/15 lg:mt-16">
          <ul className={`${wrap} flex flex-wrap gap-x-8 gap-y-2 py-5 text-[15px]`}>
            <li className="font-bold">
              <span>{t.proof.reg}</span>
              <span> · </span>
              <a href={LNI} rel="noopener" className="text-coral-bright underline underline-offset-4">{t.proof.check}</a>
            </li>
            <li className="text-warm-gray-deep">{t.proof.iicrc}</li>
            <li className="text-warm-gray-deep">{t.proof.founded}</li>
          </ul>
        </div>
      </section>

      {/* ── the second door: rebuild and remodel ── */}
      <section className="py-14 lg:py-20">
        <div className={`${wrap} grid items-center gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-14`}>
          {DOOR && (
            <Link href="/services/remodeling" className="relative block aspect-[3/2] overflow-hidden rounded-[4px]">
              <Image src={DOOR.image} alt={DOOR.imageAlt} fill sizes="(min-width:1024px) 640px, 100vw" className="object-cover" />
            </Link>
          )}
          <div>
            <h2 className="text-[clamp(26px,2.6vw,34px)] font-bold leading-tight tracking-[-0.02em]">{t.rebuild.title}</h2>
            <p className="mt-4 text-[18px] leading-relaxed text-warm-gray">{t.rebuild.text}</p>
            <Link href="/services/remodeling" className="mt-6 inline-block text-[18px] font-bold text-teal underline underline-offset-4">{t.rebuild.link}</Link>
          </div>
        </div>
      </section>

      {/* ── what happens when you call: prose, not numbered tiles ── */}
      <section className="pb-16 lg:pb-24">
        <div className={`${wrap}`}><div className={`${sect} grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-20`}>
          <h2 className={h2}>{t.call.title}</h2>
          <div className="max-w-[62ch]">
            {t.call.paragraphs.map((p, i) => (
              <p key={p} className={`text-[19px] leading-relaxed ${i === 0 ? "" : "mt-5"} ${i === 0 ? "font-bold" : "text-warm-gray"}`}>{p}</p>
            ))}
          </div>
        </div></div>
      </section>

      {/* ── our rooms: one large, two stacked ── */}
      <section className="pb-16 lg:pb-24">
        <div className={wrap}>
          <div className={`${sect} flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2`}>
            <h2 className={h2}>{t.work.title}</h2>
            <p className="text-[17px] text-warm-gray">{t.work.text}</p>
          </div>
          <div className="mt-10 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
            {WORK.slice(0, 1).map((w) => (
              <Link key={w.slug} href={`/services/remodeling#${w.slug}`} className="group block">
                <span className="relative block aspect-[4/3] overflow-hidden rounded-[4px] lg:aspect-auto lg:h-full lg:min-h-[520px]">
                  <Image src={w.image} alt={w.imageAlt} fill sizes="(min-width:1024px) 700px, 100vw" className="object-cover" />
                </span>
                <span className="mt-2 block text-[15px] font-bold">{w.title}</span>
              </Link>
            ))}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
              {WORK.slice(1).map((w) => (
                <Link key={w.slug} href={`/services/remodeling#${w.slug}`} className="group block">
                  <span className="relative block aspect-[4/3] overflow-hidden rounded-[4px]">
                    <Image src={w.image} alt={w.imageAlt} fill sizes="(min-width:1024px) 440px, 50vw" className="object-cover" />
                  </span>
                  <span className="mt-2 block text-[15px] font-bold">{w.title}</span>
                </Link>
              ))}
            </div>
          </div>
          <Link href="/services/remodeling" className="mt-8 inline-block text-[17px] font-bold text-teal underline underline-offset-4">{t.work.remodel}</Link>
        </div>
      </section>

      {/* ── insurance ── */}
      <section id="insurance" className="pb-16 lg:pb-24">
        <div className={wrap}><div className={`${sect} grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-20`}>
          <h2 className={h2}>{t.insurance.title}</h2>
          <div className="max-w-[62ch]">
            {t.insurance.paragraphs.map((p, i) => (
              <p key={p} className={`text-[19px] leading-relaxed ${i === 0 ? "font-bold" : "mt-5 text-warm-gray"}`}>{p}</p>
            ))}
            <a href={sms(t.insurance.smsBody)} className="mt-8 inline-flex items-center rounded-[4px] bg-coral px-6 py-4 text-[17px] font-bold text-white transition hover:bg-coral-deep">{t.insurance.send}</a>
            <p className="mt-3 text-[15px] text-warm-gray">{t.insurance.sendNote}</p>
          </div>
        </div></div>
      </section>

      {/* ── where ── */}
      <section id="areas" className="pb-16 lg:pb-24">
        <div className={wrap}><div className={`${sect} grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-20`}>
          <h2 className={h2}>{t.areas.title}</h2>
          <div className="grid gap-5 text-[19px]">
            {[[t.areas.wa, WA], [t.areas.or, OR]].map(([label, list]) => (
              <p key={label as string}>
                <b>{label as string}: </b>
                {(list as typeof areaProfiles).map((a, i, all) => (
                  <span key={a.slug}>
                    <Link href={`/areas/${a.slug}`} className="underline decoration-line decoration-2 underline-offset-4 hover:decoration-teal">{a.name}</Link>
                    {i < all.length - 1 && <span>, </span>}
                  </span>
                ))}
              </p>
            ))}
            <p className="text-warm-gray">{t.areas.other}</p>
          </div>
        </div></div>
      </section>

      {/* ── questions (also FAQPage structured data) ── */}
      <section className="pb-16 lg:pb-24">
        <div className={wrap}><div className={`${sect} grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-20`}>
          <h2 className={h2}>{t.faqTitle}</h2>
          <div>
            {t.faqs.map((f) => (
              <details key={f.q} className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4 py-5 text-[19px] font-bold [&::-webkit-details-marker]:hidden">
                  <span>{f.q}</span>
                  <span aria-hidden="true" className="text-[24px] font-normal text-teal transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="max-w-[66ch] pb-6 text-[17px] leading-relaxed text-warm-gray">{f.a}</p>
              </details>
            ))}
          </div>
        </div></div>
      </section>
      <JsonLd data={faqJsonLd(t.faqs)} />

      {/* ── the number, once more ── */}
      <section className="bg-coral py-12 text-white">
        <div className={`${wrap} flex flex-wrap items-end justify-between gap-x-10 gap-y-4`}>
          <div>
            <h2 className={h2}>{t.final.title}</h2>
            <p className="mt-2 text-[18px] font-medium">{t.final.text}</p>
          </div>
          <a href={`tel:${site.phone}`} className="whitespace-nowrap font-cond text-[clamp(56px,8vw,108px)] font-extrabold leading-[0.9] hover:underline">{site.phoneDisplay}</a>
        </div>
      </section>
    </div>
  );
}
