// Pricing.jsx — tri paketa kao visoki stubovi na noćnoj podlozi; najčešći izbor je sunce sa zracima.
// Cene odbrojavaju kad uđu u ekran, stubovi se blago naginju za mišem.
import { useRef } from "react";
import { CountUp, Reveal, useTilt } from "../motion";
import { Sunburst } from "../decor";
import { APPLY, Btn, CheckMark, Tag, Title, Wrap, cx } from "../ui";
import { Drift } from "../parallax";

const PACKAGES = [
  { name: "Self", price: "1.875", text: "Posao nalaziš sam, mi vodimo papire i vizu." },
  { name: "Full", price: "2.275", text: "Posao i smeštaj nalazimo mi.", featured: true },
  { name: "Lifeguard", price: "2.075", text: "Spasilac na bazenu kod Vašingtona ili Bostona.", note: "Sada −$300" },
];
const INCLUDED = ["DS-2019 i SEVIS", "Osiguranje", "Priprema za ambasadu", "Prevod dokumenata"];

function Column({ p, onApply }) {
  const ref = useRef(null);
  useTilt(ref, 6);
  return (
    <div
      ref={ref}
      className={cx(
        "group/col relative isolate flex h-full flex-col overflow-hidden rounded-[2.25rem] p-7 transition-transform duration-300 ease-out will-change-transform sm:p-9",
        p.featured ? "bg-brand text-ink md:min-h-[34rem]" : "bg-ink text-white md:min-h-[30rem]"
      )}
    >
      {p.featured && <Sunburst className="absolute -right-40 top-10 -z-10 h-[34rem] w-[34rem] text-ink/[0.07]" />}
      {/* Odsjaj koji prati miš */}
      <span
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover/col:opacity-100"
        style={{ background: `radial-gradient(400px circle at var(--mx,50%) var(--my,0%), ${p.featured ? "rgb(255 255 255 / .35)" : "rgb(253 213 3 / .12)"}, transparent 60%)` }}
        aria-hidden="true"
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-poster text-[2.4rem] font-extrabold leading-none md:text-[2rem] lg:text-[2.4rem]">{p.name}</h3>
        {p.featured && <Tag tone="ink">Najčešći izbor</Tag>}
        {p.note && <Tag tone="sun">{p.note}</Tag>}
      </div>
      <p className="mt-auto pt-16">
        <span className={cx("block text-[15px] font-medium", p.featured ? "text-ink/65" : "text-white/60")}>od</span>
        <span className="font-poster mt-3 block text-[clamp(4.6rem,8vw,7.4rem)] font-black leading-[0.92] tracking-[-0.02em] tabular-nums">
          <CountUp value={p.price} prefix="$" duration={1400} />
        </span>
      </p>
      <p className={cx("mt-5 min-h-[3.2em] text-[16px] leading-relaxed", p.featured ? "text-ink/75" : "text-white/70")}>{p.text}</p>
      <Btn variant={p.featured ? "ink" : "sun"} block href={APPLY} onClick={onApply} className="mt-8">
        Prijavi se
      </Btn>
    </div>
  );
}

export default function Pricing({ onNavigate }) {
  const go = (href) => (e) => onNavigate(e, href);
  return (
    <section className="site relative bg-white py-24 text-ink sm:py-32">
      <Wrap>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <Title text="Koliko košta" size="xxl" className="lg:col-span-7" />
          <Reveal delay={120} className="lg:col-span-5">
            <p className="max-w-md text-lg leading-relaxed text-ink/75">Viza ($185) i avio karta plaćaju se posebno. Program se plaća na rate.</p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-3 md:items-end">
          {PACKAGES.map((p, i) => (
            <Reveal key={p.name} delay={i * 110} className="h-full">
              {/* najčešći izbor „lebdi" malo ispred ostalih dok skroluješ (samo kad su stubovi jedan pored drugog) */}
              <Drift py={null} className="h-full" innerClassName={cx("h-full", p.featured ? "[--py:0px] md:[--py:-26px]" : "[--py:0px] md:[--py:10px]")}>
                <Column p={p} onApply={go(APPLY)} />
              </Drift>
            </Reveal>
          ))}
        </div>

        <ul className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3 text-[16px] text-ink/80">
          <li className="font-semibold text-ink">U svakom paketu:</li>
          {INCLUDED.map((x) => (
            <li key={x} className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-ink">
                <CheckMark className="h-3.5 w-3.5" />
              </span>
              {x}
            </li>
          ))}
        </ul>
      </Wrap>
    </section>
  );
}
