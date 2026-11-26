// Voices.jsx — iskustva učesnika: jedna izjava u kadru, smenjuju se same (pauza na hover/fokus).
import { useEffect, useRef, useState } from "react";
import homeVoices, { VOICES_TOTAL } from "../../data/homeVoices";
import { useTranslation } from "../../i18n/LanguageContext";
import { useInView, useReducedMotion } from "../motion";
import { ArrowIcon, TLink, Wrap, cx } from "../ui";

const DURATION = 8000;

export default function Voices({ onNavigate }) {
  const { lang } = useTranslation();
  const tr = (f) => (typeof f === "string" ? f : f?.[lang] || f?.SR || "");
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const ref = useRef(null);
  const inView = useInView(ref, { once: false, margin: "0px" });
  const n = homeVoices.length;
  const running = !reduced && !paused && inView && n > 1;

  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => setI((x) => (x + 1) % n), DURATION);
    return () => clearTimeout(id);
  }, [running, i, n]);

  if (n === 0) return null;
  const v = homeVoices[i];

  return (
    <section
      ref={ref}
      className="site bg-white py-24 sm:py-32"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Iskustva učesnika"
    >
      <Wrap>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <span className="font-poster flex h-28 w-28 items-center justify-center rounded-full bg-brand pt-8 text-[9rem] font-black leading-none text-ink sm:h-36 sm:w-36" aria-hidden="true">
              “
            </span>
          </div>
          <div className="lg:col-span-9">
            <figure key={i} aria-live={running ? "off" : "polite"}>
              <blockquote className="text-[clamp(1.6rem,3.1vw,2.75rem)] font-medium leading-[1.25] tracking-[-0.02em] text-ink" aria-label={tr(v.quote)}>
                {tr(v.quote)
                  .split(" ")
                  .map((w, k) => (
                    <span key={k} aria-hidden="true" className="inline-block animate-[word-in_.7s_cubic-bezier(0.16,1,0.3,1)_both]" style={{ animationDelay: `${Math.min(k, 40) * 22}ms` }}>
                      {w}&nbsp;
                    </span>
                  ))}
              </blockquote>
              <figcaption className="mt-9 flex items-center gap-4">
                <span className="font-poster text-[2rem] font-extrabold leading-none text-ink">{v.name}</span>
                <span className="text-[15px] text-ink/65">
                  {v.place}, leto {v.year}.
                </span>
              </figcaption>
            </figure>

            <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-6">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setI((x) => (x - 1 + n) % n)}
                  aria-label="Prethodno iskustvo"
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-ink/[0.06] text-ink transition-colors hover:bg-ink hover:text-brand"
                >
                  <ArrowIcon dir="left" />
                </button>
                <button
                  type="button"
                  onClick={() => setI((x) => (x + 1) % n)}
                  aria-label="Sledeće iskustvo"
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-ink text-white transition-colors hover:bg-brand hover:text-ink"
                >
                  <ArrowIcon />
                </button>
              </div>
              <ol className="flex flex-1 gap-2" aria-label="Izjave">
                {homeVoices.map((x, k) => (
                  <li key={x.slug} className="flex-1">
                    <button type="button" onClick={() => setI(k)} aria-label={x.name} aria-current={k === i ? "true" : undefined} className="block w-full py-3">
                      <span className="block h-[3px] overflow-hidden rounded-full bg-ink/12">
                        <span
                          className={cx("block h-full origin-left bg-ink", k < i ? "scale-x-100" : k > i ? "scale-x-0" : running ? "animate-[fill-x_linear_both]" : "scale-x-100")}
                          style={k === i && running ? { animationDuration: `${DURATION}ms` } : undefined}
                        />
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            <p className="mt-10 max-w-xl text-[16px] leading-relaxed text-ink/65">
              {VOICES_TOTAL} učesnika je ocenilo agenciju, mesto i poslodavca. Objavljujemo sve ocene.{" "}
              <TLink href="/iskustva" onClick={(e) => onNavigate(e, "/iskustva")} className="ln-static text-ink">
                Pročitaj sva iskustva
              </TLink>
            </p>
          </div>
        </div>
      </Wrap>
    </section>
  );
}
