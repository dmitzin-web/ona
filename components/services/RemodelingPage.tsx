import Image from "next/image";
import Link from "next/link";
import content from "@/content/pages/remodeling-page.json";
import { fillPlaceholdersDeep } from "@/lib/placeholders";
import type { Service } from "@/lib/services";
import { workItems } from "@/lib/work";
import { Film } from "@/components/film/Film";
import { Closing, Questions, Steps, Towns, Ways, body, h2, link, serif, serifClass, wrap } from "./parts";

// /services/remodeling. Our own kitchen as a pencil drawing that becomes the
// photograph, then all the rooms, large, before any explaining. The rooms are
// content/work (admin → Remodeling gallery); every word of a caption must be
// visible in its photo — no materials, brands, sizes, budgets, places or
// clients, and no project count: several are two views of one house.
// Words: content/pages/remodeling-page.json; steps and questions: Services.
const t = fillPlaceholdersDeep(content);
// The pencil still in public/art was drawn from this photo; change one, redraw
// the other.
const DRAWN = workItems.find((w) => w.slug === "full-kitchen") ?? workItems[0];

// Sizes repeat every five photos, so any number of them still makes full rows.
const SHAPES = [
  { cell: "lg:col-span-12", frame: "aspect-[3/2] lg:aspect-[2/1]", sizes: "100vw" },
  { cell: "lg:col-span-7", frame: "aspect-[3/2]", sizes: "(min-width:1024px) 58vw, 100vw" },
  { cell: "lg:col-span-5", frame: "aspect-[3/2] lg:aspect-[15/14]", sizes: "(min-width:1024px) 60vw, 100vw" },
  { cell: "lg:col-span-5", frame: "aspect-[3/2] lg:aspect-[15/14]", sizes: "(min-width:1024px) 60vw, 100vw" },
  { cell: "lg:col-span-7", frame: "aspect-[3/2]", sizes: "(min-width:1024px) 58vw, 100vw" },
];
const shape = (i: number, n: number) => {
  // The last row never ends in a hole: a lone photo takes the full width.
  const k = i % 5;
  return (k === 1 || k === 3) && i === n - 1 ? SHAPES[0] : SHAPES[k];
};

export function RemodelingPage({ service }: { service: Service }) {
  const ways = <Ways photo={t.hero.photo} smsBody={t.hero.smsBody} />;
  // The drawing has already shown the first kitchen; it still belongs in the
  // set, but further down.
  const rooms = [...workItems.filter((w) => w !== DRAWN), DRAWN];
  return (
    <div className="bg-charcoal-soft">
      <Film
        scene="pencil"
        light
        focus={[0.62, 0.42]}
        serif={serifClass}
        photo={{ src: "/art/kitchen-pencil.webp", alt: DRAWN.imageAlt }}
        source={DRAWN.image}
        title={t.hero.title}
        text={t.hero.text}
        acts={t.story}
        wipe={[t.hero.hint1, t.hero.hint2]}
      >
        {ways}
      </Film>

      {/* ── the rooms ── */}
      <section className="pt-20 lg:pt-32">
        <div className={wrap}>
          <h2 className={h2}>{t.rooms.title}</h2>
          <p className={`${body} mt-4 text-warm-gray`}>{t.rooms.text}</p>
        </div>
        <ul className="mx-auto mt-10 grid max-w-[1720px] gap-x-6 gap-y-12 lg:mt-14 lg:grid-cols-12 lg:gap-y-16 lg:px-[3vw]">
          {rooms.map((w, i) => {
            const s = shape(i, rooms.length);
            return (
              <li key={w.slug} id={w.slug} className={`${s.cell} scroll-mt-[calc(var(--chrome-h)+16px)]`}>
                <div className={`relative overflow-hidden ${s.frame}`}>
                  <Image src={w.image} alt={w.imageAlt} fill sizes={s.sizes} className="object-cover" />
                </div>
                <div className="px-[5vw] pt-4 lg:px-0">
                  <h3 className={`${serif} text-[24px] leading-tight`}>{w.title}</h3>
                  <p className="mt-1.5 max-w-[60ch] text-[16px] leading-normal text-warm-gray">{w.notes}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ── why a mold and water company builds a better kitchen ── */}
      <section className="mt-24 bg-brand text-white lg:mt-36">
        <div className={`${wrap} grid gap-8 py-20 lg:grid-cols-[7fr_5fr] lg:gap-[6vw] lg:py-32`}>
          <h2 className={`${serif} text-[clamp(38px,5.4vw,78px)] leading-[1.03]`}>{t.walls.title}</h2>
          <div className="grid content-end gap-5">
            {t.walls.paragraphs.map((p) => (
              <p key={p} className="max-w-[44ch] text-[20px] leading-[1.55] text-warm-gray-deep">{p}</p>
            ))}
          </div>
        </div>
      </section>

      {/* ── what we take on, as one sentence ── */}
      <section className={`${wrap} pt-20 lg:pt-32`}>
        <h2 className="text-[19px] font-bold">{t.what.title}</h2>
        <p className={`${serifClass} mt-4 text-[clamp(28px,3.7vw,56px)] leading-[1.28] tracking-[-0.015em]`}>
          {t.what.items.map((x, i) => (
            <span key={x}>
              <span>{x}</span>
              <span>{i < t.what.items.length - 1 ? ", " : "."}</span>
            </span>
          ))}
        </p>
        <p className={`${body} mt-6 max-w-[58ch] text-warm-gray`}>{t.what.text}</p>
      </section>

      <section className={`${wrap} grid gap-10 pt-20 lg:grid-cols-[5fr_7fr] lg:gap-[6vw] lg:pt-32`}>
        <h2 className={h2}>{t.steps.title}</h2>
        <Steps steps={service.process} />
      </section>

      <section className={`${wrap} pt-20 lg:pt-32`}>
        <div className="max-w-[56ch]">
          <h2 className={`${serif} text-[clamp(28px,2.8vw,42px)] leading-[1.12]`}>{t.claim.title}</h2>
          <p className={`${body} mt-5 text-warm-gray`}>{t.claim.text}</p>
          <Link href="/services/mold-removal" className={`${link} mt-4 inline-block text-[18px]`}>{t.claim.link}</Link>
        </div>
      </section>

      <Questions title={t.faqTitle} faqs={service.faqs} />
      <Towns service={service.slug} before={t.towns.before} other={t.towns.other} />
      <Closing title={t.final.title} text={t.final.text}>{ways}</Closing>
    </div>
  );
}
