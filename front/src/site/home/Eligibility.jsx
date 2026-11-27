// Eligibility.jsx — provera uslova kao kviz: jedno pitanje na ekranu, veliki odgovori.
// Ista logika kao ranije: prvo „Ne" odmah daje ishod; tri „Da" znače da ispunjavaš uslove.
import { useEffect, useState } from "react";
import { APPLY, Btn, CheckMark, Title, Wrap, cx } from "../ui";
import { Reveal } from "../motion";
import { Confetti } from "../decor";
import { Drift, ParallaxPhoto } from "../parallax";

const ELIG_Q = [
  { id: "student", q: "Redovan si student?", hint: "Fakultet, viša škola, master ili doktorske studije" },
  { id: "age", q: "Imaš od 19 do 26 godina?", hint: "Uslov sponzora za Work and Travel" },
  { id: "first", q: "Tekuću godinu upisuješ prvi put?", hint: "Ko ponavlja godinu, ne može te sezone" },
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

  return (
    <section id="uslovi" className="site scroll-mt-24 bg-white py-24 sm:py-32">
      <Wrap>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <Title text={["Možeš li", "ovog leta?"]} size="xl" className="text-ink" />
            <Reveal delay={150}>
              <p className="mt-8 max-w-md text-lg leading-relaxed text-ink/70">
                Tri pitanja, deset sekundi. Odgovori iskreno: uslove postavlja američki sponzor, ne mi.
              </p>
            </Reveal>
            {/* Leto na poslu: dve fotografije koje plutaju različitom brzinom (dubina) */}
            <div className="relative mt-14 hidden h-[25rem] lg:block" aria-hidden="true">
              <Drift py="-36px" className="absolute left-0 top-0 w-[56%]">
                <ParallaxPhoto name="posao-spasilac" alt="" sizes="(min-width: 1024px) 22vw, 0px" zoom={false} py="6%" className="aspect-[4/5] rounded-[2rem]" />
              </Drift>
              <Drift py="54px" className="absolute right-[4%] top-[34%] w-[42%]">
                <ParallaxPhoto name="posao-sladoled" alt="" sizes="(min-width: 1024px) 16vw, 0px" zoom={false} py="6%" className="aspect-[4/5] rounded-[1.75rem] ring-[6px] ring-white" />
              </Drift>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="grain relative isolate overflow-hidden rounded-[2.25rem] bg-ink p-6 text-white sm:p-10 lg:p-12">
              <span className="pointer-events-none absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-brand transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]" style={{ transform: `scale(${done ? (ok ? 7 : 0.6) : 0.85 + answered * 0.25})` }} aria-hidden="true" />

              {/* Napredak: tri sunca */}
              <ol className="flex items-center gap-3" aria-label="Pitanja">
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
                          "flex h-9 items-center gap-2 rounded-full px-3.5 text-[13px] font-semibold transition-all duration-300 disabled:cursor-default",
                          v === true && (ok ? "bg-ink text-brand" : "bg-brand text-ink"),
                          v === false && "bg-white text-ink",
                          v === undefined && (current ? "bg-white/15 text-white ring-2 ring-white/60" : "bg-white/[0.06] text-white/60")
                        )}
                      >
                        {i + 1}
                        {v === true && <CheckMark className="h-3.5 w-3.5" />}
                        {v === false && <span aria-hidden="true">✕</span>}
                      </button>
                    </li>
                  );
                })}
              </ol>

              <Confetti fire={cheer} />
              <div className={cx("relative mt-10 min-h-[19rem] sm:min-h-[21rem]", ok && "text-ink")} aria-live="polite">
                {!done ? (
                  <div key={ELIG_Q[step].id} className="animate-[quiz-in_.6s_cubic-bezier(0.16,1,0.3,1)_both]">
                    <p className="text-[15px] font-medium text-white/60">
                      Pitanje {step + 1} od {ELIG_Q.length}
                    </p>
                    <p className="font-poster mt-3 text-[clamp(2.6rem,6vw,5rem)] font-extrabold leading-[0.95]">{ELIG_Q[step].q}</p>
                    <p className="mt-4 text-[16px] text-white/60">{ELIG_Q[step].hint}</p>
                    <div className="mt-9 grid grid-cols-2 gap-3 sm:max-w-md" role="group" aria-label={ELIG_Q[step].q}>
                      <button
                        type="button"
                        onClick={() => answer(ELIG_Q[step].id, true)}
                        className="font-poster h-20 rounded-[18px] bg-brand text-4xl font-extrabold text-ink transition-transform duration-200 hover:-translate-y-1 active:scale-95"
                      >
                        Da
                      </button>
                      <button
                        type="button"
                        onClick={() => answer(ELIG_Q[step].id, false)}
                        className="font-poster h-20 rounded-[18px] bg-white/[0.08] text-4xl font-extrabold text-white ring-2 ring-inset ring-white/25 transition-transform duration-200 hover:-translate-y-1 hover:ring-white active:scale-95"
                      >
                        Ne
                      </button>
                    </div>
                  </div>
                ) : ok ? (
                  <div className="animate-[quiz-in_.7s_cubic-bezier(0.16,1,0.3,1)_both]">
                    <p className="font-poster text-[clamp(3rem,7vw,6rem)] font-black leading-[0.95]">Ispunjavaš uslove.</p>
                    <p className="mt-5 max-w-md text-[17px] leading-relaxed text-ink/80">Brucoši treba da polože bar polovinu ispita. Ostalo proveravamo posle prijave, besplatno.</p>
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                      <Btn variant="ink" size="lg" href={APPLY} onClick={go(APPLY)}>
                        Prijavi se besplatno
                      </Btn>
                      <button type="button" onClick={restart} className="ln self-start text-[15px] font-semibold text-ink sm:self-center">
                        Kreni ispočetka
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="animate-[quiz-in_.7s_cubic-bezier(0.16,1,0.3,1)_both]">
                    <p className="font-poster text-[clamp(2.6rem,6vw,5rem)] font-extrabold leading-[0.95]">
                      {failed.id === "first" ? "Ove sezone Work and Travel ne ide." : "Za tebe je bolji drugi program."}
                    </p>
                    <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-white/70">
                      Diplomci i studenti završnih godina idu na Internship i Training, a od 18 do 26 godina, uz vozačku i iskustvo sa decom, na Au Pair.
                    </p>
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                      <Btn variant="sun" size="lg" href="/programi" onClick={go("/programi")}>
                        Pogledaj druge programe
                      </Btn>
                      <button type="button" onClick={restart} className="ln self-start text-[15px] font-semibold text-white sm:self-center">
                        Kreni ispočetka
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </Wrap>
    </section>
  );
}
