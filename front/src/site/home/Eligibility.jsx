// Eligibility.jsx — provera uslova kao karta za let: žuti deo karte nosi pitanje i velike odgovore,
// a na crnom isečku (odvojenom perforacijom) štikliraju se uslovi.
// Ista logika kao ranije: prvo „Ne" odmah daje ishod; tri „Da" znače da ispunjavaš uslove.
// Pokret: karta „stigne" kad uđe u ekran; svaki „Da" štiklira uslov i puni traku; na kraju se karta
// overi pečatom (udar, bljesak, konfete iz pečata), a na isečku iskoči „Sva tri uslova su ispunjena."
import { useEffect, useRef, useState } from "react";
import { APPLY, Btn, Title, Wrap, cx } from "../ui";
import { Reveal, useInView } from "../motion";
import { Confetti } from "../decor";

const ELIG_Q = [
  { id: "student", q: "Redovan si student?", hint: "Fakultet, viša škola, master ili doktorske studije", short: "Redovan student" },
  { id: "age", q: "Imaš od 19 do 26 godina?", hint: "Uslov sponzora za Work and Travel", short: "Od 19 do 26 godina" },
  { id: "first", q: "Tekuću godinu upisuješ prvi put?", hint: "Ko ponavlja godinu, ne može te sezone", short: "Godinu upisuješ prvi put" },
];

/** Štikla koja se iscrta (pathLength = 1). */
function DrawCheck({ className = "h-4 w-4", delay = 0 }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" className="animate-[draw_.45s_ease-out_both]" style={{ strokeDasharray: 1, animationDelay: `${delay}ms` }} />
    </svg>
  );
}

/** Pečat kojim se karta overi: dvostruki krug, natpis u krugu i velika štikla, sa „istrošenim" mastilom. */
function Stamp({ className = "" }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <defs>
        <path id="tk-stamp-ring" d="M100 100 m-76 0 a76 76 0 1 1 152 0 a76 76 0 1 1 -152 0" />
        <filter id="tk-stamp-worn" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="11" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -4.2 3.4" result="holes" />
          <feComposite in="SourceGraphic" in2="holes" operator="in" />
        </filter>
      </defs>
      <g filter="url(#tk-stamp-worn)" fill="none" stroke="#231f20">
        <circle cx="100" cy="100" r="95" strokeWidth="6" />
        <circle cx="100" cy="100" r="62" strokeWidth="2.5" />
        <text fill="#231f20" stroke="none" fontFamily="'Big Shoulders Display', 'Arial Narrow', sans-serif" fontWeight="800" fontSize="19" letterSpacing="1.5">
          <textPath href="#tk-stamp-ring" textLength="470" lengthAdjust="spacing">
            Ispunjavaš uslove • Work and Travel 2027 •
          </textPath>
        </text>
        <path d="M70 102l20 20 41-44" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** Naslov čije reči izranjaju jedna za drugom. */
function Rise({ text, className = "", start = 60, step = 90 }) {
  return (
    <p className={className} aria-label={text}>
      {text.split(" ").map((w, k, arr) => (
        <span key={k} aria-hidden="true">
          <span className="inline-block animate-[word-rise_.8s_cubic-bezier(0.16,1,0.3,1)_both]" style={{ animationDelay: `${start + k * step}ms` }}>
            {w}
          </span>
          {k < arr.length - 1 ? " " : null}
        </span>
      ))}
    </p>
  );
}

export default function Eligibility({ onNavigate }) {
  const [a, setA] = useState({});
  const [step, setStep] = useState(0);
  const go = (href) => (e) => onNavigate(e, href);

  const answered = ELIG_Q.filter((x) => a[x.id] !== undefined).length;
  const yes = ELIG_Q.filter((x) => a[x.id] === true).length;
  const failed = ELIG_Q.find((x) => a[x.id] === false);
  const ok = answered === ELIG_Q.length && !failed;
  const done = ok || Boolean(failed);

  // Konfete kreću u trenutku kad pečat udari u kartu.
  const [cheer, setCheer] = useState(0);
  useEffect(() => {
    if (!ok) return;
    const t = setTimeout(() => setCheer((n) => n + 1), 640);
    return () => clearTimeout(t);
  }, [ok]);

  const ticket = useRef(null);
  const arrived = useInView(ticket, { margin: "0px 0px -18% 0px" });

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
    <section id="uslovi" className="tk-anim site scroll-mt-24 bg-white py-24 sm:py-32">
      <Wrap>
        <div className="grid gap-7 lg:grid-cols-12 lg:items-end">
          <Title text={["Možeš li", "ovog leta?"]} size="xl" className="text-ink lg:col-span-7" />
          <Reveal delay={150} className="lg:col-span-5">
            <p className="max-w-md text-lg leading-relaxed text-ink/70 lg:ml-auto lg:pb-2">
              Tri pitanja, deset sekundi. Odgovori iskreno: uslove postavlja američki sponzor, ne mi.
            </p>
          </Reveal>
        </div>

        {/* Karta stiže kad uđe u ekran (blago iskošena, pa se ispravi) */}
        <div
          ref={ticket}
          data-in={arrived}
          className="mt-12 transition-[opacity,transform] duration-[1.1s] ease-[cubic-bezier(0.16,1,0.3,1)] data-[in=false]:translate-y-14 data-[in=false]:-rotate-[1.6deg] data-[in=false]:opacity-0 sm:mt-16"
        >
          {/* Karta: pitanje na žutom delu, uslovi na crnom isečku */}
          <div
            className={cx(
              "relative grid overflow-hidden rounded-[2rem] shadow-[0_40px_80px_-50px_rgb(35_31_32/0.55)] sm:rounded-[2.5rem] lg:grid-cols-[minmax(0,1fr)_minmax(19rem,25rem)]",
              ok && "animate-[ticket-hit_.5s_ease-out_.62s_both]",
              failed && "animate-[ticket-no_.5s_ease-out_both]"
            )}
          >
            <div className="relative bg-brand px-6 pb-9 pt-9 text-ink sm:px-10 sm:pb-12 sm:pt-11 lg:px-14 lg:pb-14 lg:pt-13">
              {/* traka napretka: puni se sa svakim „Da" */}
              <div className="absolute inset-x-0 top-0 h-[6px] bg-ink/10" aria-hidden="true">
                <span className="block h-full origin-left bg-ink transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]" style={{ transform: `scaleX(${yes / ELIG_Q.length})` }} />
              </div>

              {ok && (
                <>
                  {/* bljesak u trenutku udara pečata */}
                  <span className="tk-flash pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_22%,rgb(255_255_255/0.75),transparent_55%)]" aria-hidden="true" />
                  <div className="pointer-events-none absolute right-3 top-4 z-10 h-[6.5rem] w-[6.5rem] sm:right-8 sm:top-8 sm:h-36 sm:w-36 xl:right-12 xl:top-10 xl:h-44 xl:w-44" aria-hidden="true">
                    <div className="tk-stamp h-full w-full mix-blend-multiply">
                      <Stamp className="h-full w-full" />
                    </div>
                    <Confetti fire={cheer} />
                  </div>
                </>
              )}

              <div className="relative min-h-[20rem] sm:min-h-[21rem]" aria-live="polite">
                {!done ? (
                  <div key={q.id} className="animate-[q-next_.6s_cubic-bezier(0.16,1,0.3,1)_both] xl:grid xl:min-h-[21rem] xl:grid-cols-[minmax(0,1fr)_17rem] xl:items-end xl:gap-12">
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
                  <div className="xl:grid xl:min-h-[21rem] xl:grid-cols-[minmax(0,1fr)_17rem] xl:items-end xl:gap-12">
                    <div className="self-start pr-[6.5rem] sm:pr-40 xl:pr-0">
                      <Rise text="Ispunjavaš uslove." className="font-poster max-w-[12ch] text-[clamp(3rem,6.6vw,6rem)] font-black leading-[0.92]" />
                      <p className="mt-5 max-w-md animate-[quiz-in_.7s_cubic-bezier(0.16,1,0.3,1)_.42s_both] text-[17px] leading-relaxed text-ink/80">
                        Brucoši treba da polože bar polovinu ispita. Ostalo proveravamo posle prijave, besplatno.
                      </p>
                    </div>
                    <div className="mt-9 flex animate-[quiz-in_.7s_cubic-bezier(0.16,1,0.3,1)_.56s_both] flex-col gap-4 sm:flex-row sm:items-center sm:gap-7 xl:mt-0 xl:flex-col xl:items-stretch xl:gap-5">
                      <Btn size="lg" href={APPLY} onClick={go(APPLY)}>
                        Prijavi se besplatno
                      </Btn>
                      <button type="button" onClick={restart} className="ln self-start text-[15px] font-semibold text-ink sm:self-center xl:self-center">
                        Kreni ispočetka
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="xl:grid xl:min-h-[21rem] xl:grid-cols-[minmax(0,1fr)_17rem] xl:items-end xl:gap-12">
                    <div className="self-start">
                      <Rise
                        text={failed.id === "first" ? "Ove sezone Work and Travel ne ide." : "Za tebe je bolji drugi program."}
                        step={60}
                        className="font-poster max-w-[16ch] text-[clamp(2.6rem,5.6vw,5rem)] font-extrabold leading-[0.95]"
                      />
                      <p className="mt-5 max-w-lg animate-[quiz-in_.7s_cubic-bezier(0.16,1,0.3,1)_.35s_both] text-[16px] leading-relaxed text-ink/80">
                        Diplomci i studenti završnih godina idu na Internship i Training, a od 18 do 26 godina, uz vozačku i iskustvo sa decom, na Au Pair.
                      </p>
                    </div>
                    <div className="mt-9 flex animate-[quiz-in_.7s_cubic-bezier(0.16,1,0.3,1)_.5s_both] flex-col gap-4 sm:flex-row sm:items-center sm:gap-7 xl:mt-0 xl:flex-col xl:items-stretch xl:gap-5">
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
                            v === false && "animate-[pop-in_.5s_cubic-bezier(0.3,1.5,0.5,1)_both] bg-white text-ink",
                            v === true && (ok ? "animate-[pop-wave_.6s_ease-out_both]" : "animate-[pop-in_.5s_cubic-bezier(0.3,1.5,0.5,1)_both]"),
                            v === undefined && (current ? "bg-white text-ink" : "text-white/55 ring-1 ring-inset ring-white/25")
                          )}
                          style={ok ? { animationDelay: `${680 + i * 120}ms` } : undefined}
                          aria-hidden="true"
                        >
                          {v === true ? <DrawCheck delay={ok ? 0 : 120} /> : v === false ? "✕" : i + 1}
                        </span>
                        <span className={cx("text-[16px] font-medium leading-snug", v === undefined && !current ? "text-white/55" : "text-white")}>{x.short}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              {ok ? (
                <div className="mt-6 flex animate-[banner-up_.75s_cubic-bezier(0.3,1.4,0.5,1)_.95s_both] items-center gap-3.5 rounded-[18px] bg-brand px-4 py-4 text-ink shadow-[0_18px_40px_-20px_rgb(253_213_3/0.7)]" role="status">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-brand">
                    <DrawCheck className="h-5 w-5" delay={1250} />
                  </span>
                  <span className="font-poster text-[1.7rem] font-extrabold leading-[0.95] sm:text-[1.9rem]">Sva tri uslova su ispunjena.</span>
                </div>
              ) : (
                <p className="mt-6 border-t border-white/12 pt-5 text-[14px] leading-relaxed text-white/60">
                  {done ? "Klikni na uslov da promeniš odgovor." : `${answered} od ${ELIG_Q.length} odgovoreno`}
                </p>
              )}
            </div>
          </div>
        </div>
      </Wrap>
    </section>
  );
}
