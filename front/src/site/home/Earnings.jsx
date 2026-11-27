// Earnings.jsx — kalkulator zarade (ista računica kao ranije) u tamnom panelu.
// Rezultat je ogroman broj koji klizi do nove vrednosti; ispod je traka koja deli bruto zaradu.
import { useMemo, useState } from "react";
import { useTween } from "../motion";
import { APPLY, Btn, Title, Wrap, cx } from "../ui";
import { Sunburst } from "../decor";

const CALC_PACKAGES = {
  full: { label: "Full", price: 2275, rate: 14, hours: 40, living: 200 },
  lifeguard: { label: "Lifeguard", price: 2075, extra: 150, rate: 17.5, hours: 50, living: 290 },
  self: { label: "Self", price: 1875, rate: 14, hours: 40, living: 200 },
};
const VISA = 185;
const FLIGHT = 950; // procena: $600–1.000 zavisno od destinacije

const usd = (n) => (n < 0 ? "−" : "") + "$" + Math.abs(Math.round(n)).toLocaleString("de-DE");
const weeksWord = (n) => (n % 10 === 1 && n !== 11 ? "nedelju" : n % 10 >= 2 && n % 10 <= 4 && (n < 12 || n > 14) ? "nedelje" : "nedelja");

function Slider({ label, value, min, max, step, onChange, format, id }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[15px] text-white/65">
          {label}
        </label>
        <output htmlFor={id} className="font-poster text-[2.1rem] font-extrabold leading-none text-white tabular-nums">
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="sun-range mt-2"
        style={{ "--pct": `${pct}%` }}
      />
    </div>
  );
}

export default function Earnings({ onNavigate }) {
  const [pkg, setPkg] = useState("full");
  const [rate, setRate] = useState(CALC_PACKAGES.full.rate);
  const [hours, setHours] = useState(CALC_PACKAGES.full.hours);
  const [weeks, setWeeks] = useState(14);
  const [living, setLiving] = useState(200);

  const pick = (k) => {
    setPkg(k);
    setRate(CALC_PACKAGES[k].rate);
    setHours(CALC_PACKAGES[k].hours);
    setLiving(CALC_PACKAGES[k].living);
  };

  const r = useMemo(() => {
    const regular = rate * Math.min(hours, 40);
    const overtime = rate * 1.5 * Math.max(0, hours - 40);
    const weekly = regular + overtime;
    const gross = weekly * weeks;
    const costs = CALC_PACKAGES[pkg].price + (CALC_PACKAGES[pkg].extra || 0) + VISA + FLIGHT;
    const life = living * weeks;
    const left = gross - costs - life;
    const payback = Math.ceil(costs / Math.max(1, weekly - living));
    return { regular, overtime, weekly, gross, costs, life, left, payback };
  }, [pkg, rate, hours, weeks, living]);

  const shown = useTween(r.left);
  const go = (href) => (e) => onNavigate(e, href);

  // Traka: bruto zarada podeljena na troškove programa, život i ono što ostaje.
  const total = Math.max(r.gross, r.costs + r.life);
  const seg = (v) => `${Math.max(0, (v / total) * 100)}%`;
  const rows = [
    { label: `Redovno, ${Math.min(hours, 40)} h × ${weeks}`, value: usd(r.regular * weeks) },
    ...(r.overtime > 0 ? [{ label: `Prekovremeno, ${hours - 40} h × ${weeks}`, value: usd(r.overtime * weeks) }] : []),
    { label: "Program, viza i karta", value: usd(-r.costs), dot: "bg-white/35" },
    { label: "Smeštaj i hrana", value: usd(-r.life), dot: "bg-white/15" },
  ];

  return (
    <section id="zarada" className="site scroll-mt-24 bg-white px-2 pb-2 sm:px-4 sm:pb-4">
      <div className="grain relative isolate overflow-hidden rounded-[2.5rem] bg-ink py-20 text-white sm:rounded-[3.5rem] sm:py-28">
        <Wrap>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <Title text={["Koliko ti ostaje", "posle leta"]} size="xl" className="lg:col-span-7" />
            <p className="max-w-lg text-[17px] leading-relaxed text-white/65 lg:col-span-5">
              Pomeri klizače i vidi računicu za celu sezonu. Satnice su od 10 do 20 dolara, a svaki sat preko četrdesetog u nedelji plaća se 50% više.
            </p>
          </div>

          <div className="mt-16 grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="text-[15px] text-white/65" id="calc-pkg">
                Paket
              </p>
              <div className="mt-3 grid grid-cols-3 gap-1 rounded-[18px] bg-white/[0.07] p-1.5" role="group" aria-labelledby="calc-pkg">
                {Object.entries(CALC_PACKAGES).map(([k, p]) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={pkg === k}
                    onClick={() => pick(k)}
                    className={cx(
                      "h-12 rounded-[13px] text-[15px] font-semibold transition-colors duration-300",
                      pkg === k ? "bg-brand text-ink" : "text-white/75 hover:bg-white/[0.08] hover:text-white"
                    )}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="mt-10 space-y-7">
                <Slider id="calc-rate" label="Satnica" value={rate} min={10} max={20} step={0.5} onChange={setRate} format={(v) => `$${v.toFixed(2).replace(".", ",")}`} />
                <Slider id="calc-hours" label="Sati nedeljno" value={hours} min={30} max={56} step={1} onChange={setHours} format={(v) => `${v} h`} />
                <Slider id="calc-weeks" label="Nedelja rada" value={weeks} min={8} max={17} step={1} onChange={setWeeks} format={(v) => `${v}`} />
                <Slider id="calc-living" label="Smeštaj i hrana, nedeljno" value={living} min={100} max={350} step={10} onChange={setLiving} format={usd} />
              </div>
            </div>

            <div className="relative isolate lg:col-span-7">
              <div className="px-scope absolute -left-24 -top-36 -z-10 h-[30rem] w-[30rem] sm:-left-10" aria-hidden="true">
                <div className="px-spin h-full w-full" style={{ "--pr": "70deg" }}>
                  <Sunburst className="h-full w-full text-brand/[0.08]" />
                </div>
              </div>
              <p className="text-[17px] text-white/70">Ostaje ti</p>
              <p
                className={cx(
                  "font-poster mt-6 text-[clamp(5.5rem,17vw,14rem)] font-black leading-[0.9] tracking-[-0.02em] tabular-nums",
                  r.left < 0 ? "text-white/60" : "text-brand"
                )}
                aria-live="polite"
              >
                {usd(shown)}
              </p>
              <p className="mt-6 text-lg text-white/85">
                Troškove programa vraćaš za oko <strong className="font-semibold text-white">{r.payback} {weeksWord(r.payback)}</strong> rada.
              </p>

              {/* Traka raspodele */}
              <div className="mt-10 flex h-4 overflow-hidden rounded-full bg-white/[0.06]" aria-hidden="true">
                <span className="h-full bg-white/35 transition-[width] duration-500 ease-out" style={{ width: seg(r.costs) }} />
                <span className="h-full bg-white/15 transition-[width] duration-500 ease-out" style={{ width: seg(r.life) }} />
                <span className="h-full rounded-r-full bg-brand transition-[width] duration-500 ease-out" style={{ width: seg(Math.max(0, r.left)) }} />
              </div>

              <dl className="mt-8 divide-y divide-white/10 border-y border-white/10">
                {rows.map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-4 py-3.5">
                    <dt className="flex items-center gap-3 text-[15px] text-white/70">
                      <span className={cx("h-2.5 w-2.5 rounded-full", row.dot || "bg-transparent ring-1 ring-white/40")} aria-hidden="true" />
                      {row.label}
                    </dt>
                    <dd className="font-poster text-2xl font-bold tabular-nums">{row.value}</dd>
                  </div>
                ))}
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <dt className="flex items-center gap-3 text-[15px] font-semibold text-white">
                    <span className="h-2.5 w-2.5 rounded-full bg-brand" aria-hidden="true" />
                    Ostaje ti
                  </dt>
                  <dd className="font-poster text-2xl font-bold tabular-nums text-brand">{usd(r.left)}</dd>
                </div>
              </dl>

              <p className="mt-6 max-w-xl text-[14px] leading-relaxed text-white/60">
                Procena pre poreza, bez napojnica i drugog posla. Karta je računata kao {usd(FLIGHT)}
                {pkg === "lifeguard" ? ", a uključena je i obuka od $150" : ""}. Broj sati nije garantovan, poslodavac navodi prosek.
              </p>
              <Btn variant="sun" size="lg" href={APPLY} onClick={go(APPLY)} className="mt-8">
                Hoću ovakvo leto
              </Btn>
            </div>
          </div>
        </Wrap>
      </div>
    </section>
  );
}
