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
import { Request } from "@/components/new/Request";
import { HomeIcon, KIT_ICONS } from "@/components/new/HomeIcons";

// The homepage — navy & orange, December 2026. Built for the person
// standing in water: what we do, that a person answers, Call and Text on
// the first screen, then what to do while the crew drives, how a job and
// a claim go, our own finished work, where we go, and short answers (also
// sent as FAQPage data). No stock photos and no reviews we don't have:
// photo slots for restoration jobs are added when we have our own.
// Every word is in content/pages/new.json (/admin → Homepage).
const t = fillPlaceholdersDeep(content);

export const metadata: Metadata = buildMetadata({
  title: t.seo.title,
  description: t.seo.description,
  path: "/",
});

// Real finished work (content/work) — our own photos only.
const WORK = ["full-kitchen", "full-bath-layout", "double-vanity", "island-and-cooking-wall", "laundry-room"]
  .map((s) => workItems.find((w) => w.slug === s))
  .filter((w): w is NonNullable<typeof w> => Boolean(w));

const WA = areaProfiles.filter((a) => a.region === "WA");
const OR = areaProfiles.filter((a) => a.region !== "WA");

const sms = (body: string) => `sms:${site.phone}?&body=${encodeURIComponent(`${body} `)}`;
const wrap = "mx-auto w-full max-w-[1240px] px-5 lg:px-10";
const kicker = "eyebrow text-teal";
const h2 = "mt-2 text-[clamp(34px,4.4vw,56px)] font-bold leading-[1.02] tracking-[-0.03em]";

export default function HomePage() {
  return (
    <div data-page="home">
      {/* ── first screen ── */}
      <section className="bg-brand text-charcoal">
        <div className={`${wrap} grid gap-10 py-12 lg:grid-cols-[1.15fr_.85fr] lg:items-center lg:gap-14 lg:py-20`}>
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2.5 rounded-full bg-white/10 px-3.5 py-1.5 text-[14px] font-bold">
              <span className="ona-pulse h-2 w-2 flex-none rounded-full bg-[#33D17A]" aria-hidden="true" />
              <span>{t.hero.pill}</span>
            </p>
            <h1 className="mt-5 text-[clamp(44px,6vw,86px)] font-bold leading-[0.98] tracking-[-0.04em]">{t.hero.title}</h1>
            <p className="text-[clamp(44px,6vw,86px)] font-bold leading-[0.98] tracking-[-0.04em] text-coral-bright">{t.hero.titleAccent}</p>
            <p className="mt-5 max-w-[40ch] text-[clamp(18px,1.6vw,21px)] font-medium text-warm-gray-deep">{t.hero.sub}</p>
            <ul className="mt-6 grid gap-2 sm:grid-cols-2">
              {t.hero.ticks.map((x) => (
                <li key={x} className="flex items-center gap-2.5 font-bold">
                  <HomeIcon name="check" className="h-5 w-5 flex-none text-coral-bright" />
                  <span>{x}</span>
                </li>
              ))}
            </ul>
            <div id="hero-actions" className="mt-8 flex flex-wrap gap-3">
              <a href={`tel:${site.phone}`} className="inline-flex h-16 items-center gap-2.5 rounded-[10px] bg-coral px-7 text-[19px] font-bold text-white transition hover:bg-coral-deep">
                <HomeIcon name="phone" className="h-5 w-5" />
                <span>{t.hero.call}</span>
                <span className="whitespace-nowrap">{site.phoneDisplay}</span>
              </a>
              <a href={sms(t.hero.smsBody)} className="inline-flex h-16 items-center gap-2.5 rounded-[10px] border-2 border-white/60 px-6 text-[19px] font-bold transition hover:bg-white hover:text-ivory">
                <HomeIcon name="chat" className="h-5 w-5" />
                <span>{t.hero.text}</span>
              </a>
            </div>
          </div>
          <Request t={t.request} phone={site.phone} phoneDisplay={site.phoneDisplay} email={site.email} />
        </div>
      </section>

      {/* ── four facts ── */}
      <div className="border-b border-line bg-charcoal-soft">
        <dl className={`${wrap} grid grid-cols-2 lg:grid-cols-4`}>
          {t.facts.map((f) => (
            <div key={f.value} className="border-line py-6 pr-4 lg:border-r lg:pl-6 lg:first:pl-0 lg:last:border-r-0">
              <dt className="text-[clamp(22px,2.2vw,30px)] font-bold leading-none tracking-[-0.02em]">{f.value}</dt>
              <dd className="mt-1.5 text-[15px] text-warm-gray">{f.label}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* ── services ── */}
      <section className="py-20 lg:py-24">
        <div className={wrap}>
          <p className={kicker}>{t.services.kicker}</p>
          <h2 className={h2}>{t.services.title}</h2>
          <p className="mt-4 max-w-[62ch] text-[19px] text-warm-gray">{t.services.text}</p>
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {t.services.items.map((s) => (
              <Link key={s.slug} href={`/services/${s.slug}`} className="group flex flex-col rounded-[14px] border border-line bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-[0_22px_44px_-22px_rgba(15,35,64,0.4)]">
                <span className="flex items-start justify-between gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-[12px] bg-brand text-coral-bright">
                    <HomeIcon name={s.slug} className="h-6 w-6" />
                  </span>
                  <span className="rounded-[4px] bg-charcoal-soft px-2 py-1 text-[12px] font-bold uppercase tracking-[0.08em]">{s.tag}</span>
                </span>
                <h3 className="mt-5 text-[26px] font-bold tracking-[-0.02em]">{s.title}</h3>
                <p className="mt-2 text-warm-gray">{s.text}</p>
                <ul className="mb-5 mt-4 grid gap-1.5 text-[15px] font-bold">
                  {s.list.map((x) => (
                    <li key={x} className="flex gap-2"><HomeIcon name="check" className="mt-0.5 h-4 w-4 flex-none text-teal" /><span>{x}</span></li>
                  ))}
                </ul>
                <span className="mt-auto flex justify-between border-t border-line pt-4 font-bold text-teal">
                  <span>{t.services.more}</span><span aria-hidden="true" className="transition group-hover:translate-x-1">→</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── do this now ── */}
      <section className="bg-brand py-20 text-charcoal lg:py-24">
        <div className={wrap}>
          <p className="eyebrow text-coral-bright">{t.now.kicker}</p>
          <h2 className={h2}>{t.now.title}</h2>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {t.now.groups.map((g) => (
              <div key={g.slug} className="rounded-[14px] bg-brand-2 p-6">
                <h3 className="flex items-center gap-2.5 text-[24px] font-bold">
                  <HomeIcon name={g.slug} className="h-7 w-7 text-coral-bright" />
                  <span>{g.title}</span>
                </h3>
                <ol className="mt-4 grid list-decimal gap-2.5 pl-5 text-warm-gray-deep">
                  {g.steps.map((st) => (
                    <li key={st.strong}><b className="text-charcoal">{st.strong}</b> <span>{st.text}</span></li>
                  ))}
                </ol>
                <p className="mt-5 rounded-[6px] border-l-4 border-coral-bright bg-black/25 px-3 py-2.5 text-[14px] font-bold">{g.warn}</p>
              </div>
            ))}
          </div>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a href={`tel:${site.phone}`} className="inline-flex h-16 items-center gap-2.5 rounded-[10px] bg-coral px-7 text-[19px] font-bold text-white transition hover:bg-coral-deep">
              <HomeIcon name="phone" className="h-5 w-5" />
              <span>{t.hero.call}</span>
              <span className="whitespace-nowrap">{site.phoneDisplay}</span>
            </a>
            <p className="font-bold text-warm-gray-deep">{t.now.callNote}</p>
          </div>
        </div>
      </section>

      {/* ── how a job goes ── */}
      <section className="py-20 lg:py-24">
        <div className={wrap}>
          <p className={kicker}>{t.process.kicker}</p>
          <h2 className={h2}>{t.process.title}</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {t.process.steps.map((st, i) => (
              <li key={st.title} className="rounded-[14px] border border-line p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-coral text-[18px] font-bold text-white">{i + 1}</span>
                <h3 className="mt-4 text-[21px] font-bold leading-tight">{st.title}</h3>
                <p className="mt-2 text-[15px] text-warm-gray">{st.text}</p>
                <p className="mt-3 inline-block rounded-[4px] bg-charcoal-soft px-2 py-1 text-[12px] font-bold uppercase tracking-[0.06em]">{st.when}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── insurance ── */}
      <section id="insurance" className="bg-charcoal-soft py-20 lg:py-24">
        <div className={`${wrap} grid gap-12 lg:grid-cols-[1.1fr_.9fr] lg:gap-16`}>
          <div>
            <p className={kicker}>{t.insurance.kicker}</p>
            <h2 className={h2}>{t.insurance.title}</h2>
            <p className="mt-4 max-w-[60ch] text-[19px] text-warm-gray">{t.insurance.text}</p>
            <ol className="mt-8 border-l-[3px] border-line">
              {t.insurance.steps.map((st, i) => (
                <li key={st.title} className="relative pb-6 pl-8 last:pb-0">
                  <span className="absolute -left-[17px] top-0 flex h-8 w-8 items-center justify-center rounded-full bg-coral text-[14px] font-bold text-white">{i + 1}</span>
                  <b className="block text-[19px]">{st.title}</b>
                  <span className="text-warm-gray">{st.text}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="self-start rounded-[16px] border border-line bg-white p-7 shadow-[0_30px_60px_-30px_rgba(15,35,64,0.35)] sm:p-8">
            <p className="text-[clamp(28px,3vw,38px)] font-bold leading-[1.05] tracking-[-0.03em]">{t.insurance.box}</p>
            <p className="mt-3 text-warm-gray">{t.insurance.boxText}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {t.insurance.docs.map((d) => (
                <li key={d} className="rounded-full border border-line bg-charcoal-soft px-3 py-1 text-[14px] font-bold">{d}</li>
              ))}
            </ul>
            <a href={sms(t.insurance.smsBody)} className="mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-[10px] bg-coral text-[18px] font-bold text-white transition hover:bg-coral-deep">
              <HomeIcon name="doc" className="h-5 w-5" />
              <span>{t.insurance.send}</span>
            </a>
            <p className="mt-3 text-center text-[14px] text-warm-gray">{t.insurance.sendNote}</p>
          </div>
        </div>
      </section>

      {/* ── on the trucks ── */}
      <section className="bg-brand py-16 text-charcoal lg:py-20">
        <div className={wrap}>
          <p className="eyebrow text-coral-bright">{t.kit.kicker}</p>
          <h2 className={h2}>{t.kit.title}</h2>
          <ul className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-6">
            {t.kit.items.map((k, i) => (
              <li key={k.title} className="rounded-[14px] bg-brand-2 p-5">
                <HomeIcon name={KIT_ICONS[i] ?? ""} className="h-9 w-9 text-coral-bright" />
                <b className="mt-3 block text-[17px]">{k.title}</b>
                <span className="text-[14px] text-warm-gray-deep">{k.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── our work: real finished rooms ── */}
      <section className="py-20 lg:py-24">
        <div className={wrap}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className={kicker}>{t.work.kicker}</p>
              <h2 className={h2}>{t.work.title}</h2>
            </div>
            <Link href="/services/remodeling" className="inline-flex h-12 items-center rounded-[10px] border-2 border-ivory px-5 font-bold transition hover:bg-brand hover:text-charcoal">{t.work.remodel} →</Link>
          </div>
          <p className="mt-4 max-w-[60ch] text-[18px] text-warm-gray">{t.work.text}</p>
          <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:grid-rows-2">
            {WORK.map((w, i) => (
              <Link key={w.slug} href={`/services/remodeling#${w.slug}`} className={`group relative overflow-hidden rounded-[12px] bg-charcoal-soft ${i === 0 ? "col-span-2 aspect-[4/3] lg:row-span-2 lg:aspect-auto" : "aspect-[4/3]"}`}>
                <Image src={w.image} alt={w.imageAlt} fill sizes={i === 0 ? "(min-width:1024px) 50vw, 100vw" : "(min-width:1024px) 25vw, 50vw"} className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                <span className="absolute bottom-0 left-0 rounded-tr-[8px] bg-brand/90 px-3 py-1.5 text-[14px] font-bold text-white">{w.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── why ── */}
      <section className="bg-charcoal-soft py-20 lg:py-24">
        <div className={wrap}>
          <p className={kicker}>{t.why.kicker}</p>
          <h2 className={h2}>{t.why.title}</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {t.why.items.map((w) => (
              <div key={w.title} className="border-t-4 border-coral pt-5">
                <h3 className="text-[24px] font-bold">{w.title}</h3>
                <p className="mt-2 text-warm-gray">{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── service area ── */}
      <section id="areas" className="py-20 lg:py-24">
        <div className={wrap}>
          <p className={kicker}>{t.areas.kicker}</p>
          <h2 className={h2}>{t.areas.title}</h2>
          <div className="mt-10 grid gap-8 lg:grid-cols-3">
            {[[t.areas.wa, WA], [t.areas.or, OR]].map(([label, list]) => (
              <div key={label as string}>
                <h3 className="border-b-2 border-line pb-2 text-[20px] font-bold">{label as string}</h3>
                <ul className="mt-3 grid grid-cols-2 gap-2">
                  {(list as typeof areaProfiles).map((a) => (
                    <li key={a.slug}><Link href={`/areas/${a.slug}`} className="font-bold hover:text-teal">{a.name} →</Link></li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="flex flex-col justify-between gap-4 rounded-[14px] bg-brand p-6 text-charcoal">
              <b className="text-[26px] leading-tight">{t.areas.otherTitle}</b>
              <p className="font-medium text-warm-gray-deep">{t.areas.otherText}</p>
              <a href={`tel:${site.phone}`} className="inline-flex h-12 items-center justify-center gap-2 rounded-[10px] bg-coral px-5 font-bold text-white hover:bg-coral-deep">
                <span>{t.areas.otherCall}</span>
                <span className="whitespace-nowrap">{site.phoneDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── short answers (also FAQPage structured data) ── */}
      <section className="bg-charcoal-soft py-20 lg:py-24">
        <div className={`${wrap} grid gap-8 lg:grid-cols-[.7fr_1.3fr]`}>
          <div>
            <p className={kicker}>{t.faqKicker}</p>
            <h2 className={h2}>{t.faqTitle}</h2>
          </div>
          <div className="grid gap-2.5">
            {t.faqs.map((f, i) => (
              <details key={f.q} open={i === 0} className="group rounded-[12px] border border-line bg-white">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-[19px] font-bold [&::-webkit-details-marker]:hidden">
                  <span>{f.q}</span>
                  <span aria-hidden="true" className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-charcoal-soft text-teal"><span className="group-open:hidden">+</span><span className="hidden group-open:inline">–</span></span>
                </summary>
                <p className="max-w-[70ch] px-5 pb-5 leading-relaxed text-warm-gray">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <JsonLd data={faqJsonLd(t.faqs)} />

      {/* ── last call ── */}
      <section className="bg-coral py-16 text-white">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-8`}>
          <div>
            <h2 className="text-[clamp(34px,4.4vw,56px)] font-bold leading-none tracking-[-0.03em]">{t.final.title}</h2>
            <p className="mt-3 text-[19px] font-medium">{t.final.text}</p>
            <a href={`tel:${site.phone}`} className="mt-4 block whitespace-nowrap text-[clamp(40px,5.6vw,76px)] font-bold leading-none tracking-[-0.04em]">{site.phoneDisplay}</a>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={`tel:${site.phone}`} className="inline-flex h-16 items-center gap-2.5 rounded-[10px] bg-brand px-7 text-[19px] font-bold text-white transition hover:bg-brand-2">
              <HomeIcon name="phone" className="h-5 w-5" />
              <span>{t.final.call}</span>
            </a>
            <a href={sms(t.hero.smsBody)} className="inline-flex h-16 items-center gap-2.5 rounded-[10px] border-2 border-white px-6 text-[19px] font-bold transition hover:bg-white hover:text-coral">
              <HomeIcon name="chat" className="h-5 w-5" />
              <span>{t.final.textIt}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
