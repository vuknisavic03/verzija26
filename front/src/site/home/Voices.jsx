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
      className="site join-b join-brand px-2 [--join:2.5rem] sm:px-4 sm:[--join:3.5rem]"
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
            <span className="font-poster hidden h-24 text-[11rem] font-black leading-[0.9] text-brand lg:block" aria-hidden="true">
              “
            </span>
            {/* dve fotografije koje plutaju različitom brzinom (i na telefonu) */}
            <div className="relative h-[19rem] max-w-[26rem] sm:h-[22rem] lg:mt-10 lg:h-[21rem]" aria-hidden="true">
              <Drift py="-38px" className="absolute left-0 top-0 w-[62%] lg:w-[70%]">
                <ParallaxPhoto name="prijatelji-zalazak" alt="" sizes="(min-width: 1024px) 14vw, 60vw" zoom={false} py="8%" className="aspect-[4/5] rounded-[1.75rem]" />
              </Drift>
              <Drift py="54px" className="absolute left-[40%] top-[38%] w-[52%] lg:left-[44%] lg:top-[46%] lg:w-[56%]">
                <ParallaxPhoto name="prijatelji-more" alt="" sizes="(min-width: 1024px) 11vw, 50vw" zoom={false} py="8%" className="aspect-[4/5] rounded-[1.5rem] ring-[6px] ring-ink" />
              </Drift>
            </div>
          </div>
          <div className="lg:col-span-9">
            <figure key={i} aria-live={running ? "off" : "polite"}>
              <blockquote className="font-poster max-w-[30em] text-[clamp(1.85rem,3.2vw,3rem)] font-semibold leading-[1.08] text-white" aria-label={tr(v.quote)}>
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
              <figcaption className="mt-9 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="font-poster text-[2rem] font-extrabold leading-none text-brand">{v.name}</span>
                <span className="text-[16px] text-white/75">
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
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-ink transition-colors hover:bg-brand"
                >
                  <ArrowIcon dir="left" />
                </button>
                <button
                  type="button"
                  onClick={() => setI((x) => (x + 1) % n)}
                  aria-label="Sledeće iskustvo"
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-ink transition-colors hover:bg-brand"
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

            <p className="t-lead-sm mt-10 max-w-[34rem] text-white/85">
              {VOICES_TOTAL} učesnika je ocenilo agenciju, mesto i poslodavca. Objavljujemo sve ocene.{" "}
              <TLink href="/iskustva" onClick={(e) => onNavigate(e, "/iskustva")} className="ln-static font-bold text-white">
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
