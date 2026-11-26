// motion.jsx — mali komplet za pokret javnog sajta (bez biblioteka).
// Sve poštuje prefers-reduced-motion: tada je sadržaj odmah vidljiv i ništa se ne pomera.
import { Children, cloneElement, isValidElement, useEffect, useLayoutEffect, useRef, useState } from "react";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion);
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const on = () => setReduced(mq.matches);
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return reduced;
}

/** true kad element uđe u ekran (jednom, osim ako once=false). */
export function useInView(ref, { once = true, margin = "0px 0px -12% 0px", threshold = 0 } = {}) {
  const [inView, setInView] = useState(prefersReducedMotion);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    if (prefersReducedMotion()) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) setInView(false);
      },
      { rootMargin: margin, threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, once, margin, threshold]);
  return inView;
}

/**
 * Napredak skrola kroz element (0 → 1) — poziva onProgress u requestAnimationFrame,
 * bez ponovnog renderovanja. mode "pin": 0 kad vrh elementa dodirne vrh ekrana,
 * 1 kad dno elementa dodirne dno ekrana (za sticky scene).
 * mode "pass": 0 kad vrh uđe odozdo, 1 kad dno izađe gore.
 */
export function useScrollProgress(ref, onProgress, { mode = "pin", enabled = true } = {}) {
  const cb = useRef(onProgress);
  cb.current = onProgress;
  useIsoLayoutEffect(() => {
    if (!enabled) return;
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      let p;
      if (mode === "pin") {
        const range = r.height - vh;
        p = range <= 0 ? (r.top <= 0 ? 1 : 0) : -r.top / range;
      } else {
        p = (vh - r.top) / (vh + r.height);
      }
      cb.current(Math.min(1, Math.max(0, p)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ref, mode, enabled]);
}

/** Omotač koji jednom „izroni" kad uđe u ekran. Koristi se štedljivo. */
export function Reveal({ as: Tag = "div", delay = 0, className = "", style, children, ...props }) {
  const ref = useRef(null);
  const inView = useInView(ref);
  return (
    <Tag ref={ref} data-in={inView} className={`rv ${className}`} style={{ "--d": `${delay}ms`, ...style }} {...props}>
      {children}
    </Tag>
  );
}

/**
 * Naslov čije reči izlaze iz proreza. Prima običan string (ili niz stringova = redovi).
 * Ostaje čitljiv čitačima ekrana (aria-label na omotaču, reči su aria-hidden).
 */
export function SplitReveal({ as: Tag = "h2", text, className = "", delay = 0, immediate = false, ...props }) {
  const ref = useRef(null);
  const seen = useInView(ref, { margin: "0px 0px -8% 0px" });
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    if (!immediate) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setMounted(true)));
    return () => cancelAnimationFrame(id);
  }, [immediate]);
  const inView = immediate ? mounted || prefersReducedMotion() : seen;
  const lines = Array.isArray(text) ? text : [text];
  let i = 0;
  return (
    <Tag ref={ref} data-in={inView} aria-label={lines.join(" ")} className={className} style={{ "--d": `${delay}ms` }} {...props}>
      {lines.map((line, li) => (
        <span key={li} aria-hidden="true" className="block">
          {String(line)
            .split(" ")
            .map((w, wi, arr) => (
              <span key={wi} className="sr-line">
                <span className="sr-word" style={{ "--i": i++ }}>
                  {w}
                  {wi < arr.length - 1 ? " " : ""}
                </span>
              </span>
            ))}
        </span>
      ))}
    </Tag>
  );
}

/** Brojač koji odbrojava do vrednosti kad uđe u ekran (format „8.123"). */
export function CountUp({ value, duration = 1600, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref);
  const target = Number(String(value).replace(/\D/g, "")) || 0;
  const [n, setN] = useState(() => (prefersReducedMotion() ? target : 0));
  useEffect(() => {
    if (!inView || prefersReducedMotion()) {
      if (inView) setN(target);
      return;
    }
    let raf;
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - k, 4);
      setN(Math.round(target * eased));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, target, duration]);
  return (
    <span ref={ref} className={className}>
      {n.toLocaleString("de-DE")}
    </span>
  );
}

/** Broj koji „klizi" do nove vrednosti (kalkulator). */
export function useTween(value, duration = 520) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (prefersReducedMotion()) {
      setShown(value);
      from.current = value;
      return;
    }
    const start = from.current;
    const t0 = performance.now();
    let raf;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - k, 3);
      const v = start + (value - start) * eased;
      from.current = v;
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return shown;
}

/** Beskrajna traka: sadržaj se ponavlja dva puta, pa se pomera za pola. */
export function Marquee({ children, speed = 38, className = "", reverse = false }) {
  const items = Children.toArray(children);
  const copy = (key) =>
    items.map((child, i) => (isValidElement(child) ? cloneElement(child, { key: `${key}-${i}` }) : <span key={`${key}-${i}`}>{child}</span>));
  return (
    <div className={`marquee overflow-hidden ${className}`} aria-hidden="true">
      <div
        className="marquee-track flex w-max items-center"
        style={{ "--marquee-speed": `${speed}s`, animationDirection: reverse ? "reverse" : "normal" }}
      >
        <div className="flex shrink-0 items-center">{copy("a")}</div>
        <div className="flex shrink-0 items-center">{copy("b")}</div>
      </div>
    </div>
  );
}
