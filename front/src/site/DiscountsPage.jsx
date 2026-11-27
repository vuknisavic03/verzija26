// DiscountsPage.jsx — „Akcije i popusti": garancija, pogodnosti po programima (kao tabla sa ponudom),
// razlozi za raniju prijavu i American Adventure Club (kartica se naginje za mišem).
import { useRef } from "react";
import Logo from "../components/Logo";
import { useTranslation } from "../i18n/LanguageContext";
import { discountGroups as defaultGroups, earlyReasons as defaultReasons, VISA_GUARANTEE } from "../data/discounts";
import { Reveal, useReducedMotion } from "./motion";
import ClosingCta from "./ClosingCta";
import { Btn, CheckMark, PageIntro, Tag, Title, Wrap, cx } from "./ui";

function ClubCard() {
  const card = useRef(null);
  const reduced = useReducedMotion();
  const move = (e) => {
    if (reduced || !card.current) return;
    const r = card.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.current.style.transform = `perspective(900px) rotateY(${x * 16}deg) rotateX(${-y * 16}deg)`;
    card.current.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
    card.current.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
  };
  const leave = () => {
    if (card.current) card.current.style.transform = "";
  };
  return (
    <div className="flex justify-center lg:justify-start" onMouseMove={move} onMouseLeave={leave}>
      <div
        ref={card}
        className="relative flex aspect-[1.586/1] w-full max-w-md flex-col justify-between overflow-hidden rounded-[1.75rem] bg-brand p-7 text-ink shadow-[0_40px_80px_-30px_rgb(0_0_0/0.7)] transition-transform duration-300 ease-out"
        style={{ backgroundImage: "radial-gradient(circle at var(--gx,30%) var(--gy,20%), rgb(255 255 255 / 0.45), transparent 45%)" }}
      >
        <span className="absolute -bottom-24 -right-16 h-64 w-64 rounded-full border-[18px] border-ink/10" aria-hidden="true" />
        <div className="relative flex items-start justify-between">
          <Logo className="h-10 w-auto" />
          <span className="font-poster text-2xl font-extrabold">Club</span>
        </div>
        <div className="relative">
          <p className="text-[14px] font-medium opacity-60">Member</p>
          <p className="font-poster text-[2rem] font-extrabold leading-none">American Adventure Club</p>
        </div>
      </div>
    </div>
  );
}

export default function DiscountsPage({ groups = defaultGroups, reasons = defaultReasons, onNavigate = () => {} }) {
  const { t } = useTranslation();
  const go = (href) => (e) => {
    e.preventDefault();
    onNavigate(e, href);
  };

  return (
    <>
      <PageIntro photo="akcije" photoPosition="50% 74%" title={t("disc.title")} lead={t("disc.subtitle")} />

      {/* Garancija — važi za sve, nije deo izbora popusta */}
      <section className="bg-white px-2 sm:px-4">
        <div className="grain relative isolate overflow-hidden rounded-[2.5rem] bg-ink px-6 py-14 text-white sm:rounded-[3.5rem] sm:px-12 sm:py-20 lg:px-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <span className="flex h-24 w-24 items-center justify-center rounded-[1.75rem] bg-white text-ink sm:h-32 sm:w-32 sm:rounded-[2.25rem]">
                <CheckMark className="h-10 w-10 sm:h-14 sm:w-14" />
              </span>
            </div>
            <div className="lg:col-span-9">
              <p className="text-[15px] font-semibold text-brand">Garancija za sve kandidate</p>
              <Title text={VISA_GUARANTEE.title} size="lg" className="mt-3" />
              <p className="mt-6 max-w-3xl text-[17px] leading-relaxed text-white/70">
                {VISA_GUARANTEE.text} Garancija se ne računa kao popust i važi uz bilo koju izabranu pogodnost.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Grupe popusta: tabla sa ponudom */}
      <section className="bg-white py-20 sm:py-28">
        <Wrap className="space-y-24">
          {groups.map((group) => (
            <div key={group.program}>
              <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
                <Title text={group.program} size="xl" className="text-ink" />
                {group.notice && (
                  <p className="flex max-w-md gap-3 text-[16px] leading-relaxed text-ink/70">
                    <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-brand ring-4 ring-brand/30" aria-hidden="true" />
                    {group.notice}
                  </p>
                )}
              </div>
              <ul className="mt-12 border-t-2 border-ink">
                {group.items.map((item, i) => (
                  <Reveal as="li" key={item.title} delay={i * 60} className="group relative isolate border-b border-ink/12">
                    <span className="absolute inset-y-0 left-0 -z-10 w-0 bg-brand transition-[width] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-full" aria-hidden="true" />
                    <div className="grid gap-4 px-1 py-8 lg:grid-cols-12 lg:gap-10 lg:px-4">
                      <h3 className="font-poster text-[clamp(2rem,3vw,2.8rem)] font-extrabold leading-[0.95] text-ink lg:col-span-4">{item.title}</h3>
                      <p className="text-[16px] leading-relaxed text-ink/75 lg:col-span-5">{item.text}</p>
                      <div className="flex flex-col items-start gap-3 lg:col-span-3 lg:items-end lg:text-right">
                        {item.timing && (
                          <Tag tone={item.timing === "immediate" ? "sun" : "soft"} className={cx(item.timing !== "immediate" && "group-hover:bg-ink/10")}>
                            {item.timingLabel || (item.timing === "immediate" ? "Odmah" : "Na kraju")}
                          </Tag>
                        )}
                        {item.conditionText && <p className="text-[14px] leading-snug text-ink/60">Uslov: {item.conditionText}</p>}
                      </div>
                    </div>
                  </Reveal>
                ))}
              </ul>
            </div>
          ))}
        </Wrap>
      </section>

      {/* Razlozi za raniju prijavu */}
      <section className="bg-brand py-20 text-ink sm:py-28">
        <Wrap>
          <Title text={t("disc.reasonsTitle")} size="xl" className="max-w-4xl" />
          <ol className="mt-14 grid gap-x-16 sm:grid-cols-2">
            {reasons.map((reason, i) => (
              <Reveal as="li" key={reason} delay={(i % 2) * 90} className="flex items-baseline gap-6 border-t-2 border-ink/15 py-6">
                <span className="font-poster w-12 shrink-0 text-[3.4rem] font-black leading-[0.9]">{i + 1}</span>
                <p className="text-[19px] font-medium leading-snug">{reason}</p>
              </Reveal>
            ))}
          </ol>
        </Wrap>
      </section>

      {/* American Adventure Club */}
      <section className="bg-white px-2 py-2 sm:px-4 sm:py-4">
        <div className="grid items-center gap-14 rounded-[2.5rem] bg-ink px-7 py-16 sm:rounded-[3.5rem] sm:px-12 sm:py-20 lg:grid-cols-2 lg:px-20">
          <ClubCard />
          <div className="text-white">
            <Title text={t("disc.clubTitle")} size="lg" />
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-white/70 sm:text-lg">{t("disc.clubBody")}</p>
            <Btn variant="dark" size="lg" className="mt-9" href="/kontakt" onClick={go("/kontakt")}>
              {t("hero.ctaSecondary")}
            </Btn>
          </div>
        </div>
      </section>

      <ClosingCta onNavigate={onNavigate} />
    </>
  );
}
