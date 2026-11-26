// Objections.jsx — „Šta te koči?" na žutoj podlozi.
// Desktop: levo pitanja, desno odgovor koji se smenjuje. Telefon: harmonika.
import { useState } from "react";
import { Reveal } from "../motion";
import { Fold, PlusSun, Title, Wrap, cx } from "../ui";
import { DriftingClouds } from "../decor";

const OBJECTIONS = [
  { q: "Nemam novca unapred", a: "Program se plaća na rate. Uz „Platiš kad zaradiš“ veći deo plaćaš po povratku, a uz opciju „20% do vize“ ostatak tek kad dobiješ vizu." },
  { q: "Plašim se da neću dobiti vizu", a: "Pripremamo te za razgovor u ambasadi. Ako ispunjavaš uslove, a viza bude odbijena, vraćamo sav novac za program." },
  { q: "Nikad nisam radio", a: "Poslovi su sezonski i ne traže iskustvo: kasa, sala, recepcija, kuhinja, zabavni parkovi, bazeni. Uči se na poslu." },
  { q: "Engleski mi nije savršen", a: "Ne mora da bude. Pre intervjua sa poslodavcem i ambasade prolaziš pripremu, a svaki radni dan tamo je nova vežba." },
  { q: "Ne znam gde ću da živim", a: "U Full i Lifeguard paketu biramo poslove uz koje poslodavac nudi smeštaj. Cena je najčešće od 50 do 200 dolara nedeljno." },
  { q: "Šta ako tamo nešto krene po zlu", a: "Zdravstveno osiguranje je u ceni. Sponzor i mi smo dostupni celo leto i pomažemo ako treba promeniti posao ili smeštaj." },
];

export default function Objections() {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(0);

  return (
    <section className="site relative isolate overflow-hidden bg-brand py-24 text-ink sm:py-32">
      <DriftingClouds
        className="-z-10 text-white/80"
        items={[
          [6, 260, 80, 0],
          [36, 180, 95, 40],
          [62, 340, 120, 75],
          [84, 220, 88, 20],
        ]}
      />
      <Wrap>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <Title text="Šta te koči?" size="xxl" className="lg:col-span-8" />
          <Reveal delay={120} className="lg:col-span-4">
            <p className="max-w-sm text-lg leading-relaxed text-ink/75">Šest razloga zbog kojih studenti odlažu prijavu, i šta za svaki postoji.</p>
          </Reveal>
        </div>

        {/* Desktop */}
        <div className="mt-16 hidden gap-16 lg:grid lg:grid-cols-12">
          <ul className="lg:col-span-6" role="tablist" aria-label="Šta te koči" aria-orientation="vertical">
            {OBJECTIONS.map((o, i) => (
              <li key={o.q}>
                <button
                  type="button"
                  role="tab"
                  id={`obj-tab-${i}`}
                  aria-selected={active === i}
                  aria-controls="obj-panel"
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  className={cx(
                    "group flex w-full items-center gap-5 border-b-2 border-ink/15 py-5 text-left transition-colors duration-300",
                    active === i ? "text-ink" : "text-ink/60 hover:text-ink/85"
                  )}
                >
                  <span className={cx("h-4 w-4 shrink-0 rounded-full bg-ink transition-transform duration-500", active === i ? "scale-100" : "scale-0")} aria-hidden="true" />
                  <span className={cx("font-poster text-[2.6rem] font-extrabold leading-[0.95] transition-transform duration-500", active === i ? "translate-x-0" : "-translate-x-9")}>
                    „{o.q}“
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="lg:col-span-6">
            <div id="obj-panel" role="tabpanel" aria-labelledby={`obj-tab-${active}`} className="sticky top-32 rounded-[2.5rem] bg-ink p-12 text-white">
              <p key={active} className="animate-[quiz-in_.6s_cubic-bezier(0.16,1,0.3,1)_both] text-[clamp(1.5rem,2.2vw,2.1rem)] font-medium leading-[1.35]">
                {OBJECTIONS[active].a}
              </p>
              <p className="mt-10 flex gap-1.5" aria-hidden="true">
                {OBJECTIONS.map((o, i) => (
                  <span key={o.q} className={cx("h-1.5 rounded-full transition-all duration-500", i === active ? "w-10 bg-brand" : "w-1.5 bg-white/25")} />
                ))}
              </p>
            </div>
          </div>
        </div>

        {/* Telefon */}
        <ul className="mt-12 border-t-2 border-ink/15 lg:hidden">
          {OBJECTIONS.map((o, i) => (
            <li key={o.q} className="border-b-2 border-ink/15">
              <button
                type="button"
                aria-expanded={open === i}
                aria-controls={`obj-a-${i}`}
                onClick={() => setOpen(open === i ? -1 : i)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left"
              >
                <span className="font-poster text-[2rem] font-extrabold leading-[0.95]">„{o.q}“</span>
                <PlusSun open={open === i} onSun />
              </button>
              <Fold open={open === i} id={`obj-a-${i}`}>
                <p className="pb-6 text-[17px] leading-relaxed text-ink/80">{o.a}</p>
              </Fold>
            </li>
          ))}
        </ul>
      </Wrap>
    </section>
  );
}
