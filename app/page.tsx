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

// The homepage. Written and laid out the way a local contractor would
// make it, not a template: the phone number big, our own photos, plain
// sentences, lists instead of icon cards, no labels over every heading.
// No stock photos and no reviews we don't have. Every word is in
// content/pages/new.json (/admin → Homepage).
const t = fillPlaceholdersDeep(content);

export const metadata: Metadata = buildMetadata({
  title: t.seo.title,
  description: t.seo.description,
  path: "/",
});

// Our own finished work (content/work). The first is the hero photo.
const pick = (s: string) => workItems.find((w) => w.slug === s);
const HERO = pick("kitchen-through-to-living") ?? workItems[0];
const WORK = ["full-bath-layout", "full-kitchen", "powder-room", "laundry-room", "double-vanity"]
  .map(pick)
  .filter((w): w is NonNullable<typeof w> => Boolean(w));

const WA = areaProfiles.filter((a) => a.region === "WA");
const OR = areaProfiles.filter((a) => a.region !== "WA");

const sms = (body: string) => `sms:${site.phone}?&body=${encodeURIComponent(`${body} `)}`;
const wrap = "mx-auto w-full max-w-[1180px] px-5 lg:px-10";
const h2 = "text-[clamp(30px,3.6vw,46px)] font-bold leading-[1.05] tracking-[-0.025em]";

export default function HomePage() {
  return (
    <div data-page="home">
      {/* first screen: what we do, the number, one of our rooms */}
      <section className="bg-brand text-charcoal">
        <div className={`${wrap} grid gap-10 pb-12 pt-10 lg:grid-cols-[1fr_1fr] lg:gap-14 lg:pb-16 lg:pt-14`}>
          <div className="min-w-0 self-center">
            <h1 className="max-w-[14ch] text-[clamp(40px,5.2vw,72px)] font-bold leading-[1.02] tracking-[-0.035em]">{t.hero.title}</h1>
            <p className="mt-6 max-w-[46ch] text-[19px] leading-relaxed text-warm-gray-deep">{t.hero.sub}</p>
            <p className="mt-3 max-w-[46ch] text-[19px] leading-relaxed text-warm-gray-deep">{t.hero.where}</p>
            <div id="hero-actions" className="mt-8">
              <a href={`tel:${site.phone}`} className="group inline-block">
                <span className="block text-[17px] font-bold text-coral-bright">{t.hero.call}</span>
                <span className="block whitespace-nowrap text-[clamp(40px,5vw,64px)] font-bold leading-none tracking-[-0.03em] underline decoration-coral-bright decoration-[3px] underline-offset-[10px] group-hover:decoration-white">{site.phoneDisplay}</span>
              </a>
              <a href={sms(t.hero.smsBody)} className="mt-6 block w-fit text-[18px] font-bold underline decoration-white/40 underline-offset-4 hover:decoration-white">{t.hero.text}</a>
            </div>
            <p className="mt-8 max-w-[46ch] text-[14px] text-warm-gray-deep">{t.hero.reg}</p>
          </div>
          {HERO && (
            <figure className="min-w-0">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] sm:aspect-[4/3] lg:aspect-[4/5]">
                <Image src={HERO.image} alt={HERO.imageAlt} fill priority sizes="(min-width:1024px) 560px, 100vw" className="object-cover" />
              </div>
              <figcaption className="mt-2 text-[14px] text-warm-gray-deep">
                <span>{t.hero.photoNote}</span> <span>{HERO.title}</span>
              </figcaption>
            </figure>
          )}
        </div>
      </section>

      {/* the first hour */}
      <section className="border-b border-line py-16 lg:py-20">
        <div className={wrap}>
          <h2 className={h2}>{t.now.title}</h2>
          <p className="mt-3 max-w-[60ch] text-[18px] text-warm-gray">{t.now.text}</p>
          <div className="mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-3">
            {t.now.groups.map((g) => (
              <div key={g.slug}>
                <h3 className="border-b-2 border-ivory pb-2 text-[22px] font-bold">{g.title}</h3>
                <ol className="mt-4 grid list-decimal gap-3 pl-5 marker:font-bold">
                  {g.steps.map((st) => (
                    <li key={st.strong} className="pl-1"><b>{st.strong}</b> <span className="text-warm-gray">{st.text}</span></li>
                  ))}
                </ol>
                <p className="mt-4 text-[15px] font-bold text-teal">{g.warn}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* what we do: a plain list */}
      <section className="py-16 lg:py-20">
        <div className={`${wrap} grid gap-8 lg:grid-cols-[320px_1fr] lg:gap-16`}>
          <h2 className={h2}>{t.services.title}</h2>
          <ul className="border-t border-line">
            {t.services.items.map((s) => (
              <li key={s.slug} className="border-b border-line">
                <Link href={`/services/${s.slug}`} className="group grid gap-1 py-6 sm:grid-cols-[220px_1fr] sm:gap-8">
                  <span className="text-[22px] font-bold leading-tight underline decoration-line decoration-2 underline-offset-[6px] group-hover:decoration-teal">{s.title}</span>
                  <span className="text-[17px] leading-relaxed text-warm-gray">{s.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* our own rooms */}
      <section className="bg-charcoal-soft py-16 lg:py-20">
        <div className={wrap}>
          <h2 className={h2}>{t.work.title}</h2>
          <p className="mt-3 text-[18px] text-warm-gray">{t.work.text}</p>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-6">
            {WORK.map((w, i) => (
              <Link key={w.slug} href={`/services/remodeling#${w.slug}`} className={`group block ${i < 2 ? "col-span-2 lg:col-span-3" : "col-span-1 lg:col-span-2"} ${i === 4 ? "max-lg:col-span-2" : ""}`}>
                <span className={`relative block overflow-hidden rounded-[4px] ${i < 2 ? "aspect-[3/2]" : "aspect-[4/3]"}`}>
                  <Image src={w.image} alt={w.imageAlt} fill sizes={i < 2 ? "(min-width:1024px) 560px, 100vw" : "(min-width:1024px) 370px, 50vw"} className="object-cover transition duration-500 group-hover:scale-[1.02]" />
                </span>
                <span className="mt-2 block text-[15px] font-bold">{w.title}</span>
              </Link>
            ))}
          </div>
          <Link href="/services/remodeling" className="mt-8 inline-block text-[17px] font-bold text-teal underline underline-offset-4">{t.work.remodel}</Link>
        </div>
      </section>

      {/* after the call, and the insurance side */}
      <section className="py-16 lg:py-20">
        <div className={`${wrap} grid gap-14 lg:grid-cols-2 lg:gap-20`}>
          <div>
            <h2 className={h2}>{t.process.title}</h2>
            <ol className="mt-8 grid list-decimal gap-4 pl-6 text-[17px] leading-relaxed marker:font-bold marker:text-teal">
              {t.process.steps.map((st) => (
                <li key={st.title} className="pl-2"><b>{st.title}</b> <span className="text-warm-gray">{st.text}</span></li>
              ))}
            </ol>
          </div>
          <div id="insurance">
            <h2 className={h2}>{t.insurance.title}</h2>
            {t.insurance.paragraphs.map((p) => (
              <p key={p} className="mt-6 text-[17px] leading-relaxed text-warm-gray">{p}</p>
            ))}
            <a href={sms(t.insurance.smsBody)} className="mt-8 inline-flex h-13 items-center rounded-[4px] bg-coral px-6 py-3.5 text-[17px] font-bold text-white transition hover:bg-coral-deep">{t.insurance.send}</a>
            <p className="mt-3 text-[15px] text-warm-gray">{t.insurance.sendNote}</p>
          </div>
        </div>
      </section>

      {/* where */}
      <section id="areas" className="border-t border-line py-16 lg:py-20">
        <div className={`${wrap} grid gap-8 lg:grid-cols-[320px_1fr] lg:gap-16`}>
          <h2 className={h2}>{t.areas.title}</h2>
          <div className="grid gap-6 text-[18px]">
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
        </div>
      </section>

      {/* questions (also FAQPage structured data) */}
      <section className="border-t border-line py-16 lg:py-20">
        <div className={`${wrap} grid gap-8 lg:grid-cols-[320px_1fr] lg:gap-16`}>
          <h2 className={h2}>{t.faqTitle}</h2>
          <div className="border-t border-line">
            {t.faqs.map((f) => (
              <details key={f.q} className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4 py-5 text-[19px] font-bold [&::-webkit-details-marker]:hidden">
                  <span>{f.q}</span>
                  <span aria-hidden="true" className="text-[22px] font-normal text-teal group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="max-w-[68ch] pb-6 text-[17px] leading-relaxed text-warm-gray">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <JsonLd data={faqJsonLd(t.faqs)} />

      {/* the number again */}
      <section className="bg-brand py-14 text-charcoal">
        <div className={`${wrap} flex flex-wrap items-end justify-between gap-6`}>
          <div>
            <h2 className={h2}>{t.final.title}</h2>
            <p className="mt-2 text-[18px] text-warm-gray-deep">{t.final.text}</p>
          </div>
          <a href={`tel:${site.phone}`} className="whitespace-nowrap text-[clamp(40px,5.4vw,68px)] font-bold leading-none tracking-[-0.03em] underline decoration-coral-bright decoration-[3px] underline-offset-[10px] hover:decoration-white">{site.phoneDisplay}</a>
        </div>
      </section>
    </div>
  );
}
