// NewsPage.jsx — novosti: rubrike u traci, istaknuti tekst preko cele širine, ostali u mreži.
import { useState } from "react";
import { useTranslation } from "../i18n/LanguageContext";
import NewsImage from "../components/NewsImage";
import { getNews } from "../data/newsStore";
import { Reveal } from "./motion";
import { CircleReveal } from "./decor";
import { Btn, PageIntro, PillBar, Tag, Wrap, cx } from "./ui";

export default function NewsPage({ items: itemsProp, initialQuery = "", onNavigate = () => {} }) {
  const items = itemsProp || getNews();
  const { t, lang } = useTranslation();
  const tr = (field) => (typeof field === "string" ? field : field[lang] || field.SR);
  const hrefOf = (item) => `/novosti/${item.slug}`;
  const go = (href) => (e) => onNavigate(e, href);

  const [shown, setShown] = useState(12);
  const [cat, setCat] = useState("Sve");
  const cats = ["Sve", ...new Set(items.map((n) => n.category))];
  const [query, setQuery] = useState(initialQuery);
  const norm = (x) => x.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "dj");
  const q = norm(query.trim());
  const matches = (n) => !q || norm(`${tr(n.title)} ${tr(n.excerpt)} ${(n.body?.SR || []).join(" ")}`).includes(q);
  const filtered = items.filter((n) => (cat === "Sve" || n.category === cat) && matches(n));
  const [featured, ...others] = q ? [undefined, ...filtered] : filtered;
  const rest = others.slice(0, shown);

  const Meta = ({ item, dark = false }) => (
    <p className="flex flex-wrap items-center gap-3">
      <Tag tone={dark ? "sun" : "soft"}>{item.category}</Tag>
      <time className={cx("text-[15px] font-medium", dark ? "text-white/65" : "text-ink/70")}>{item.date}</time>
    </p>
  );

  return (
    <>
      <PageIntro photo="novosti" photoPosition="50% 55%" title={t("news.heading")} lead={t("news.subtitle")} />
      <PillBar
        label="Rubrike"
        items={cats.map((c) => ({ id: c, label: c }))}
        value={cat}
        onChange={(c) => {
          setCat(c);
          setShown(12);
        }}
      />

      <section className="bg-white py-14 sm:py-20">
        <Wrap>
          {q && (
            <div className="mb-12 flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-6">
              <p className="font-poster text-[clamp(2rem,4vw,3.2rem)] font-extrabold leading-[0.95] text-ink">
                {filtered.length > 0
                  ? `${filtered.length} ${filtered.length === 1 ? "tekst" : filtered.length < 5 ? "teksta" : "tekstova"} za „${query.trim()}“`
                  : `Nema tekstova za „${query.trim()}“`}
              </p>
              <button type="button" onClick={() => setQuery("")} className="ln-static t-link text-ink">
                Prikaži sve vesti
              </button>
            </div>
          )}
          {items.length === 0 && <p className="t-lead-sm text-ink">Trenutno nema objavljenih novosti.</p>}

          {/* Istaknuta vest: noćni panel, slika levo */}
          {featured && (
            <article className="group grid overflow-hidden rounded-[2rem] bg-ink text-white sm:rounded-[2.5rem] lg:grid-cols-12">
              <a href={hrefOf(featured)} onClick={go(hrefOf(featured))} tabIndex={-1} aria-hidden="true" className="px-scope block overflow-hidden lg:col-span-7">
                <div className="px-img h-full" style={{ "--py": "5%", "--ps": 1.1 }}>
                  <NewsImage sizes="(min-width: 1024px) 58vw, 100vw" src={featured.image} theme={featured.theme} alt="" className="aspect-[16/10] h-full w-full transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]" />
                </div>
              </a>
              <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-5 lg:p-12">
                <Meta item={featured} dark />
                <h2 className="font-poster mt-6 text-[clamp(2.4rem,4vw,3.8rem)] font-extrabold leading-[0.98]">
                  <a href={hrefOf(featured)} onClick={go(hrefOf(featured))} className="ln">
                    {tr(featured.title)}
                  </a>
                </h2>
                <p className="t-lead-sm mt-6 text-white/85">{tr(featured.excerpt)}</p>
                <a href={hrefOf(featured)} onClick={go(hrefOf(featured))} className="ln-static t-link mt-8 self-start text-brand">
                  {t("news.readMore")}
                </a>
              </div>
            </article>
          )}

          {/* Ostale vesti */}
          {rest.length > 0 && (
            <div className={cx("grid gap-x-6 gap-y-14 md:grid-cols-2 lg:grid-cols-3", featured && "mt-16")}>
              {rest.map((item, i) => (
                <Reveal as="article" key={item.slug} delay={(i % 3) * 80} className="group">
                  <CircleReveal delay={(i % 3) * 90}>
                    <a href={hrefOf(item)} onClick={go(hrefOf(item))} tabIndex={-1} aria-hidden="true" className="px-scope block overflow-hidden rounded-[1.75rem]">
                      <div className="px-img" style={{ "--py": "5%", "--ps": 1.1 }}>
                        <NewsImage sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 100vw" src={item.image} theme={item.theme} alt="" className="aspect-[4/3] w-full transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]" />
                      </div>
                    </a>
                  </CircleReveal>
                  <div className="mt-5 px-1">
                    <Meta item={item} />
                    <h3 className="font-poster mt-4 text-[clamp(1.6rem,2.1vw,2rem)] font-bold leading-[1.02] text-ink">
                      <a href={hrefOf(item)} onClick={go(hrefOf(item))} className="ln">
                        {tr(item.title)}
                      </a>
                    </h3>
                    <p className="mt-3 text-[16px] leading-relaxed text-ink/75">{tr(item.excerpt)}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          )}

          {others.length > shown && (
            <div className="mt-16 flex justify-center">
              <Btn size="lg" onClick={() => setShown((n) => n + 12)}>
                Prikaži još ({others.length - shown})
              </Btn>
            </div>
          )}
        </Wrap>
      </section>
    </>
  );
}
