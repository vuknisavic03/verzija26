// Pricing.jsx — tri paketa kao visoki stubovi na noćnoj podlozi; najčešći izbor je sunce.
import { Reveal } from "../motion";
import { APPLY, Btn, CheckMark, Tag, Title, Wrap, cx } from "../ui";

const PACKAGES = [
  { name: "Self", price: "$1.875", text: "Posao nalaziš sam, mi vodimo papire i vizu." },
  { name: "Full", price: "$2.275", text: "Posao i smeštaj nalazimo mi.", featured: true },
  { name: "Lifeguard", price: "$2.075", text: "Spasilac na bazenu kod Vašingtona ili Bostona.", note: "Sada −$300" },
];
const INCLUDED = ["DS-2019 i SEVIS", "Osiguranje", "Priprema za ambasadu", "Prevod dokumenata"];

export default function Pricing({ onNavigate }) {
  const go = (href) => (e) => onNavigate(e, href);
  return (
    <section className="site relative bg-ink pb-24 pt-10 text-white sm:pb-32 sm:pt-16">
      <Wrap>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <Title text="Koliko košta" size="xxl" className="lg:col-span-7" />
          <Reveal delay={120} className="lg:col-span-5">
            <p className="max-w-md text-lg leading-relaxed text-white/65">Viza ($185) i avio karta plaćaju se posebno. Program se plaća na rate.</p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-3 md:items-end">
          {PACKAGES.map((p, i) => (
            <Reveal key={p.name} delay={i * 110} className="h-full">
              <div
                className={cx(
                  "group flex h-full flex-col rounded-[2.25rem] p-7 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-2 sm:p-9",
                  p.featured ? "bg-brand text-ink md:min-h-[34rem]" : "bg-white/[0.06] text-white ring-1 ring-inset ring-white/12 md:min-h-[30rem]"
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-poster text-[2.4rem] font-extrabold leading-none">{p.name}</h3>
                  {p.featured && <Tag tone="ink">Najčešći izbor</Tag>}
                  {p.note && <Tag tone="sun">{p.note}</Tag>}
                </div>
                <p className="mt-auto pt-16">
                  <span className={cx("block text-[15px]", p.featured ? "text-ink/60" : "text-white/50")}>od</span>
                  <span className="font-poster mt-3 block text-[clamp(4.6rem,8vw,7.4rem)] font-black leading-[0.82] tracking-[-0.02em]">{p.price}</span>
                </p>
                <p className={cx("mt-5 min-h-[3.2em] text-[16px] leading-relaxed", p.featured ? "text-ink/75" : "text-white/65")}>{p.text}</p>
                <Btn variant={p.featured ? "ink" : "sun"} block href={APPLY} onClick={go(APPLY)} className="mt-8">
                  Prijavi se
                </Btn>
              </div>
            </Reveal>
          ))}
        </div>

        <ul className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3 text-[16px] text-white/75">
          <li className="font-semibold text-white">U svakom paketu:</li>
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
