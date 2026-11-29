// Offers.jsx — tri aktuelne pogodnosti, fotografije sa tamnim prelazom. Desktop: paneli koji se šire na hover.
// Telefon: fotografske kartice koje se pri skrolu slažu jedna preko druge — prethodna se blago
// smanji i zatamni dok je sledeća prekriva.
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../motion";
import { newsPhoto } from "../../data/newsPhotos";
import { Photo } from "../parallax";
import { SectionHead, TLink, Tag, Wrap, cx } from "../ui";

const OFFERS = [
  {
    tag: "Ograničen broj mesta",
    title: "Platiš kad zaradiš",
    text: "Manji deo plaćaš pre polaska, a veći po povratku, od onoga što zaradiš.",
    href: "/novosti/platis-kad-zaradis-kako-funkcionise",
    img: "/news/platis-kad-zaradis.jpg",
  },
  {
    tag: "Do popune kvote",
    title: "Lifeguard za $300 manje",
    text: "Spasilački paket za $1.775 umesto $2.075, uz bonus do $500 ako ostaneš do kraja.",
    href: "/novosti/lifeguard-2027-satnice-lokacije-smestaj",
    photo: "posao-spasilac",
    position: "50% 28%",
  },
  {
    tag: "Garancija",
    title: "Novac nazad",
    text: "Ako ambasada odbije vizu, vraćamo sav novac uplaćen za program. Uslovi su u ugovoru.",
    href: "/novosti/novac-nazad-ako-viza-ne-bude-odobrena",
    img: "/news/novac-nazad.jpg",
  },
];

/** Telefon: kartica koju prekriva sledeća se smanjuje i tamni (računa se iz položaja sledeće kartice). */
function useStack(list, enabled) {
  useEffect(() => {
    if (!enabled || !list.current) return;
    const mq = window.matchMedia("(min-width: 1024px)");
    let raf = 0;
    let tops = [];
    const measure = () => {
      tops = [...list.current.children].map((li) => parseFloat(getComputedStyle(li).top) || 0);
    };
    const update = () => {
      raf = 0;
      const items = [...(list.current?.children || [])];
      items.forEach((li, i) => {
        const card = li.firstElementChild;
        if (!card) return;
        const next = items[i + 1];
        if (mq.matches || !next) {
          card.style.transform = "";
          card.style.setProperty("--shade", "0");
          return;
        }
        const h = li.offsetHeight || 1;
        const k = Math.min(1, Math.max(0, 1 - (next.getBoundingClientRect().top - (tops[i + 1] || 0)) / h));
        card.style.transform = k > 0 ? `scale(${(1 - 0.08 * k).toFixed(4)})` : "";
        card.style.setProperty("--shade", (0.6 * k).toFixed(3));
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    measure();
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    mq.addEventListener?.("change", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      mq.removeEventListener?.("change", onResize);
    };
  }, [enabled, list]);
}

export default function Offers({ onNavigate }) {
  const [active, setActive] = useState(0);
  const go = (href) => (e) => onNavigate(e, href);
  const reduced = useReducedMotion();
  const list = useRef(null);
  useStack(list, !reduced);

  return (
    <section className="site bg-white pb-24 sm:pb-32">
      <Wrap>
        <SectionHead
          title={["Aktuelno za", "sezonu 2027"]}
          link={
            <TLink href="/akcije" onClick={go("/akcije")} className="ln-static t-link text-ink">
              Svi popusti
            </TLink>
          }
        />

        <ul ref={list} className="mt-12 flex flex-col gap-4 sm:mt-16 lg:h-[min(36rem,calc(100svh-7rem))] lg:min-h-[30rem] lg:flex-row lg:gap-3">
          {OFFERS.map((o, i) => {
            const on = active === i;
            return (
              <li
                key={o.title}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                style={{ "--i": i }}
                className={cx(
                  "sticky top-[calc(6rem+var(--i)*1rem)] h-[min(32rem,76svh)] transition-[flex-grow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:h-[34rem] lg:static lg:h-auto lg:basis-0",
                  on ? "lg:grow-[2.4]" : "lg:grow"
                )}
              >
                <div className="group relative isolate h-full origin-top overflow-hidden rounded-[2rem] bg-ink sm:rounded-[2.5rem] text-white shadow-[0_-18px_40px_-28px_rgb(35_31_32/0.55)] will-change-transform lg:shadow-none lg:will-change-auto">
                  <div className="px-scope absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
                    <div className="px-img absolute inset-0" style={{ "--py": "8%", "--ps": 1.18 }}>
                      <div className={cx("h-full w-full transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)]", on ? "lg:scale-100" : "lg:scale-110")}>
                        {o.photo ? (
                          <Photo name={o.photo} alt="" sizes="(min-width: 1024px) 50vw, 92vw" className="h-full w-full object-cover" style={{ objectPosition: o.position }} />
                        ) : (
                          <img src={newsPhoto(o.img)?.src || o.img} srcSet={newsPhoto(o.img)?.srcSet} sizes="(min-width: 1024px) 50vw, 100vw" alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                        )}
                      </div>
                    </div>
                  </div>
                  {/* tamni prelaz odozdo (tekst je na dnu); sklopljen panel na desktopu je tamniji */}
                  <span className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/50 to-ink/5" aria-hidden="true" />
                  <span className={cx("absolute inset-0 -z-10 hidden bg-ink transition-opacity duration-700 lg:block", on ? "opacity-0" : "opacity-60")} aria-hidden="true" />
                  {/* zatamnjenje dok je kartica prekrivena sledećom (telefon) */}
                  <span className="pointer-events-none absolute inset-0 z-10 bg-ink opacity-[var(--shade,0)] lg:hidden" aria-hidden="true" />
                  <a href={o.href} onClick={go(o.href)} className="relative flex h-full flex-col justify-between p-7 sm:p-9">
                    <Tag tone="sun" className={cx("self-start transition-opacity duration-500", !on && "lg:opacity-0")}>
                      {o.tag}
                    </Tag>
                    {/* Sklopljen panel (desktop): naslov uspravno, čita se odozdo nagore */}
                    <span
                      aria-hidden="true"
                      className={cx(
                        "font-poster pointer-events-none absolute bottom-9 left-8 hidden rotate-180 whitespace-nowrap text-[2.2rem] font-extrabold leading-none transition-[opacity,transform] duration-500 [writing-mode:vertical-rl] lg:block",
                        on ? "translate-y-4 opacity-0" : "translate-y-0 opacity-100 delay-200"
                      )}
                    >
                      {o.title}
                    </span>
                    <div className={cx("transition-opacity duration-500", on ? "lg:opacity-100 lg:delay-200" : "lg:opacity-0")}>
                      <h3 className="font-poster text-[clamp(2.7rem,4.4vw,4.4rem)] font-extrabold leading-[0.95]">{o.title}</h3>
                      <div className={cx("transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]", on ? "lg:translate-y-0 lg:opacity-100" : "lg:translate-y-6 lg:opacity-0")}>
                        <p className="t-lead-sm mt-4 max-w-[26rem] text-white sm:mt-5">{o.text}</p>
                        <span className="ln-static t-link mt-6 inline-block">Kako funkcioniše</span>
                      </div>
                    </div>
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      </Wrap>
    </section>
  );
}
