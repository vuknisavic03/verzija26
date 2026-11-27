// Pricing.jsx — cenovnik kao veliki tipografski spisak: naziv paketa levo, cena desno.
// Otvoren paket postaje žuti blok sa opisom, šta ga razlikuje, fotografijom i prijavom.
// Ispod spiska: šta je u svakom paketu, a šta se plaća posebno.
import { useState } from "react";
import { CountUp, Reveal } from "../motion";
import { APPLY, Btn, CheckMark, Fold, PlusSun, Tag, Title, Wrap, cx } from "../ui";
import { ParallaxPhoto } from "../parallax";

const PACKAGES = [
  {
    id: "self",
    name: "Self",
    price: "1.875",
    text: "Posao nalaziš sam, mi vodimo papire i vizu.",
    points: ["Posao i smeštaj nalaziš sam, a sponzor mora da ih odobri", "Mi vodimo papire, vizu i pripremu za intervju", "Najpovoljniji od tri paketa"],
    photo: "posao-sladoled",
    position: "50% 40%",
  },
  {
    id: "full",
    name: "Full",
    price: "2.275",
    text: "Posao i smeštaj nalazimo mi.",
    tag: "Najčešći izbor",
    points: ["Biraš među ponudama naših američkih partnera", "Pomažemo oko smeštaja u mestu gde radiš", "Najbolji izbor ako prvi put ideš u Ameriku"],
    photo: "programi",
    position: "50% 45%",
  },
  {
    id: "lifeguard",
    name: "Lifeguard",
    price: "2.075",
    text: "Spasilac na bazenu kod Vašingtona ili Bostona.",
    tag: "−$300 do popune kvote",
    points: ["Do popune kvote $1.775, uz bonus do $500 ako ostaneš do kraja ugovora", "Obuka za spasioca ($150) radi se u Srbiji", "Smeštaj obezbeđuje kompanija"],
    photo: "posao-spasilac",
    position: "45% 72%",
  },
];
const INCLUDED = ["DS-2019 i SEVIS", "Zdravstveno osiguranje", "Priprema za intervju i ambasadu", "Prevod dokumenata", "Orijentacija pred put"];
const EXTRA = ["Viza, $185", "Avio karta", "Smeštaj i hrana u Americi"];

export default function Pricing({ onNavigate }) {
  const [open, setOpen] = useState(1);
  const go = (href) => (e) => onNavigate(e, href);

  return (
    <section className="site relative bg-white py-24 text-ink sm:py-32">
      <Wrap>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <Title text="Koliko košta" size="xxl" className="lg:col-span-7" />
          <Reveal delay={120} className="lg:col-span-5">
            <p className="max-w-md text-lg leading-relaxed text-ink/75 lg:ml-auto lg:pb-3">Paketi se razlikuju po tome ko nalazi posao. Papiri, osiguranje i priprema su u svakom.</p>
          </Reveal>
        </div>

        <ul className="mt-14 border-t-2 border-ink sm:mt-20">
          {PACKAGES.map((p, i) => {
            const on = open === i;
            return (
              <li
                key={p.id}
                data-open={on}
                className={cx(
                  "border-b border-ink/15 transition-colors duration-500 [&:has(+li[data-open=true])]:border-transparent",
                  on && "border-transparent"
                )}
              >
                <div className={cx("rounded-[1.75rem] transition-colors duration-500 sm:rounded-[2.25rem]", on ? "my-2 bg-brand" : "bg-transparent")}>
                  <button
                    type="button"
                    onClick={() => setOpen(on ? -1 : i)}
                    aria-expanded={on}
                    aria-controls={`paket-${p.id}`}
                    className="group flex w-full items-center gap-4 px-4 py-6 text-left sm:gap-8 sm:px-8 sm:py-8 lg:px-10"
                  >
                    <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-5 gap-y-3">
                      <span className="font-poster block text-[clamp(2.7rem,9vw,8.4rem)] font-black leading-[0.82] tracking-[-0.015em] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5">
                        {p.name}
                      </span>
                      {p.tag && (
                        <Tag tone={on ? "ink" : "soft"} className="transition-colors duration-500">
                          {p.tag}
                        </Tag>
                      )}
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-[13px] font-medium text-ink/60 sm:text-[14px]">od</span>
                      <span className="font-poster block text-[clamp(2.1rem,6vw,5.6rem)] font-black leading-[0.9] tracking-[-0.015em] tabular-nums">
                        <CountUp value={p.price} prefix="$" duration={1400} />
                      </span>
                    </span>
                    <PlusSun open={on} className="hidden sm:flex" />
                  </button>

                  <Fold open={on} id={`paket-${p.id}`}>
                    <div className="grid gap-8 px-4 pb-6 sm:px-8 sm:pb-9 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:pb-10">
                      <div className="lg:order-2 lg:col-span-5">
                        <ParallaxPhoto
                          name={p.photo}
                          alt=""
                          sizes="(min-width: 1024px) 34vw, 92vw"
                          position={p.position}
                          py="9%"
                          scale={1.22}
                          zoom={false}
                          caption=""
                          className="aspect-[16/10] rounded-[1.5rem] sm:aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[17rem]"
                        />
                      </div>
                      <div className="flex flex-col lg:order-1 lg:col-span-7">
                        <p className="max-w-[26ch] text-[clamp(1.35rem,2.2vw,1.85rem)] font-semibold leading-snug tracking-[-0.015em]">{p.text}</p>
                        <ul className="mt-6 space-y-3">
                          {p.points.map((x) => (
                            <li key={x} className="flex items-start gap-3 text-[16px] leading-relaxed text-ink/85">
                              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-brand">
                                <CheckMark className="h-3.5 w-3.5" />
                              </span>
                              {x}
                            </li>
                          ))}
                        </ul>
                        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4 lg:mt-auto lg:pt-8">
                          <Btn size="lg" href={APPLY} onClick={go(APPLY)} tabIndex={on ? 0 : -1}>
                            Prijavi se za {p.name}
                          </Btn>
                          <a href="#zarada" tabIndex={on ? 0 : -1} className="ln text-[15px] font-semibold text-ink">
                            Izračunaj zaradu
                          </a>
                        </div>
                      </div>
                    </div>
                  </Fold>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Šta je u ceni, a šta se plaća posebno */}
        <div className="mt-14 grid gap-10 sm:mt-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <h3 className="text-[15px] font-semibold">U svakom paketu</h3>
            <ul className="mt-5 flex flex-wrap gap-2.5">
              {INCLUDED.map((x) => (
                <li key={x} className="flex items-center gap-2.5 rounded-full bg-ink/[0.05] py-2 pl-2 pr-4 text-[15px] font-medium">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-brand">
                    <CheckMark className="h-3.5 w-3.5" />
                  </span>
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5">
            <h3 className="text-[15px] font-semibold">Plaća se posebno</h3>
            <ul className="mt-5 flex flex-wrap gap-2.5">
              {EXTRA.map((x) => (
                <li key={x} className="rounded-full px-4 py-2 text-[15px] font-medium ring-1 ring-inset ring-ink/20">
                  {x}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[15px] leading-relaxed text-ink/70">Program plaćaš na rate, poslednju najkasnije do 1. maja.</p>
          </div>
        </div>
      </Wrap>
    </section>
  );
}
