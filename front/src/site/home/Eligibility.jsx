// Eligibility.jsx — provera uslova kao karta za let: žuti deo karte nosi pitanje i velike odgovore,
// a na crnom isečku (odvojenom perforacijom) štikliraju se uslovi.
// Ista logika kao ranije: prvo „Ne" odmah daje ishod; tri „Da" znače da ispunjavaš uslove.
import { useEffect, useState } from "react";
import { APPLY, Btn, CheckMark, Title, Wrap, cx } from "../ui";
import { Reveal } from "../motion";
import { Confetti } from "../decor";

const ELIG_Q = [
  { id: "student", q: "Redovan si student?", hint: "Fakultet, viša škola, master ili doktorske studije", short: "Redovan student" },
  { id: "age", q: "Imaš od 19 do 26 godina?", hint: "Uslov sponzora za Work and Travel", short: "Od 19 do 26 godina" },
  { id: "first", q: "Tekuću godinu upisuješ prvi put?", hint: "Ko ponavlja godinu, ne može te sezone", short: "Godinu upisuješ prvi put" },
];

export default function Eligibility({ onNavigate }) {
  const [a, setA] = useState({});
  const [step, setStep] = useState(0);
  const go = (href) => (e) => onNavigate(e, href);

  const answered = ELIG_Q.filter((x) => a[x.id] !== undefined).length;
  const failed = ELIG_Q.find((x) => a[x.id] === false);
  const ok = answered === ELIG_Q.length && !failed;
  const done = ok || Boolean(failed);
  const [cheer, setCheer] = useState(0);
  useEffect(() => {
    if (ok) setCheer((n) => n + 1);
  }, [ok]);

  const answer = (id, v) => {
    const next = { ...a, [id]: v };
    setA(next);
    if (v && step < ELIG_Q.length - 1) setStep(step + 1);
  };
  const restart = () => {
    setA({});
    setStep(0);
  };
  const jump = (i) => {
    // Povratak na raniji odgovor briše sve posle njega, da ishod uvek prati redosled.
    const kept = {};
    ELIG_Q.slice(0, i).forEach((x) => {
      if (a[x.id] !== undefined) kept[x.id] = a[x.id];
    });
    setA(kept);
    setStep(i);
  };

  const q = ELIG_Q[step];

  return (
    <section id="uslovi" className="site scroll-mt-24 bg-white py-24 sm:py-32">
      <Wrap>
        <div className="grid gap-7 lg:grid-cols-12 lg:items-end">
          <Title text={["Možeš li", "ovog leta?"]} size="xl" className="text-ink lg:col-span-7" />
          <Reveal delay={150} className="lg:col-span-5">
            <p className="max-w-md text-lg leading-relaxed text-ink/70 lg:ml-auto lg:pb-2">
              Tri pitanja, deset sekundi. Odgovori iskreno: uslove postavlja američki sponzor, ne mi.
            </p>
          </Reveal>
        </div>

        {/* Karta: pitanje na žutom delu, uslovi na crnom isečku */}
        <div className="relative mt-12 grid overflow-hidden rounded-[2rem] shadow-[0_40px_80px_-50px_rgb(35_31_32/0.55)] sm:mt-16 sm:rounded-[2.5rem] lg:grid-cols-[minmax(0,1fr)_minmax(19rem,25rem)]">
          <div className="relative bg-brand px-6 pb-9 pt-8 text-ink sm:px-10 sm:pb-12 sm:pt-10 lg:px-14 lg:pb-14 lg:pt-12">
            <Confetti fire={cheer} />
            <div className="relative min-h-[20rem] sm:min-h-[21rem]" aria-live="polite">
              {!done ? (
                <div key={q.id} className="animate-[quiz-in_.6s_cubic-bezier(0.16,1,0.3,1)_both] xl:grid xl:min-h-[21rem] xl:grid-cols-[minmax(0,1fr)_17rem] xl:items-end xl:gap-12">
                  <div className="self-start">
                    <p className="text-[15px] font-semibold text-ink/65">
                      Pitanje {step + 1} od {ELIG_Q.length}
                    </p>
                    <p className="font-poster mt-3 max-w-[15ch] text-[clamp(2.7rem,5.6vw,5.4rem)] font-extrabold leading-[0.95]">{q.q}</p>
                    <p className="mt-4 text-[16px] text-ink/70">{q.hint}</p>
                  </div>
                  <div className="mt-9 grid grid-cols-2 gap-3 sm:max-w-[30rem] sm:gap-4 xl:mt-0 xl:grid-cols-1" role="group" aria-label={q.q}>
                    <Btn size="xl" block magnetic={false} onClick={() => answer(q.id, true)}>
                      Da
                    </Btn>
                    <Btn size="xl" block magnetic={false} onClick={() => answer(q.id, false)}>
                      Ne
                    </Btn>
                  </div>
                </div>
              ) : ok ? (
                <div className="animate-[quiz-in_.7s_cubic-bezier(0.16,1,0.3,1)_both] xl:grid xl:min-h-[21rem] xl:grid-cols-[minmax(0,1fr)_17rem] xl:items-end xl:gap-12">
                  <div className="self-start">
                    <p className="font-poster max-w-[12ch] text-[clamp(3rem,6.6vw,6rem)] font-black leading-[0.92]">Ispunjavaš uslove.</p>
                    <p className="mt-5 max-w-md text-[17px] leading-relaxed text-ink/80">Brucoši treba da polože bar polovinu ispita. Ostalo proveravamo posle prijave, besplatno.</p>
                  </div>
                  <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-7 xl:mt-0 xl:flex-col xl:items-stretch xl:gap-5">
                    <Btn size="lg" href={APPLY} onClick={go(APPLY)}>
                      Prijavi se besplatno
                    </Btn>
                    <button type="button" onClick={restart} className="ln self-start text-[15px] font-semibold text-ink sm:self-center xl:self-center">
                      Kreni ispočetka
                    </button>
                  </div>
                </div>
              ) : (
                <div className="animate-[quiz-in_.7s_cubic-bezier(0.16,1,0.3,1)_both] xl:grid xl:min-h-[21rem] xl:grid-cols-[minmax(0,1fr)_17rem] xl:items-end xl:gap-12">
                  <div className="self-start">
                    <p className="font-poster max-w-[16ch] text-[clamp(2.6rem,5.6vw,5rem)] font-extrabold leading-[0.95]">
                      {failed.id === "first" ? "Ove sezone Work and Travel ne ide." : "Za tebe je bolji drugi program."}
                    </p>
                    <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-ink/80">
                      Diplomci i studenti završnih godina idu na Internship i Training, a od 18 do 26 godina, uz vozačku i iskustvo sa decom, na Au Pair.
                    </p>
                  </div>
                  <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-7 xl:mt-0 xl:flex-col xl:items-stretch xl:gap-5">
                    <Btn size="lg" href="/programi" onClick={go("/programi")}>
                      Pogledaj druge programe
                    </Btn>
                    <button type="button" onClick={restart} className="ln self-start text-[15px] font-semibold text-ink sm:self-center xl:self-center">
                      Kreni ispočetka
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Isečak karte: perforacija (isprekidana linija i dva polukružna ureza) i uslovi */}
          <div className="relative border-t-2 border-dashed border-white/25 bg-ink px-6 pb-8 pt-8 text-white sm:px-10 sm:pb-10 lg:border-l-2 lg:border-t-0 lg:px-9 lg:pb-12 lg:pt-12">
            <span className="pointer-events-none absolute -left-4 -top-[17px] h-8 w-8 rounded-full bg-white lg:-left-[17px] lg:-top-4" aria-hidden="true" />
            <span className="pointer-events-none absolute -right-4 -top-[17px] h-8 w-8 rounded-full bg-white lg:-bottom-4 lg:-left-[17px] lg:right-auto lg:top-auto" aria-hidden="true" />
            <p className="text-[14px] font-medium text-white/60">Uslovi za Work and Travel</p>
            <ol className="mt-4 space-y-1.5" aria-label="Pitanja">
              {ELIG_Q.map((x, i) => {
                const v = a[x.id];
                const current = !done && i === step;
                return (
                  <li key={x.id}>
                    <button
                      type="button"
                      onClick={() => jump(i)}
                      disabled={i > answered}
                      aria-current={current ? "step" : undefined}
                      aria-label={`${i + 1}. ${x.q}${v === true ? " — Da" : v === false ? " — Ne" : ""}`}
                      className={cx(
                        "group flex w-full items-center gap-4 rounded-[16px] px-3 py-3 text-left transition-colors duration-300 disabled:cursor-default",
                        current ? "bg-white/[0.08]" : "enabled:hover:bg-white/[0.06]"
                      )}
                    >
                      <span
                        className={cx(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[15px] font-semibold transition-colors duration-300",
                          v === true && "bg-brand text-ink",
                          v === false && "bg-white text-ink",
                          v === undefined && (current ? "bg-white text-ink" : "text-white/55 ring-1 ring-inset ring-white/25")
                        )}
                        aria-hidden="true"
                      >
                        {v === true ? <CheckMark className="h-4 w-4" /> : v === false ? "✕" : i + 1}
                      </span>
                      <span className={cx("text-[16px] font-medium leading-snug", v === undefined && !current ? "text-white/55" : "text-white")}>{x.short}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <p className="mt-6 border-t border-white/12 pt-5 text-[14px] leading-relaxed text-white/60">
              {ok ? "Sva tri uslova su ispunjena." : done ? "Klikni na uslov da promeniš odgovor." : `${answered} od ${ELIG_Q.length} odgovoreno`}
            </p>
          </div>
        </div>
      </Wrap>
    </section>
  );
}
