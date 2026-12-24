import Link from "next/link";
import content from "@/content/pages/mold-sections.json";
import { fillPlaceholdersDeep } from "@/lib/placeholders";
import type { Service } from "@/lib/services";
import { Film } from "@/components/film/Film";
import { Closing, Questions, Steps, Towns, Ways, body, h2, link, serif, serifClass, wrap } from "./parts";

// /services/mold-removal. The visitor is holding a flashlight: a small spot
// on a wall, then what is behind it, then a clean wall in the morning. After
// that, useful things in plain words, including when NOT to call us (the
// EPA's own 3-by-3-foot rule). We have no mold photos of our own, so the
// wall is drawn and the page says so; never put a stock photo here.
// Words: content/pages/mold-sections.json; steps and questions: Services.
const t = fillPlaceholdersDeep(content);
const EPA = "https://www.epa.gov/mold/mold-cleanup-your-home";

export function MoldPage({ service }: { service: Service }) {
  const ways = <Ways photo={t.hero.photo} smsBody={t.hero.smsBody} />;
  return (
    <div className="bg-charcoal-soft">
      <Film
        scene="wall"
        focus={[0.7, 0.5]}
        serif={serifClass}
        photo={{ src: "/art/mold-wall.webp", alt: t.hero.imageAlt }}
        title={t.hero.title}
        text={t.hero.text}
        acts={t.story}
        wipe={[t.hero.hint1, t.hero.hint2]}
      >
        {ways}
      </Film>

      {/* ── where to look ── */}
      <section className={`${wrap} py-20 lg:py-36`}>
        <div className="max-w-[30ch]">
          <h2 className={h2}>{t.look.title}</h2>
        </div>
        <p className={`${body} mt-6 max-w-[46ch] text-warm-gray`}>{t.look.text}</p>
        <ul className="mt-12 grid gap-x-[6vw] gap-y-10 sm:grid-cols-2 lg:mt-16 lg:gap-y-14">
          {t.look.places.map((p) => (
            <li key={p.where}>
              <h3 className={`${serif} text-[clamp(25px,2.3vw,34px)] leading-[1.15]`}>{p.where}</h3>
              <p className="mt-2 max-w-[42ch] text-[18px] leading-normal text-warm-gray">{p.what}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* ── when not to call us, and when to ── */}
      <section className="bg-charcoal">
        <div className={`${wrap} grid gap-12 py-20 lg:grid-cols-2 lg:gap-[7vw] lg:py-32`}>
          <div>
            <h2 className={h2}>{t.diy.title}</h2>
            <p className={`${body} mt-6 max-w-[44ch]`}>
              <span>{t.diy.before}</span>{" "}
              <a href={EPA} rel="noopener" className="font-bold underline underline-offset-4 hover:text-teal">{t.diy.link}</a>{" "}
              <span>{t.diy.after}</span>
            </p>
          </div>
          <div>
            <h2 className={h2}>{t.diy.callTitle}</h2>
            <ul className={`${body} mt-6 grid gap-3`}>
              {t.diy.call.map((c) => (
                <li key={c} className="grid grid-cols-[1.4ch_1fr] gap-x-2.5 before:mt-[.62em] before:h-[7px] before:w-[7px] before:rounded-full before:bg-teal">
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── the job, in order ── */}
      <section className={`${wrap} grid gap-10 py-20 lg:grid-cols-[5fr_7fr] lg:gap-[6vw] lg:py-32`}>
        <div>
          <h2 className={h2}>{t.steps.title}</h2>
          <p className={`${body} mt-6 max-w-[34ch] text-warm-gray`}>{t.steps.text}</p>
        </div>
        <Steps steps={service.process} />
      </section>

      {/* ── who says it is clean ── */}
      <section className="bg-brand text-white">
        <div className={`${wrap} grid items-end gap-8 py-20 lg:grid-cols-[7fr_5fr] lg:gap-[6vw] lg:py-32`}>
          <h2 className={`${serif} text-[clamp(38px,5.4vw,78px)] leading-[1.03]`}>{t.test.title}</h2>
          <p className="max-w-[44ch] text-[20px] leading-[1.55] text-warm-gray-deep">{t.test.text}</p>
        </div>
      </section>

      {/* ── money, and the open wall ── */}
      <section className={`${wrap} grid gap-14 pt-20 lg:grid-cols-2 lg:gap-[7vw] lg:pt-32`}>
        <div>
          <h2 className={`${serif} text-[clamp(28px,2.8vw,42px)] leading-[1.12]`}>{t.insurance.title}</h2>
          <p className={`${body} mt-5 max-w-[46ch] text-warm-gray`}>{t.insurance.text}</p>
        </div>
        <div>
          <h2 className={`${serif} text-[clamp(28px,2.8vw,42px)] leading-[1.12]`}>{t.next.title}</h2>
          <p className={`${body} mt-5 max-w-[46ch] text-warm-gray`}>{t.next.text}</p>
          <Link href="/services/remodeling" className={`${link} mt-4 inline-block text-[18px]`}>{t.next.link}</Link>
        </div>
      </section>

      <Questions title={t.faqTitle} faqs={service.faqs} />
      <Towns service={service.slug} before={t.towns.before} other={t.towns.other} />
      <Closing title={t.final.title} text={t.final.text}>{ways}</Closing>
    </div>
  );
}
