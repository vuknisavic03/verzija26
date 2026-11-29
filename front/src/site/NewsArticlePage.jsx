// NewsArticlePage.jsx — pojedinačna vest: veliki naslov, slika kao „prozor" sa suncem iza,
// tekst u uskoj koloni za čitanje, pa još iz iste rubrike.
import { useEffect, useRef } from "react";
import { useTranslation } from "../i18n/LanguageContext";
import NewsImage from "../components/NewsImage";
import { getNews } from "../data/newsStore";
import { renderInline, blockOf } from "../components/richText";
import ClosingCta from "./ClosingCta";
import { useReducedMotion, useScrollProgress, SplitReveal } from "./motion";
import { ArrowIcon, Btn, Tag, Wrap, cx } from "./ui";

// „Nazad na vesti" po jeziku (kratko, drži se ovde).
const BACK_LABEL = {
  EN: "Back to news",
  SR: "Nazad na vesti",
  HR: "Natrag na vijesti",
  MK: "Nazad na vesti",
  BS: "Nazad na vijesti",
};

export default function NewsArticlePage({ slug, items: itemsProp, onNavigate = () => {} }) {
  const items = itemsProp || getNews();
  const { lang } = useTranslation();
  const tr = (field) => (typeof field === "string" ? field : field?.[lang] || field?.SR);
  const item = items.find((n) => n.slug === slug);
  const backHref = "/novosti";
  const backLabel = BACK_LABEL[lang] || BACK_LABEL.SR;
  const goBack = (e) => onNavigate(e, backHref);

  // Naslov kartice pregledača = naslov vesti.
  const pageTitle = item ? tr(item.title) : "Vest nije pronađena";
  useEffect(() => {
    document.title = `${pageTitle} — American Adventure`;
  }, [pageTitle]);

  // Slika se pri skrolu blago približava.
  const frame = useRef(null);
  const img = useRef(null);
  const reduced = useReducedMotion();
  useScrollProgress(
    frame,
    (p) => {
      if (img.current) img.current.style.transform = `scale(${1.12 - p * 0.12})`;
    },
    { mode: "pass", enabled: !reduced && Boolean(item) }
  );

  if (!item) {
    return (
      <section className="bg-white pb-28 pt-40">
        <Wrap>
          <h1 className="font-poster text-[clamp(3rem,8vw,6rem)] font-black leading-[0.95] text-ink">Ova vest ne postoji</h1>
          <p className="t-lead mt-6 max-w-xl text-ink">Možda je uklonjena ili je adresa pogrešno upisana.</p>
          <Btn size="lg" className="mt-10" href={backHref} onClick={goBack}>
            {backLabel}
          </Btn>
        </Wrap>
      </section>
    );
  }

  const related = items.filter((n) => n.slug !== item.slug && n.category === item.category).slice(0, 3);
  const paragraphs = Array.isArray(item.body?.[lang]) ? item.body[lang] : Array.isArray(item.body?.SR) ? item.body.SR : [tr(item.excerpt)];
  const topLevel = paragraphs.some((p) => blockOf(p)[0] === "h1");

  return (
    <article className="bg-white">
      <header className="pb-12 pt-32 sm:pt-40">
        <Wrap>
          <div className="flex flex-wrap items-center gap-3">
            <a href={backHref} onClick={goBack} className="group inline-flex h-10 items-center gap-2 rounded-full bg-white pl-3 pr-4 text-[14px] font-semibold text-ink shadow-[inset_0_0_0_1px_rgb(35_31_32/0.15)] transition-colors hover:bg-ink hover:text-brand">
              <ArrowIcon dir="left" className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              {backLabel}
            </a>
            <Tag tone="sun">{item.category}</Tag>
            <time className="text-[15px] font-medium text-ink/70">{item.date}</time>
          </div>
          <SplitReveal as="h1" immediate text={tr(item.title)} className="font-poster mt-8 max-w-[22ch] text-[clamp(2.8rem,6.2vw,6rem)] font-black leading-[0.95] text-ink" />
        </Wrap>
      </header>

      <div ref={frame} className="relative px-2 sm:px-4">
        <div className="relative overflow-hidden rounded-[2.5rem] sm:rounded-[3.5rem]">
          <div ref={img} className="will-change-transform" style={{ transform: reduced ? "none" : "scale(1.12)" }}>
            <NewsImage eager sizes="100vw" src={item.image} theme={item.theme} alt={tr(item.title)} className="aspect-[4/3] w-full sm:aspect-[21/9]" />
          </div>
        </div>
      </div>

      <div className={cx("mx-auto mt-16 max-w-[44rem] space-y-6 px-5 text-[18px] leading-[1.75] text-ink sm:px-8", related.length === 0 && "pb-20 sm:pb-28")}>
        {paragraphs.map((p, i) => {
          const [kind, text] = blockOf(p);
          if (kind === "h1") return <h2 key={i} className="font-poster pt-8 text-[2.6rem] font-extrabold leading-[0.95] text-ink">{renderInline(text)}</h2>;
          // Međunaslov je h2 kad tekst nema krupnijih naslova (naslov vesti je h1), da red naslova ne preskače nivo.
          if (kind === "h2") {
            const H = topLevel ? "h3" : "h2";
            return <H key={i} className="font-poster pt-6 text-[2rem] font-extrabold leading-[1] text-ink">{renderInline(text)}</H>;
          }
          if (kind === "li")
            return (
              <p key={i} className="flex gap-4">
                <span className="mt-[11px] h-2.5 w-2.5 shrink-0 rounded-full bg-brand ring-[3px] ring-brand/30" aria-hidden="true" />
                <span>{renderInline(text)}</span>
              </p>
            );
          return i === 0 ? (
            <p key={i} className="t-lead-sm text-ink">
              {renderInline(text)}
            </p>
          ) : (
            <p key={i} className="text-ink/80">
              {renderInline(text)}
            </p>
          );
        })}
      </div>

      {related.length > 0 && (
        <section className="mt-28 border-t border-ink/10 pb-20 pt-16 sm:pb-28">
          <Wrap>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-poster text-[clamp(2.4rem,4.4vw,4rem)] font-extrabold leading-[0.9] text-ink">Još iz rubrike {item.category}</h2>
              <a href={backHref} onClick={goBack} className="ln-static t-link text-ink">
                Sve vesti
              </a>
            </div>
            <div className="mt-12 grid gap-x-6 gap-y-12 md:grid-cols-3">
              {related.map((r) => {
                const href = `/novosti/${r.slug}`;
                return (
                  <article key={r.slug} className="group">
                    <a href={href} onClick={(e) => onNavigate(e, href)} tabIndex={-1} aria-hidden="true" className="px-scope block overflow-hidden rounded-[1.75rem]">
                      <div className="px-img" style={{ "--py": "5%", "--ps": 1.1 }}>
                        <NewsImage sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 100vw" src={r.image} theme={r.theme} alt="" className="aspect-[4/3] w-full transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]" />
                      </div>
                    </a>
                    <h3 className="font-poster mt-5 text-[clamp(1.6rem,2.1vw,2rem)] font-bold leading-[1.02] text-ink">
                      <a href={href} onClick={(e) => onNavigate(e, href)} className="ln">
                        {tr(r.title)}
                      </a>
                    </h3>
                  </article>
                );
              })}
            </div>
          </Wrap>
        </section>
      )}

      <ClosingCta onNavigate={onNavigate} />
    </article>
  );
}
