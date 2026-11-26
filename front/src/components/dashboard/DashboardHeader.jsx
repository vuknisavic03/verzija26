// front/src/components/dashboard/DashboardHeader.jsx
// Vrh portala:
//  - traka: logo, sekcije (na telefonu su u donjoj navigaciji), nalog
//  - blok „sledeći korak": uvek kaže čiji je red i, kad je red na studentu, sadrži i kontrole tog zadatka.
// Boja bloka je signal: žuto = na tebi je red, crvenkasto = vraćeno na ispravku, sivo = red je na agenciji.
import Logo from "../Logo";
import { LogoutIcon } from "./icons";
import { Button, cx } from "../ui";

/* ---------- Ikonice sekcija (donja navigacija) ---------- */
const ic = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" };
const SectionIcon = {
  put: (p) => (
    <svg viewBox="0 0 24 24" {...p}>
      <circle cx="6" cy="18" r="2.2" {...ic} />
      <circle cx="18" cy="6" r="2.2" {...ic} />
      <path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8" {...ic} />
    </svg>
  ),
  dokumenta: (p) => (
    <svg viewBox="0 0 24 24" {...p}>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" {...ic} />
      <path d="M14 3v5h5M9 13h6M9 17h4" {...ic} />
    </svg>
  ),
  uplate: (p) => (
    <svg viewBox="0 0 24 24" {...p}>
      <rect x="3" y="6" width="18" height="13" rx="2.5" {...ic} />
      <path d="M3 10h18M7 15h3" {...ic} />
    </svg>
  ),
  podaci: (p) => (
    <svg viewBox="0 0 24 24" {...p}>
      <circle cx="12" cy="8.5" r="3.5" {...ic} />
      <path d="M5 20a7 7 0 0 1 14 0" {...ic} />
    </svg>
  ),
};

const SECTIONS = [
  { id: "put", label: "Aplikacija" },
  { id: "dokumenta", label: "Dokumenta" },
  { id: "uplate", label: "Uplate" },
  { id: "podaci", label: "Moji podaci", short: "Podaci" },
];

function Count({ n }) {
  if (!n) return null;
  return (
    <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-ink px-1 text-[11px] font-semibold tabular-nums text-white">
      {n}
    </span>
  );
}

/* ---------- Sledeći korak (jedan red ispod pozdrava) ---------- */
// Detalji i dugmad su u tabu Aplikacija; ovde samo kaže šta je sledeće i vodi tamo.
function NextLine({ next, view, setView }) {
  if (!next) return null;
  const fix = next.kind === "do" && next.task?.state === "danger";
  const dot =
    next.kind === "done" ? "bg-ink" : next.kind === "wait" ? "bg-amber-400" : fix ? "bg-red-500" : "bg-brand ring-1 ring-ink/20";
  const lead = next.kind === "done" ? "Gotovo" : next.kind === "wait" ? "Red je na nama" : fix ? "Ispravi" : "Sledeće";
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
      <p className="flex min-w-0 items-center gap-2.5 text-[15px]">
        <span className={cx("h-2.5 w-2.5 shrink-0 rounded-full", dot)} aria-hidden="true" />
        <span className="text-ink-3">{lead}:</span>
        <span className="truncate font-medium text-ink">{next.title}</span>
      </p>
      {view !== "put" && (
        <Button variant="dark" size="sm" onClick={() => setView("put")}>
          Idi na aplikaciju
        </Button>
      )}
    </div>
  );
}

/* ---------- Donja navigacija (telefon) ---------- */
export function MobileNav({ view, setView, badges = {} }) {
  return (
    <nav
      aria-label="Sekcije portala"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
    >
      <div className="grid grid-cols-4">
        {SECTIONS.map((s) => {
          const active = view === s.id;
          const Icon = SectionIcon[s.id];
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setView(s.id)}
              aria-current={active ? "page" : undefined}
              className={cx("relative flex flex-col items-center gap-1 pb-2 pt-2.5 text-[11px] font-medium", active ? "text-ink" : "text-ink-3")}
            >
              <span className="relative">
                <Icon className="h-6 w-6" aria-hidden="true" />
                {badges[s.id] ? (
                  <span className="absolute -right-2.5 -top-1">
                    <Count n={badges[s.id]} />
                  </span>
                ) : null}
              </span>
              {s.short || s.label}
              {active && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-ink" />}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

/* ---------- Zaglavlje ---------- */
export default function DashboardHeader({ candidate, logoHref, goHome, onLogout, t, next, view, setView, badges = {} }) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-8 px-4 sm:h-16 sm:px-8">
          <a href={logoHref} onClick={goHome} className="flex shrink-0 items-center" aria-label="American Adventure — početna">
            <Logo className="h-8 w-auto sm:h-9" />
          </a>

          {/* Desktop: sekcije u traci */}
          <div role="tablist" aria-label="Sekcije portala" className="hidden h-full min-w-0 flex-1 items-stretch gap-7 sm:flex">
            {SECTIONS.map((s) => {
              const active = view === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setView(s.id)}
                  className={cx(
                    "-mb-px flex shrink-0 items-center gap-2 border-b-2 text-[15px] font-medium transition-colors",
                    active ? "border-ink text-ink" : "border-transparent text-ink-3 hover:text-ink"
                  )}
                >
                  {s.label}
                  <Count n={badges[s.id]} />
                </button>
              );
            })}
          </div>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <span className="hidden text-sm text-ink-2 md:block">
              {candidate.firstName} {candidate.lastName}
            </span>
            <Button variant="ghost" size="sm" onClick={onLogout} aria-label={t("dash.logout")} className="h-10 w-10 px-0! md:w-auto md:px-3!">
              <LogoutIcon />
              <span className="hidden md:inline">{t("dash.logout")}</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 pt-6 sm:px-8 sm:pt-9">
        <p className="mb-2 text-[15px] text-ink-3">Zdravo, {candidate.firstName}</p>
        <NextLine next={next} view={view} setView={setView} />
      </div>
    </>
  );
}
