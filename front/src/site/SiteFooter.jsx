// SiteFooter.jsx — noć posle smene: veliki broj telefona, mape sajta, a na dnu natpis
// „American Adventure" koji izranja dok stižeš do kraja strane.
// Futer je tamna kartica sa istim marginama kao ostale kartice. Kad strana završava završnim pozivom
// (ClosingCta, data-cta-end), futer se nastavlja na njega bez šava (pravila u index.css: .site-footer*).
import Logo from "../components/Logo";
import { useTranslation } from "../i18n/LanguageContext";
import defaultNavItems from "../data/navItems";
import programItems from "../data/programItems";
import { Wrap, cx } from "./ui";

const Icon = {
  Instagram: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" {...p}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  Facebook: (p) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M13.5 21v-7.5h2.5l.4-2.9h-2.9V8.7c0-.84.26-1.4 1.46-1.4H16.5V4.7c-.27-.04-1.2-.12-2.27-.12-2.25 0-3.79 1.37-3.79 3.89v2.17H8v2.9h2.44V21h3.06z" />
    </svg>
  ),
  TikTok: (p) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M14 3c.3 2.3 1.9 4 4.2 4.2v2.6c-1.3 0-2.6-.4-3.7-1.1v5.6a5.3 5.3 0 1 1-5.3-5.3c.3 0 .6 0 .9.07v2.7a2.6 2.6 0 1 0 1.8 2.5V3H14z" />
    </svg>
  ),
  X: (p) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
  YouTube: (p) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M21.6 7.2a2.4 2.4 0 0 0-1.7-1.7C18.3 5 12 5 12 5s-6.3 0-7.9.5A2.4 2.4 0 0 0 2.4 7.2 25 25 0 0 0 2 12a25 25 0 0 0 .4 4.8 2.4 2.4 0 0 0 1.7 1.7C5.7 19 12 19 12 19s6.3 0 7.9-.5a2.4 2.4 0 0 0 1.7-1.7A25 25 0 0 0 22 12a25 25 0 0 0-.4-4.8zM10 15V9l5.2 3-5.2 3z" />
    </svg>
  ),
};

const CONTACT = {
  city: "Beograd",
  address: "Gospodar Jevremova 59/4, 11000, Srbija",
  phones: ["+381 11 4527 320", "+381 64 107 2004"],
  email: "beograd@workandtravel.rs",
};

const SOCIALS = [
  { name: "Instagram", href: "https://www.instagram.com/americanadventure/" },
  { name: "Facebook", href: "https://www.facebook.com/AmericanAdventure/" },
  { name: "TikTok", href: "https://www.tiktok.com/@americanadventure" },
  { name: "X", href: "https://x.com/americanadv" },
  { name: "YouTube", href: "https://www.youtube.com/@AmericanAdventureAgency" },
];

const telHref = (phone) => "tel:" + phone.replace(/[^\d+]/g, "");

export default function SiteFooter({ navItems = defaultNavItems, programs = programItems, onNavigate = () => {}, logoHref = "/" }) {
  const { t } = useTranslation();
  const year = new Date().getFullYear();
  const go = (href) => (e) => {
    e.preventDefault();
    onNavigate(e, href);
  };

  const colTitle = "t-label mb-5 text-white/60";
  const colLink = "ln text-[16px] text-white/85 hover:text-white";

  return (
    <footer className="site site-footer bg-white px-2 pb-2 pt-2 sm:px-4 sm:pb-4 sm:pt-4">
      <div className="site-footer-card relative isolate overflow-hidden bg-ink text-white">
      <Wrap className="site-footer-top">
        {/* Najkraći put do nas */}
        <div className="grid gap-10 border-b border-white/12 pb-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="t-lead-sm text-white/80">Imaš pitanje? Pozovi, radnim danima od 9 do 17.</p>
            <a
              href={telHref(CONTACT.phones[1])}
              className="font-poster mt-3 block whitespace-nowrap text-[clamp(2.6rem,8vw,7.4rem)] font-extrabold leading-[0.95] text-brand transition-[letter-spacing] duration-500 hover:tracking-[0.01em]"
            >
              {CONTACT.phones[1]}
            </a>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <a href={`mailto:${CONTACT.email}`} className="ln-static t-link text-white">
              {CONTACT.email}
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-12 py-14 lg:grid-cols-12 lg:gap-8">
          <div className="col-span-2 lg:col-span-4">
            <a href={logoHref} onClick={go(logoHref)} aria-label={t("a11y.home") || "Početna"} className="inline-flex text-brand">
              <Logo className="h-14 w-auto" />
            </a>
            <p className="mt-5 max-w-xs text-[16px] leading-relaxed text-white/70">{t("footer.tagline")}</p>
            <p className={cx(colTitle, "mb-3 mt-9")}>{t("footer.followTitle") || "Prati nas"}</p>
            <ul className="flex gap-2">
              {SOCIALS.map(({ name, href }) => {
                const I = Icon[name];
                return (
                  <li key={name}>
                    <a
                      href={href}
                      aria-label={name}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink transition-[background-color,transform] duration-300 hover:-translate-y-1 hover:bg-brand"
                    >
                      <I className="h-[18px] w-[18px]" aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <nav className="lg:col-span-2" aria-label={t("footer.navTitle")}>
            <h2 className={colTitle}>{t("footer.navTitle")}</h2>
            <ul className="space-y-3">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a href={item.href} onClick={go(item.href)} className={colLink}>
                    {item.key ? t(item.key) : item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="lg:col-span-3" aria-label={t("footer.programsTitle")}>
            <h2 className={colTitle}>{t("footer.programsTitle")}</h2>
            <ul className="space-y-3">
              {programs.map((item) => (
                <li key={item.href}>
                  <a href={item.href} onClick={go(item.href)} className={colLink}>
                    {item.key ? t(item.key) : item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-2 lg:col-span-3">
            <h2 className={colTitle}>{t("footer.contactTitle")}</h2>
            <address className="space-y-4 text-[16px] not-italic leading-relaxed text-white/85">
              <p>
                <span className="block font-semibold text-white">{CONTACT.city}</span>
                {CONTACT.address}
              </p>
              <p className="flex flex-col gap-1">
                {CONTACT.phones.map((phone) => (
                  <a key={phone} href={telHref(phone)} className={colLink}>
                    {phone}
                  </a>
                ))}
              </p>
              <p>
                <a href={`mailto:${CONTACT.email}`} className={cx(colLink, "break-all")}>
                  {CONTACT.email}
                </a>
              </p>
            </address>
          </div>
        </div>
      </Wrap>

      {/* Natpis izranja odozdo dok stižeš do kraja strane */}
      <div className="px-scope relative mt-6 h-[28vw] overflow-hidden" aria-hidden="true">
        <p className="px-rise font-poster absolute inset-x-0 bottom-[0.05em] select-none whitespace-nowrap text-center text-[11.6vw] font-black leading-[0.86] tracking-[-0.02em] text-white">American Adventure</p>
      </div>

      {/* U donjem levom uglu kartice, poravnato sa početkom natpisa iznad (natpis počinje 6vw od ivice ekrana),
          a ne sa sadržajem u sredini — na širokom ekranu je inače stajalo skoro na sredini. */}
      <div className="relative bg-ink">
        <p className="py-6 pl-[calc(6vw-0.5rem)] pr-5 text-[14px] text-white/60 sm:pl-[calc(6vw-1rem)]">
          © {year} American Adventure DOO. {t("footer.rights")}
        </p>
      </div>
      </div>
    </footer>
  );
}
