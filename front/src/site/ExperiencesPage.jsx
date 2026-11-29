// ExperiencesPage.jsx — iskustva učesnika (izjave doslovno, sa ocenama koje su sami dali)
// kao „jorgan" od kartica različitih boja, pa Amerika ukratko (zanimljivosti i države).
import { useState } from "react";
import { useTranslation } from "../i18n/LanguageContext";
import experiencesData from "../data/experiencesPage";
import ClosingCta from "./ClosingCta";
import { Fold, PageIntro, Btn, Title, Wrap, cx } from "./ui";
import { Drop, Reveal } from "./motion";

// Ocena: bela pločica u paleti sajta, a značenje nosi mala tačka (zelena, siva, crvena).
const RATING_DOT = {
  Pozitivno: "bg-emerald-500",
  Neutralno: "bg-ink/35",
  Negativno: "bg-red-500",
};

function Rating({ label, value }) {
  if (!value) return null;
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-[14px] font-semibold text-ink shadow-[inset_0_0_0_1px_rgb(35_31_32/0.1)]">
      <span className={cx("h-2 w-2 rounded-full", RATING_DOT[value] || RATING_DOT.Neutralno)} aria-hidden="true" />
      {label}: {value.toLowerCase()}
    </span>
  );
}

// Boja kartice: ponegde sunce, ponegde noć, ostalo svetlo — da zid izjava ima ritam.
const toneOf = (i) => (i % 6 === 0 ? "sun" : i % 6 === 4 ? "ink" : "light");
const TONES = {
  sun: "bg-brand text-ink",
  ink: "bg-ink text-white",
  light: "bg-ink/[0.04] text-ink",
};

function Story({ item, index, tr }) {
  const [open, setOpen] = useState(false);
  const tone = toneOf(index);
  const dark = tone === "ink";
  const facts = [item.wage && `Satnica: ${item.wage}`, item.hours && `Sati nedeljno: ${item.hours}`, item.tips && `Napojnice: ${item.tips}`].filter(Boolean);
  const hasMore = item.job || item.employerNote || item.extraJob;
  const muted = dark ? "text-white/60" : "text-ink/65";

  return (
    <Drop as="figure" delay={(index % 3) * 90} rotate={index % 2 ? 3 : -3} className={cx("mb-4 flex break-inside-avoid flex-col rounded-[2rem] p-7 sm:p-8", TONES[tone])}>
      <span className={cx("font-poster block h-10 text-[5rem] font-black leading-[0.9]", tone === "sun" ? "text-ink" : "text-brand")} aria-hidden="true">
        “
      </span>
      {item.quote && <blockquote className="t-lead-sm mt-2">{tr(item.quote)}</blockquote>}
      <figcaption className="mt-7 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div>
          <p className="font-poster text-[1.75rem] font-extrabold leading-none">{item.name}</p>
          <p className={cx("mt-1.5 text-[15px]", muted)}>{[item.place, item.year].filter(Boolean).join(", ")}</p>
        </div>
        <Rating label="Agencija" value={item.agencyRating} />
      </figcaption>

      {hasMore && (
        <div className={cx("mt-6 border-t pt-4", dark ? "border-white/15" : "border-ink/12")}>
          <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="ln-static t-label">
            {open ? "Sakrij detalje" : "Posao, mesto i poslodavac"}
          </button>
          <Fold open={open}>
            <div className={cx("t-body space-y-4 pt-4", dark ? "text-white/80" : "text-ink/80")}>
              {item.job && (
                <p>
                  <span className="font-semibold">Posao: </span>
                  {tr(item.job)}
                </p>
              )}
              {facts.length > 0 && <p className={cx("text-[15px]", muted)}>{facts.join(". ")}.</p>}
              {item.employerNote && (
                <div>
                  <Rating label="Poslodavac" value={item.employerRating} />
                  <p className="mt-2">„{tr(item.employerNote)}“</p>
                </div>
              )}
              {item.extraJob && (
                <div>
                  <Rating label="Dodatni posao" value={item.extraJobRating} />
                  <p className="mt-2">„{tr(item.extraJob)}“</p>
                </div>
              )}
            </div>
          </Fold>
        </div>
      )}
    </Drop>
  );
}

export default function ExperiencesPage({ items = experiencesData, onNavigate = () => {} }) {
  const { t, lang } = useTranslation();
  const tr = (field) => (typeof field === "string" ? field : field?.[lang] || field?.SR || "");
  const [shown, setShown] = useState(12);

  return (
    <>
      <PageIntro photo="iskustva" photoPosition="50% 62%" title={t("exp.heading")} lead={t("exp.subtitle")} />

      <section className="bg-white pb-20 pt-16 sm:pb-28 sm:pt-24">
        <Wrap>
          <div className="gap-4 md:columns-2 lg:columns-3">
            {items.slice(0, shown).map((item, i) => (
              <Story key={item.slug} item={item} index={i} tr={tr} />
            ))}
          </div>
          {items.length > shown && (
            <div className="mt-12 flex justify-center">
              <Btn size="lg" onClick={() => setShown((n) => n + 12)}>
                Prikaži još ({items.length - shown})
              </Btn>
            </div>
          )}
        </Wrap>
      </section>

      <UsaHighlights onNavigate={onNavigate} />
      <ClosingCta onNavigate={onNavigate} />
    </>
  );
}

/* =====================================================================
   Amerika ukratko: zanimljivosti i države (Prilog 1B, tačka 7)
   ===================================================================== */
const USA_FACTS = [
  { id: "tipping", title: "Napojnice su deo plate", summary: "U restoranima se ostavlja 15 do 20% računa, i to je veliki deo zarade konobara i barmena.", text: "Zato je osnovna satnica na pozicijama sa gostima često niža, a ukupna zarada veća nego na kasi ili u kuhinji.", tag: "Novac i posao" },
  { id: "national-parks", title: "63 nacionalna parka", summary: "Od Jeloustona do Velikog kanjona, a posle posla imaš 30 dana za putovanje.", text: "Godišnja karta America the Beautiful važi za ulaz u sve nacionalne parkove, pa se isplati ako planiraš više od dva.", tag: "Putovanja" },
  { id: "ssn", title: "SSN ostaje tvoj", summary: "Broj socijalnog osiguranja dobijaš u prvim nedeljama programa.", text: "Ako se jednom vratiš u Ameriku na praksu ili studije, koristiš isti broj. Treba ti i za povraćaj poreza.", tag: "Dokumenta" },
  { id: "shopping", title: "Outleti i rasprodaje", summary: "Garderoba, patike i tehnika su u Americi često jeftiniji nego kod nas.", text: "Najveće rasprodaje su oko 4. jula i Praznika rada (Labor Day), prvog ponedeljka u septembru.", tag: "Kupovina" },
  { id: "roadtrip", title: "Put kolima", summary: "Auto sa kolegama je najčešći način da se vidi više za manje para.", text: "Route 66 i Pacific Coast Highway su klasici. Proveri uslove agencija za iznajmljivanje: mnoge traže 21 ili 25 godina i naplaćuju doplatu mlađim vozačima.", tag: "Putovanja" },
  { id: "connectivity", title: "Telefon i internet", summary: "Ponesi telefon otključan za sve mreže, a američki broj uzmi na licu mesta.", text: "Po dolasku se kupuje SIM ili eSIM kartica, sa paketom koji uključuje internet i pozive unutar SAD.", tag: "Telefon" },
];

const US_STATES = [
  { id: "california", name: "Kalifornija (California)", abbr: "CA", cities: "Lake Tahoe, San Francisco, San Diego, Santa Cruz", type: "Zapadna obala", wageRange: "$16,50–21 na sat", highlights: "Jezero Tahoe, surfovanje, nacionalni parkovi i više satnice od proseka." },
  { id: "florida", name: "Florida (Sunshine State)", abbr: "FL", cities: "Destin, Panama City Beach, Orlando, Key West", type: "Jugoistok, Atlantik i Zaliv", wageRange: "$14–18 na sat i napojnice", highlights: "Plaže sa belim peskom, veliki hoteli i zabavni parkovi." },
  { id: "alaska", name: "Aljaska (Alaska)", abbr: "AK", cities: "Anchorage, Denali, Seward, Skagway", type: "Krajnji sever", wageRange: "$17–22 na sat i prekovremeni", highlights: "Glečeri, divljina i dugi dani, uz mnogo prekovremenog rada." },
  { id: "colorado", name: "Kolorado (Colorado)", abbr: "CO", cities: "Vail, Aspen, Estes Park, Breckenridge", type: "Stenovite planine", wageRange: "$16–20 na sat", highlights: "Planinska skijališta koja leti postaju centri za planinarenje i rafting." },
  { id: "maine", name: "Mejn i Nova Engleska (Maine)", abbr: "ME", cities: "Ogunquit, Bar Harbor, Kennebunkport", type: "Nova Engleska", wageRange: "$15–18,50 na sat i napojnice", highlights: "Stari primorski gradići, jastozi i nacionalni park Akadija." },
  { id: "wisconsin", name: "Viskonsin (Wisconsin)", abbr: "WI", cities: "Wisconsin Dells, Lake Geneva", type: "Srednji zapad", wageRange: "$14,50–17,50 na sat", highlights: "Svetska prestonica vodenih parkova i mnogo studenata iz celog sveta." },
  { id: "maryland", name: "Merilend (Maryland)", abbr: "MD", cities: "Ocean City", type: "Istočna obala", wageRange: "$15–17 na sat", highlights: "16 kilometara plaže, čuveni boardwalk i više od 200 restorana, pa se drugi posao lako nalazi." },
  { id: "texas", name: "Teksas (Texas)", abbr: "TX", cities: "Galveston, San Antonio, Austin", type: "Meksički zaliv", wageRange: "$14–18 na sat", highlights: "Niži troškovi života, toplo more i pravi američki jug." },
];

const TABS = [
  { id: "facts", key: "usa.tabFacts", fallback: "Zanimljivosti" },
  { id: "states", key: "usa.tabStates", fallback: "Države" },
];

export function UsaHighlights({ onNavigate = () => {} }) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("facts");
  const tr = (key, fallback) => {
    const translated = t(key);
    return translated === key ? fallback : translated;
  };
  const applyHref = "/prijava-online?program=work-and-travel";
  const facts = activeTab === "facts";

  return (
    <section className="bg-white px-2 pb-2 sm:px-4 sm:pb-4">
      <div className="grain relative isolate overflow-hidden rounded-[2.5rem] bg-ink py-20 text-white sm:rounded-[3.5rem] sm:py-28">
        <Wrap>
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div className="max-w-3xl">
              <Title key={activeTab} text={facts ? tr("usa.factsTitle", "Dobro je da znaš") : tr("usa.statesTitle", "Države u kojima studenti rade")} size="xl" />
              <p className="t-lead mt-6 max-w-[34rem] text-white">
                {facts ? tr("usa.factsSubtitle", "Šest stvari o američkoj svakodnevici koje ti olakšavaju prve nedelje.") : tr("usa.statesSubtitle", "Gde su poslovi, okvirne satnice i šta te tamo čeka.")}
              </p>
            </div>
            <div role="tablist" aria-label={tr("usa.kicker", "Istražite Ameriku")} className="relative grid grid-cols-2 rounded-[18px] bg-white/[0.08] p-1.5">
              <span className={cx("absolute inset-y-1.5 left-1.5 w-[calc(50%-6px)] rounded-[13px] bg-white transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]", !facts && "translate-x-full")} aria-hidden="true" />
              {TABS.map((tab) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTab(tab.id)}
                    className={cx("relative h-11 rounded-[13px] px-6 text-[16px] font-semibold transition-colors duration-300", selected ? "text-ink" : "text-white/70 hover:text-white")}
                  >
                    {tr(tab.key, tab.fallback)}
                  </button>
                );
              })}
            </div>
          </div>

          {facts ? (
            <ul key="facts" className="mt-14 grid gap-x-12 gap-y-2 md:grid-cols-2">
              {USA_FACTS.map((fact, i) => (
                <Reveal as="li" key={fact.id} delay={(i % 2) * 80} className="border-t border-white/12 py-7">
                  <p className="t-label text-brand">{fact.tag}</p>
                  <h3 className="font-poster mt-2 text-[2.3rem] font-extrabold leading-[0.95]">{fact.title}</h3>
                  <p className="t-lead-sm mt-3 text-white">{fact.summary}</p>
                  <p className="mt-3 text-[16px] leading-relaxed text-white/75">{fact.text}</p>
                </Reveal>
              ))}
            </ul>
          ) : (
            <ul key="states" className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {US_STATES.map((state, i) => (
                <Reveal as="li" key={state.id} delay={(i % 4) * 70} className="group flex flex-col rounded-[1.75rem] bg-white/[0.06] p-6 transition-colors duration-300 hover:bg-white/[0.1]">
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-poster text-[4.2rem] font-black leading-[0.9] text-brand">{state.abbr}</span>
                    <span className="pt-1 text-right text-[15px] text-white/65">{state.type}</span>
                  </div>
                  <h3 className="t-lead-sm mt-5">{state.name}</h3>
                  <dl className="mt-3 space-y-1.5 text-[15px]">
                    <div className="flex gap-2">
                      <dt className="shrink-0 text-white/60">Gradovi</dt>
                      <dd className="text-white/85">{state.cities}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="shrink-0 text-white/60">Okvirno</dt>
                      <dd className="font-semibold tabular-nums">{state.wageRange}</dd>
                    </div>
                  </dl>
                  <p className="mt-4 flex-1 text-[15px] leading-relaxed text-white/70">{state.highlights}</p>
                  <a href={applyHref} onClick={(e) => onNavigate(e, applyHref)} className="ln-static t-label mt-5 self-start text-brand">
                    Prijavi se za ovu regiju
                  </a>
                </Reveal>
              ))}
            </ul>
          )}
        </Wrap>
      </div>
    </section>
  );
}
