// CooperationPage.jsx — „Saradnja": poslodavci iz SAD, brand ambasadori, franšiza i univerziteti.
// Svaka celina ima svoj anker (linkovi iz menija vode direktno na nju).
import { useTranslation } from "../i18n/LanguageContext";
import { CountUp, Reveal } from "./motion";
import { Btn, CheckMark, PageIntro, Title, Wrap, cx } from "./ui";

// Fakulteti sa kojima agencija sarađuje (izvor: workandtravel.rs/saradnja).
const DEFAULT_UNIVERSITIES = [
  "Arhitektonski fakultet, Univerzitet u Beogradu",
  "Fakultet veterinarske medicine, Univerzitet u Beogradu",
  "Poljoprivredni fakultet, Univerzitet u Beogradu",
  "Univerzitet Metropolitan",
  "FEFA, Fakultet za ekonomiju, finansije i administraciju",
  "Univerzitet Union Nikola Tesla",
  "Fakultet za inženjerski menadžment",
];

const ANCHORS = [
  { href: "#kompanije-usa", label: "Poslodavci iz SAD" },
  { href: "#brand-ambasadori", label: "Brand ambasadori" },
  { href: "#fransiza", label: "Franšiza" },
  { href: "#univerziteti", label: "Univerziteti" },
];

const EMPLOYER_POINTS = [
  { title: "Motivisani studenti", text: "Govore engleski i dolaze sa jasnim ciljem: da rade i zarade." },
  { title: "Legalan rad", text: "J-1 vize preko sponzora koje je ovlastio Stejt department." },
  { title: "Podrška tokom sezone", text: "Tu smo i za studente i za poslodavce, od intervjua do kraja ugovora." },
];

// Brojke su iste kao na početnoj (izvor: workandtravel.rs).
const EMPLOYER_STATS = [
  { value: "8.123", label: "Učesnika do sada" },
  { value: "83", label: "Grada u Americi" },
  { value: "45", label: "Američkih država" },
  { value: "4", label: "Meseca rada, od maja do oktobra" },
];

const AMBASSADOR_PERKS = [
  { title: "$100 popusta", text: "na tvoju prijavu ili učešće u programu." },
  { title: "Bonus", text: "za svakog kandidata koji se upiše sa tvojim kodom." },
  { title: "Paket opreme", text: "majica, duks i promotivni materijal." },
  { title: "Preporuka", text: "i potvrda o angažmanu, za tvoj CV." },
];

const FRANCHISE_POINTS = [
  { title: "Akreditovani ugovori", text: "Ugovori sa američkim sponzorskim organizacijama." },
  { title: "Platforma", text: "Isti sistem za vođenje kandidata, uplata i ugovora koji koristi centrala." },
  { title: "Marketing i brend", text: "Prepoznatljivo ime, sajt i društvene mreže." },
  { title: "Obuka", text: "Priprema kandidata za ambasadu, administracija i rad sa klijentima." },
];

function PointList({ items, dark = false }) {
  return (
    <ul className="space-y-3">
      {items.map((item, i) => (
        <Reveal as="li" key={item.title} delay={i * 70} className={cx("flex items-start gap-4 rounded-[1.25rem] px-5 py-4", dark ? "bg-white/[0.06]" : "bg-ink/[0.04]")}>
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-ink">
            <CheckMark className="h-3.5 w-3.5" />
          </span>
          <span className={cx("text-[16px] leading-relaxed", dark ? "text-white/75" : "text-ink/75")}>
            <strong className={cx("font-semibold", dark ? "text-white" : "text-ink")}>{item.title}:</strong> {item.text}
          </span>
        </Reveal>
      ))}
    </ul>
  );
}

// Poziv preko e-pošte: dugme + vidljiva adresa (da može i da se prepiše).
function MailCta({ email, subject, children, variant = "ink", tone = "light" }) {
  const href = `mailto:${email}?subject=${encodeURIComponent(subject)}`;
  return (
    <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
      <Btn size="lg" variant={variant} href={href}>
        {children}
      </Btn>
      <a href={href} className={cx("ln-static text-[16px] font-medium", tone === "dark" ? "text-white" : "text-ink")}>
        {email}
      </a>
    </div>
  );
}

export default function CooperationPage({
  ambassadorEmail = "office@workandtravel.rs",
  companiesEmail = "usa-employers@workandtravel.rs",
  franchiseEmail = "fransiza@workandtravel.rs",
  universities = DEFAULT_UNIVERSITIES,
}) {
  const { t } = useTranslation();
  const tx = (key, fallback) => {
    const v = t(key);
    return v && v !== key ? v : fallback;
  };
  const section = "scroll-mt-24 py-20 sm:py-28";

  return (
    <div className="bg-white">
      <PageIntro
        photo="saradnja"
        photoPosition="50% 45%"
        title={tx("coop.title", "Saradnja sa American Adventure")}
        lead={tx(
          "coop.subtitle",
          "Gradimo dugoročna partnerstva sa američkim poslodavcima, studentima ambasadorima, preduzetnicima kroz franšizni model i vodećim univerzitetima."
        )}
      >
        <nav aria-label="Celine na strani" className="mt-10 flex flex-wrap gap-2">
          {ANCHORS.map((x) => (
            <a key={x.href} href={x.href} className="rounded-full bg-ink px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-brand hover:text-ink">
              {x.label}
            </a>
          ))}
        </nav>
      </PageIntro>

      {/* 1. Poslodavci iz SAD */}
      <section id="kompanije-usa" className={section}>
        <Wrap className="grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <Title text="Poslodavci iz SAD" size="lg" className="text-ink" />
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink/70">
              Da li ste američki poslodavac, hotelski lanac, akva park ili nacionalni park u potrazi za pouzdanom i marljivom sezonskom radnom snagom?
            </p>
            <div className="mt-9">
              <PointList items={EMPLOYER_POINTS} />
            </div>
            <MailCta email={companiesEmail} subject="US Employer Inquiry - American Adventure">
              Kontakt za poslodavce
            </MailCta>
          </div>

          <div className="grain relative isolate self-start overflow-hidden rounded-[2.5rem] bg-ink p-8 text-white sm:p-11">
            <span className="pointer-events-none absolute -right-14 -top-14 -z-10 h-40 w-40 rounded-full bg-brand" aria-hidden="true" />
            <h3 className="font-poster max-w-[75%] text-[2.4rem] font-extrabold leading-none">Zapošljavanje J-1 studenata</h3>
            <p className="mt-4 max-w-sm text-[16px] leading-relaxed text-white/65">Naši studenti rade kod poslodavaca širom SAD — od obale Atlantika do Pacifika i Aljaske.</p>
            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-9">
              {EMPLOYER_STATS.map((stat) => (
                <div key={stat.label}>
                  <dd className="font-poster text-[clamp(3.4rem,6vw,5rem)] font-black leading-[0.95] text-brand">
                    <CountUp value={stat.value} />
                  </dd>
                  <dt className="mt-2 text-[14px] leading-snug text-white/75">{stat.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </Wrap>
      </section>

      {/* 2. Brand ambasadori */}
      <section id="brand-ambasadori" className={cx(section, "bg-brand text-ink")}>
        <Wrap className="grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <Title text={tx("coop.ambTitle", "Postani Brand Ambasador")} size="lg" />
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink/80">
              {tx(
                "coop.ambBody",
                "Već si bio na Work and Travel programu i želiš da pomogneš kolegama sa fakulteta da dožive isto? Postani zvanični ambasador American Adventure agencije na svom univerzitetu!"
              )}
            </p>
            <MailCta email={ambassadorEmail} subject="Prijava za Brand Ambasadora" variant="ink">
              {tx("coop.ambCta", "Prijavi se za ambasadora")}
            </MailCta>
          </div>
          <div>
            <p className="font-poster text-[clamp(2.2rem,3.6vw,3.4rem)] font-extrabold leading-[0.95]">{tx("coop.ambNote", "Budi deo najuspešnijeg studentskog tima u Srbiji")}</p>
            <ul className="mt-10 border-t-2 border-ink">
              {AMBASSADOR_PERKS.map((perk, i) => (
                <Reveal as="li" key={perk.title} delay={i * 70} className="flex flex-wrap items-baseline gap-x-4 border-b-2 border-ink/15 py-5">
                  <strong className="font-poster text-[2rem] font-extrabold leading-none">{perk.title}</strong>
                  <span className="text-[16px] leading-relaxed text-ink/80">{perk.text}</span>
                </Reveal>
              ))}
            </ul>
          </div>
        </Wrap>
      </section>

      {/* 3. Franšiza */}
      <section id="fransiza" className={cx(section, "bg-ink text-white")}>
        <Wrap className="grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <Title text="Otvori American Adventure kancelariju" size="lg" />
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/75">
              Širimo mrežu i tražimo partnere za otvaranje novih centara u univerzitetskim gradovima Srbije (Novi Sad, Niš, Kragujevac, Subotica) i u regionu (Banja Luka, Podgorica, Skoplje, Sarajevo).
            </p>
            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-white/60">
              Ako imate preduzetnički duh, iskustvo u radu sa mladima ili turističku agenciju, franšiza vam daje proveren način rada i podršku centrale iz Beograda.
            </p>
            <MailCta email={franchiseEmail} subject="Upit za Franšizu - American Adventure" variant="sun" tone="dark">
              Zatraži franšizni plan
            </MailCta>
          </div>
          <div>
            <h3 className="font-poster text-[2.4rem] font-extrabold leading-none">Franšizni paket American Adventure</h3>
            <p className="mb-7 mt-4 text-[16px] text-white/60">Šta dobijate uz franšizu:</p>
            <PointList items={FRANCHISE_POINTS} dark />
          </div>
        </Wrap>
      </section>

      {/* 4. Univerziteti */}
      <section id="univerziteti" className={section}>
        <Wrap className="grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <Title text={tx("coop.uniTitle", "Saradnja sa univerzitetima")} size="lg" className="text-ink" />
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink/70">
              {tx(
                "coop.uniBody",
                "Ponosni smo na zvanične sporazume i saradnju sa visokoškolskim ustanovama u Srbiji, omogućavajući studentima usklađivanje ispitnih rokova sa letnjom praksom u SAD."
              )}
            </p>
          </div>
          <ul className="border-t-2 border-ink">
            {universities.map((name, i) => (
              <Reveal as="li" key={name} delay={i * 50} className="group flex items-center gap-4 border-b border-ink/12 py-5">
                <span className="h-3 w-3 shrink-0 rounded-full bg-ink/15 transition-colors duration-300 group-hover:bg-brand" aria-hidden="true" />
                <span className="text-[18px] font-medium leading-snug text-ink">{name}</span>
              </Reveal>
            ))}
          </ul>
        </Wrap>
      </section>
    </div>
  );
}
