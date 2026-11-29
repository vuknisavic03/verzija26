// ui.jsx — osnovni delovi javnog sajta v3 („Letnja smena").
// Žuta = sunce (akcija, pažnja), ink = noć (dubina, kontrast). Natpisi: Big Shoulders Display. Tekst: Onest.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cx } from "../components/ui";
import { ParallaxPhoto } from "./parallax";
import { PLANE_PATH } from "./glyphs";
import { Reveal, SplitReveal, useMagnetic } from "./motion";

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

// Sva dugmad su bela sa crnim slovima. Akcenat je na hoveru i zavisi od podloge:
// light — dugme na beloj ili žutoj podlozi: na hover se puni crnom, slova postaju žuta;
// dark — dugme na tamnoj podlozi ili fotografiji: na hover se puni žutom, slova ostaju crna.
const BTN = {
  light: "sbtn-light",
  dark: "sbtn-dark",
};
const BTN_SIZE = {
  sm: "h-11 px-5 text-[15px] font-semibold tracking-[-0.01em]",
  md: "h-12 px-6 text-[15px] font-semibold tracking-[-0.01em]",
  lg: "h-14 px-8 text-[16.5px] font-semibold tracking-[-0.01em] sm:h-15",
  // veliki odgovor (kviz): natpisno pismo
  xl: "font-poster h-20 px-8 text-[2.6rem] font-extrabold rounded-[18px] sm:h-24 sm:text-[3rem]",
};

/** Belo dugme: na hover se puni odozdo, a natpis se zamenjuje istim natpisom u boji akcenta. */
export function Btn({ variant = "light", size = "md", block = false, href, className = "", children, onClick, type = "button", magnetic = true, ...props }) {
  const ref = useRef(null);
  useMagnetic(magnetic && !block ? ref : NO_REF);
  const cls = cx(
    "sbtn inline-flex select-none items-center justify-center bg-white text-ink transition-[box-shadow,transform] duration-300 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60",
    size !== "xl" && "rounded-[14px]",
    BTN[variant] || BTN.light,
    BTN_SIZE[size],
    block && "w-full",
    className
  );
  const label = (
    <span className="sbtn-label">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
  if (href) {
    return (
      <a ref={ref} href={href} onClick={onClick} className={cls} {...props}>
        {label}
      </a>
    );
  }
  return (
    <button ref={ref} type={type} onClick={onClick} className={cls} {...props}>
      {label}
    </button>
  );
}
const NO_REF = { current: null };

/** Link sa podvlačenjem koje se ispisuje sleva. Pismo i veličinu daje className (npr. t-link); inače nasleđuje tekst oko sebe. */
export function TLink({ href, onClick, className = "", children, ...props }) {
  return (
    <a href={href} onClick={onClick} className={cx("ln", className)} {...props}>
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

/**
 * Zaglavlje sekcije, isto na celom sajtu: naslov levo, uvod (t-lead) i link desno, poravnati po dnu.
 * Na telefonu uvod ide ispod naslova. tone="dark" na tamnoj podlozi.
 */
export function SectionHead({ title, size = "xl", lead, link, tone = "light", className = "" }) {
  const dark = tone === "dark";
  return (
    <div className={cx("grid gap-6 sm:gap-7 lg:grid-cols-12 lg:items-end lg:gap-10", className)}>
      <Title text={title} size={size} className={cx("lg:col-span-7", dark ? "text-white" : "text-ink")} />
      {(lead || link) && (
        <Reveal delay={140} className="lg:col-span-5 lg:pb-2">
          <div className="max-w-[30rem] lg:ml-auto">
            {lead && <p className={cx("t-lead", dark ? "text-white" : "text-ink")}>{lead}</p>}
            {link && <div className={lead ? "mt-5" : ""}>{link}</div>}
          </div>
        </Reveal>
      )}
    </div>
  );
}

/**
 * Uvod unutrašnje strane: ogroman naslov + kratak uvod. Sa fotografijom (photo): ispod uvoda je velika
 * fotografija koja klizi sporije od strane. children = dodatak ispod uvoda.
 */
export function PageIntro({ title, lead, children, tone = "light", aside, photo, photoPosition }) {
  const dark = tone === "dark";
  return (
    <section className={cx("relative isolate overflow-hidden pt-36 sm:pt-44", photo ? "pb-2 sm:pb-4" : "pb-16 sm:pb-24", dark ? "bg-ink text-white" : "bg-white text-ink")}>
      <Wrap>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className={aside ? "lg:col-span-8" : "lg:col-span-11"}>
            <Title as="h1" size="xxl" text={title} immediate />
            {lead && <p className={cx("t-lead mt-8 max-w-[34rem]", dark ? "text-white" : "text-ink")}>{lead}</p>}
            {children}
          </div>
          {aside && <div className="lg:col-span-4">{aside}</div>}
        </div>
      </Wrap>
      {photo && (
        <div className="relative mt-12 px-2 sm:mt-20 sm:px-4">
          <ParallaxPhoto
            name={photo}
            eager
            position={photoPosition}
            py="10%"
            scale={1.24}
            className="px-clip h-[clamp(22rem,64svh,46rem)] rounded-[2.5rem] [--cr:2.5rem] [--cr-end:2.5rem] [--cx:4%] [--cy:3%] sm:rounded-[3.5rem] sm:[--cr-end:3.5rem] sm:[--cr:3.5rem]"
          />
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

/** Plus koji se okreće u minus: belo dugme, otvoreno je crno sa žutim znakom. dark — na tamnoj podlozi. */
export function PlusSun({ open, dark = false, className = "" }) {
  // zatvoren: belo dugme; na hover reda (roditelj ima klasu group) puni se kao i ostala dugmad
  const off = dark
    ? "bg-white text-ink group-hover:bg-brand"
    : "bg-white text-ink shadow-[inset_0_0_0_1px_rgb(35_31_32/0.14)] group-hover:bg-ink group-hover:text-brand group-hover:shadow-none";
  const on = dark ? "bg-brand text-ink" : "bg-ink text-brand";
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
  return <span className={cx("inline-flex items-center rounded-full px-3.5 py-1.5 text-[14px] font-semibold leading-tight", tones[tone], className)}>{children}</span>;
}

/** Navigacioni klik: SPA ruter iz App-a. */
export const goTo = (onNavigate) => (href) => (e) => onNavigate?.(e, href);

/**
 * Traka za izbor (programi, rubrike): crna podloga sa žutim natpisom klizi do izabrane stavke.
 * Lepi se ispod plutajućeg zaglavlja. items: [{ id, label }]
 */
export function PillBar({ items, value, onChange, label }) {
  const list = useRef(null);
  const pill = useRef(null);
  // Ivice trake blede kad ima još stavki levo ili desno (da se vidi da traka može da se prevuče).
  const [edges, setEdges] = useState({ l: false, r: false });
  useEffect(() => {
    const box = list.current;
    if (!box) return;
    const update = () => {
      const max = box.scrollWidth - box.clientWidth;
      setEdges({ l: box.scrollLeft > 4, r: box.scrollLeft < max - 4 });
    };
    update();
    box.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      box.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items.length]);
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
      <div
        ref={list}
        className="no-scrollbar relative mx-auto flex max-w-[1400px] gap-1 overflow-x-auto px-5 py-3 sm:px-8 lg:px-12"
        style={{
          maskImage: `linear-gradient(to right, ${edges.l ? "transparent" : "#000"}, #000 3rem, #000 calc(100% - 3rem), ${edges.r ? "transparent" : "#000"})`,
          WebkitMaskImage: `linear-gradient(to right, ${edges.l ? "transparent" : "#000"}, #000 3rem, #000 calc(100% - 3rem), ${edges.r ? "transparent" : "#000"})`,
        }}
        role="tablist"
        aria-label={label}
      >
        <span ref={pill} className="pointer-events-none absolute left-0 top-3 h-11 rounded-[13px] bg-ink transition-[transform,width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" aria-hidden="true" />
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
              it.id === value ? "text-brand" : "text-ink/65 hover:text-ink"
            )}
          >
            {it.label}
          </button>
        ))}
      </div>
    </div>
  );
}
