// SiteHeader.jsx — plutajuća tamna kapsula. Sakrije se dok skroluješ nadole, vrati se čim kreneš nagore.
// Na telefonu meni se otvara kao krug koji se širi iz dugmeta preko celog ekrana.
import { useEffect, useRef, useState } from "react";
import Logo from "../components/Logo";
import { useTranslation } from "../i18n/LanguageContext";
import defaultNavItems from "../data/navItems";
import { Btn, cx } from "./ui";

const SEARCH_SUGGESTION_KEYS = ["sug.amerika", "sug.leto", "sug.viza", "sug.smestaj", "sug.cene"];
const pathOf = (href = "") => href.split("?")[0].split("#")[0];

const SearchGlyph = ({ className = "h-[18px] w-[18px]" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className={className} aria-hidden="true">
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5L20 20" />
  </svg>
);

export default function SiteHeader({
  navItems = defaultNavItems,
  activeHref = "",
  logoHref = "/",
  onSearch,
  onNavigate,
  onLogin,
  onApply,
  loggedIn = false,
  appHref = "/profil",
  appLabelKey = "auth.myApp",
}) {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openSub, setOpenSub] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const menuBtn = useRef(null);
  const [origin, setOrigin] = useState("calc(100% - 2.5rem) 2.5rem");

  const activePath = pathOf(activeHref);
  const isActive = (item) => pathOf(item.href) === activePath || Boolean(item.children?.some((c) => c.href === activeHref));
  const label = (item) => (item.key ? t(item.key) : item.label);

  // Sakrij na skrol nadole, pokaži na skrol nagore.
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        setSolid(y > 40);
        if (Math.abs(y - last) > 6) {
          setHidden(y > last && y > 260);
          last = y;
        }
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Drugi lepljivi delovi strane (npr. traka programa) staju ispod zaglavlja dok je vidljivo.
  const shown = !hidden || menuOpen || searchOpen;
  useEffect(() => {
    document.documentElement.dataset.header = shown ? "shown" : "hidden";
  }, [shown]);

  useEffect(() => {
    const lock = menuOpen || searchOpen;
    document.body.style.overflow = lock ? "hidden" : "";
    document.body.dataset.menu = menuOpen ? "open" : "";
    return () => {
      document.body.style.overflow = "";
      document.body.dataset.menu = "";
    };
  }, [menuOpen, searchOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setSearchOpen(false);
      setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (searchOpen) setTimeout(() => inputRef.current?.focus(), 60);
  }, [searchOpen]);

  const closeAll = () => {
    setMenuOpen(false);
    setSearchOpen(false);
  };
  const handleNav = (e, href) => {
    closeAll();
    onNavigate?.(e, href);
  };
  const runSearch = (value) => {
    const q = value.trim();
    if (!q) return;
    closeAll();
    setQuery("");
    onSearch?.(q);
  };
  const toggleMenu = () => {
    const r = menuBtn.current?.getBoundingClientRect();
    if (r) setOrigin(`${r.left + r.width / 2}px ${r.top + r.height / 2}px`);
    setSearchOpen(false);
    setMenuOpen((v) => !v);
  };

  return (
    <>
      <header
        className={cx(
          "site fixed inset-x-0 top-0 z-50 px-3 pt-3 [view-transition-name:site-header] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] sm:px-5 sm:pt-4",
          hidden && !menuOpen && !searchOpen ? "-translate-y-[130%]" : "translate-y-0"
        )}
      >
        <div
          className={cx(
            "relative mx-auto flex h-[60px] max-w-[1240px] items-center gap-4 rounded-[20px] pl-4 pr-2 text-white transition-[background-color,box-shadow] duration-500 sm:h-[66px] sm:pl-5",
            solid || menuOpen ? "bg-ink shadow-[0_18px_40px_-18px_rgb(35_31_32/0.6)]" : "bg-ink/88 backdrop-blur-xl"
          )}
        >
          <a href={logoHref} onClick={(e) => handleNav(e, logoHref)} aria-label={t("a11y.home")} className="relative z-10 flex shrink-0 items-center text-brand">
            <Logo className="h-9 w-auto sm:h-10" />
          </a>

          <nav aria-label="American Adventure" className="mx-auto hidden h-full items-center xl:flex">
            {navItems.map((item) => {
              const active = isActive(item);
              const link = (
                <a
                  href={item.href}
                  onClick={(e) => handleNav(e, item.href)}
                  aria-current={active ? "page" : undefined}
                  aria-haspopup={item.children ? "true" : undefined}
                  className={cx(
                    "relative flex h-full items-center px-3.5 text-[15px] font-medium transition-colors duration-200 xl:px-4",
                    active ? "text-white" : "text-white/65 hover:text-white"
                  )}
                >
                  {label(item)}
                  <span
                    aria-hidden="true"
                    className={cx(
                      "absolute bottom-[11px] left-1/2 h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-brand transition-transform duration-300",
                      active ? "scale-100" : "scale-0 group-hover:scale-100"
                    )}
                  />
                </a>
              );
              if (!item.children) return <div key={item.href} className="group flex h-full">{link}</div>;
              return (
                <div key={item.href} className="group relative flex h-full">
                  {link}
                  <div className="invisible absolute left-1/2 top-full z-50 -translate-x-1/2 translate-y-2 pt-3 opacity-0 transition-all duration-300 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    <div className="w-[560px] overflow-hidden rounded-[22px] bg-ink p-3 shadow-[0_30px_60px_-20px_rgb(35_31_32/0.55)] ring-1 ring-white/10">
                      <ul className="grid grid-cols-2 gap-1">
                        {item.children.map((child) => (
                          <li key={child.href}>
                            <a
                              href={child.href}
                              onClick={(e) => handleNav(e, child.href)}
                              aria-current={activeHref === child.href ? "page" : undefined}
                              className={cx(
                                "group/item flex items-center gap-3 rounded-[14px] px-3.5 py-3 text-[14.5px] leading-snug transition-colors",
                                activeHref === child.href ? "bg-white/10 text-white" : "text-white/75 hover:bg-white/[0.07] hover:text-white"
                              )}
                            >
                              <span className="h-2 w-2 shrink-0 rounded-full bg-white/25 transition-colors group-hover/item:bg-brand" aria-hidden="true" />
                              {label(child)}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </nav>

          <div className="relative z-10 ml-auto flex items-center gap-1.5 xl:ml-0">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setSearchOpen(true);
              }}
              aria-label={t("a11y.search")}
              className="flex h-11 w-11 items-center justify-center rounded-[14px] text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <SearchGlyph />
            </button>
            <div className="hidden items-center gap-1.5 xl:flex">
              {loggedIn ? (
                <Btn variant="dark" size="sm" href={appHref} onClick={(e) => handleNav(e, appHref)}>
                  {t(appLabelKey)}
                </Btn>
              ) : (
                <>
                  <button type="button" onClick={onLogin} className="h-11 rounded-[14px] px-4 text-[15px] font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white">
                    {t("header.account")}
                  </button>
                  <Btn variant="dark" size="sm" onClick={onApply}>
                    {t("header.apply")}
                  </Btn>
                </>
              )}
            </div>
            <button
              ref={menuBtn}
              type="button"
              onClick={toggleMenu}
              aria-label={menuOpen ? t("a11y.closeMenu") : t("a11y.openMenu")}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              className={cx(
                "relative flex h-11 w-11 items-center justify-center rounded-[14px] transition-colors xl:hidden",
                menuOpen ? "bg-white text-ink" : "bg-white/10 text-white"
              )}
            >
              <span className={cx("absolute h-[2px] w-5 rounded bg-current transition-transform duration-300", menuOpen ? "rotate-45" : "-translate-y-[4px]")} />
              <span className={cx("absolute h-[2px] w-5 rounded bg-current transition-transform duration-300", menuOpen ? "-rotate-45" : "translate-y-[4px]")} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobilni meni: krug iz dugmeta */}
      <div
        id="site-menu"
        aria-hidden={!menuOpen}
        className="site fixed inset-0 z-40 flex flex-col overflow-y-auto bg-ink text-white transition-[clip-path,visibility] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)] xl:hidden"
        style={{ clipPath: menuOpen ? `circle(150% at ${origin})` : `circle(0% at ${origin})`, visibility: menuOpen ? "visible" : "hidden" }}
      >
        <nav aria-label="American Adventure" className="relative flex-1 px-6 pb-6 pt-28">
          <ul>
            {navItems.map((item, i) => {
              const active = isActive(item);
              return (
                <li
                  key={item.href}
                  className="transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{ transitionDelay: menuOpen ? `${180 + i * 55}ms` : "0ms", opacity: menuOpen ? 1 : 0, transform: menuOpen ? "none" : "translateY(30px)" }}
                >
                  <div className="flex items-center justify-between">
                    <a
                      href={item.href}
                      onClick={(e) => handleNav(e, item.href)}
                      aria-current={active ? "page" : undefined}
                      tabIndex={menuOpen ? 0 : -1}
                      className={cx("font-poster block py-1.5 text-[clamp(2.9rem,13vw,4.4rem)] font-extrabold leading-[0.95]", active ? "text-brand" : "text-white")}
                    >
                      {label(item)}
                    </a>
                    {item.children && (
                      <button
                        type="button"
                        onClick={() => setOpenSub((v) => !v)}
                        aria-label={t("a11y.toggleSubmenu")}
                        aria-expanded={openSub}
                        tabIndex={menuOpen ? 0 : -1}
                        className={cx("flex h-12 w-12 items-center justify-center rounded-full transition-colors duration-300", openSub ? "bg-brand text-ink" : "bg-white text-ink")}
                      >
                        <span className={cx("block h-2.5 w-2.5 rotate-45 border-b-2 border-r-2 border-current transition-transform duration-300", openSub ? "translate-y-[2px] rotate-[225deg]" : "-translate-y-[2px]")} />
                      </button>
                    )}
                  </div>
                  {item.children && (
                    <div className="fold" data-open={openSub}>
                      <div>
                        <ul className="grid grid-cols-1 gap-0.5 pb-4 pl-1 pt-1">
                          {item.children.map((child) => (
                            <li key={child.href}>
                              <a href={child.href} onClick={(e) => handleNav(e, child.href)} tabIndex={menuOpen && openSub ? 0 : -1} className="block py-2 text-[17px] text-white/75 transition-colors hover:text-white">
                                {label(child)}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
        <div
          className="relative flex flex-col gap-3 px-6 pb-8 transition-opacity duration-500"
          style={{ transitionDelay: menuOpen ? "520ms" : "0ms", opacity: menuOpen ? 1 : 0 }}
        >
          {loggedIn ? (
            <Btn variant="dark" size="lg" block href={appHref} onClick={(e) => handleNav(e, appHref)} tabIndex={menuOpen ? 0 : -1}>
              {t(appLabelKey)}
            </Btn>
          ) : (
            <>
              <Btn variant="dark" size="lg" block tabIndex={menuOpen ? 0 : -1} onClick={() => (closeAll(), onApply?.())}>
                {t("header.apply")}
              </Btn>
              <button type="button" tabIndex={menuOpen ? 0 : -1} onClick={() => (closeAll(), onLogin?.())} className="t-link h-12 self-center px-4 text-white transition-colors hover:text-brand">
                <span className="ln-static">{t("header.account")}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Pretraga: panel preko zatamnjene strane */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("a11y.search")}
        aria-hidden={!searchOpen}
        className={cx("site fixed inset-0 z-[60] transition-[visibility] duration-500", searchOpen ? "visible" : "invisible")}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label={t("a11y.closeSearch")}
          onClick={() => setSearchOpen(false)}
          className={cx("absolute inset-0 bg-ink/55 backdrop-blur-sm transition-opacity duration-500", searchOpen ? "opacity-100" : "opacity-0")}
        />
        <div
          className={cx(
            "relative mx-3 mt-3 rounded-[26px] bg-brand px-5 pb-7 pt-5 text-ink transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] sm:mx-auto sm:mt-6 sm:max-w-[1000px] sm:px-10 sm:pb-10 sm:pt-8",
            searchOpen ? "translate-y-0" : "-translate-y-[120%]"
          )}
        >
          <div className="flex items-center justify-between">
            <p className="text-[15px] font-semibold">{t("a11y.search")}</p>
            <button type="button" onClick={() => setSearchOpen(false)} aria-label={t("a11y.closeSearch")} tabIndex={searchOpen ? 0 : -1} className="relative flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink transition-colors hover:bg-ink hover:text-brand">
              <span className="absolute h-[2px] w-4 rotate-45 rounded bg-current" />
              <span className="absolute h-[2px] w-4 -rotate-45 rounded bg-current" />
            </button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSearch(query);
            }}
            className="mt-4 flex items-end gap-4 border-b-[3px] border-ink pb-2"
          >
            <input
              ref={inputRef}
              type="search"
              value={query}
              tabIndex={searchOpen ? 0 : -1}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("search.placeholder")}
              aria-label={t("a11y.search")}
              className="font-poster min-w-0 flex-1 bg-transparent text-[clamp(1.7rem,6vw,4.2rem)] font-extrabold leading-none text-ink placeholder:text-ink/35 focus:outline-none"
            />
            <Btn type="submit" tabIndex={searchOpen ? 0 : -1} className="mb-1 shrink-0">
              {t("search.button")}
            </Btn>
          </form>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-medium text-ink/65">{t("search.popular")}</span>
            {SEARCH_SUGGESTION_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                tabIndex={searchOpen ? 0 : -1}
                onClick={() => runSearch(t(key))}
                className="rounded-full bg-white px-4 py-2 text-[15px] font-medium text-ink transition-colors hover:bg-ink hover:text-brand"
              >
                {t(key)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
