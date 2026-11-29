// DiscountsPage.jsx — „Akcije i popusti": garancija, pogodnosti po programima (kao tabla sa ponudom),
// razlozi za raniju prijavu i American Adventure Club (kartica se naginje za mišem).
import { useRef } from "react";
import Logo from "../components/Logo";
import { useTranslation } from "../i18n/LanguageContext";
import { discountGroups as defaultGroups, earlyReasons as defaultReasons, VISA_GUARANTEE } from "../data/discounts";
import { Reveal, Stagger, useReducedMotion } from "./motion";
import ClosingCta from "./ClosingCta";
import { Btn, CheckMark, cx, PageIntro, SectionHead, Tag, Title, Wrap } from "./ui";

// Kratka verzija za ovu stranu: iznos stoji krupno, a kada se obračunava — u oznaci. Zato opis ne ponavlja
// ni iznos ni „poslednju ratu" (podaci u data/discounts.js ostaju puni: koriste ih portal i ugovor).
const SHORT = {
  family: { text: "Za braću i sestre koji se finansiraju iz istog budžeta. Popust dobija svako.", value: "$50" },
  group: { text: "Za grupu od najmanje pet kandidata prijavljenih istog dana, ako bar pet dobije vizu i posao.", value: "$100", unit: "svakom" },
  adventure_club: { text: "Za ranije učesnike Work and Travel programa preko naše agencije.", value: "$100" },
  cashback: { text: "Za svakog prijatelja kog prijaviš, kad dobije vizu i posao.", value: "$100", unit: "po prijatelju" },
  pay_after_visa: { text: "Uz ugovor uplaćuješ 20% cene paketa, a ostatak posle vize (opcija A). Do popune mesta.", when: "Posle vize" },
  pay_when_earn: { text: "Manji deo plaćaš pre polaska, a veći po povratku, najkasnije do 12. 10. 2027. Broj mesta je ograničen.", when: "Po povratku" },
  pay_in_full_300: { text: "Ceo program plaćaš odjednom (opcija B).", value: "$300" },
  lifeguard_early_bird: { text: "Za spasioce koji se prijave i dobiju posao dok traje akcija, do popune kvote.", value: "$300" },
  "hs-installments": { when: "Na rate" },
  "intern-250": { when: "Do vize" },
  "intern-50-50": { when: "Pola-pola" },
};
const whenOf = (item) => SHORT[item.id]?.when || (item.timing === "immediate" ? "Odmah" : "Na poslednjoj rati");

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
        <div className="relative flex items-start justify-between">
          <Logo className="h-10 w-auto" />
          <span className="font-poster text-2xl font-extrabold">Club</span>
        </div>
        <div className="relative">
          <p className="t-label opacity-60">Member</p>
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
        <div className="card-in grain relative isolate overflow-hidden rounded-[2.5rem] bg-ink px-6 py-14 text-white sm:rounded-[3.5rem] sm:px-12 sm:py-20 lg:px-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <span className="flex h-24 w-24 items-center justify-center rounded-[1.75rem] bg-white text-ink sm:h-32 sm:w-32 sm:rounded-[2.25rem]">
                <CheckMark className="h-10 w-10 sm:h-14 sm:w-14" />
              </span>
            </div>
            <div className="lg:col-span-9">
              <p className="t-label text-brand">Garancija za sve kandidate</p>
              <Title text={VISA_GUARANTEE.title} size="lg" className="mt-3" />
              <p className="t-lead-sm mt-6 max-w-3xl text-white/85">
                Ako ambasada odbije vizu, a ispunjavaš uslove iz ugovora, vraćamo sav novac uplaćen za program. Važi uz svaku pogodnost.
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
              <SectionHead
                title={group.program}
                lead={group.notice ? "Jedna pogodnost po prijavi. Izbor možeš da promeniš do konačnog obračuna." : undefined}
              />
              <Stagger as="ul" step={60} className="mt-12 border-t-2 border-ink sm:mt-16">
                {group.items.map((item) => {
                  const short = SHORT[item.id] || {};
                  return (
                    <li key={item.title} className="group relative isolate border-b border-ink/12">
                      <span className="absolute inset-y-0 left-0 -z-10 w-0 bg-brand transition-[width] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-full" aria-hidden="true" />
                      {/* Naziv i kada se obračunava levo, opis u sredini, iznos desno — iznosi su poravnati udesno, jedan ispod drugog. */}
                      <div className="grid gap-x-10 gap-y-3 px-1 py-7 sm:grid-cols-[1fr_auto] lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-4">
                        <div className="lg:col-span-4">
                          <h3 className="font-poster text-[clamp(2rem,3vw,2.8rem)] font-extrabold leading-[0.95] text-ink">{item.title}</h3>
                          {item.timing && (
                            <div className="mt-3">
                              <Tag tone={item.timing === "immediate" ? "sun" : "soft"} className={cx("whitespace-nowrap transition-colors duration-500", item.timing === "immediate" ? "group-hover:bg-ink group-hover:text-brand" : "group-hover:bg-ink/10")}>
                                {whenOf(item)}
                              </Tag>
                            </div>
                          )}
                        </div>
                        <p className="t-body max-w-[34rem] text-ink/80 sm:col-start-1 lg:col-span-5 lg:col-start-auto">{short.text || item.text}</p>
                        {short.value && !item.title.includes(short.value) && (
                          <p className="text-ink sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:self-center sm:text-right lg:col-span-3 lg:col-start-auto lg:row-span-1 lg:row-start-auto">
                            <span className="font-poster block text-[clamp(2.6rem,3.6vw,3.4rem)] font-black leading-none tabular-nums">{short.value}</span>
                            {short.unit && <span className="t-label mt-1.5 block text-ink/70">{short.unit}</span>}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </Stagger>
            </div>
          ))}
        </Wrap>
      </section>

      {/* Razlozi za raniju prijavu: žuta kartica, a odmah ispod nje Club kartica (isti razmak kao između ostalih kartica) */}
      <section className="bg-white px-2 pb-2 sm:px-4 sm:pb-4">
        <div className="card-in rounded-[2.5rem] bg-brand py-20 text-ink sm:rounded-[3.5rem] sm:py-28">
        <Wrap>
          <Title text={t("disc.reasonsTitle")} size="xl" className="max-w-4xl" />
          <ol className="mt-14 grid gap-x-16 sm:grid-cols-2">
            {reasons.map((reason, i) => (
              <Reveal as="li" key={reason} delay={(i % 2) * 90} className="flex items-baseline gap-6 border-t-2 border-ink/15 py-6">
                <span className="font-poster w-12 shrink-0 text-[3.4rem] font-black leading-[0.9]">{i + 1}</span>
                <p className="t-lead-sm">{reason}</p>
              </Reveal>
            ))}
          </ol>
        </Wrap>
        </div>
      </section>

      {/* American Adventure Club */}
      <section className="bg-white px-2 sm:px-4">
        <div className="card-in grid items-center gap-14 rounded-[2.5rem] bg-ink px-7 py-16 sm:rounded-[3.5rem] sm:px-12 sm:py-20 lg:grid-cols-2 lg:px-20">
          <ClubCard />
          <div className="text-white">
            <Title text={t("disc.clubTitle")} size="lg" />
            <p className="t-lead mt-6 max-w-[34rem] text-white">{t("disc.clubBody")}</p>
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
