// decor.jsx — ukrasi javnog sajta: oblaci, avion koji preleće sa tragom, konfete, zraci sunca,
// slike koje se otkrivaju krugom i „sunce" koje prati miš. Sve se gasi uz smanjen pokret.
import { useEffect, useId, useRef, useState } from "react";
import { prefersReducedMotion, useInView, useReducedMotion } from "./motion";
import { cx } from "../components/ui";
import { PLANE_PATH } from "./glyphs";

/** Oblak (boja preko currentColor). */
export function Cloud({ className = "", style }) {
  return (
    <svg viewBox="0 0 220 90" className={className} style={style} aria-hidden="true">
      <path
        d="M30 78c-16 0-26-10-26-23 0-12 9-21 21-22 4-17 19-29 37-29 14 0 26 7 33 18 5-3 11-5 18-5 18 0 33 13 35 31 15 1 27 13 27 28 0 1 0 2-.2 2H30z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Oblaci koji polako plove preko sekcije (iza sadržaja). items: [top%, širina px, trajanje s, kašnjenje s] */
export function DriftingClouds({ items, className = "" }) {
  const reduced = useReducedMotion();
  return (
    <div className={cx("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden="true">
      {items.map(([top, width, dur, delay], i) => (
        <Cloud
          key={i}
          className="absolute left-0"
          style={{
            top: `${top}%`,
            width,
            animation: reduced ? "none" : `drift ${dur}s linear ${-delay}s infinite`,
            translate: reduced ? `${(i * 37) % 90}vw 0` : undefined,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Avion koji preleti zadatu putanju i za sobom ostavi isprekidan trag.
 * path je u koordinatama viewBox-a; once = jednom kad uđe u ekran, inače u krug.
 */
export function FlyBy({ path, viewBox = "0 0 1000 400", fit = "xMidYMid slice", duration = 3.2, delay = 0, once = true, size = 22, className = "", planeClass = "text-ink", trailClass = "text-ink/30" }) {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const motion = useRef(null);
  const inView = useInView(ref, { margin: "0px" });
  const id = useId().replace(/:/g, "");
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (reduced || !inView) return;
    const t = setTimeout(() => {
      setRun((n) => n + 1);
      motion.current?.beginElement?.();
    }, delay * 1000);
    return () => clearTimeout(t);
  }, [inView, reduced, delay]);

  if (reduced) return null;
  const s = size / 24;
  return (
    <svg ref={ref} viewBox={viewBox} preserveAspectRatio={fit} className={cx("pointer-events-none absolute overflow-visible", className)} aria-hidden="true">
      <path id={`fly-${id}`} d={path} fill="none" stroke="none" />
      {run > 0 && (
        <path
          key={run}
          d={path}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="1"
          pathLength="1"
          strokeLinecap="round"
          className={cx("fly-trail", trailClass)}
          style={{ "--fly-dur": `${duration}s`, animationIterationCount: once ? 1 : "infinite" }}
        />
      )}
      <g className={cx(planeClass, run === 0 && "opacity-0")}>
        <animateMotion ref={motion} begin="indefinite" dur={`${duration}s`} repeatCount={once ? 1 : "indefinite"} rotate="auto" fill="freeze" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.45 0 0.25 1">
          <mpath href={`#fly-${id}`} />
        </animateMotion>
        <g transform={`scale(${s}) translate(-12 -12)`}>
          <path d={PLANE_PATH} transform="rotate(90 12 12)" fill="currentColor" />
        </g>
      </g>
    </svg>
  );
}

/** Konfete iz tačke (jednom, kad se `fire` promeni). */
export function Confetti({ fire, className = "" }) {
  const [bursts, setBursts] = useState([]);
  useEffect(() => {
    if (!fire || prefersReducedMotion()) return;
    const key = Date.now();
    const parts = [...Array(34)].map((_, i) => {
      const a = (i / 34) * Math.PI * 2 + Math.random() * 0.4;
      const d = 120 + Math.random() * 220;
      return {
        x: Math.cos(a) * d,
        y: Math.sin(a) * d - 80,
        r: Math.random() * 540 - 270,
        s: 0.6 + Math.random() * 0.9,
        c: i % 3 === 0 ? "#231f20" : i % 3 === 1 ? "#fdd503" : "#ffffff",
        round: i % 2 === 0,
      };
    });
    setBursts((b) => [...b, { key, parts }]);
    const t = setTimeout(() => setBursts((b) => b.filter((x) => x.key !== key)), 1800);
    return () => clearTimeout(t);
  }, [fire]);
  return (
    <div className={cx("pointer-events-none absolute inset-0 overflow-visible", className)} aria-hidden="true">
      {bursts.map((b) =>
        b.parts.map((p, i) => (
          <span
            key={`${b.key}-${i}`}
            className={cx("confetti absolute left-1/2 top-1/2 h-3 w-2", p.round ? "rounded-full" : "rounded-[2px]")}
            style={{ background: p.c, "--x": `${p.x}px`, "--y": `${p.y}px`, "--r": `${p.r}deg`, "--s": p.s }}
          />
        ))
      )}
    </div>
  );
}

/** Zraci sunca koji se lagano okreću (iza važnog broja). */
export function Sunburst({ className = "", rays = 24, color = "currentColor" }) {
  return (
    <svg viewBox="-100 -100 200 200" className={cx("pointer-events-none animate-[spin-slow_60s_linear_infinite]", className)} aria-hidden="true">
      {[...Array(rays)].map((_, i) => (
        <path key={i} d="M0 0 L-6 -100 L6 -100 Z" fill={color} transform={`rotate(${(360 / rays) * i})`} />
      ))}
    </svg>
  );
}

/** Slika koja se otkrije krugom iz sredine kad uđe u ekran. */
export function CircleReveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "0px 0px -8% 0px" });
  return (
    <div ref={ref} className={cx("circle-reveal", className)} data-in={inView} style={{ "--d": `${delay}ms` }}>
      {children}
    </div>
  );
}

/** „Sunce" koje prati miš i raste iznad linkova i dugmadi (samo miš). */
export function CursorSun() {
  const dot = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) return;
    setOn(true);
    let x = -100;
    let y = -100;
    let cx0 = -100;
    let cy0 = -100;
    let big = false;
    let raf = 0;
    const move = (e) => {
      x = e.clientX;
      y = e.clientY;
      const t = e.target;
      big = Boolean(t?.closest?.("a, button, [role=tab], input[type=range], label"));
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const tick = () => {
      raf = 0;
      cx0 += (x - cx0) * 0.22;
      cy0 += (y - cy0) * 0.22;
      if (dot.current) {
        dot.current.style.transform = `translate3d(${cx0}px, ${cy0}px, 0)`;
        dot.current.dataset.big = big ? "true" : "false";
      }
      if (Math.abs(x - cx0) > 0.3 || Math.abs(y - cy0) > 0.3) raf = requestAnimationFrame(tick);
    };
    const leave = () => {
      x = -100;
      y = -100;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("mousemove", move, { passive: true });
    document.addEventListener("mouseleave", leave);
    return () => {
      window.removeEventListener("mousemove", move);
      document.removeEventListener("mouseleave", leave);
      cancelAnimationFrame(raf);
    };
  }, []);
  if (!on) return null;
  return (
    <span ref={dot} className="cursor-sun pointer-events-none fixed left-0 top-0 z-[70]" style={{ transform: "translate3d(-100px,-100px,0)" }} aria-hidden="true">
      <span />
    </span>
  );
}
