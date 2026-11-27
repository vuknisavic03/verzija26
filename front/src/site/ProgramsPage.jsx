// ProgramsPage.jsx — svi programi i usluge.
// Traka sa programima (žuto „sunce" klizi do izabranog), pa izabrani program: opis, uslovi i
// tamna kartica sa činjenicama i prijavom. Work and Travel ima i poslove i česta pitanja.
import { useEffect, useState } from "react";
import { scrollToTarget } from "./smooth";
import { useTranslation } from "../i18n/LanguageContext";
import jobItems from "../data/jobItems";
import { SWT_FAQS } from "../data/faq";
import { ALL_PROGRAMS, DETAIL_IDS, JOB_CATEGORIES, JOB_PLACES, JOB_TYPES } from "../data/programs";
import { DEMO_MODE } from "../config";
import ClosingCta from "./ClosingCta";
import { Faq } from "./home/Closing";
import { Btn, CheckMark, Fold, PageIntro, PillBar, PlusSun, Tag, Title, Wrap, cx } from "./ui";

// Pun tekst sa starog sajta — učitava se tek kad se program otvori (svaki fajl je poseban chunk).
const DETAIL_LOADERS = import.meta.glob("../data/programDetails/*.js");
const JOBS_PREVIEW = 6;

// Kratak naziv za traku: pun naziv programa bez godine.
const tabLabel = (title) => title.replace(/\s*20\d\d(\/(20)?\d\d)?/, "");

function SectionHead({ title, lead, children }) {
  return (
    <div className="lg:col-span-4">
      <Title text={title} size="lg" className="text-ink" />
      {lead && <p className="mt-5 max-w-sm text-[16px] leading-relaxed text-ink/65">{lead}</p>}
      {children}
    </div>
  );
}

/** Vrste poslova i mesta (izvor: workandtravel.rs) — bez pojedinačnih ponuda dok ih backend ne servira. */
function JobTypes() {
  const chip = "rounded-full bg-ink/[0.06] px-4 py-2.5 text-[15px] font-medium text-ink transition-colors hover:bg-brand";
  return (
    <section id="baza-poslova" className="scroll-mt-40 border-t border-ink/10 py-20 sm:py-24">
      <Wrap className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <SectionHead title="Poslovi i mesta" lead="Poslovi su sezonski, u turističkim mestima. Konkretne ponude sa satnicom i smeštajem dobijaš posle prijave." />
        <div className="space-y-10 lg:col-span-8">
          <div>
            <h3 className="text-[15px] font-medium text-ink/65">Najčešće pozicije</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {JOB_TYPES.map((x) => (
                <li key={x} className={chip}>
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-[15px] font-medium text-ink/65">Gde naši studenti rade</h3>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
              {JOB_PLACES.map((x) => (
                <li key={x} className="font-poster text-[2.2rem] font-extrabold leading-tight text-ink">
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Wrap>
    </section>
  );
}

function ProgramDetails({ programId }) {
  const [parts, setParts] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const [open, setOpen] = useState(-1);
  useEffect(() => {
    let alive = true;
    setParts([]);
    setShowAll(false);
    setOpen(-1);
    const ids = (DETAIL_IDS[programId] || [programId]).filter((id) => DETAIL_LOADERS[`../data/programDetails/${id}.js`]);
    Promise.all(ids.map((id) => DETAIL_LOADERS[`../data/programDetails/${id}.js`]().then((m) => m.default))).then((loaded) => alive && setParts(loaded));
    return () => {
      alive = false;
    };
  }, [programId]);

  const allSections = parts.flatMap((part) => part.sections);
  const sections = showAll ? allSections : allSections.slice(0, 8);
  const files = [...new Set(parts.flatMap((part) => part.files || []))];
  if (sections.length === 0) return null;

  return (
    <section id="detalji" className="scroll-mt-40 border-t border-ink/10 py-20 sm:py-24">
      <Wrap className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <SectionHead title="Sve o programu" lead="Uslovi, cene, koraci i pravila programa, u celosti.">
          {files.length > 0 && (
            <ul className="mt-7 space-y-2.5 text-[15px]">
              {files.map((f) => (
                <li key={f}>
                  <a href={f} target="_blank" rel="noreferrer" className="ln-static font-medium text-ink">
                    {decodeURIComponent(f.split("/").pop())}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </SectionHead>
        <div className="lg:col-span-8">
          <ul>
            {sections.map((sec, i) => (
              <li key={`${sec.title}-${i}`} className={cx("border-b-2 transition-colors duration-500", open === i ? "border-ink" : "border-ink/10")}>
                <button type="button" aria-expanded={open === i} aria-controls={`det-${i}`} onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between gap-6 py-5 text-left">
                  <span className="text-[18px] font-semibold leading-snug tracking-[-0.015em] text-ink">{sec.title}</span>
                  <PlusSun open={open === i} />
                </button>
                <Fold open={open === i} id={`det-${i}`}>
                  <div className="max-w-2xl space-y-3 pb-7 text-[16px] leading-relaxed text-ink/70">
                    {sec.blocks.map((b, j) =>
                      b.startsWith("• ") ? (
                        <p key={j} className="flex gap-3">
                          <span className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-ink/40" aria-hidden="true" />
                          <span>{b.slice(2)}</span>
                        </p>
                      ) : (
                        <p key={j}>{b}</p>
                      )
                    )}
                  </div>
                </Fold>
              </li>
            ))}
          </ul>
          {allSections.length > 8 && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="ln-static mt-7 text-[16px] font-semibold text-ink">
              {showAll ? "Prikaži manje" : `Prikaži sve teme (${allSections.length})`}
            </button>
          )}
        </div>
      </Wrap>
    </section>
  );
}

function JobBoard({ initialSearch, onNavigate }) {
  const [jobCategory, setJobCategory] = useState("all");
  const [jobSearch, setJobSearch] = useState(initialSearch);
  const [showAllJobs, setShowAllJobs] = useState(false);
  const query = jobSearch.trim().toLowerCase();
  const filteredJobs = jobItems.filter((j) => {
    const matchCat = jobCategory === "all" || j.category.toLowerCase().includes(jobCategory);
    const matchSearch = !query || [j.title, j.city, j.employer, j.summary].some((v) => (v || "").toLowerCase().includes(query));
    return matchCat && matchSearch;
  });
  const visibleJobs = showAllJobs ? filteredJobs : filteredJobs.slice(0, JOBS_PREVIEW);
  const field = "h-12 rounded-[14px] bg-ink/[0.06] px-4 text-[15px] text-ink placeholder:text-ink/45 focus:bg-white focus:outline-none focus:ring-2 focus:ring-ink";

  return (
    <section id="baza-poslova" className="scroll-mt-40 border-t border-ink/10 py-20 sm:py-24">
      <Wrap>
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="max-w-xl">
            <Title text="Baza poslova u SAD" size="lg" className="text-ink" />
            <p className="mt-4 inline-flex rounded-full bg-brand px-3.5 py-1.5 text-[13px] font-semibold text-ink">Demo podaci — nisu stvarne ponude</p>
            <p className="mt-4 text-[16px] leading-relaxed text-ink/65">Ponuda proverenih poslodavaca sa obezbeđenim smeštajem i odličnim satnicama.</p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <input type="search" placeholder="Pretraži poslove, gradove…" aria-label="Pretraga poslova" value={jobSearch} onChange={(e) => setJobSearch(e.target.value)} className={cx(field, "sm:w-64")} />
            <select value={jobCategory} aria-label="Kategorija posla" onChange={(e) => setJobCategory(e.target.value)} className={cx(field, "sm:w-60")}>
              {JOB_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredJobs.length === 0 ? (
          <div className="mt-10 rounded-[2rem] bg-ink/[0.04] px-6 py-14 text-center">
            <p className="text-[17px] text-ink">Nijedan posao ne odgovara pretrazi.</p>
            <Btn
              variant="ink"
              className="mt-5"
              onClick={() => {
                setJobSearch("");
                setJobCategory("all");
              }}
            >
              Prikaži sve poslove
            </Btn>
          </div>
        ) : (
          <>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleJobs.map((job) => {
                const jobHref = `/prijava-online?program=work-and-travel&job=${job.id}`;
                return (
                  <article key={job.id} className="flex flex-col rounded-[1.75rem] bg-ink/[0.04] p-6 transition-colors duration-300 hover:bg-brand/30">
                    <h3 className="text-[18px] font-semibold leading-snug text-ink">{job.title}</h3>
                    <p className="mt-1 text-[14px] text-ink/65">
                      {job.employer}, {job.city}
                    </p>
                    <p className="mt-5 flex items-baseline gap-3">
                      <span className="font-poster text-[2rem] font-extrabold leading-none text-ink">{job.wage}</span>
                      <span className="text-[14px] text-ink/65">{job.hoursPerWeek}</span>
                    </p>
                    <p className="mt-4 flex-1 text-[15px] leading-relaxed text-ink/70">{job.summary}</p>
                    <p className="mt-5 border-t border-ink/10 pt-4 text-[14px] text-ink/70">
                      <span className="text-ink/60">Smeštaj:</span> {job.housing}
                    </p>
                    <a href={jobHref} onClick={(e) => onNavigate(e, jobHref)} className="ln-static mt-5 self-start text-[15px] font-semibold text-ink">
                      Prijavi se za ovaj posao
                    </a>
                  </article>
                );
              })}
            </div>
            {filteredJobs.length > JOBS_PREVIEW && (
              <div className="mt-10 text-center">
                <Btn variant="line" className="text-ink" onClick={() => setShowAllJobs((v) => !v)}>
                  {showAllJobs ? "Prikaži manje" : `Prikaži sve poslove (${filteredJobs.length})`}
                </Btn>
              </div>
            )}
          </>
        )}
      </Wrap>
    </section>
  );
}

export default function ProgramsPage({ onNavigate = () => {}, initialProgramId = "work-and-travel", initialSearch = "" }) {
  const { t } = useTranslation();
  const [selectedId, setSelectedId] = useState(() => {
    if (ALL_PROGRAMS.some((p) => p.id === initialProgramId)) return initialProgramId;
    // Pretraga iz zaglavlja: ako upit pogađa naziv programa, otvori taj program.
    const q = initialSearch.trim().toLowerCase();
    const hit = q && ALL_PROGRAMS.find((p) => `${p.title} ${p.tagline}`.toLowerCase().includes(q));
    return hit ? hit.id : "work-and-travel";
  });
  const tr = (key, fallback) => {
    const translated = t(key);
    return translated === key ? fallback : translated;
  };

  const program = ALL_PROGRAMS.find((p) => p.id === selectedId) || ALL_PROGRAMS[0];
  const applyHref = `/prijava-online?program=${program.id}`;
  const go = (href) => (e) => onNavigate(e, href);

  // Pretraga iz zaglavlja vodi pravo na rezultate u bazi poslova.
  useEffect(() => {
    if (!initialSearch || !program.hasJobs) return;
    const timer = setTimeout(() => {
      const el = document.getElementById("baza-poslova");
      if (el) scrollToTarget(el);
    }, 200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const facts = [
    { label: "Trajanje", value: program.duration },
    { label: "Lokacija", value: program.destination },
    { label: "Šta dobijaš", value: program.earnings },
  ];
  const prices = program.price ? program.price.split(" · ") : [];

  return (
    <div className="bg-white">
      <PageIntro photo="programi" photoPosition="50% 42%" title={tr("prog.title", "Programi i usluge")} lead={tr("prog.subtitle", "Izaberi program, pogledaj uslove i cenu, pa se prijavi. Prijava je besplatna.")} />

      <PillBar label="Programi" items={ALL_PROGRAMS.map((p) => ({ id: p.id, label: tabLabel(p.title) }))} value={selectedId} onChange={setSelectedId} />

      <Wrap className="py-16 sm:py-24">
        <article key={program.id} className="grid animate-[quiz-in_.7s_cubic-bezier(0.16,1,0.3,1)_both] gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              {program.badge && <Tag tone="sun">{program.badge}</Tag>}
              <span className="text-[15px] text-ink/65">{program.category}</span>
            </div>
            <h2 className="font-poster mt-6 text-[clamp(3rem,6.4vw,6rem)] font-black leading-[0.94] text-ink">{program.title}</h2>
            <p className="mt-6 text-xl leading-relaxed text-ink/75">{program.tagline}</p>
            <p className="mt-8 max-w-2xl text-[17px] leading-relaxed text-ink">{program.description}</p>

            <h3 className="mt-14 text-[15px] font-semibold text-ink/65">Ključne prednosti i uslovi</h3>
            <ul className="mt-5 space-y-3">
              {program.highlights.map((item) => (
                <li key={item} className="flex items-start gap-4 rounded-[1.25rem] bg-ink/[0.04] px-5 py-4 text-[16px] leading-relaxed text-ink">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-ink">
                    <CheckMark className="h-3.5 w-3.5" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <aside className="lg:col-span-5">
            <div className="grain relative isolate overflow-hidden rounded-[2.25rem] bg-ink p-7 text-white sm:p-9 lg:sticky lg:top-28">
              <span className="pointer-events-none absolute -right-20 -top-20 -z-10 h-52 w-52 rounded-full bg-brand" aria-hidden="true" />
              <p className="font-poster max-w-[70%] text-[2.2rem] font-extrabold leading-[0.95]">{tabLabel(program.title)}</p>
              <dl className="mt-8 space-y-6">
                {facts.map((fact) => (
                  <div key={fact.label}>
                    <dt className="text-[14px] font-medium text-white/60">{fact.label}</dt>
                    <dd className="mt-1.5 text-[16px] leading-snug text-white">{fact.value}</dd>
                  </div>
                ))}
                {prices.length > 0 && (
                  <div>
                    <dt className="text-[14px] font-medium text-white/60">Cena</dt>
                    <dd className="mt-2 space-y-1">
                      {prices.map((x) => (
                        <span key={x} className="font-poster block text-[1.9rem] font-bold leading-[1.05] text-brand">
                          {x}
                        </span>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
              <div className="mt-9 border-t border-white/12 pt-7">
                <Btn variant="sun" size="lg" block href={applyHref} onClick={go(applyHref)}>
                  Prijavi se za ovaj program
                </Btn>
                <p className="mt-3 text-center text-[14px] text-white/65">Prijava je besplatna i ne obavezuje.</p>
              </div>
            </div>
          </aside>
        </article>
      </Wrap>

      {program.hasJobs && !DEMO_MODE && <JobTypes />}
      {/* Katalog poslova je za sada demo (lokalni podaci) — javno se prikazuje samo u demo režimu. */}
      {program.hasJobs && DEMO_MODE && <JobBoard initialSearch={initialSearch} onNavigate={onNavigate} />}

      {program.hasFaq && (
        <div id="faq" className="scroll-mt-40 border-t border-ink/10">
          <Faq onNavigate={onNavigate} items={SWT_FAQS} title="Česta pitanja" />
        </div>
      )}

      <ProgramDetails programId={program.id} />
      <ClosingCta href={applyHref} onNavigate={onNavigate} />
    </div>
  );
}
