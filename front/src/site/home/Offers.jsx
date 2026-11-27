// Offers.jsx — tri aktuelne pogodnosti kao paneli koji se šire (desktop); na telefonu jedna ispod druge.
import { useState } from "react";
import { Reveal } from "../motion";
import { TLink, Tag, Title, Wrap, cx } from "../ui";

const OFFERS = [
  {
    tag: "Ograničen broj mesta",
    title: "Platiš kad zaradiš",
    text: "Pre polaska plaćaš manji deo programa, a veći deo po povratku, od onoga što zaradiš.",
    href: "/novosti/platis-kad-zaradis-kako-funkcionise",
    img: "/news/platis-kad-zaradis.jpg",
  },
  {
    tag: "Do popune kvote",
    title: "Lifeguard za $300 manje",
    text: "Spasilački paket za $1.775 umesto $2.075, uz bonus do $500 ako ostaneš do kraja ugovora.",
    href: "/novosti/lifeguard-2027-satnice-lokacije-smestaj",
    img: "/news/lifeguard-satnice.jpg",
  },
  {
    tag: "Garancija",
    title: "Novac nazad",
    text: "Ako ispunjavaš uslove iz ugovora, a ambasada odbije vizu, vraćamo sav uplaćeni novac za program.",
    href: "/novosti/novac-nazad-ako-viza-ne-bude-odobrena",
    img: "/news/novac-nazad.jpg",
  },
];

export default function Offers({ onNavigate }) {
  const [active, setActive] = useState(0);
  const go = (href) => (e) => onNavigate(e, href);

  return (
    <section className="site bg-white pb-24 sm:pb-32">
      <Wrap>
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
          <div className="max-w-3xl">
            <Title text="Aktuelno za sezonu 2027" size="xl" className="text-ink" />
            <Reveal delay={120}>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/70">Koristiš jednu pogodnost po prijavi, a izbor možeš da promeniš do konačnog obračuna.</p>
            </Reveal>
          </div>
          <TLink href="/akcije" onClick={go("/akcije")} className="ln-static text-[17px] text-ink">
            Svi popusti
          </TLink>
        </div>

        <ul className="mt-14 flex flex-col gap-3 lg:h-[min(36rem,calc(100svh-7rem))] lg:min-h-[30rem] lg:flex-row">
          {OFFERS.map((o, i) => {
            const on = active === i;
            return (
              <li
                key={o.title}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className={cx(
                  "group relative isolate min-h-[26rem] overflow-hidden rounded-[2rem] bg-ink text-white transition-[flex-grow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] lg:min-h-0 lg:basis-0",
                  on ? "lg:grow-[2.4]" : "lg:grow"
                )}
              >
                <div className="px-scope absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
                  <div className="px-img absolute inset-0" style={{ "--py": "6%", "--ps": 1.14 }}>
                    <img
                      src={o.img}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className={cx("h-full w-full object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)]", on ? "scale-100" : "scale-110")}
                    />
                  </div>
                </div>
                <span
                  className={cx(
                    "absolute inset-0 -z-10 transition-colors duration-700",
                    i === 0 ? (on ? "bg-brand/88" : "bg-brand/95") : on ? "bg-ink/62" : "bg-ink/80"
                  )}
                  aria-hidden="true"
                />
                <a href={o.href} onClick={go(o.href)} className={cx("relative flex h-full flex-col justify-between p-7 sm:p-9", i === 0 && "text-ink")}>
                  <Tag tone={i === 0 ? "ink" : "sun"} className={cx("self-start transition-opacity duration-500", !on && "lg:opacity-0")}>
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
                    <h3 className="font-poster text-[clamp(2.6rem,4.4vw,4.4rem)] font-extrabold leading-[0.95]">{o.title}</h3>
                    <div className={cx("transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]", on ? "lg:translate-y-0 lg:opacity-100" : "lg:translate-y-6 lg:opacity-0")}>
                      <p className={cx("mt-5 max-w-md text-[16px] leading-relaxed", i === 0 ? "text-ink/80" : "text-white/80")}>{o.text}</p>
                      <span className="ln-static mt-6 inline-block text-[15px] font-semibold">Kako funkcioniše</span>
                    </div>
                  </div>
                </a>
              </li>
            );
          })}
        </ul>
      </Wrap>
    </section>
  );
}
