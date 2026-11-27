// wipe.jsx — prelaz između strana javnog sajta: iz tačke klika se raširi žuto sunce i pokrije ekran,
// na sredini se za trenutak pojavi ime strane, ispod se zameni strana, pa sunce „zađe" (spusti se
// ispod ivice ekrana) i otkrije novu stranu. Animira se samo clip-path jednog sloja jednobojne pozadine.
// Uz smanjen pokret nema prelaza — strana se menja odmah.
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "./motion";

let layer = null;
let busy = false;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const twoFrames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

/** Sloj prelaza; postavlja se jednom, iznad svega na javnom sajtu. */
export function SunWipe() {
  const ref = useRef(null);
  useEffect(() => {
    layer = ref.current;
    return () => {
      if (layer === ref.current) layer = null;
    };
  }, []);
  return (
    <div
      ref={ref}
      className="site pointer-events-none fixed inset-0 z-[200] flex items-center justify-center bg-brand px-6 text-ink"
      style={{ visibility: "hidden", clipPath: "circle(0px at 50% 50%)" }}
      aria-hidden="true"
    >
      <span data-wipe-name className="font-poster block max-w-[14ch] text-center text-[clamp(3.4rem,11vw,10rem)] font-black leading-[0.9] opacity-0" />
    </div>
  );
}

/** Da li prelaz može da se pokrene (postoji sloj, ne traje drugi prelaz, pokret nije smanjen). */
export function canWipe() {
  return Boolean(layer) && !busy && !prefersReducedMotion();
}

/**
 * Pokreće prelaz. point: {x, y} tačka klika (ili null → sredina ekrana); name: ime nove strane;
 * swap(): menja stranu (sinhrono); ready: obećanje da je kod nove strane učitan (čeka se najviše 1,5 s).
 */
export async function runWipe({ point, name, swap, ready }) {
  const el = layer;
  if (!el || busy) {
    swap();
    return;
  }
  busy = true;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const x = point ? point.x : vw / 2;
  const y = point ? point.y : vh / 2;
  const far = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)) + 6;
  const label = el.querySelector("[data-wipe-name]");
  if (label) {
    label.textContent = name || "";
    label.style.transition = "none";
    label.style.opacity = "0";
    label.style.transform = "translate3d(0, 0.35em, 0)";
  }

  // 1) sunce izlazi iz tačke klika
  el.style.transition = "none";
  el.style.clipPath = `circle(0px at ${x}px ${y}px)`;
  el.style.visibility = "visible";
  el.style.pointerEvents = "auto";
  el.getBoundingClientRect();
  el.style.transition = "clip-path 0.46s cubic-bezier(0.7, 0, 0.3, 1)";
  el.style.clipPath = `circle(${far}px at ${x}px ${y}px)`;
  if (label) {
    label.style.transition = "opacity 0.35s ease 0.2s, transform 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.2s";
    label.style.opacity = "1";
    label.style.transform = "none";
  }

  await Promise.all([wait(480), Promise.race([Promise.resolve(ready).catch(() => {}), wait(1500)])]);

  // 2) zamena strane ispod sunca
  try {
    swap();
  } catch {
    /* strana će se svakako prikazati; prelaz se završava normalno */
  }
  await twoFrames();
  await wait(120);

  // 3) sunce zalazi: isti krug koji pokriva ekran spušta se ispod donje ivice
  const r = Math.hypot(vw / 2, vh / 2) + 4;
  el.style.transition = "none";
  el.style.clipPath = `circle(${r}px at ${vw / 2}px ${vh / 2}px)`;
  el.getBoundingClientRect();
  el.style.transition = "clip-path 0.78s cubic-bezier(0.62, 0, 0.22, 1)";
  el.style.clipPath = `circle(${r}px at ${vw / 2}px ${vh / 2 + vh / 2 + r + 8}px)`;
  await wait(800);

  el.style.transition = "none";
  el.style.visibility = "hidden";
  el.style.pointerEvents = "none";
  el.style.clipPath = "circle(0px at 50% 50%)";
  if (label) label.style.opacity = "0";
  busy = false;
}
