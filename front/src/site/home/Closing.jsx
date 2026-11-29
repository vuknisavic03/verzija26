// Closing.jsx — završni deo početne: drugi programi, pitanja i lepljivo dugme na telefonu.
import { useEffect, useState } from "react";
import programItems from "../../data/programItems";
import { SWT_FAQS } from "../../data/faq";
import { useTranslation } from "../../i18n/LanguageContext";
import { Marquee, Reveal, Stagger } from "../motion";
import { APPLY, Btn, Fold, PlusSun, TLink, Title, Wrap, cx } from "../ui";
import { ParallaxPhoto } from "../parallax";

/** Nisi student? — žuta kartica sa programima koji klize (odmah ispod kartice sa iskustvima). */
export function ProgramsStrip({ onNavigate }) {
  const { t } = useTranslation();
  return (
    <section className="site bg-white px-2 sm:px-4">
      <div className="card-in overflow-hidden rounded-[2.5rem] bg-brand py-16 text-ink sm:rounded-[3.5rem] sm:py-20">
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
            <span className="h-3 w-3 rounded-full ring-[1.5px] ring-ink sm:h-4 sm:w-4" />
          </span>
        ))}
      </Marquee>
      <Wrap className="mt-12 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <Title text="Nisi student? Imamo program i za tebe." size="lg" className="max-w-2xl" />
        <Btn size="lg" href="/programi" onClick={(e) => onNavigate(e, "/programi")} className="shrink-0">
          Svi programi i usluge
        </Btn>
      </Wrap>
      </div>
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
                <p className="section-lead mt-7 max-w-[24rem] text-ink">
                  Nisi našao odgovor? Pozovi{" "}
                  <a href="tel:+381641072004" className="ln-static whitespace-nowrap font-bold text-ink">
                    064 107 2004
                  </a>{" "}
                  radnim danima od 9 do 17, ili{" "}
                  <TLink href="/kontakt" onClick={(e) => onNavigate(e, "/kontakt")} className="ln-static font-bold text-ink">
                    piši nam
                  </TLink>
                  .
                </p>
              </Reveal>
              <ParallaxPhoto
                name="staza-dine"
                sizes="(min-width: 1024px) 28vw, 92vw"
                zoom={false}
                py="10%"
                scale={1.24}
                position="50% 60%"
                className="mt-10 aspect-[4/3] w-full rounded-[2rem] sm:aspect-[16/9] lg:aspect-auto lg:h-[min(28rem,calc(100svh-25rem))] lg:w-[min(100%,24rem)] lg:[@media(max-height:720px)]:hidden"
              />
            </div>
          </div>
          <Stagger as="ul" className="lg:col-span-7">
            {items.map((faq, i) => (
              <li key={faq.q} className={cx("border-b-2 transition-colors duration-500", open === i ? "border-ink" : "border-ink/10")}>
                <button
                  type="button"
                  aria-expanded={open === i}
                  aria-controls={`faq-${i}`}
                  onClick={() => setOpen(open === i ? -1 : i)}
                  className="group flex w-full items-center justify-between gap-6 py-6 text-left"
                >
                  <span className="t-lead-sm text-ink">{faq.q}</span>
                  <PlusSun open={open === i} />
                </button>
                <Fold open={open === i} id={`faq-${i}`}>
                  <p className="t-body max-w-2xl pb-7 text-ink/80">{faq.a}</p>
                </Fold>
              </li>
            ))}
          </Stagger>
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
      const vh = window.innerHeight;
      const end = document.getElementById("zavrsni-poziv");
      const nearEnd = end ? end.getBoundingClientRect().top < vh : false;
      // Sklanja se i preko scena koje imaju svoje kontrole pri dnu ekrana (npr. let).
      const covered = [...document.querySelectorAll("[data-no-sticky]")].some((el) => {
        const r = el.getBoundingClientRect();
        return r.top < vh && r.bottom > 0;
      });
      setShow(window.scrollY > 900 && !nearEnd && !covered);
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
      <div className="rounded-[14px] shadow-[0_18px_38px_-14px_rgb(35_31_32/0.6)]">
        <Btn block size="lg" href={APPLY} onClick={(e) => onNavigate(e, APPLY)}>
          Prijavi se besplatno
        </Btn>
      </div>
    </div>
  );
}
