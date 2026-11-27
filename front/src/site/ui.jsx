// ui.jsx — osnovni delovi javnog sajta v3 („Letnja smena").
// Žuta = sunce (akcija, pažnja), ink = noć (dubina, kontrast). Natpisi: Big Shoulders Display. Tekst: Onest.
import { useLayoutEffect, useRef } from "react";
import { cx } from "../components/ui";
import { ParallaxPhoto } from "./parallax";
import { PLANE_PATH } from "./glyphs";
import { SplitReveal, useMagnetic, useScrollProgress, useReducedMotion } from "./motion";

export { cx };

export const APPLY = "/prijava-online?program=work-and-travel";

/** Omotač stranice: široko polje, velike margine. */
export function Wrap({ className = "", children, ...props }) {
  return (
    <div className={cx("mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-12", className)} {...props}>
      {children}
    </div>
  );
}

const BTN = {
  ink: "bg-ink text-white hover:text-ink [--sun-fill:var(--color-brand)]",
  sun: "bg-brand text-ink hover:text-brand [--sun-fill:var(--color-ink)]",
  light: "bg-white text-ink hover:text-ink [--sun-fill:var(--color-brand)]",
  line: "bg-transparent text-current ring-2 ring-inset ring-current hover:text-ink hover:ring-brand [--sun-fill:var(--color-brand)]",
};
const BTN_SIZE = {
  md: "h-12 pl-10 pr-6 text-[15px]",
  lg: "h-15 pl-12 pr-8 text-[17px]",
};

/** Dugme „sunce izlazi": tačka levo se na hover razlije preko celog dugmeta. */
export function Btn({ variant = "ink", size = "md", block = false, href, className = "", children, onClick, type = "button", magnetic = true, ...props }) {
  const ref = useRef(null);
  useMagnetic(magnetic && !block ? ref : NO_REF);
  const cls = cx(
    "btn-sun inline-flex select-none items-center justify-center rounded-[14px] font-semibold tracking-[-0.01em] transition-[color,box-shadow,transform] duration-300 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60",
    BTN[variant],
    BTN_SIZE[size],
    block && "w-full",
    className
  );
  if (href) {
    return (
      <a ref={ref} href={href} onClick={onClick} className={cls} {...props}>
        {children}
      </a>
    );
  }
  return (
    <button ref={ref} type={type} onClick={onClick} className={cls} {...props}>
      {children}
    </button>
  );
}
const NO_REF = { current: null };

/** Link sa podvlačenjem koje se ispisuje sleva. */
export function TLink({ href, onClick, className = "", children, ...props }) {
  return (
    <a href={href} onClick={onClick} className={cx("ln font-semibold", className)} {...props}>
      {children}
    </a>
  );
}

/** Naslov sekcije u natpisnom pismu, reči izlaze iz proreza. */
export function Title({ as = "h2", text, className = "", size = "xl", delay = 0, immediate = false }) {
  const sizes = {
    hero: "text-[clamp(3.8rem,13.5vw,13.5rem)] leading-[0.9]",
    xxl: "text-[clamp(3.3rem,9.4vw,9rem)] leading-[0.92]",
    xl: "text-[clamp(2.8rem,6.6vw,6.4rem)] leading-[0.94]",
    lg: "text-[clamp(2.25rem,4.4vw,4.2rem)] leading-[0.98]",
  };
  return <SplitReveal as={as} text={text} delay={delay} immediate={immediate} className={cx("font-poster font-extrabold tracking-[-0.012em]", sizes[size], className)} />;
}

/** Sunčev disk — dekorativan. */
export function Sun({ className = "", style }) {
  return <span aria-hidden="true" className={cx("block rounded-full bg-brand", className)} style={style} />;
}

/**
 * Uvod unutrašnje strane: ogroman naslov + kratak uvod. Sa fotografijom (photo): ispod uvoda je velika
 * fotografija koja klizi sporije od strane, a iza nje sunce koje pri skrolu zalazi iza fotografije.
 * Bez fotografije: sunce izlazi iz donjeg desnog ugla i spušta se. children = dodatak ispod uvoda.
 */
export function PageIntro({ title, lead, children, tone = "light", aside, photo, photoPosition }) {
  const ref = useRef(null);
  const sun = useRef(null);
  const reduced = useReducedMotion();
  useScrollProgress(
    ref,
    (p) => {
      if (!sun.current) return;
      if (photo) {
        // Sunce iza fotografije: na vrhu strane viri, a dok skroluješ prvih ~70% ekrana zađe iza nje.
        const k = Math.min(1, window.scrollY / (window.innerHeight * 0.7));
        sun.current.style.transform = `translate3d(0, ${k * 75}%, 0)`;
      } else sun.current.style.transform = `translate3d(0, ${p * 38}%, 0) scale(${1 - p * 0.12})`;
    },
    { mode: "pass", enabled: !reduced }
  );
  const dark = tone === "dark";
  return (
    <section
      ref={ref}
      className={cx("relative isolate overflow-hidden pt-36 sm:pt-44", photo ? "pb-2 sm:pb-4" : "pb-16 sm:pb-24", dark ? "bg-ink text-white" : "bg-white text-ink")}
    >
      {!photo && (
        <div className="pointer-events-none absolute -bottom-[42vw] -right-[22vw] -z-10 sm:-bottom-[30vw] sm:-right-[10vw] lg:-bottom-[25vw] lg:-right-[6vw]" aria-hidden="true">
          <span ref={sun} className="block h-[78vw] w-[78vw] rounded-full bg-brand will-change-transform sm:h-[58vw] sm:w-[58vw] lg:h-[46vw] lg:w-[46vw]" />
        </div>
      )}
      <Wrap>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className={aside ? "lg:col-span-8" : "lg:col-span-11"}>
            <Title as="h1" size="xxl" text={title} immediate />
            {lead && <p className={cx("mt-8 max-w-2xl text-lg leading-relaxed sm:text-xl", dark ? "text-white/75" : "text-ink/70")}>{lead}</p>}
            {children}
          </div>
          {aside && <div className="lg:col-span-4">{aside}</div>}
        </div>
      </Wrap>
      {photo && (
        <div className="relative mt-14 px-2 sm:mt-20 sm:px-4">
          {/* sunce iza fotografije: viri iznad gornje ivice i zalazi dok skroluješ */}
          <div className="pointer-events-none absolute -top-[13vw] right-[7%] -z-10 sm:-top-[9vw] lg:-top-[6.5vw]" aria-hidden="true">
            <span ref={sun} className="block h-[40vw] w-[40vw] rounded-full bg-brand will-change-transform sm:h-[28vw] sm:w-[28vw] lg:h-[22vw] lg:w-[22vw]" />
          </div>
          <ParallaxPhoto name={photo} eager position={photoPosition} className="h-[clamp(19rem,62svh,46rem)] rounded-[2.25rem] sm:rounded-[3.5rem]" />
        </div>
      )}
    </section>
  );
}

/** Harmonika sa animiranom visinom (jedan red). */
export function Fold({ open, children, id }) {
  return (
    <div id={id} className="fold" data-open={open}>
      <div>{children}</div>
    </div>
  );
}

/** Plus koji se okreće u minus. */
export function PlusSun({ open, onSun = false, className = "" }) {
  const on = onSun ? "bg-ink text-brand" : "bg-brand text-ink";
  const off = onSun ? "bg-ink/10 text-ink" : "bg-ink/[0.06] text-current";
  return (
    <span
      aria-hidden="true"
      className={cx("relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors duration-300", open ? on : off, className)}
    >
      <span className="absolute h-[2px] w-4 rounded bg-current" />
      <span className={cx("absolute h-4 w-[2px] rounded bg-current transition-transform duration-500", open && "rotate-90 scale-y-0")} />
    </span>
  );
}

export const ArrowIcon = ({ className = "h-5 w-5", dir = "right" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cx(className, dir === "left" && "rotate-180")} aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/** Avion odozgo, nos gleda udesno (rotacija prati pravac kretanja). */
export { PLANE_PATH };
export function PlaneGlyph({ className = "h-6 w-6", style }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} fill="currentColor" aria-hidden="true">
      <path d={PLANE_PATH} transform="rotate(90 12 12)" />
    </svg>
  );
}

export const CheckMark = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

/** Kratka oznaka (npr. „Ograničen broj mesta") — rečenični oblik, ne verzal. */
export function Tag({ children, tone = "ink", className = "" }) {
  const tones = {
    ink: "bg-ink text-white",
    sun: "bg-brand text-ink",
    soft: "bg-ink/[0.07] text-ink",
    glass: "bg-white/12 text-white",
  };
  return <span className={cx("inline-flex items-center rounded-full px-3.5 py-1.5 text-[13px] font-semibold", tones[tone], className)}>{children}</span>;
}

/** Navigacioni klik: SPA ruter iz App-a. */
export const goTo = (onNavigate) => (href) => (e) => onNavigate?.(e, href);

/**
 * Traka za izbor (programi, rubrike): žuta podloga klizi do izabrane stavke.
 * Lepi se ispod plutajućeg zaglavlja. items: [{ id, label }]
 */
export function PillBar({ items, value, onChange, label }) {
  const list = useRef(null);
  const pill = useRef(null);
  useLayoutEffect(() => {
    const el = list.current?.querySelector(`[data-id="${CSS.escape(String(value))}"]`);
    if (!el || !pill.current) return;
    pill.current.style.width = `${el.offsetWidth}px`;
    pill.current.style.transform = `translateX(${el.offsetLeft}px)`;
    // Izabrana stavka u vidno polje trake (bez skrola cele strane).
    const box = list.current;
    box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.offsetWidth / 2, behavior: "smooth" });
  }, [value, items.length]);

  return (
    <div className="under-header sticky z-30 border-y border-ink/10 bg-white/92 backdrop-blur-xl">
      <div ref={list} className="no-scrollbar relative mx-auto flex max-w-[1400px] gap-1 overflow-x-auto px-5 py-3 sm:px-8 lg:px-12" role="tablist" aria-label={label}>
        <span ref={pill} className="pointer-events-none absolute left-0 top-3 h-11 rounded-[13px] bg-brand transition-[transform,width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" aria-hidden="true" />
        {items.map((it) => (
          <button
            key={it.id}
            data-id={it.id}
            type="button"
            role="tab"
            aria-selected={it.id === value}
            onClick={() => onChange(it.id)}
            className={cx(
              "relative z-10 h-11 shrink-0 whitespace-nowrap rounded-[13px] px-4 text-[15px] font-semibold transition-colors duration-300",
              it.id === value ? "text-ink" : "text-ink/65 hover:text-ink"
            )}
          >
            {it.label}
          </button>
        ))}
      </div>
    </div>
  );
}
