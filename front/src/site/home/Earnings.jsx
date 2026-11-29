// Earnings.jsx — kalkulator zarade (ista računica kao ranije). Levo su paket i klizači, desno je
// „obračun" na papiru: stavke sa tačkastim linijama, ogroman iznos koji ti ostaje i traka nedelja
// (koliko nedelja vraćaš troškove, a koliko radiš za sebe). Na telefonu iznos prati klizače.
import { useMemo, useState } from "react";
import { useTween } from "../motion";
import { APPLY, Btn, SectionHead, Wrap, cx } from "../ui";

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
        <label htmlFor={id} className="t-label text-white/80">
          {label}
        </label>
        <output htmlFor={id} className="font-poster text-[2.2rem] font-extrabold leading-none text-white tabular-nums">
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
        className="calc-range mt-2"
        style={{ "--pct": `${pct}%` }}
      />
      <div className="flex justify-between text-[12px] font-medium text-white/40 tabular-nums" aria-hidden="true">
        <span>{format(min)}</span>
        <span>{format(max)}</span>
      </div>
    </div>
  );
}

/** Stavka obračuna: naziv, tačkasta linija, iznos. */
function Line({ label, value, strong = false }) {
  return (
    <div className="flex items-baseline gap-3 py-2">
      <dt className={cx("shrink-0 text-[16px] sm:text-[17px]", strong ? "font-semibold text-ink" : "text-ink/75")}>{label}</dt>
      <span className="min-w-6 flex-1 -translate-y-1 border-b-2 border-dotted border-ink/20" aria-hidden="true" />
      <dd className="font-poster shrink-0 text-[1.6rem] font-bold leading-none tabular-nums text-ink">{value}</dd>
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
  const negative = r.left < 0;
  const own = Math.max(0, weeks - r.payback);

  return (
    <section id="zarada" className="site scroll-mt-24 bg-white px-2 pb-2 sm:px-4 sm:pb-4">
      <div className="grain relative isolate rounded-[2.5rem] bg-ink py-20 text-white sm:rounded-[3.5rem] sm:py-28">
        <Wrap>
          <SectionHead
            tone="dark"
            title={["Koliko ti ostaje", "posle leta"]}
            lead="Pomeri klizače i vidi računicu za celu sezonu. Satnice su od 10 do 20 dolara, a svaki sat preko četrdesetog u nedelji plaća se 50% više."
          />

          {/* Telefon: ulazi, obračun, napomena. Desktop: ulazi i napomena levo (napomena na dnu), obračun desno. */}
          <div className="mt-14 grid gap-12 sm:mt-16 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-10">
            {/* Ulazi: paket i klizači */}
            <div className="lg:col-span-6 lg:row-start-1">
              {/* telefon: iznos ostaje na vrhu dok pomeraš klizače */}
              <div className="under-header sticky z-20 -mx-1 pb-4 pt-3 lg:hidden" aria-hidden="true">
                <div className="flex items-center justify-between gap-4 rounded-[18px] bg-white px-5 py-3.5 text-ink shadow-[0_18px_40px_-18px_rgb(0_0_0/0.7)]">
                  <span className="t-label text-ink/70">Ostaje ti</span>
                  <span className={cx("font-poster text-[2.1rem] font-black leading-none tabular-nums", negative && "text-ink/45")}>{usd(shown)}</span>
                </div>
              </div>

              <p className="t-label text-white/80" id="calc-pkg">
                Paket
              </p>
              <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-[18px] bg-white/[0.07] p-1.5" role="group" aria-labelledby="calc-pkg">
                {Object.entries(CALC_PACKAGES).map(([k, p]) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={pkg === k}
                    onClick={() => pick(k)}
                    className={cx(
                      "h-12 rounded-[13px] text-[16px] font-semibold transition-colors duration-300",
                      pkg === k ? "bg-white text-ink shadow-[0_8px_20px_-10px_rgb(0_0_0/0.6)]" : "text-white/75 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="mt-10 space-y-6">
                <Slider id="calc-rate" label="Satnica" value={rate} min={10} max={20} step={0.5} onChange={setRate} format={(v) => `$${v.toFixed(2).replace(".", ",")}`} />
                <Slider id="calc-hours" label="Sati nedeljno" value={hours} min={30} max={56} step={1} onChange={setHours} format={(v) => `${v} h`} />
                <Slider id="calc-weeks" label="Nedelja rada" value={weeks} min={8} max={17} step={1} onChange={setWeeks} format={(v) => `${v}`} />
                <Slider id="calc-living" label="Smeštaj i hrana, nedeljno" value={living} min={100} max={350} step={10} onChange={setLiving} format={usd} />
              </div>
            </div>

            {/* Obračun na papiru */}
            <div className="lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 xl:col-span-5 xl:col-start-8">
              <div className="relative text-ink">
                <div className="rounded-t-[1.75rem] bg-white px-6 pb-7 pt-7 sm:px-9 sm:pt-9">
                  <p className="t-label text-ink/65">
                    {CALC_PACKAGES[pkg].label} paket, {weeks} {weeksWord(weeks)} rada
                  </p>
                  <dl className="mt-4">
                    <Line label={`Redovno, ${Math.min(hours, 40)} h × ${weeks}`} value={usd(r.regular * weeks)} />
                    {r.overtime > 0 && <Line label={`Prekovremeno, ${hours - 40} h × ${weeks}`} value={usd(r.overtime * weeks)} />}
                    <Line label="Program, viza i karta" value={usd(-r.costs)} />
                    <Line label="Smeštaj i hrana" value={usd(-r.life)} />
                  </dl>
                  <div className="mt-4 border-t-[3px] border-ink pt-5">
                    <p className="t-label">Ostaje ti</p>
                    <p
                      className={cx("font-poster mt-5 text-[clamp(4.6rem,15vw,8.6rem)] font-black leading-[0.9] tracking-[-0.02em] tabular-nums", negative ? "text-ink/40" : "text-ink")}
                      aria-live="polite"
                    >
                      {usd(shown)}
                    </p>
                  </div>

                  {/* Nedelje rada: prvo vraćaš troškove, ostalo je tvoje */}
                  <div className="mt-7">
                    <div className="flex h-9 items-end gap-[3px]" aria-hidden="true">
                      {Array.from({ length: weeks }, (_, w) => {
                        const mine = w >= weeks - own;
                        return (
                          <span
                            key={w}
                            className={cx("flex-1 rounded-[4px] transition-[background-color,height] duration-500", mine ? "h-full bg-brand ring-1 ring-inset ring-ink/15" : "h-[62%] bg-ink/12")}
                            style={{ transitionDelay: `${w * 18}ms` }}
                          />
                        );
                      })}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[14px] text-ink/70" aria-hidden="true">
                      <span className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-[3px] bg-ink/15" />
                        vraćaš troškove
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-[3px] bg-brand ring-1 ring-inset ring-ink/15" />
                        radiš za sebe
                      </span>
                    </div>
                    <p className="t-lead-sm mt-5 text-ink">
                      Troškove programa vraćaš za oko <strong className="font-extrabold text-ink">{r.payback} {weeksWord(r.payback)}</strong> rada.
                    </p>
                  </div>
                </div>
                <div className="receipt-edge" aria-hidden="true" />
              </div>
            </div>

            {/* Napomena i prijava */}
            <div className="lg:col-span-6 lg:row-start-2 lg:self-end">
              <p className="t-note max-w-xl text-white/65">
                Procena pre poreza, bez napojnica i drugog posla. Karta je računata kao {usd(FLIGHT)}
                {pkg === "lifeguard" ? ", a uključena je i obuka od $150" : ""}. Broj sati nije garantovan, poslodavac navodi prosek.
              </p>
              <Btn variant="dark" size="lg" href={APPLY} onClick={go(APPLY)} className="mt-7">
                Hoću ovakvo leto
              </Btn>
            </div>
          </div>
        </Wrap>
      </div>
    </section>
  );
}
