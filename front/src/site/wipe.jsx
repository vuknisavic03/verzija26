// wipe.jsx — prelaz između strana javnog sajta: stara strana se tiho utapa u novu, a nova blago
// izranja odozdo (View Transitions API). Pregledač bez podrške ili uz smanjen pokret menja stranu odmah.
// Pre zamene se sačeka kod nove strane (najviše 1,2 s), da se u prelazu ne vidi prazan ekran.
import { prefersReducedMotion } from "./motion";

let busy = false;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Da li prelaz može da se pokrene (pregledač ga podržava, ne traje drugi, pokret nije smanjen). */
export function canSwap() {
  return typeof document !== "undefined" && typeof document.startViewTransition === "function" && !busy && !prefersReducedMotion();
}

/**
 * Menja stranu uz prelaz. swap(): menja stranu (sinhrono, flushSync);
 * ready: obećanje da je kod nove strane učitan.
 */
export async function runSwap({ swap, ready }) {
  if (!canSwap()) {
    swap();
    return;
  }
  busy = true;
  try {
    await Promise.race([Promise.resolve(ready).catch(() => {}), wait(1200)]);
    const t = document.startViewTransition(() => {
      try {
        swap();
      } catch {
        /* strana će se svakako prikazati */
      }
    });
    await t.finished.catch(() => {});
  } finally {
    busy = false;
  }
}
