// FlightPath.jsx — „Od prijave do aviona" kao let: avion leti rutom preko pet stanica dok skroluješ,
// oblaci promiču, iza aviona ostaje trag. Na poslednjoj stanici (Let) pada noć i avion odlazi preko ivice.
// Uz smanjen pokret: običan spisak koraka.
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion, useScrollProgress } from "../motion";
import { PLANE_PATH, Title, Wrap, cx } from "../ui";

const STEPS = [
  { title: "Prijava", text: "Kratka prijava. Javljamo se sa procenom i objašnjavamo pakete." },
  { title: "Dokumenta", text: "Biografija, uverenje sa fakulteta i pasoš. Prevod je besplatan." },
  { title: "Posao", text: "Biraš ponudu i radiš intervju sa poslodavcem, online ili na sajmu." },
  { title: "Viza", text: "Sponzor izdaje DS-2019, a mi te pripremamo za ambasadu." },
  { title: "Let", text: "Orijentacija, avio karta i podrška dok si u Americi." },
];
const LEAD = "Pet stanica. Kroz svaku te vodi isti tim, a dok si u Americi, tu je i sponzor.";
const N = STEPS.length - 1;

// Ruta u normalizovanim koordinatama (0–1000 × 0–300); poslednja tačka je izlaz van ekrana.
const STATIONS = [
  [70, 205],
  [285, 115],
  [500, 190],
  [715, 95],
  [905, 165],
];
const EXIT = [1180, 20];

/** Glatka kriva kroz tačke (Catmull–Rom → kubni Bezier). */
function smoothPath(pts) {
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}
const ROUTE = smoothPath([...STATIONS, EXIT]);

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (k) => k * k * (3 - 2 * k);
const SPLIT = 0.86; // do ovde: stanice; posle: odlazak preko ivice

function Cloud({ className = "", style }) {
  return (
    <svg viewBox="0 0 220 90" className={className} style={style} aria-hidden="true">
      <path
        d="M30 78c-16 0-26-10-26-23 0-12 9-21 21-22 4-17 19-29 37-29 14 0 26 7 33 18 5-3 11-5 18-5 18 0 33 13 35 31 15 1 27 13 27 28 0 1 0 2-.2 2H30z"
        fill="currentColor"
      />
    </svg>
  );
}

// Oblaci u dva sloja (dalji manji i sporiji). Raspoređeni na dve širine ekrana zbog paralakse.
const FAR = [
  [4, 12, 120],
  [34, 6, 90],
  [62, 16, 140],
  [96, 8, 110],
  [128, 14, 130],
  [160, 5, 100],
];
const NEAR = [
  [12, 70, 260],
  [58, 78, 220],
  [104, 66, 300],
  [150, 76, 240],
];

export default function FlightPath() {
  const reduced = useReducedMotion();
  const scene = useRef(null);
  const box = useRef(null);
  const measure = useRef(null);
  const trail = useRef(null);
  const plane = useRef(null);
  const shadow = useRef(null);
  const far = useRef(null);
  const near = useRef(null);
  const [active, setActive] = useState(0);
  const [geo, setGeo] = useState(null); // dužina rute i dužine do stanica

  // Dužine duž rute do svake stanice (jednom, iz skrivene putanje).
  useLayoutEffect(() => {
    if (reduced) return;
    const path = measure.current;
    if (!path) return;
    const total = path.getTotalLength();
    const samples = 600;
    const at = STATIONS.map(([sx, sy]) => {
      let best = 0;
      let bestD = Infinity;
      for (let i = 0; i <= samples; i++) {
        const pt = path.getPointAtLength((total * i) / samples);
        const d = (pt.x - sx) ** 2 + (pt.y - sy) ** 2;
        if (d < bestD) {
          bestD = d;
          best = (total * i) / samples;
        }
      }
      return best;
    });
    setGeo({ total, at });
  }, [reduced]);

  const stationPos = useMemo(() => STATIONS.map(([x, y]) => ({ left: `${x / 10}%`, top: `${y / 3}%` })), []);

  useScrollProgress(
    scene,
    (p) => {
      if (!geo || !measure.current || !box.current) return;
      const { total, at } = geo;
      let len;
      let idx;
      if (p <= SPLIT) {
        const x = (p / SPLIT) * N;
        const i = Math.min(N - 1, Math.floor(x));
        const f = x - i;
        // Zadrži se kod stanice, pa preleti do sledeće.
        const k = f < 0.28 ? 0 : f > 0.86 ? 1 : ease((f - 0.28) / 0.58);
        len = at[i] + (at[i + 1] - at[i]) * k;
        idx = Math.round(i + k);
      } else {
        const e = ease(clamp01((p - SPLIT) / (1 - SPLIT)));
        len = at[N] + (total - at[N]) * e;
        idx = N;
      }
      const W = box.current.clientWidth;
      const H = box.current.clientHeight;
      const sx = W / 1000;
      const sy = H / 300;
      const a = measure.current.getPointAtLength(len);
      const b = measure.current.getPointAtLength(Math.min(total, len + 2));
      const angle = (Math.atan2((b.y - a.y) * sy, (b.x - a.x) * sx) * 180) / Math.PI;
      const px = a.x * sx;
      const py = a.y * sy;
      if (plane.current) plane.current.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -50%) rotate(${angle}deg)`;
      if (shadow.current) shadow.current.style.transform = `translate3d(${px + 18}px, ${py + 30}px, 0) translate(-50%, -50%) rotate(${angle}deg) scale(0.86)`;
      if (trail.current) trail.current.style.strokeDashoffset = String(1 - len / total);
      if (far.current) far.current.style.transform = `translate3d(${-p * 38}%, 0, 0)`;
      if (near.current) near.current.style.transform = `translate3d(${-p * 72}%, 0, 0)`;
      setActive((prev) => (prev === idx ? prev : idx));
    },
    { mode: "pin", enabled: !reduced && Boolean(geo) }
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
    <section ref={scene} className="site relative h-[460svh]" aria-label="Od prijave do aviona">
      <div className={cx("sticky top-0 flex h-[100svh] flex-col overflow-hidden transition-colors duration-[1100ms] ease-out", night ? "bg-ink text-white" : "bg-[linear-gradient(180deg,#fff_0%,#fff8d1_100%)] text-ink")}>
        {/* Noćno nebo */}
        <div className={cx("pointer-events-none absolute inset-0 transition-opacity duration-1000", night ? "opacity-100" : "opacity-0")} aria-hidden="true">
          {[...Array(40)].map((_, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-white"
              style={{
                left: `${(i * 37 + 11) % 100}%`,
                top: `${(i * 23 + 7) % 64}%`,
                width: i % 5 === 0 ? 3 : 2,
                height: i % 5 === 0 ? 3 : 2,
                opacity: 0.25 + ((i * 7) % 10) / 14,
                animation: `twinkle ${2.4 + (i % 5) * 0.7}s ease-in-out ${(i % 7) * 0.4}s infinite`,
              }}
            />
          ))}
        </div>

        {/* Dalji oblaci */}
        <div ref={far} className={cx("pointer-events-none absolute inset-y-0 left-0 w-[200%] will-change-transform transition-[color,opacity] duration-1000", night ? "text-white opacity-[0.07]" : "text-white opacity-100")} aria-hidden="true">
          {FAR.map(([l, t, w], i) => (
            <Cloud key={i} className="absolute drop-shadow-[0_10px_18px_rgba(35,31,32,0.06)]" style={{ left: `${l / 2}%`, top: `${t + 18}%`, width: w, animation: `float-x ${7 + i}s ease-in-out infinite` }} />
          ))}
        </div>

        <Wrap className="relative pt-24 sm:pt-28">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <Title text="Od prijave do aviona" size="lg" />
            <p className={cx("max-w-md text-[17px] leading-relaxed transition-colors duration-700", night ? "text-white/70" : "text-ink/70")}>{LEAD}</p>
          </div>
        </Wrap>

        {/* Ruta */}
        <div className="relative mt-8 px-7 sm:mt-4 sm:px-8">
        <div ref={box} className="relative mx-auto h-[36svh] w-full max-w-[1300px] sm:h-[38svh]">
          <svg viewBox="0 0 1000 300" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            <path ref={measure} d={ROUTE} fill="none" stroke="none" />
            <path d={ROUTE} fill="none" stroke="currentColor" strokeOpacity="0.28" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <path
              ref={trail}
              d={ROUTE}
              fill="none"
              stroke={night ? "#fdd503" : "currentColor"}
              strokeWidth="3"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset="1"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              style={{ transition: "stroke .8s" }}
            />
          </svg>

          {/* Stanice */}
          {STEPS.map((s, i) => {
            const done = i <= active;
            const current = i === active;
            // Vrh krive: oznaka iznad; dolina: ispod — tako ne seče rutu.
            const labelAbove = STATIONS[i][1] < 150;
            return (
              <div key={s.title} className="absolute" style={stationPos[i]}>
                <span
                  className={cx(
                    "font-poster absolute left-0 top-0 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[1.15rem] font-extrabold transition-all duration-500 sm:h-11 sm:w-11 sm:text-[1.35rem]",
                    // Stanica na kojoj je avion: mali krug ispod aviona (broj se ne vidi), uz talas.
                    current && "scale-[0.4] text-transparent",
                    done ? (night ? "bg-brand text-ink" : "bg-ink text-brand") : night ? "bg-ink text-white ring-2 ring-white/40" : "bg-white text-ink ring-2 ring-ink/25"
                  )}
                >
                  {i + 1}
                </span>
                {current && (
                  <span className={cx("absolute left-0 top-0 h-11 w-11 -translate-x-1/2 -translate-y-1/2 animate-[ping-soft_1.8s_ease-out_infinite] rounded-full ring-2", night ? "ring-brand" : "ring-ink")} aria-hidden="true" />
                )}
                <span
                  className={cx(
                    "font-poster absolute left-0 hidden -translate-x-1/2 whitespace-nowrap text-[1.6rem] font-extrabold leading-none transition-opacity duration-500 sm:block",
                    labelAbove ? "-top-16" : "top-11",
                    current ? "opacity-100" : "opacity-40"
                  )}
                >
                  {s.title}
                </span>
              </div>
            );
          })}

          {/* Senka aviona i avion */}
          <div ref={shadow} className={cx("pointer-events-none absolute left-0 top-0 blur-[3px] transition-opacity duration-700", night ? "opacity-0" : "opacity-[0.16]")} aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-12 w-12 sm:h-16 sm:w-16" fill="#231f20">
              <path d={PLANE_PATH} transform="rotate(90 12 12)" />
            </svg>
          </div>
          <div ref={plane} className="pointer-events-none absolute left-0 top-0 will-change-transform" aria-hidden="true">
            {/* Obrub oko aviona: čitljiv i preko tamne stanice */}
            <svg viewBox="-2 -2 28 28" className={cx("h-14 w-14 transition-colors duration-700 sm:h-[4.5rem] sm:w-[4.5rem]", night ? "text-brand" : "text-ink")} fill="currentColor">
              <path d={PLANE_PATH} transform="rotate(90 12 12)" stroke={night ? "#231f20" : "#ffffff"} strokeWidth="1.4" strokeLinejoin="round" paintOrder="stroke" />
            </svg>
            {night && <span className="absolute left-[18%] top-1/2 h-1.5 w-1.5 -translate-y-1/2 animate-[blink_1.2s_steps(2)_infinite] rounded-full bg-white" />}
          </div>
        </div>
        </div>

        {/* Bliži oblaci (delom prekrivaju scenu, kao da letiš kroz njih) */}
        <div ref={near} className={cx("pointer-events-none absolute inset-y-0 left-0 w-[200%] will-change-transform transition-opacity duration-1000", night ? "opacity-[0.05]" : "opacity-100")} aria-hidden="true">
          {NEAR.map(([l, t, w], i) => (
            <Cloud key={i} className="absolute text-white drop-shadow-[0_18px_30px_rgba(35,31,32,0.08)]" style={{ left: `${l / 2}%`, top: `${t}%`, width: w }} />
          ))}
        </div>

        {/* Tekst trenutne stanice */}
        <div className="relative mt-auto pb-28 text-center sm:pb-14" aria-live="polite">
          <div key={active} className="mx-auto max-w-xl px-5 animate-[quiz-in_.7s_cubic-bezier(0.16,1,0.3,1)_both]">
            <p className={cx("text-[15px] font-semibold transition-colors", night ? "text-white/60" : "text-ink/65")}>
              Korak {active + 1} od {STEPS.length}
            </p>
            <h3 className="font-poster mt-2 text-[clamp(3.6rem,10vw,8rem)] font-black leading-[0.82]">{step.title}</h3>
            <p className={cx("mx-auto mt-4 max-w-md text-[17px] leading-relaxed sm:text-lg", night ? "text-white/75" : "text-ink/75")}>{step.text}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
