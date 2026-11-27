// Voices.jsx — iskustva učesnika: jedna izjava u kadru, smenjuju se same (pauza na hover/fokus).
import { Fragment, useEffect, useRef, useState } from "react";
import homeVoices, { VOICES_TOTAL } from "../../data/homeVoices";
import { useTranslation } from "../../i18n/LanguageContext";
import { useInView, useReducedMotion } from "../motion";
import { ArrowIcon, TLink, Wrap, cx } from "../ui";
import { Drift, ParallaxPhoto } from "../parallax";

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
      className="site bg-white px-2 sm:px-4"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Iskustva učesnika"
    >
      <div className="grain relative isolate overflow-hidden rounded-[2.5rem] bg-ink py-20 text-white sm:rounded-[3.5rem] sm:py-28">
      <Wrap>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <span className="font-poster flex h-28 w-28 items-center justify-center rounded-full bg-brand pt-8 text-[9rem] font-black leading-none text-ink sm:h-36 sm:w-36" aria-hidden="true">
              “
            </span>
            <div className="relative mt-12 hidden h-[21rem] lg:block" aria-hidden="true">
              <Drift py="-30px" className="absolute left-0 top-0 w-[70%]">
                <ParallaxPhoto name="prijatelji-zalazak" alt="" sizes="(min-width: 1024px) 14vw, 0px" zoom={false} py="6%" className="aspect-[4/5] rounded-[1.75rem]" />
              </Drift>
              <Drift py="46px" className="absolute left-[44%] top-[46%] w-[56%]">
                <ParallaxPhoto name="prijatelji-more" alt="" sizes="(min-width: 1024px) 11vw, 0px" zoom={false} py="6%" className="aspect-[4/5] rounded-[1.5rem] ring-[6px] ring-ink" />
              </Drift>
            </div>
          </div>
          <div className="lg:col-span-9">
            <figure key={i} aria-live={running ? "off" : "polite"}>
              <blockquote className="max-w-[34em] text-[clamp(1.5rem,2.8vw,2.5rem)] font-medium leading-[1.3] tracking-[-0.02em] text-white" aria-label={tr(v.quote)}>
                {tr(v.quote)
                  .split(" ")
                  .map((w, k, arr) => (
                    <Fragment key={k}>
                      <span aria-hidden="true" className="inline-block animate-[word-in_.7s_cubic-bezier(0.16,1,0.3,1)_both]" style={{ animationDelay: `${Math.min(k, 40) * 22}ms` }}>
                        {w}
                      </span>
                      {k < arr.length - 1 ? " " : null}
                    </Fragment>
                  ))}
              </blockquote>
              <figcaption className="mt-9 flex items-center gap-4">
                <span className="font-poster text-[2rem] font-extrabold leading-none text-brand">{v.name}</span>
                <span className="text-[15px] text-white/70">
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
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white hover:text-ink"
                >
                  <ArrowIcon dir="left" />
                </button>
                <button
                  type="button"
                  onClick={() => setI((x) => (x + 1) % n)}
                  aria-label="Sledeće iskustvo"
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-ink transition-colors hover:bg-white"
                >
                  <ArrowIcon />
                </button>
              </div>
              <ol className="flex flex-1 gap-2" aria-label="Izjave">
                {homeVoices.map((x, k) => (
                  <li key={x.slug} className="flex-1">
                    <button type="button" onClick={() => setI(k)} aria-label={x.name} aria-current={k === i ? "true" : undefined} className="block w-full py-3">
                      <span className="block h-[3px] overflow-hidden rounded-full bg-white/15">
                        <span
                          className={cx("block h-full origin-left bg-brand", k < i ? "scale-x-100" : k > i ? "scale-x-0" : running ? "animate-[fill-x_linear_both]" : "scale-x-100")}
                          style={k === i && running ? { animationDuration: `${DURATION}ms` } : undefined}
                        />
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            <p className="mt-10 max-w-xl text-[16px] leading-relaxed text-white/70">
              {VOICES_TOTAL} učesnika je ocenilo agenciju, mesto i poslodavca. Objavljujemo sve ocene.{" "}
              <TLink href="/iskustva" onClick={(e) => onNavigate(e, "/iskustva")} className="ln-static text-white">
                Pročitaj sva iskustva
              </TLink>
            </p>
          </div>
        </div>
      </Wrap>
      </div>
    </section>
  );
}
