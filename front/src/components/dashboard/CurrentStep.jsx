// front/src/components/dashboard/CurrentStep.jsx
// Tab Aplikacija = jedino mesto gde student nešto radi.
// Pravilo: jedan korak na ekranu, zadaci redom (1, 2, 3…), a zadatak koji je sada na redu
// je istaknut i ima dugmad odmah vidljiva. Ništa ne mora da se otvara ni traži po tabovima.
import { useState } from "react";
import { cx, CheckIcon } from "../ui";
import { TaskIcon } from "./ui";

const TONE = {
  done: "text-ink-3",
  wait: "text-amber-700",
  danger: "text-red-700",
  current: "text-ink-2",
  locked: "text-ink-3",
};

/* ---------- Koraci na vrhu (Registracija → Korak 3) ---------- */
function StepBar({ stages, currentId, viewId, onSelect }) {
  return (
    <nav aria-label="Koraci aplikacije">
      <ol className="grid grid-cols-4 gap-2">
        {stages.map((s) => {
          const viewing = s.id === viewId;
          const isCurrent = s.id === currentId;
          const done = s.state === "done";
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onSelect(s.id)}
                aria-current={viewing ? "step" : undefined}
                className="group w-full text-left"
              >
                <span
                  className={cx(
                    "block h-1.5 rounded-full",
                    done ? "bg-ink" : isCurrent ? (s.state === "danger" ? "bg-red-500" : s.state === "wait" ? "bg-amber-400" : "bg-brand") : "bg-line-strong/50"
                  )}
                />
                <span className={cx("mt-2.5 flex items-center gap-1.5 text-[13px]", viewing ? "font-semibold text-ink" : "text-ink-3 group-hover:text-ink")}>
                  {done && <CheckIcon className="h-3 w-3 shrink-0" strokeWidth={3} />}
                  {s.label}
                </span>
                <span className={cx("mt-0.5 hidden truncate text-[13px] sm:block", viewing ? "text-ink-2" : "text-ink-3")}>{s.title}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ---------- Jedan zadatak ---------- */
function Task({ index, task, isNext, locked }) {
  const [showDone, setShowDone] = useState(false);
  const state = locked ? "locked" : task.state;
  const controls = !locked && task.render ? task.render(isNext) : null;
  const done = state === "done";
  // Otvoreno: sve što traži studenta ili čeka agenciju. Završeno se otvara samo na klik (npr. da zameni fajl).
  const open = !locked && (state === "current" || state === "danger" || state === "wait" || (done && showDone));

  return (
    <li
      id={`task-${task.id}`}
      className={cx(
        "scroll-mt-24",
        isNext ? (state === "danger" ? "my-3 rounded-2xl bg-red-50 px-4 py-5 sm:px-6" : "my-3 rounded-2xl bg-brand/25 px-4 py-5 sm:px-6") : "py-4"
      )}
    >
      <div className="flex items-start gap-3.5">
        <span className="mt-px flex h-6 w-6 shrink-0 items-center justify-center">
          {state === "current" ? (
            <span
              className={cx(
                "flex h-6 w-6 items-center justify-center rounded-full text-[13px] font-semibold",
                isNext ? "bg-ink text-white" : "border border-line-strong text-ink-2"
              )}
            >
              {index}
            </span>
          ) : (
            <TaskIcon state={state} className="h-6 w-6" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
            <p className={cx("text-[16px]", isNext ? "font-semibold text-ink" : done || locked ? "text-ink-3" : "font-medium text-ink")}>
              {task.title}
            </p>
            {task.status && <p className={cx("text-[13px]", TONE[state] || TONE.current)}>{task.status}</p>}
          </div>
          {open && task.desc && <p className="mt-1.5 max-w-xl text-[14px] leading-relaxed text-ink-2">{task.desc}</p>}
          {open && controls && <div className="mt-3.5">{controls}</div>}
          {done && controls && (
            <button
              type="button"
              onClick={() => setShowDone((v) => !v)}
              className="mt-1 text-[13px] text-ink-3 underline decoration-line-strong underline-offset-4 hover:text-ink"
            >
              {showDone ? "Sakrij" : "Pogledaj"}
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

/* ---------- Ceo tab ---------- */
export default function CurrentStep({ stages, currentId, viewId, onSelect, next }) {
  const stage = stages.find((s) => s.id === viewId) || stages[stages.length - 1];
  const isCurrent = stage.id === currentId;
  const locked = stage.state === "locked" || (!isCurrent && stage.quiet && stage.state !== "done");
  const nextTask = isCurrent && next?.kind === "do" ? next.task : null;
  const prev = stages[stages.findIndex((s) => s.id === stage.id) - 1];

  return (
    <div>
      <StepBar stages={stages} currentId={currentId} viewId={stage.id} onSelect={onSelect} />

      <header className="mt-10">
        <p className="text-[13px] font-medium text-ink-3">
          {stage.label}
          {isCurrent ? " · sada si ovde" : stage.state === "done" ? " · završeno" : ""}
        </p>
        <h1 className="mt-1 font-display text-[28px] font-bold leading-tight text-ink sm:text-[34px]">{stage.title}</h1>
      </header>

      {/* Jedna rečenica o stanju koraka */}
      {stage.state === "done" ? (
        <p className="mt-4 flex items-center gap-2 text-[15px] text-ink-2">
          <CheckIcon className="h-4 w-4" strokeWidth={3} />
          Ovaj korak je završen.
        </p>
      ) : locked ? (
        <p className="mt-4 text-[15px] text-ink-2">
          Otvara se kad završiš{" "}
          <span className="font-medium text-ink">{prev ? (prev.id === "reg" ? "registraciju" : prev.label) : "prethodni korak"}</span>. Ispod vidiš
          šta te tada čeka.
        </p>
      ) : isCurrent && next?.kind === "wait" ? (
        <div className="mt-5 rounded-2xl bg-surface px-5 py-4">
          <p className="flex items-center gap-2 text-[15px] font-semibold text-ink">
            <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />
            Sada je red na nama
          </p>
          <p className="mt-1 text-[14px] leading-relaxed text-ink-2">
            {next.title}. {next.desc && next.desc !== next.title ? next.desc : "Javljamo ti se mejlom čim završimo — ne moraš ništa da radiš."}
          </p>
        </div>
      ) : null}

      <ol className="mt-6 divide-y divide-line border-y border-line">
        {stage.tasks.map((t, i) => (
          <Task key={t.id} index={i + 1} task={t} isNext={nextTask?.id === t.id} locked={locked} />
        ))}
      </ol>

      {/* Kad je korak gotov, jasan put dalje */}
      {stage.state === "done" && isCurrent === false && currentId && currentId !== stage.id && (
        <button
          type="button"
          onClick={() => onSelect(currentId)}
          className="mt-6 text-[15px] font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
        >
          Nazad na korak koji je sada na redu
        </button>
      )}
    </div>
  );
}
