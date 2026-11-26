// SiteFooter.jsx — noć posle smene: veliki broj telefona, mape sajta, a na dnu natpis
// „American Adventure" iza kog zalazi sunce (pomera se sa skrolom).
import { useRef } from "react";
import Logo from "../components/Logo";
import { useTranslation } from "../i18n/LanguageContext";
import defaultNavItems from "../data/navItems";
import programItems from "../data/programItems";
import { useReducedMotion, useScrollProgress } from "./motion";
import { Wrap, cx } from "./ui";
import { FlyBy } from "./decor";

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

  const scene = useRef(null);
  const sun = useRef(null);
  const ink = useRef(null);
  const reduced = useReducedMotion();
  useScrollProgress(
    scene,
    () => {
      if (!sun.current || !ink.current || !scene.current) return;
      const c = scene.current.getBoundingClientRect();
      // 0 kad scena tek uđe odozdo, 1 kad je cela na ekranu (kraj strane).
      const k = reduced ? 1 : Math.min(1, Math.max(0, (window.innerHeight - c.top) / c.height));
      const eased = 1 - Math.pow(1 - k, 2);
      sun.current.style.transform = `translate3d(-50%, ${-eased * 60}%, 0)`;
      // Deo natpisa preko sunca je taman: ista kružnica kao isečak druge kopije teksta.
      const s = sun.current.getBoundingClientRect();
      ink.current.style.clipPath = `circle(${s.width / 2}px at ${s.left - c.left + s.width / 2}px ${s.top - c.top + s.height / 2}px)`;
    },
    { mode: "pass" }
  );

  const colTitle = "mb-5 text-[14px] font-medium text-white/60";
  const colLink = "ln text-[15px] text-white/85 hover:text-white";

  return (
    <footer className="site relative isolate overflow-hidden bg-ink text-white">
      <Wrap className="pt-20 sm:pt-28">
        {/* Najkraći put do nas */}
        <div className="grid gap-10 border-b border-white/12 pb-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="text-[17px] text-white/60">Imaš pitanje? Pozovi, radnim danima od 9 do 17.</p>
            <a
              href={telHref(CONTACT.phones[1])}
              className="font-poster mt-3 block whitespace-nowrap text-[clamp(2.6rem,8vw,7.4rem)] font-extrabold leading-[0.85] text-brand transition-[letter-spacing] duration-500 hover:tracking-[0.01em]"
            >
              {CONTACT.phones[1]}
            </a>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <a href={`mailto:${CONTACT.email}`} className="ln text-xl font-semibold text-white">
              {CONTACT.email}
            </a>
          </div>
        </div>

        <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <a href={logoHref} onClick={go(logoHref)} aria-label={t("a11y.home") || "Početna"} className="inline-flex text-brand">
              <Logo className="h-14 w-auto" />
            </a>
            <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-white/60">{t("footer.tagline")}</p>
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
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.08] text-white transition-[background-color,color,transform] duration-300 hover:-translate-y-1 hover:bg-brand hover:text-ink"
                    >
                      <I className="h-[18px] w-[18px]" aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <nav className="lg:col-span-2" aria-label={t("footer.navTitle")}>
            <h3 className={colTitle}>{t("footer.navTitle")}</h3>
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
            <h3 className={colTitle}>{t("footer.programsTitle")}</h3>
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

          <div className="lg:col-span-3">
            <h3 className={colTitle}>{t("footer.contactTitle")}</h3>
            <address className="space-y-4 text-[15px] not-italic leading-relaxed text-white/85">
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

      {/* Natpis i sunce koje izlazi iza njega */}
      <div ref={scene} className="relative mt-6 h-[30vw] overflow-hidden" aria-hidden="true">
        <FlyBy
          path="M -40 150 C 260 60, 640 170, 1040 40"
          viewBox="0 0 1000 300"
          duration={14}
          once={false}
          size={18}
          className="inset-0 h-full w-full"
          planeClass="text-white"
          trailClass="text-white/15"
        />
        <span ref={sun} className="absolute left-1/2 top-full block aspect-square w-[46vw] rounded-full bg-brand will-change-transform" style={{ transform: "translate3d(-50%, 0, 0)" }} />
        <p className="font-poster absolute inset-x-0 bottom-[-0.06em] select-none whitespace-nowrap text-center text-[12.4vw] font-black leading-[0.8] tracking-[-0.02em] text-white">American Adventure</p>
        <p ref={ink} className="font-poster absolute inset-x-0 bottom-[-0.06em] select-none whitespace-nowrap text-center text-[12.4vw] font-black leading-[0.8] tracking-[-0.02em] text-ink" style={{ clipPath: "circle(0 at 50% 50%)" }}>
          American Adventure
        </p>
      </div>

      <div className="relative bg-ink">
        <Wrap className="flex flex-col items-start justify-between gap-2 py-6 text-[14px] text-white/60 sm:flex-row sm:items-center">
          <p>
            © {year} American Adventure DOO. {t("footer.rights")}
          </p>
          <a href="/admin" onClick={go("/admin")} className="ln hover:text-white">
            {t("footer.staff")}
          </a>
        </Wrap>
      </div>
    </footer>
  );
}
