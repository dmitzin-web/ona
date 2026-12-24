import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { workItems } from "@/lib/work";
import { areaProfiles } from "@/lib/areas";
import { JsonLd } from "@/components/JsonLd";
import { Film } from "@/components/film/Film";
import { faqJsonLd } from "@/lib/jsonld";
import { fillPlaceholdersDeep } from "@/lib/placeholders";
import { youngSerif } from "@/app/font-serif";
import content from "@/content/pages/new.json";

// The homepage, December 2026. One image carries it: a rainy night outside,
// a warm kitchen inside (components/film/Film.tsx). The scroll tells the
// job, the rain stops, and the rest of the page is daylight and few words:
// what to do before we arrive, our rooms, insurance, towns, questions, and
// the kitchen again. The owner chose this one after several layouts that
// were tidier and had "no soul" — don't add card grids or icon rows to it.
// Every photo is our own finished work; no reviews, counts or response
// times we can't back up. Every word is in content/pages/new.json.
const t = fillPlaceholdersDeep(content);

export const metadata: Metadata = buildMetadata({
  title: t.seo.title,
  description: t.seo.description,
  path: "/",
});

const pick = (s: string) => {
  const w = workItems.find((x) => x.slug === s) ?? workItems[0];
  if (!w) throw new Error("The homepage needs at least one project in content/work");
  return w;
};
const WINDOW = pick("kitchen-through-to-living");
const KITCHEN = pick("full-kitchen");
const TUB = pick("freestanding-tub");
const POWDER = pick("powder-room");
const KETTLE = pick("island-and-cooking-wall");

const TOWNS = [...areaProfiles.filter((a) => a.region === "WA"), ...areaProfiles.filter((a) => a.region !== "WA")];

const sms = (body: string) => `sms:${site.phone}?&body=${encodeURIComponent(`${body} `)}`;
const serif = `${youngSerif.className} tracking-[-0.015em] text-balance`;
const wrap = "mx-auto w-full max-w-[1280px] px-[5vw] xl:px-10";
const h2 = `${serif} text-[clamp(36px,4vw,58px)] leading-[1.06]`;
const LNI = "https://secure.lni.wa.gov/verify/";

function Ways() {
  return (
    <>
      <a href={`tel:${site.phone}`} className="inline-flex gap-2 whitespace-nowrap rounded-[4px] bg-lamp px-6 py-4 text-[clamp(20px,1.7vw,24px)] font-extrabold text-[#1d1305] transition hover:bg-lamp-soft">
        <span>{t.hero.call}</span>
        <span>{site.phoneDisplay}</span>
      </a>
      <a href={sms(t.hero.smsBody)} className="text-[18px] font-bold underline underline-offset-[6px]">{t.hero.photo}</a>
    </>
  );
}

export default function HomePage() {
  return (
    <div data-page="home" className="bg-charcoal-soft">
      <Film
        scene="rain"
        underHeader
        serif={youngSerif.className}
        photo={{ src: WINDOW.image, alt: WINDOW.imageAlt }}
        title={t.hero.title}
        text={t.hero.text}
        acts={t.story}
        wipe={[t.hero.wipe1, t.hero.wipe2]}
      >
        <Ways />
      </Film>

      {/* ── what to do while you wait ── */}
      <section className={`${wrap} grid gap-10 py-24 lg:grid-cols-[5fr_7fr] lg:gap-[6vw] lg:py-36`}>
        <h2 className={h2}>{t.before.title}</h2>
        <ol className="grid gap-8 lg:gap-10">
          {t.before.steps.map((s) => (
            <li key={s.do}>
              <p className="text-[clamp(23px,2.1vw,30px)] font-medium leading-[1.3]">{s.do}</p>
              <p className="mt-2 text-[18px] leading-normal text-warm-gray">{s.why}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── mold and remodeling, the two things we lead with ── */}
      <section className="grid gap-y-16 pb-20 lg:grid-cols-2 lg:pb-32">
        {[
          { href: "/services/mold-removal", image: "/art/mold-wall-open.webp", d: t.doors.mold, className: "lg:pr-3" },
          { href: "/services/remodeling", image: "/art/kitchen-drawing.webp", d: t.doors.remodel, className: "lg:pl-3 lg:pt-28" },
        ].map((x) => (
          <Link key={x.href} href={x.href} className={`group block ${x.className}`}>
            <span className="relative block aspect-[4/3] overflow-hidden">
              {/* Drawings of what the text beside them says. */}
              <Image src={x.image} alt="" fill sizes="(min-width:1024px) 60vw, 115vw" className="object-cover" />
            </span>
            <span className="block px-[5vw] pt-7">
              <span role="heading" aria-level={2} className={`${serif} block text-[clamp(40px,5vw,74px)] leading-none`}>{x.d.title}</span>
              <span className="mt-4 block max-w-[40ch] text-[19px] leading-[1.5] text-warm-gray">{x.d.text}</span>
              <span className="mt-4 inline-block text-[18px] font-bold underline underline-offset-[6px] group-hover:text-teal">{x.d.link}</span>
            </span>
          </Link>
        ))}
      </section>

      {/* ── our rooms ── */}
      <section>
        <Link href={`/services/remodeling#${KITCHEN.slug}`} className="relative block h-[112vw] lg:h-[min(92vh,64vw)]">
          <Image src={KITCHEN.image} alt={KITCHEN.imageAlt} fill sizes="(max-width:1023px) 170vw, 100vw" className="object-cover" />
        </Link>
        <div className={`${wrap} flex py-16 lg:justify-end lg:py-24`}>
          <h2 className={`${serif} max-w-[21ch] text-[clamp(30px,3.5vw,52px)] leading-[1.18]`}>{t.rooms.title}</h2>
        </div>
        <div className="grid items-end gap-[5vw] lg:grid-cols-[7fr_4fr] lg:pr-[5vw]">
          <Link href={`/services/remodeling#${TUB.slug}`} className="relative block aspect-[3/2]">
            <Image src={TUB.image} alt={TUB.imageAlt} fill sizes="(min-width:1024px) 60vw, 100vw" className="object-cover" />
          </Link>
          <Link href={`/services/remodeling#${POWDER.slug}`} className="relative ml-[28vw] mr-[5vw] block aspect-[3/4] lg:mx-0 lg:-mb-[9vh]">
            <Image src={POWDER.image} alt={POWDER.imageAlt} fill sizes="(min-width:1024px) 70vw, 135vw" className="object-cover" />
          </Link>
        </div>
        <div className="max-w-[60vw] px-[5vw] pt-12 text-[18px] max-lg:max-w-none">
          <Link href="/services/remodeling" className="mt-2 inline-block font-bold underline underline-offset-[6px] hover:text-teal">{t.rooms.link}</Link>
        </div>
      </section>

      {/* ── insurance ── */}
      <section id="insurance" className={`${wrap} grid scroll-mt-[var(--chrome-h)] gap-8 pb-24 pt-28 lg:grid-cols-[7fr_5fr] lg:gap-[7vw] lg:pb-36 lg:pt-44`}>
        <h2 className={h2}>{t.insurance.title}</h2>
        <div className="grid content-start gap-5 text-[19px] leading-[1.55]">
          <p>{t.insurance.text}</p>
          <p>{t.insurance.choose}</p>
          <a href={sms(t.insurance.smsBody)} className="w-fit font-bold underline underline-offset-[6px] hover:text-teal">{t.insurance.send}</a>
        </div>
      </section>

      {/* ── the towns, as one sentence ── */}
      <section id="areas" className={`${wrap} scroll-mt-[var(--chrome-h)] pb-24 lg:pb-36`}>
        <p className={`${youngSerif.className} text-[clamp(28px,3.7vw,56px)] leading-[1.32] tracking-[-0.015em]`}>
          {TOWNS.map((a, i) => (
            <span key={a.slug}>
              <Link href={`/areas/${a.slug}`} className="transition hover:text-teal">{a.name}</Link>
              <span>{i < TOWNS.length - 1 ? ", " : "."}</span>
            </span>
          ))}
        </p>
        <p className="mt-6 text-[18px] text-warm-gray">{t.areas.other}</p>
      </section>

      {/* ── questions (also FAQPage structured data) ── */}
      <section className={`${wrap} grid gap-8 pb-24 lg:grid-cols-[5fr_7fr] lg:gap-[6vw] lg:pb-36`}>
        <div>
          <h2 className={h2}>{t.faqTitle}</h2>
          <p className="mt-6 text-[16px] leading-relaxed text-warm-gray">
            <span className="block">{t.proof.iicrc}</span>
            <span className="block">{t.proof.reg}</span>
            <a href={LNI} rel="noopener" className="font-bold text-ivory underline underline-offset-4">{t.proof.check}</a>
          </p>
        </div>
        <div>
          {t.faqs.map((f) => (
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
      <JsonLd data={faqJsonLd(t.faqs)} />

      {/* ── the kitchen again ── */}
      <section className="relative flex min-h-screen items-end overflow-hidden bg-brand text-white">
        <Image src={KETTLE.image} alt={KETTLE.imageAlt} fill sizes="(max-aspect-ratio: 3/2) 150vh, 100vw" className="object-cover object-[66%_50%] brightness-[.72] sepia-[.22] saturate-[1.15]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a1422]/10 from-25% to-[#0a1422]/90" />
        <div className={`${wrap} relative pb-[9vh]`}>
          <h2 className={`${serif} max-w-[13ch] text-[clamp(42px,6vw,88px)] leading-[1.02]`}>{t.final.title}</h2>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Ways />
          </div>
        </div>
      </section>
    </div>
  );
}
