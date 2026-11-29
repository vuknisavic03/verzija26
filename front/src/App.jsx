import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import SiteHeader from "./site/SiteHeader";
import SiteFooter from "./site/SiteFooter";
import HomePage, { loadHomeBelow } from "./site/HomePage";
import { SplitReveal } from "./site/motion";
import { canSwap, runSwap } from "./site/wipe";
import SmoothScroll, { scrollToTarget } from "./site/smooth";
import { Btn } from "./site/ui";
import navItems from "./data/navItems";
// Direktno iz session modula (ne iz zbirnog index-a) da početni paket ne povuče ceo store.
import {
  getCurrentUser,
  clearCurrentUser,
  syncFromBackend,
  loginCandidate,
  loginAdmin,
  fetchSessionRole,
  logoutSession,
} from "./data/candidateStore/session";

// Sve osim početne se učitava tek kad zatreba — posetilac ne preuzima admin panel i portal.
const load = {
  programs: () => import("./site/ProgramsPage"),
  discounts: () => import("./site/DiscountsPage"),
  cooperation: () => import("./site/CooperationPage"),
  experiences: () => import("./site/ExperiencesPage"),
  news: () => import("./site/NewsPage"),
  article: () => import("./site/NewsArticlePage"),
  contact: () => import("./site/ContactPage"),
  login: () => import("./components/Login"),
  forgot: () => import("./components/ForgotPassword"),
  reset: () => import("./components/ResetPassword"),
  verify: () => import("./components/VerifyEmail"),
  register: () => import("./components/Register"),
  apply: () => import("./components/OnlinePrijava"),
};
const ProgramsPage = lazy(load.programs);
const Discounts = lazy(load.discounts);
const Cooperation = lazy(load.cooperation);
const ExperiencesPage = lazy(load.experiences);
const News = lazy(load.news);
const NewsArticle = lazy(load.article);
const Contact = lazy(load.contact);
const Login = lazy(load.login);
const ForgotPassword = lazy(load.forgot);
const ResetPassword = lazy(load.reset);
const VerifyEmail = lazy(load.verify);
const Register = lazy(load.register);
const OnlinePrijava = lazy(load.apply);
const Dashboard = lazy(() => import("./components/Dashboard"));
const AdminPanel = lazy(() => import("./components/AdminPanel"));
const ChatWidget = lazy(() => import("./components/ChatWidget"));

const ADMIN_SESSION_KEY = "aa_admin_session";
const PORTAL_PATHS = ["/prijava", "/registracija", "/profil", "/nalog", "/admin"];
// Strane sa formularom (bez velikog uvoda) — ispod plutajućeg zaglavlja treba im razmak.
const FORM_PAGES = ["/prijava", "/profil", "/nalog", "/admin", "/zaboravljena-lozinka", "/nova-lozinka", "/potvrda-emaila", "/registracija", "/prijava-online"];

const TITLES = {
  "/": "American Adventure — Work & Travel",
  "/programi": "Programi",
  "/akcije": "Akcije i popusti",
  "/popusti": "Akcije i popusti",
  "/saradnja": "Saradnja",
  "/foto-story": "Iskustva učesnika",
  "/iskustva": "Iskustva učesnika",
  "/novosti": "Novosti",
  "/vesti": "Novosti",
  "/kontakt": "Kontakt",
  "/prijava": "Prijava na nalog",
  "/zaboravljena-lozinka": "Zaboravljena lozinka",
  "/nova-lozinka": "Nova lozinka",
  "/potvrda-emaila": "Potvrda emaila",
  "/registracija": "Aktivacija naloga",
  "/prijava-online": "Online prijava",
  "/nalog": "Moj profil",
  "/profil": "Moj profil",
  "/admin": "Admin portal",
};

// Prelaz između strana: kod strane koji treba učitati i ime koje se pojavi na suncu.
const ROUTE_LOAD = {
  "/": loadHomeBelow,
  "/programi": load.programs,
  "/akcije": load.discounts,
  "/popusti": load.discounts,
  "/saradnja": load.cooperation,
  "/foto-story": load.experiences,
  "/iskustva": load.experiences,
  "/novosti": load.news,
  "/vesti": load.news,
  "/kontakt": load.contact,
  "/prijava": load.login,
  "/zaboravljena-lozinka": load.forgot,
  "/nova-lozinka": load.reset,
  "/potvrda-emaila": load.verify,
  "/registracija": load.register,
  "/prijava-online": load.apply,
};
const PRIVATE_PATHS = ["/profil", "/nalog", "/admin"];
const pathOf = (href) => href.split("?")[0].split("#")[0] || "/";
const isArticle = (path) => /^\/(novosti|vesti)\/.+/.test(path);
const preload = (path) => (isArticle(path) ? load.article() : ROUTE_LOAD[path]?.()) || null;

// Pretraga iz zaglavlja: naziv programa vodi na program, sve ostalo na vesti i vodiče.
const PROGRAM_WORDS = ["work and travel", "work & travel", "internship", "training", "high school", "srednj", "au pair", "h-2b", "australi", "dual", "posao", "poslov", "lifeguard", "spasila"];
const searchTarget = (query) => {
  const q = query.trim().toLowerCase();
  const base = PROGRAM_WORDS.some((w) => q.includes(w)) ? "/programi" : "/novosti";
  return `${base}?search=${encodeURIComponent(query.trim())}`;
};

const newsSlugFor = (path) => /^\/(novosti|vesti)\/.+/.test(path);

const currentHref = () => window.location.pathname + window.location.search + window.location.hash || "/";


// Lokalni podsetnik samo za prvi prikaz (bez treptanja); pravu sesiju uvek potvrđuje server.
function readAdminSession() {
  try {
    return localStorage.getItem(ADMIN_SESSION_KEY) === "true";
  } catch {
    return false;
  }
}

function writeAdminSession(on) {
  try {
    if (on) localStorage.setItem(ADMIN_SESSION_KEY, "true");
    else localStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    /* privatni režim — sesija važi do osvežavanja */
  }
}

/** Nepostojeća adresa: jasno šta se desilo i kuda dalje. */
function NotFound({ onNavigate }) {
  const go = (href) => (e) => onNavigate(e, href);
  return (
    <section className="site bg-white px-2 pt-2 sm:px-4 sm:pt-4">
      <div className="relative isolate overflow-hidden rounded-[2.5rem] bg-brand sm:rounded-[3.5rem]">
      <div className="mx-auto max-w-[1400px] px-5 pb-24 pt-36 sm:px-8 sm:pb-32 sm:pt-44 lg:px-12">
        <p className="t-label text-ink/70">Greška 404</p>
        <SplitReveal as="h1" immediate text="Ova strana ne postoji" className="font-poster mt-4 max-w-[12ch] text-[clamp(3.6rem,11vw,10rem)] font-black leading-[0.82] text-ink" />
        <p className="t-lead mt-8 max-w-[32rem] text-ink">Adresa je pogrešno upisana ili je strana premeštena. Kreni sa početne ili pogledaj programe.</p>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <Btn size="lg" href="/" onClick={go("/")}>
            Na početnu
          </Btn>
          <a href="/programi" onClick={go("/programi")} className="ln-static t-link text-ink">
            Pogledaj programe
          </a>
        </div>
      </div>
      </div>
    </section>
  );
}

// Dok se kod strane preuzima: zauzima ceo ekran, pa futer ne iskoči i ne skoči kad strana stigne.
/** true kad pregledač prvi put odahne posle učitavanja — za ono što ne mora odmah (ćaskanje). */
function useIdle(timeout = 2500) {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    const go = () => setIdle(true);
    if (window.requestIdleCallback) {
      const id = window.requestIdleCallback(go, { timeout });
      return () => window.cancelIdleCallback?.(id);
    }
    const t = setTimeout(go, 800);
    return () => clearTimeout(t);
  }, [timeout]);
  return idle;
}

function PageFallback() {
  return <div className="min-h-[100svh] bg-white" aria-busy="true" />;
}

export default function App() {
  const [activeHref, setActiveHref] = useState(() => (typeof window === "undefined" ? "/" : currentHref()));
  const [isAdmin, setIsAdmin] = useState(readAdminSession);
  const [currentCandidate, setCurrentCandidate] = useState(getCurrentUser);
  const [appliedProgram, setAppliedProgram] = useState("");
  const [accountProgram, setAccountProgram] = useState("");

  const loggedIn = isAdmin || Boolean(currentCandidate);
  const portalSynced = useRef(false);
  const idle = useIdle();


  const navigateTo = (href, { replace = false } = {}) => {
    if (!href) return;
    if (currentHref() !== href) {
      window.history[replace ? "replaceState" : "pushState"]({ href }, "", href);
    }
    setActiveHref(href);
  };

  const handleNavigate = (e, href) => {
    e?.preventDefault?.();
    if (!href) return;
    const from = pathOf(activeHref);
    const to = pathOf(href);
    // Prelaz samo između strana javnog sajta (ne u portal i admin, ne za skok unutar iste strane).
    const privateHop = PRIVATE_PATHS.includes(to) || PRIVATE_PATHS.includes(from) || (loggedIn && to === "/prijava");
    if (to !== from && !privateHop && canSwap()) {
      runSwap({
        ready: preload(to),
        swap: () => {
          flushSync(() => navigateTo(href));
          if (!href.includes("#")) scrollToTarget(0, { immediate: true });
        },
      });
      return;
    }
    navigateTo(href);
  };

  // Back / Forward u pregledaču
  useEffect(() => {
    const onPopState = () => setActiveHref(currentHref());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const handleLogin = async (creds = {}) => {
    const email = (creds.identifier || "").trim().toLowerCase();
    const password = creds.password || "";
    if (!email.includes("@")) {
      return { success: false, error: "Prijavi se email adresom na koju je otvoren nalog." };
    }

    // 1) Kandidat
    const candidate = await loginCandidate(email, password);
    if (candidate.ok) {
      writeAdminSession(false);
      setIsAdmin(false);
      setCurrentCandidate(candidate.candidate || getCurrentUser());
      portalSynced.current = true;
      navigateTo("/profil");
      return { success: true };
    }
    // Zaključan nalog kandidata: ne pokušavaj prijavu agencije, njena poruka bi sakrila pravi razlog.
    if (candidate.locked || candidate.status === 429 || candidate.status === 0) return { success: false, error: candidate.error };
    if (candidate.unverified) return { success: false, error: candidate.error, unverified: true, email };

    // 2) Agencija
    const admin = await loginAdmin(email, password);
    if (admin.ok) {
      writeAdminSession(true);
      clearCurrentUser();
      setCurrentCandidate(null);
      setIsAdmin(true);
      portalSynced.current = false;
      navigateTo("/admin");
      return { success: true };
    }
    return { success: false, error: admin.error || candidate.error };
  };

  // Server je jedini izvor istine o sesiji: istekao kolačić znači odjavu i u pregledaču.
  useEffect(() => {
    if (!isAdmin && !currentCandidate && !PORTAL_PATHS.includes(currentHref().split("?")[0])) return;
    let cancelled = false;
    fetchSessionRole().then(({ reachable, role }) => {
      if (cancelled || !reachable) return;
      if (role === "admin") {
        writeAdminSession(true);
        setIsAdmin(true);
        setCurrentCandidate(null);
      } else if (role === "candidate") {
        writeAdminSession(false);
        setIsAdmin(false);
        setCurrentCandidate((prev) => prev || getCurrentUser() || {});
      } else {
        writeAdminSession(false);
        clearCurrentUser();
        setIsAdmin(false);
        setCurrentCandidate(null);
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRegisterSubmit = (candidateProfile) => {
    writeAdminSession(false);
    setIsAdmin(false);
    setCurrentCandidate(candidateProfile);
    navigateTo("/profil");
  };

  const handleLogout = async (next = "/prijava") => {
    setIsAdmin(false);
    setCurrentCandidate(null);
    writeAdminSession(false);
    portalSynced.current = false;
    // Posle odjave student se vraća samo prijavom (email + lozinka), bez koda.
    navigateTo(typeof next === "string" ? next : "/prijava");
    await logoutSession();
  };

  // Ruta
  const basePath = activeHref.split("?")[0].split("#")[0];
  const hash = activeHref.includes("#") ? activeHref.split("#")[1] : "";
  const params = new URLSearchParams(activeHref.includes("?") ? activeHref.split("?")[1].split("#")[0] : "");
  const programParam = params.get("program") || params.get("p") || "";
  const searchParam = params.get("search") || "";

  // Skrol: na anker ako postoji, inače na vrh (odmah — animiran skrol preko nove strane samo smeta).
  useEffect(() => {
    if (!hash) {
      scrollToTarget(0, { immediate: true });
      return;
    }
    // Sekcija može da stigne malo kasnije (početna se slaže u talasima): čeka se da postoji i da joj se
    // položaj ne menja (sekcije iznad su složene), pa tek onda skrol — inače bi stao pre cilja.
    let tries = 0;
    let timer = 0;
    let last = null;
    const seek = () => {
      const el = document.getElementById(hash);
      if (el) {
        const y = Math.round(el.getBoundingClientRect().top + window.scrollY);
        if (y === last || tries >= 40) {
          scrollToTarget(el);
          return;
        }
        last = y;
      }
      if (tries++ < 40) timer = setTimeout(seek, 120);
    };
    timer = setTimeout(seek, 150);
    return () => clearTimeout(timer);
  }, [basePath, hash]);

  useEffect(() => {
    const title = TITLES[basePath];
    if (newsSlugFor(basePath)) return; // naslov postavlja sama vest
    document.title = basePath === "/" ? TITLES["/"] : title ? `${title} — American Adventure` : "Strana ne postoji — American Adventure";
  }, [basePath]);

  // Stanje portala sa backenda treba samo prijavljenima i stranama naloga — javni posetilac ga ne preuzima.
  const needsPortalState = loggedIn;
  useEffect(() => {
    if (!needsPortalState || portalSynced.current) return;
    portalSynced.current = true;
    syncFromBackend().then((data) => {
      if (data?.candidate) {
        setCurrentCandidate((prev) => (prev ? { ...prev, ...data.candidate } : data.candidate));
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needsPortalState]);

  const isProfile = basePath === "/profil" || basePath === "/nalog";
  const isAdminRoute = basePath === "/admin";
  const isLogin = basePath === "/prijava";
  const newsSlug = basePath.startsWith("/novosti/")
    ? basePath.slice("/novosti/".length)
    : basePath.startsWith("/vesti/")
    ? basePath.slice("/vesti/".length)
    : null;

  // Prijavljen korisnik nema šta da traži na strani za prijavu — vodi ga u njegov portal.
  useEffect(() => {
    if (isLogin && loggedIn) navigateTo(isAdmin ? "/admin" : "/profil", { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLogin, loggedIn, isAdmin]);

  // Admin portal — samo za prijavljenog administratora.
  if (isAdmin && (isAdminRoute || isProfile)) {
    return (
      <Suspense fallback={<PageFallback />}>
        <AdminPanel onLogout={handleLogout} onNavigate={handleNavigate} logoHref="/" />
      </Suspense>
    );
  }

  // Portal kandidata
  if (isProfile && currentCandidate) {
    return (
      <Suspense fallback={<PageFallback />}>
        <Dashboard
          onLogout={handleLogout}
          onNavigate={handleNavigate}
          logoHref="/"
          candidateData={currentCandidate}
          initialProgram={appliedProgram || accountProgram}
          onProgramChange={setAccountProgram}
        />
        <ChatWidget />
      </Suspense>
    );
  }

  const login = (
    <Login onNavigate={handleNavigate} onSubmit={handleLogin} registerHref="/registracija" applyHref="/prijava-online" />
  );

  const renderPage = () => {
    // Zaštićene rute bez sesije → prijava.
    if (isProfile || isAdminRoute || isLogin) return login;
    if (newsSlug) return <NewsArticle slug={newsSlug} onNavigate={handleNavigate} />;

    switch (basePath) {
      case "/programi":
        return (
          <ProgramsPage
            key={`${programParam}|${searchParam}`}
            onNavigate={handleNavigate}
            initialProgramId={programParam || "work-and-travel"}
            initialSearch={searchParam}
          />
        );
      case "/akcije":
      case "/popusti":
        return <Discounts onNavigate={handleNavigate} />;
      case "/saradnja":
        return <Cooperation />;
      case "/foto-story":
      case "/iskustva":
        return <ExperiencesPage onNavigate={handleNavigate} />;
      case "/novosti":
      case "/vesti":
        return <News key={searchParam} initialQuery={searchParam} onNavigate={handleNavigate} />;
      case "/kontakt":
        return <Contact />;
      case "/zaboravljena-lozinka":
        return <ForgotPassword onNavigate={handleNavigate} loginHref="/prijava" />;
      case "/potvrda-emaila":
        return (
          <VerifyEmail
            onNavigate={handleNavigate}
            loginHref="/prijava"
            signedInAs={isAdmin ? "admin" : currentCandidate ? "candidate" : ""}
            onSwitchAccount={handleLogout}
          />
        );
      case "/nova-lozinka":
        return <ResetPassword onNavigate={handleNavigate} loginHref="/prijava" forgotHref="/zaboravljena-lozinka" />;
      case "/registracija":
        return (
          <Register onNavigate={handleNavigate} onSubmit={handleRegisterSubmit} loginHref="/prijava" applyHref="/prijava-online" />
        );
      case "/prijava-online":
        return (
          <OnlinePrijava
            onNavigate={handleNavigate}
            loginHref="/prijava"
            initialProgram={programParam || "work-and-travel"}
            onSubmit={(data) => setAppliedProgram(data.program || "")}
          />
        );
      case "/":
      case "":
        return <HomePage onNavigate={handleNavigate} />;
      default:
        return <NotFound onNavigate={handleNavigate} />;
    }
  };

  return (
    <>
      <SiteHeader
        navItems={navItems}
        activeHref={activeHref}
        onSearch={(query) => navigateTo(searchTarget(query))}
        onNavigate={handleNavigate}
        onLogin={() => navigateTo("/prijava")}
        onApply={() => navigateTo("/prijava-online?program=work-and-travel")}
        loggedIn={loggedIn}
        appHref={isAdmin ? "/admin" : "/profil"}
        appLabelKey={isAdmin ? "dash.adminBadge" : "auth.myApp"}
        logoHref="/"
      />

      <main className="site">
        {/* Zaglavlje pluta iznad sadržaja; strane bez sopstvenog uvoda dobijaju razmak. */}
        {FORM_PAGES.includes(basePath) && <div className="h-24 bg-white sm:h-28" aria-hidden="true" />}
        <Suspense fallback={<PageFallback />}>{renderPage()}</Suspense>
      </main>

      <SiteFooter onNavigate={handleNavigate} />
      <SmoothScroll />

      {idle && (
        <Suspense fallback={null}>
          <ChatWidget />
        </Suspense>
      )}
    </>
  );
}
