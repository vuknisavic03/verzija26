// DayArc.jsx — „Od prijave do aviona" kao jedan dan: sunce putuje lukom preko pet stanica
// dok skroluješ. Na poslednjoj (Let) sunce zalazi i pada noć. Uz smanjen pokret: običan spisak.
import { useRef, useState } from "react";
import { useReducedMotion, useScrollProgress } from "../motion";
import { Title, Wrap, cx } from "../ui";

const STEPS = [
  { title: "Prijava", text: "Kratka prijava. Javljamo se sa procenom i objašnjavamo pakete." },
  { title: "Dokumenta", text: "Biografija, uverenje sa fakulteta i pasoš. Prevod je besplatan." },
  { title: "Posao", text: "Biraš ponudu i radiš intervju sa poslodavcem, online ili na sajmu." },
  { title: "Viza", text: "Sponzor izdaje DS-2019, a mi te pripremamo za ambasadu." },
  { title: "Let", text: "Orijentacija, avio karta i podrška dok si u Americi." },
];
const LEAD = "Pet stanica. Kroz svaku te vodi isti tim, a dok si u Americi, tu je i sponzor.";

// Geometrija luka (SVG koordinate).
const CX = 500;
const CY = 470;
const R = 420;
const N = STEPS.length - 1;
const point = (t) => {
  const a = Math.PI * (1 - t);
  return [CX + R * Math.cos(a), CY - R * Math.sin(a)];
};
const ease = (k) => k * k * (3 - 2 * k);
// Sunce usporava kod svake stanice, pa se zadrži dok čitaš.
const dwell = (p) => {
  const x = Math.min(0.9999, Math.max(0, p)) * N;
  const i = Math.floor(x);
  const f = x - i;
  const k = f < 0.3 ? 0 : f > 0.85 ? 1 : ease((f - 0.3) / 0.55);
  return (i + k) / N;
};

export default function DayArc() {
  const reduced = useReducedMotion();
  const scene = useRef(null);
  const sun = useRef(null);
  const trail = useRef(null);
  const [active, setActive] = useState(0);

  useScrollProgress(
    scene,
    (p) => {
      const t = dwell(p);
      const [x, y] = point(t);
      if (sun.current) sun.current.setAttribute("transform", `translate(${x} ${y})`);
      if (trail.current) trail.current.style.strokeDashoffset = String(1 - t);
      const i = Math.round(t * N);
      setActive((prev) => (prev === i ? prev : i));
    },
    { mode: "pin", enabled: !reduced }
  );

  if (reduced) {
    return (
      <section className="site bg-white py-24 sm:py-32">
        <Wrap>
          <Title text="Od prijave do aviona" size="xl" className="text-ink" />
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/70">{LEAD}</p>
          <ol className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-t-[3px] border-ink pt-5">
                <p className="font-poster text-5xl font-black text-ink">{i + 1}</p>
                <h3 className="font-poster mt-3 text-3xl font-extrabold text-ink">{s.title}</h3>
                <p className="mt-2 text-[16px] leading-relaxed text-ink/70">{s.text}</p>
              </li>
            ))}
          </ol>
        </Wrap>
      </section>
    );
  }

  const night = active === N;
  const step = STEPS[active];

  return (
    <section ref={scene} className="site relative h-[440svh]" aria-label="Od prijave do aviona">
      <div
        className={cx(
          "sticky top-0 flex h-[100svh] flex-col overflow-hidden transition-colors duration-[900ms] ease-out",
          night ? "bg-ink text-white" : "bg-white text-ink"
        )}
      >
        {/* Zvezde, samo noću */}
        <div className={cx("pointer-events-none absolute inset-0 transition-opacity duration-1000", night ? "opacity-100" : "opacity-0")} aria-hidden="true">
          {[...Array(28)].map((_, i) => (
            <span
              key={i}
              className="absolute h-[3px] w-[3px] rounded-full bg-white/70"
              style={{ left: `${(i * 37) % 100}%`, top: `${(i * 23) % 58}%`, opacity: 0.25 + ((i * 7) % 10) / 14 }}
            />
          ))}
        </div>

        <Wrap className="relative pt-24 sm:pt-28">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <Title text="Od prijave do aviona" size="lg" />
            <p className={cx("max-w-md text-[16px] leading-relaxed transition-colors duration-700", night ? "text-white/65" : "text-ink/65")}>{LEAD}</p>
          </div>
        </Wrap>

        <div className="relative mx-auto my-auto w-full max-w-[min(1100px,calc((100svh_-_250px)*2))] px-3 sm:mb-0 sm:mt-auto sm:px-8">
          <svg viewBox="0 0 1000 500" className="block w-full overflow-visible" role="img" aria-label={`Korak ${active + 1} od ${STEPS.length}: ${step.title}`}>
            <defs>
              <clipPath id="above-horizon">
                <rect x="-200" y="-200" width="1400" height={CY + 200} />
              </clipPath>
            </defs>
            {/* luk dana */}
            <path d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`} fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" />
            <path
              ref={trail}
              d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset="1"
              strokeLinecap="round"
            />
            {/* horizont */}
            <line x1="-200" x2="1200" y1={CY} y2={CY} stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />

            {/* stanice */}
            {STEPS.map((s, i) => {
              const [x, y] = point(i / N);
              const done = i <= active;
              // Oznaka stoji spolja, dalje od luka nego što sežu zraci sunca.
              const a = Math.PI * (1 - i / N);
              const edge = i === 0 || i === N;
              const lx = edge ? x + (i === 0 ? -30 : 30) : CX + (R + 78) * Math.cos(a);
              const ly = edge ? y + 10 : CY - (R + 78) * Math.sin(a) + 10;
              const anchor = edge ? (i === 0 ? "end" : "start") : Math.cos(a) < -0.2 ? "end" : Math.cos(a) > 0.2 ? "start" : "middle";
              return (
                <g key={s.title}>
                  <circle cx={x} cy={y} r={done ? 11 : 9} fill={done ? "currentColor" : "transparent"} stroke="currentColor" strokeWidth="2.5" className="transition-all duration-500" />
                  <text
                    x={lx}
                    y={ly}
                    textAnchor={anchor}
                    className="font-poster hidden sm:block"
                    fontSize="30"
                    fontWeight="800"
                    fill="currentColor"
                    opacity={i === active ? 1 : 0.4}
                    style={{ transition: "opacity .5s" }}
                  >
                    {i + 1}. {s.title}
                  </text>
                </g>
              );
            })}

            {/* sunce */}
            <g clipPath="url(#above-horizon)">
              <g ref={sun} transform={`translate(${CX - R} ${CY})`}>
                <g className="origin-center animate-[spin-slow_24s_linear_infinite]" style={{ transformBox: "fill-box" }}>
                  {[...Array(12)].map((_, i) => (
                    <line key={i} x1="0" y1="-50" x2="0" y2="-64" stroke="#fdd503" strokeWidth="5" strokeLinecap="round" transform={`rotate(${i * 30})`} />
                  ))}
                </g>
                <circle r="38" fill="#fdd503" />
              </g>
            </g>
          </svg>

          {/* Tekst trenutne stanice, u „zemlji" ispod horizonta */}
          <div className="relative mt-4 pb-6 text-center sm:-mt-[24%] sm:pb-14" aria-live="polite">
            <div key={active} className="mx-auto max-w-xl animate-[quiz-in_.7s_cubic-bezier(0.16,1,0.3,1)_both]">
              <p className={cx("text-[15px] font-medium transition-colors", night ? "text-white/55" : "text-ink/50")}>
                Korak {active + 1} od {STEPS.length}
              </p>
              <h3 className="font-poster mt-2 text-[clamp(3.6rem,10vw,8rem)] font-black leading-[0.82]">{step.title}</h3>
              <p className={cx("mx-auto mt-4 max-w-md text-[17px] leading-relaxed sm:text-lg", night ? "text-white/75" : "text-ink/70")}>{step.text}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
