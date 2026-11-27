// ClosingCta.jsx — završni poziv na prijavu, isti na svim javnim stranama.
// Noćni panel; odozdo izlazi sunce i na sebi nosi akciju.
import { useRef } from "react";
import { useReducedMotion, useScrollProgress } from "./motion";
import { APPLY, Btn, Title, Wrap } from "./ui";
import { SKYLINE } from "./skyline";

export default function ClosingCta({
  title = "Prijave za leto 2027. su otvorene",
  text = "Prijava je besplatna i ne obavezuje. Popuni formular, a mi ti se javljamo sa procenom i sledećim koracima.",
  href = APPLY,
  label = "Prijavi se besplatno",
  onNavigate = () => {},
  id,
}) {
  const scene = useRef(null);
  const sun = useRef(null);
  const reduced = useReducedMotion();
  useScrollProgress(
    scene,
    (p) => {
      const k = Math.min(1, Math.max(0, (p - 0.05) / 0.45));
      const eased = 1 - Math.pow(1 - k, 3);
      if (sun.current) sun.current.style.transform = `translate3d(0, ${(1 - eased) * 38}%, 0)`;
    },
    { mode: "pass", enabled: !reduced }
  );

  return (
    <section id={id} className="site scroll-mt-24 bg-white px-2 pb-2 pt-2 sm:px-4 sm:pb-4">
      <div className="grain relative isolate overflow-hidden rounded-[2.5rem] bg-ink pt-20 text-white sm:rounded-[3.5rem] sm:pt-28">
        <Wrap>
          <Title text={title} size="xxl" className="max-w-[14ch]" />
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-white/70">{text}</p>
        </Wrap>
        <div ref={scene} className="relative mt-14 h-[88vw] sm:h-[56vw] lg:h-[38rem]">
          <div ref={sun} className="absolute left-1/2 top-0 aspect-square w-[175vw] -translate-x-1/2 rounded-full bg-brand will-change-transform sm:w-[125vw] lg:w-[min(112vw,1640px)]" style={{ transform: reduced ? "none" : "translate3d(0, 38%, 0)" }}>
            <div className="flex flex-col items-center gap-4 px-6 pt-[10%] text-ink sm:pt-[7%] lg:pt-[5.5%]">
              <Btn variant="ink" size="lg" href={href} onClick={(e) => onNavigate(e, href)}>
                {label}
              </Btn>
              <a href="tel:+381641072004" className="ln-static text-[16px] font-semibold text-ink">
                ili pozovi 064 107 2004
              </a>
            </div>
          </div>
          {/* Menhetn ispred sunca: sunce izlazi iza grada; grad je ink kao i panel, vidi se samo naspram sunca */}
          <div
            className="px-scope pointer-events-none absolute inset-x-0 top-[calc(17.5vw+8.5rem)] sm:top-[calc(8.75vw+8.5rem)] lg:top-[calc(min(6.2vw,5.6rem)+8.75rem)]"
            aria-hidden="true"
          >
            <div className="px-y" style={{ "--py": "14px" }}>
              <svg viewBox={`0 0 ${SKYLINE.w} ${SKYLINE.h}`} className="block h-auto w-full" preserveAspectRatio="xMidYMin meet">
                <path d={SKYLINE.d} fill="#231f20" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
