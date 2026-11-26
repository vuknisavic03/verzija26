// Hero.jsx
import { useTranslation } from "../i18n/LanguageContext";
import { Button, CheckIcon, PlaneIcon } from "./ui";
import { BoardingPass } from "./Home";

const PROMISES = ["Prijava je besplatna", "Novac nazad ako viza ne bude odobrena", "Plaćanje na rate"];

/**
 * Hero — video Amerike preko cele sekcije; preko njega ruta Beograd–Amerika, veliki naslov,
 * dve akcije, a desno karta za ukrcavanje koja je ujedno provera uslova (BoardingPass).
 * Na dnu tabla sa brojkama. Uz prefers-reduced-motion ostaje samo poster slika.
 */
export default function Hero({ applyHref = "/prijava-online?program=work-and-travel", poster = "/videos/hero-poster.jpg", onNavigate = () => {} }) {
  const { t } = useTranslation();
  const go = (href) => (e) => onNavigate(e, href);

  return (
    <section data-hero className="relative isolate -mt-16 overflow-hidden bg-ink lg:-mt-[72px]">
      <video
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full animate-kenburns object-cover motion-reduce:hidden"
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        tabIndex={-1}
      >
        <source src="/videos/hero-mobile.mp4" type="video/mp4" media="(max-width: 767px)" />
        <source src="/videos/hero.mp4" type="video/mp4" />
      </video>
      <img src={poster} alt="" className="pointer-events-none absolute inset-0 -z-10 hidden h-full w-full object-cover motion-reduce:block" />
      {/* Preliv za čitljivost: tamnije levo i dole, nebo desno ostaje živo */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-r from-ink/85 via-ink/55 to-ink/20" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-t from-ink via-transparent to-transparent" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-linear-to-b from-ink/60 to-transparent" aria-hidden="true" />

      <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 pb-14 pt-26 sm:px-8 sm:pb-16 sm:pt-32 lg:grid-cols-12 lg:items-center lg:gap-10 lg:pb-20 lg:pt-36">
        <div className="lg:col-span-7">
          {/* Ruta */}
          <p className="font-sign flex max-w-md items-center gap-3 text-lg font-bold text-white">
            <span>Beograd</span>
            <span className="perforation flex-1 text-white/45" aria-hidden="true" />
            <PlaneIcon className="h-5 w-5 animate-fly text-brand" />
            <span className="perforation flex-1 text-white/45" aria-hidden="true" />
            <span>Amerika</span>
          </p>

          <h1 style={{ animationDelay: "120ms" }} className="font-display mt-7 animate-rise text-[clamp(2.9rem,6.6vw,6rem)] font-extrabold leading-[0.9] text-white">{t("hero.title")}</h1>
          <p style={{ animationDelay: "260ms" }} className="mt-7 max-w-xl animate-rise text-lg leading-relaxed text-white/85 sm:text-xl">{t("hero.subtitle")}</p>

          <div style={{ animationDelay: "400ms" }} className="mt-9 flex animate-rise flex-col gap-3 sm:flex-row">
            <Button size="lg" href={applyHref} onClick={go(applyHref)}>
              {t("hero.ctaApply")}
            </Button>
            <a
              href="#zarada"
              className="inline-flex h-13 items-center justify-center rounded-full border-2 border-white px-7 text-base font-semibold text-white transition-colors hover:bg-white hover:text-ink"
            >
              Izračunaj zaradu
            </a>
          </div>

          <ul style={{ animationDelay: "540ms" }} className="mt-8 flex animate-rise flex-wrap gap-x-6 gap-y-2">
            {PROMISES.map((x) => (
              <li key={x} className="flex items-center gap-2 text-[15px] font-medium text-white">
                <CheckIcon className="h-4 w-4 text-brand" strokeWidth={3} />
                {x}
              </li>
            ))}
          </ul>
        </div>

        <div style={{ animationDelay: "500ms" }} className="animate-rise lg:col-span-5 lg:pl-4">
          <BoardingPass onNavigate={onNavigate} />
        </div>
      </div>

      {/* Tabla sa brojkama */}
      <div className="border-t border-white/15 bg-ink/50 backdrop-blur-md">
        <dl className="mx-auto grid w-full max-w-7xl grid-cols-3 px-5 sm:px-8">
          {BOARD.map((b) => (
            <div key={b.label} className="border-l border-white/15 py-5 pl-4 first:border-l-0 first:pl-0 sm:py-6 sm:pl-8">
              <dd data-count={b.value} className="font-sign text-4xl font-extrabold tabular-nums leading-none text-brand sm:text-6xl">
                {b.value}
              </dd>
              <dt className="mt-1.5 text-[13px] leading-snug text-white/80 sm:text-[15px]">{b.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

const BOARD = [
  { value: "8.123", label: "učesnika do sada" },
  { value: "83", label: "grada u Americi" },
  { value: "45", label: "američkih država" },
];
