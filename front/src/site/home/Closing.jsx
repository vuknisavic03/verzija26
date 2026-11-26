// Closing.jsx — završni deo početne: drugi programi, pitanja i lepljivo dugme na telefonu.
import { useEffect, useState } from "react";
import programItems from "../../data/programItems";
import { SWT_FAQS } from "../../data/faq";
import { useTranslation } from "../../i18n/LanguageContext";
import { Marquee, Reveal } from "../motion";
import { APPLY, Btn, Fold, PLANE_PATH, PlusSun, TLink, Title, Wrap, cx } from "../ui";

/** Nisi student? — žuta traka sa programima koja klizi. */
export function ProgramsStrip({ onNavigate }) {
  const { t } = useTranslation();
  return (
    <section className="site overflow-hidden bg-brand py-16 text-ink sm:py-20">
      <Marquee speed={60}>
        {programItems.map((p) => (
          <span key={p.href} className="flex items-center">
            <span className="font-poster whitespace-nowrap px-5 text-[clamp(2.4rem,5vw,4.4rem)] font-extrabold leading-none sm:px-8">{p.key ? t(p.key) : p.label}</span>
            <span className="h-3 w-3 rounded-full bg-ink sm:h-4 sm:w-4" />
          </span>
        ))}
      </Marquee>
      <Marquee speed={75} reverse className="mt-2">
        {programItems.map((p) => (
          <span key={p.href} className="flex items-center">
            <span className="font-poster whitespace-nowrap px-5 text-[clamp(2.4rem,5vw,4.4rem)] font-extrabold leading-none text-transparent [-webkit-text-stroke:1.5px_var(--color-ink)] sm:px-8">
              {p.key ? t(p.key) : p.label}
            </span>
            <svg viewBox="0 0 24 24" className="h-6 w-6 rotate-180 text-ink sm:h-8 sm:w-8" fill="currentColor" aria-hidden="true">
              <path d={PLANE_PATH} transform="rotate(90 12 12)" />
            </svg>
          </span>
        ))}
      </Marquee>
      <Wrap className="mt-12 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <Title text="Nisi student? Imamo program i za tebe." size="lg" className="max-w-2xl" />
        <Btn variant="ink" size="lg" href="/programi" onClick={(e) => onNavigate(e, "/programi")} className="shrink-0">
          Svi programi i usluge
        </Btn>
      </Wrap>
    </section>
  );
}

/** Pitanja pre polaska. */
export function Faq({ onNavigate, items = SWT_FAQS.slice(0, 6), title = "Pitanja pre polaska" }) {
  const [open, setOpen] = useState(0);
  return (
    <section className="site bg-white py-24 sm:py-32">
      <Wrap>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <Title text={title} size="xl" className="text-ink" />
              <Reveal delay={120}>
                <p className="mt-7 max-w-sm text-lg leading-relaxed text-ink/70">
                  Nisi našao odgovor? Pozovi{" "}
                  <a href="tel:+381641072004" className="ln-static font-semibold text-ink">
                    064 107 2004
                  </a>{" "}
                  radnim danima od 9 do 17, ili{" "}
                  <TLink href="/kontakt" onClick={(e) => onNavigate(e, "/kontakt")} className="ln-static text-ink">
                    piši nam
                  </TLink>
                  .
                </p>
              </Reveal>
            </div>
          </div>
          <ul className="lg:col-span-7">
            {items.map((faq, i) => (
              <li key={faq.q} className={cx("border-b-2 transition-colors duration-500", open === i ? "border-ink" : "border-ink/10")}>
                <button
                  type="button"
                  aria-expanded={open === i}
                  aria-controls={`faq-${i}`}
                  onClick={() => setOpen(open === i ? -1 : i)}
                  className="flex w-full items-center justify-between gap-6 py-6 text-left"
                >
                  <span className="text-[19px] font-semibold leading-snug tracking-[-0.015em] text-ink sm:text-[21px]">{faq.q}</span>
                  <PlusSun open={open === i} />
                </button>
                <Fold open={open === i} id={`faq-${i}`}>
                  <p className="max-w-2xl pb-7 text-[17px] leading-relaxed text-ink/70">{faq.a}</p>
                </Fold>
              </li>
            ))}
          </ul>
        </div>
      </Wrap>
    </section>
  );
}

/** Lepljivo dugme na telefonu (krije se pri završnom pozivu). */
export function StickyApply({ onNavigate }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const end = document.getElementById("zavrsni-poziv");
      const nearEnd = end ? end.getBoundingClientRect().top < window.innerHeight : false;
      setShow(window.scrollY > 900 && !nearEnd);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div
      className={cx(
        "site sticky-apply fixed bottom-5 left-4 right-[5.25rem] z-40 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] sm:hidden",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      )}
    >
      <Btn block size="lg" variant="sun" href={APPLY} onClick={(e) => onNavigate(e, APPLY)} className="h-14 shadow-[0_16px_30px_-12px_rgb(35_31_32/0.5)]">
        Prijavi se besplatno
      </Btn>
    </div>
  );
}
