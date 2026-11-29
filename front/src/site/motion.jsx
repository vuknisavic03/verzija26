// motion.jsx — mali komplet za pokret javnog sajta (bez biblioteka).
// Sve poštuje prefers-reduced-motion: tada je sadržaj odmah vidljiv i ništa se ne pomera.
import { Children, Fragment, cloneElement, isValidElement, useEffect, useLayoutEffect, useRef, useState } from "react";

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

/** true dok važi media upit (npr. „(max-height: 500px)"). */
export function useMedia(query) {
  const read = () => typeof window !== "undefined" && !!window.matchMedia?.(query).matches;
  const [on, setOn] = useState(read);
  useIsoLayoutEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const sync = () => setOn(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, [query]);
  return on;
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
 * true kad element priđe ekranu na `margin` (jednom). Za fotografije koje treba preuzeti malo pre nego
 * što stignu — npr. u traci koja se pomera bočno, gde ih pregledač sam ne bi učitao na vreme.
 */
export function useNear(ref, margin = "120% 0px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: margin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return near;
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
    let near = true;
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
      if (near && !frame) frame = requestAnimationFrame(measure);
    };
    // Računa se samo dok je element blizu ekrana; kad se udalji, javi krajnje stanje i miruje.
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([e]) => {
              near = e.isIntersecting;
              if (!frame) frame = requestAnimationFrame(measure);
            },
            { rootMargin: "50% 0px 50% 0px" }
          )
        : null;
    io?.observe(el);
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io?.disconnect();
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
 * Lista čije stavke ulaze jedna za drugom kad lista uđe u ekran: `step` ms razmaka, najviše `max` koraka
 * (ostale stavke kreću zajedno sa poslednjom). Deca moraju biti obični elementi (li, div, a) bez sopstvenog
 * transform-a na hover — inače se prelazi sudaraju.
 */
export function Stagger({ as: Tag = "div", step = 70, max = 6, className = "", children, ...props }) {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "0px 0px -10% 0px" });
  let i = 0;
  return (
    <Tag ref={ref} data-in={inView} className={className} {...props}>
      {Children.map(children, (child) => {
        if (!isValidElement(child)) return child;
        const d = Math.min(i++, max) * step;
        return cloneElement(child, {
          className: child.props.className ? `${child.props.className} st-item` : "st-item",
          style: { ...child.props.style, "--d": `${d}ms` },
        });
      })}
    </Tag>
  );
}

/** Kao Reveal, ali element „padne" na mesto uz blagu rotaciju (--rot). */
export function Drop({ as: Tag = "div", delay = 0, rotate = -3, className = "", style, children, ...props }) {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "0px 0px -6% 0px" });
  return (
    <Tag ref={ref} data-in={inView} className={`rv-drop ${className}`} style={{ "--d": `${delay}ms`, "--rot": `${rotate}deg`, ...style }} {...props}>
      {children}
    </Tag>
  );
}

/**
 * Naslov čije reči izranjaju jedna za drugom. Prima string ili niz stringova (redovi).
 * Bez maske i bez overflow:hidden — slova (kvačice, repovi, zarezi) se nikad ne seku.
 * Čitači ekrana čitaju ceo tekst iz aria-label, reči su aria-hidden.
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
              <Fragment key={wi}>
                <span className="sr-word" style={{ "--i": i++ }}>
                  {w}
                </span>
                {wi < arr.length - 1 ? " " : null}
              </Fragment>
            ))}
        </span>
      ))}
    </Tag>
  );
}

/** Brojač koji odbrojava do vrednosti kad uđe u ekran (format „8.123"). */
export function CountUp({ value, duration = 1600, className = "", active, prefix = "", suffix = "" }) {
  const ref = useRef(null);
  const seen = useInView(ref);
  const inView = active === undefined ? seen : active;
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
      {prefix}
      {n.toLocaleString("de-DE")}
      {suffix}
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

/**
 * Beskrajna traka: sadržaj se ponavlja dva puta, pa se pomera za pola.
 * Reaguje na skrol: kad skroluješ brže, traka ubrza i nagne se; skrol nagore je vraća unazad.
 */
export function Marquee({ children, speed = 38, className = "", reverse = false, react = true }) {
  const items = Children.toArray(children);
  const wrap = useRef(null);
  const track = useRef(null);
  const copy = (key) =>
    items.map((child, i) => (isValidElement(child) ? cloneElement(child, { key: `${key}-${i}` }) : <span key={`${key}-${i}`}>{child}</span>));

  useEffect(() => {
    if (!react || prefersReducedMotion() || !track.current || !wrap.current) return;
    let raf = 0;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let vel = 0;
    let visible = false;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        lastY = window.scrollY;
        lastT = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(wrap.current);
    const tick = (t) => {
      raf = 0;
      const y = window.scrollY;
      const dt = Math.max(1, t - lastT);
      const v = (y - lastY) / dt; // px/ms
      lastY = y;
      lastT = t;
      vel += (v - vel) * 0.12;
      const anim = track.current?.getAnimations?.()[0];
      if (anim) anim.playbackRate = Math.max(-3, Math.min(5, 1 + vel * 2.2));
      if (wrap.current) wrap.current.style.transform = `skewX(${Math.max(-10, Math.min(10, -vel * 5))}deg)`;
      if (visible || Math.abs(vel) > 0.001) raf = requestAnimationFrame(tick);
    };
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [react]);

  return (
    <div className={`marquee overflow-hidden ${className}`} aria-hidden="true">
      <div ref={wrap} className="will-change-transform">
        <div
          ref={track}
          className="marquee-track flex w-max items-center"
          style={{ "--marquee-speed": `${speed}s`, animationDirection: reverse ? "reverse" : "normal" }}
        >
          <div className="flex shrink-0 items-center">{copy("a")}</div>
          <div className="flex shrink-0 items-center">{copy("b")}</div>
        </div>
      </div>
    </div>
  );
}

const finePointer = () => typeof window !== "undefined" && window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;

/** Magnet: element se blago pomera ka mišu dok je kursor iznad njega (samo miš, bez smanjenog pokreta). */
export function useMagnetic(ref, strength = 0.28) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !finePointer() || prefersReducedMotion()) return;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      el.style.translate = `${x * strength}px ${y * strength * 1.2}px`;
    };
    const leave = () => {
      el.style.translate = "0px 0px";
    };
    el.style.transition = "translate .45s cubic-bezier(.16,1,.3,1), color .3s, box-shadow .3s, transform .3s";
    el.addEventListener("mousemove", move);
    el.addEventListener("mouseleave", leave);
    return () => {
      el.removeEventListener("mousemove", move);
      el.removeEventListener("mouseleave", leave);
    };
  }, [ref, strength]);
}

/** Nagib u 3D prema mišu (kartice, stubovi cena). */
export function useTilt(ref, max = 7) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !finePointer() || prefersReducedMotion()) return;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1000px) rotateY(${x * max}deg) rotateX(${-y * max}deg)`;
      el.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
      el.style.setProperty("--my", `${(y + 0.5) * 100}%`);
    };
    const leave = () => {
      el.style.transform = "";
    };
    el.addEventListener("mousemove", move);
    el.addEventListener("mouseleave", leave);
    return () => {
      el.removeEventListener("mousemove", move);
      el.removeEventListener("mouseleave", leave);
    };
  }, [ref, max]);
}
