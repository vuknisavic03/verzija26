// Pricing.jsx — „Koliko košta" na početnoj: samo Full paket, kao jedan žuti blok — naziv i cena
// krupno, šta dobijaš, fotografija sa paralaksom i prijava. Ostali paketi su na strani programa.
// Ispod bloka: šta je u ceni, a šta se plaća posebno.
import { CountUp, Reveal } from "../motion";
import { APPLY, Btn, CheckMark, TLink, Tag, Title, Wrap } from "../ui";
import { ParallaxPhoto } from "../parallax";

const FULL = {
  name: "Full",
  price: "2.275",
  text: "Posao i smeštaj nalazimo mi.",
  points: ["Biraš među ponudama naših američkih partnera", "Pomažemo oko smeštaja u mestu gde radiš", "Najbolji izbor ako prvi put ideš u Ameriku"],
};
const INCLUDED = ["DS-2019 i SEVIS", "Zdravstveno osiguranje", "Priprema za intervju i ambasadu", "Prevod dokumenata", "Orijentacija pred put"];
const EXTRA = ["Viza, $185", "Avio karta", "Smeštaj i hrana u Americi"];

export default function Pricing({ onNavigate }) {
  const go = (href) => (e) => onNavigate(e, href);

  return (
    <section className="site relative bg-white py-24 text-ink sm:py-32">
      <Wrap>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <Title text="Koliko košta" size="xxl" className="lg:col-span-7" />
          <Reveal delay={120} className="lg:col-span-5">
            <p className="t-lead max-w-[30rem] text-ink lg:ml-auto lg:pb-3">Program plaćaš na rate, poslednju najkasnije do 1. maja. Viza i avio karta plaćaju se posebno.</p>
          </Reveal>
        </div>

        <div className="mt-14 overflow-hidden rounded-[2rem] bg-brand sm:mt-20 sm:rounded-[2.75rem]">
          <div className="grid lg:grid-cols-12">
            <div className="flex flex-col px-6 pb-8 pt-8 sm:px-10 sm:pb-10 sm:pt-10 lg:col-span-7 lg:px-12 lg:pb-12 lg:pt-12">
              <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                  <h3 className="font-poster text-[clamp(3.6rem,10vw,8.4rem)] font-black leading-[0.82] tracking-[-0.015em]">{FULL.name}</h3>
                  <Tag tone="ink">Najčešći izbor</Tag>
                </div>
                <p className="sm:text-right">
                  <span className="t-label block text-ink/70">od</span>
                  <span className="font-poster block text-[clamp(3rem,7.4vw,6.4rem)] font-black leading-[0.9] tracking-[-0.015em] tabular-nums">
                    <CountUp value={FULL.price} prefix="$" duration={1400} />
                  </span>
                </p>
              </div>
              <p className="t-lead mt-8 max-w-[24ch] text-ink">{FULL.text}</p>
              <ul className="mt-6 space-y-3.5">
                {FULL.points.map((x) => (
                  <li key={x} className="t-body flex items-start gap-3.5 text-ink">
                    <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-brand">
                      <CheckMark className="h-4 w-4" />
                    </span>
                    {x}
                  </li>
                ))}
              </ul>
              <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4 lg:mt-auto lg:pt-10">
                <Btn size="lg" href={APPLY} onClick={go(APPLY)}>
                  Prijavi se za Full
                </Btn>
                <a href="#zarada" className="ln t-link text-ink">
                  Izračunaj zaradu
                </a>
              </div>
            </div>
            <div className="px-3 pb-3 sm:px-4 sm:pb-4 lg:col-span-5 lg:py-4 lg:pl-0 lg:pr-4">
              <ParallaxPhoto
                name="programi"
                alt=""
                sizes="(min-width: 1024px) 38vw, 94vw"
                position="50% 45%"
                py="9%"
                scale={1.22}
                zoom={false}
                caption=""
                className="aspect-[4/3] rounded-[1.5rem] sm:aspect-[16/9] sm:rounded-[2rem] lg:aspect-auto lg:h-full lg:min-h-[26rem]"
              />
            </div>
          </div>
        </div>

        {/* Šta je u ceni, a šta se plaća posebno */}
        <div className="mt-12 grid gap-10 sm:mt-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <h3 className="t-label">U ceni</h3>
            <ul className="mt-5 flex flex-wrap gap-2.5">
              {INCLUDED.map((x) => (
                <li key={x} className="flex items-center gap-2.5 rounded-full bg-ink/[0.05] py-2 pl-2 pr-4 text-[16px] font-medium">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-brand">
                    <CheckMark className="h-3.5 w-3.5" />
                  </span>
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5">
            <h3 className="t-label">Plaća se posebno</h3>
            <ul className="mt-5 flex flex-wrap gap-2.5">
              {EXTRA.map((x) => (
                <li key={x} className="rounded-full px-4 py-2 text-[16px] font-medium ring-1 ring-inset ring-ink/20">
                  {x}
                </li>
              ))}
            </ul>
            <TLink href="/programi" onClick={go("/programi")} className="ln-static t-link mt-7 inline-block text-ink">
              Svi paketi i cene
            </TLink>
          </div>
        </div>
      </Wrap>
    </section>
  );
}
