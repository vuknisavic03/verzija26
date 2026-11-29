// HomeHero.jsx — žuto nebo, ogroman natpis i Amerika u krugu sunca.
// Dok skroluješ, krug se širi preko celog ekrana i uvodi te u video; na kraju izađu brojke.
// Uz smanjen pokret: isti sadržaj, bez scene (krug miruje, brojke ispod).
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "../../i18n/LanguageContext";
import { CountUp, Marquee, SplitReveal, useMedia, useReducedMotion, useScrollProgress } from "../motion";
import { APPLY, Btn, CheckMark, cx } from "../ui";
import Airliner from "../Airliner";

const PROMISES = ["Prijava je besplatna", "Novac nazad ako viza ne bude odobrena", "Plaćanje na rate"];
const BOARD = [
  { value: "8.123", label: "učesnika do sada" },
  { value: "83", label: "grada u Americi" },
  { value: "45", label: "američkih država" },
];
const PLACES = ["Ocean City", "Honolulu", "Cape Cod", "Wisconsin Dells", "Block Island", "Old Orchard Beach"];

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const k = clamp01((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};
const lerp = (a, b, k) => a + (b - a) * k;

// Telefon dobija uspravni isečak i uspravni prvi kadar; ostali širok kadar.
const CLIP = {
  phone: { video: "/videos/hero-mobile.mp4", poster: "/videos/hero-poster-m.webp" },
  wide: { video: "/videos/hero.mp4", poster: "/videos/hero-poster.webp" },
};
const pickClip = () => (typeof window !== "undefined" && window.matchMedia?.("(max-width: 767px)").matches ? CLIP.phone : CLIP.wide);
// Uz „uštedu podataka" ili na sporoj mreži ostaje samo prvi kadar — video bi pojeo paket, a ne bi stigao na vreme.
const lightData = () => {
  const c = typeof navigator !== "undefined" ? navigator.connection : null;
  return !!c && (c.saveData || /2g|3g/.test(c.effectiveType || ""));
};

/**
 * Video u krugu. Prvi kadar (slika) se preuzima tek posle prvog iscrtavanja, a sam video kad je strana
 * gotova i pregledač slobodan — naslov, dugmad, fontovi i kod dobijaju mrežu prvi.
 */
function Video() {
  const ref = useRef(null);
  const still = useReducedMotion();
  const [clip] = useState(pickClip);
  const [poster, setPoster] = useState(false);
  const [src, setSrc] = useState(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setPoster(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (still || lightData()) return;
    let idle = 0;
    let timer = 0;
    const run = () => setSrc(clip.video);
    const start = () => {
      if (window.requestIdleCallback) idle = window.requestIdleCallback(run, { timeout: 2500 });
      else timer = window.setTimeout(run, 400);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      if (idle) window.cancelIdleCallback?.(idle);
      window.clearTimeout(timer);
    };
  }, [still, clip]);

  // Pušta se samo dok je na ekranu.
  useEffect(() => {
    const v = ref.current;
    if (!v || !src || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play?.().catch(() => {});
      else v.pause?.();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [src]);

  return (
    <>
      {/* Bez pretapanja: slika se prikaže čim stigne (i ona je „glavni sadržaj" prvog ekrana). */}
      {poster && <img src={clip.poster} alt="" decoding="async" className="absolute inset-0 h-full w-full object-cover" />}
      {/* Prvi kadar videa je isti kao slika ispod, pa se prelaz ne vidi. */}
      {!still && src && (
        <video
          ref={ref}
          className="absolute inset-0 h-full w-full object-cover"
          src={src}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
          tabIndex={-1}
        />
      )}
    </>
  );
}

/**
 * Kružni natpis oko sunca i avion koji ga obleće (dekoracija).
 * Svaki sloj koji se vrti je zaseban HTML element — rotaciju radi grafička karta, bez ponovnog crtanja SVG-a.
 */
function Ring({ className = "" }) {
  return (
    <div className={cx("hero-ring-in relative", className)} aria-hidden="true">
      <div className="absolute inset-0 animate-[spin-slow_38s_linear_infinite] will-change-transform">
        <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible">
          <defs>
            <path id="hero-ring" d="M100,100 m-90,0 a90,90 0 1,1 180,0 a90,90 0 1,1 -180,0" />
          </defs>
          <text className="font-poster" fontSize="13" fontWeight="800" letterSpacing="2.2" fill="currentColor">
            <textPath href="#hero-ring">Prijave za leto 2027. su otvorene • Prijave za leto 2027. su otvorene •</textPath>
          </text>
        </svg>
      </div>
      {/* isprekidana orbita */}
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full overflow-visible">
        <circle cx="100" cy="100" r="109" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="1.5 5" strokeLinecap="round" />
      </svg>
      {/* Avion obleće sunce u suprotnom smeru; za njim ostaje trag koji bledi, a ispod njega senka. */}
      <div className="absolute inset-0 animate-[spin-slow_16s_linear_infinite_reverse] will-change-transform">
        <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible">
          <defs>
            <linearGradient id="hero-trail" gradientUnits="userSpaceOnUse" x1="113" y1="-8" x2="199" y2="54">
              <stop offset="0" stopColor="#231f20" stopOpacity="0.7" />
              <stop offset="1" stopColor="#231f20" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M113 -8.2A109 109 0 0 1 198.8 53.9" fill="none" stroke="url(#hero-trail)" strokeWidth="2.2" strokeLinecap="round" />
          <g transform="translate(103 -5) rotate(180) translate(-13 -13)" opacity="0.16">
            <Airliner width="26" height="26" tone="dark" />
          </g>
          <g transform="translate(100 -9) rotate(180) translate(-13 -13)">
            <Airliner width="26" height="26" />
          </g>
        </svg>
      </div>
    </div>
  );
}

export default function HomeHero({ onNavigate }) {
  const { t } = useTranslation();
  // Bez scene: uz smanjen pokret, i na položenom telefonu (nizak ekran ne može da primi naslov, krug i dugmad).
  const reducedMotion = useReducedMotion();
  const short = useMedia("(max-height: 520px) and (orientation: landscape)");
  const reduced = reducedMotion || short;
  const go = (href) => (e) => onNavigate(e, href);

  const scene = useRef(null);
  const lens = useRef(null);
  const shade = useRef(null);
  const copy = useRef(null);
  const ring = useRef(null);
  const stats = useRef(null);
  const media = useRef(null);
  const anchorM = useRef(null);
  const [statsOn, setStatsOn] = useState(false);
  const statsOnRef = useRef(false);
  const anchorD = useRef(null);

  // Dubina uz miš (desktop): video u krugu, kružni natpis i naslov blago se pomeraju različitom brzinom.
  useEffect(() => {
    const el = scene.current;
    if (!el || reduced || !window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) return;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const tick = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      el.style.setProperty("--mx", x.toFixed(4));
      el.style.setProperty("--my", y.toFixed(4));
      raf = Math.abs(tx - x) > 0.001 || Math.abs(ty - y) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e) => {
      if (window.scrollY > window.innerHeight * 1.6) return; // daleko od uvoda — ništa ne računa
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  useScrollProgress(
    scene,
    (p) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const desktop = vw >= 1024;
      // Početni krug upisan je u prazno polje rasporeda (offset* ne zavisi od transform-a).
      const a = desktop ? anchorD.current : anchorM.current;
      const aw = a?.offsetWidth || vw * 0.4;
      const ah = a?.offsetHeight || vh * 0.4;
      const pad = desktop ? 52 : ah < 260 ? 22 : 34;
      const r0 = Math.max(desktop ? 120 : 40, Math.min(aw, ah) / 2 - pad);
      const cx0 = a ? a.offsetLeft + aw / 2 : vw * 0.75;
      const cy0 = a ? a.offsetTop + ah / 2 : vh * 0.6;
      const g = smooth(0.04, 0.72, p);
      const r = lerp(r0, Math.hypot(vw, vh) * 0.62, g);
      const x = lerp(cx0, vw / 2, g);
      const y = lerp(cy0, vh / 2, g);
      if (lens.current) lens.current.style.clipPath = `circle(${r}px at ${x}px ${y}px)`;
      // Sredina kadra (točak) prati krug dok je mali, pa se vraća na sredinu ekrana.
      if (media.current) {
        const k = 1 - g;
        media.current.style.transform = `translate3d(${(cx0 - vw / 2) * k}px, ${(cy0 - vh / 2) * k}px, 0) scale(${1.04 + 0.16 * k})`;
      }
      if (ring.current) {
        const size = r0 * 2 + pad * 2;
        ring.current.style.width = `${size}px`;
        ring.current.style.height = `${size}px`;
        ring.current.style.transform = `translate3d(${x - size / 2}px, ${y - size / 2}px, 0) scale(${r / r0})`;
        ring.current.style.opacity = String(1 - smooth(0.02, 0.22, p));
      }
      const out = smooth(0.02, 0.34, p);
      if (copy.current) {
        copy.current.style.opacity = String(1 - out);
        copy.current.style.transform = `translate3d(0, ${-out * 90}px, 0)`;
        copy.current.style.pointerEvents = out > 0.5 ? "none" : "";
      }
      if (shade.current) shade.current.style.opacity = String(smooth(0.4, 0.8, p));
      const s = smooth(0.66, 0.9, p);
      if (stats.current) {
        stats.current.style.opacity = String(s);
        stats.current.style.transform = `translate3d(0, ${(1 - s) * 40}px, 0)`;
        stats.current.style.pointerEvents = s > 0.5 ? "" : "none";
      }
      // Brojke kreću da broje čim počnu da se pojavljuju (nikad ne stoje na nuli).
      if (s > 0.01 && !statsOnRef.current) {
        statsOnRef.current = true;
        setStatsOn(true);
      }
    },
    { mode: "pin", enabled: !reduced }
  );

  const title = t("hero.title");
  // Ako naslov ima dvotačku, prvi red je deo do nje (lepši prelom na svim jezicima).
  const colon = title.indexOf(":");
  const titleLines = colon > 0 && colon < title.length - 1 ? [title.slice(0, colon + 1), title.slice(colon + 1).trim()] : title;

  const headline = (
    <div ref={copy} className={cx("relative z-10 flex flex-col justify-between pb-6 pt-24 sm:pb-12 sm:pt-32 lg:pt-36", reduced ? "gap-10" : "h-full gap-6 [translate:calc(var(--mx,0)*-7px)_calc(var(--my,0)*-5px)]")}>
      {/* Prazna polja u koja se upisuje početni krug (telefon: između naslova i akcija; desktop: desno). */}
      <div ref={anchorD} className="pointer-events-none absolute right-[3%] top-[18%] hidden h-[74%] w-[40%] lg:block" aria-hidden="true" />
      <div className="px-5 sm:px-8 lg:px-12">
        <SplitReveal
          as="h1"
          immediate
          text={titleLines}
          className="font-poster max-w-[13ch] text-[clamp(2.7rem,min(11.4vw,7.4svh),6rem)] font-black leading-[0.92] tracking-[-0.015em] text-ink sm:text-[clamp(3.4rem,min(10vw,8.4svh),7rem)] lg:max-w-[12ch] lg:text-[clamp(3.8rem,min(8.2vw,12.6svh),9.4rem)]"
        />
      </div>
      {!reduced && <div ref={anchorM} className="pointer-events-none min-h-0 flex-1 lg:hidden" aria-hidden="true" />}
      <div className={cx("flex flex-col gap-5 px-5 sm:gap-6 sm:px-8 lg:px-12", !reduced && "lg:max-w-[58%]")}>
        <p className="hero-in t-lead hero-lead max-w-[30rem] text-ink" style={{ "--d": "360ms" }}>
          {t("hero.subtitle")}
        </p>
        {/* na telefonu dugmad ostavljaju mesta za dugme ćaskanja u donjem desnom uglu */}
        <div className="hero-in flex flex-col gap-3 max-sm:pr-16 sm:flex-row" style={{ "--d": "480ms" }}>
          <Btn size="lg" href={APPLY} onClick={go(APPLY)}>
            {t("hero.ctaApply")}
          </Btn>
          <a href="#zarada" className="t-link inline-flex h-14 items-center self-start px-1 text-ink sm:h-15 sm:self-auto sm:px-3 max-lg:[@media(max-height:760px)]:hidden">
            <span className="ln-static">Izračunaj zaradu</span>
          </a>
        </div>
        <ul className="hero-in hidden flex-wrap gap-x-6 gap-y-2 sm:flex [@media(max-height:640px)]:hidden" style={{ "--d": "600ms" }}>
          {PROMISES.map((x) => (
            <li key={x} className="t-label flex items-center gap-2 text-ink">
              <CheckMark className="h-4 w-4" />
              {x}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  const statList = (light, active) => (
    <dl className="grid grid-cols-3 gap-4 sm:gap-10">
      {BOARD.map((b) => (
        <div key={b.label} className={cx("border-t-[3px] pt-4", light ? "border-brand" : "border-ink")}>
          <dd className={cx("font-poster text-[clamp(2.8rem,8vw,7.5rem)] font-black leading-[0.95]", light ? "text-brand" : "text-ink")}>
            <CountUp value={b.value} active={active} />
          </dd>
          <dt className={cx("t-label mt-2", light ? "text-white/85" : "text-ink/75")}>{b.label}</dt>
        </div>
      ))}
    </dl>
  );

  if (reduced) {
    return (
      <>
        <section className="site relative overflow-hidden bg-brand">
          <div className="relative grid lg:grid-cols-12">
            <div className="lg:col-span-7">{headline}</div>
            <div className="relative px-5 pb-14 pt-4 sm:px-8 lg:col-span-5 lg:flex lg:items-center lg:pt-28">
              <div className="relative mx-auto aspect-square w-full max-w-[min(30rem,85svh)] overflow-hidden rounded-full">
                <Video />
              </div>
            </div>
          </div>
        </section>
        <section className="site bg-ink py-14 text-white">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">{statList(true, undefined)}</div>
        </section>
        <PlacesBand />
      </>
    );
  }

  return (
    <>
      <section ref={scene} className="site relative h-[230svh] bg-brand" aria-label={title}>
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          {/* Amerika u krugu sunca */}
          <div ref={lens} className="absolute inset-0 overflow-hidden bg-ink will-change-[clip-path]" style={{ clipPath: "circle(0px at 76% 60%)" }}>
            <div ref={media} className="absolute inset-0 will-change-transform [translate:calc(var(--mx,0)*-16px)_calc(var(--my,0)*-12px)]">
              <Video />
            </div>
            <div ref={shade} className="absolute inset-0 bg-linear-to-t from-ink via-ink/55 to-ink/25 opacity-0" aria-hidden="true" />
          </div>
          <div ref={ring} className="pointer-events-none absolute left-0 top-0 text-ink will-change-transform [translate:calc(var(--mx,0)*20px)_calc(var(--my,0)*14px)]" aria-hidden="true">
            <Ring className="h-full w-full" />
          </div>

          {headline}

          {/* Brojke na kraju scene */}
          <div ref={stats} className="absolute inset-x-0 bottom-0 z-20 pb-10 text-white opacity-0 sm:pb-14">
            <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
              {statList(true, statsOn)}
            </div>
          </div>
        </div>
      </section>
      <PlacesBand />
    </>
  );
}

/** Traka sa mestima: ime, sunce, ime… */
function PlacesBand() {
  return (
    <div className="site relative z-10 overflow-hidden bg-ink py-5 text-white sm:py-7">
      <Marquee speed={42}>
        {PLACES.map((p) => (
          <span key={p} className="flex items-center">
            <span className="font-poster whitespace-nowrap px-6 text-[clamp(2rem,4.6vw,4rem)] font-extrabold leading-none sm:px-10">{p}</span>
            <span className="h-4 w-4 rounded-full bg-brand sm:h-6 sm:w-6" />
          </span>
        ))}
      </Marquee>
    </div>
  );
}
