// smooth.jsx — glatki skrol (Lenis) za javni sajt: točkić miša i trackpad klize meko, pa paralaksa
// izgleda kao na skupim sajtovima. Dodir na telefonu ostaje prirodan (Lenis ga ne menja).
// Uz smanjen pokret nema ublažavanja. Portal i admin ga ne koriste.
import { useEffect } from "react";
import "lenis/dist/lenis.css";
import { prefersReducedMotion } from "./motion";

let lenis = null;

/** Skrol na vrh ili na element; poštuje glatki skrol kad je uključen. */
export function scrollToTarget(target, { immediate = false, offset = 0 } = {}) {
  if (lenis) {
    // Visina strane je možda porasla (sekcije koje stižu kasnije) — osveži granice pre skrola.
    lenis.resize?.();
    lenis.scrollTo(target, { immediate, force: true, offset });
    return;
  }
  const behavior = immediate ? "instant" : "smooth";
  if (typeof target === "number") window.scrollTo({ top: target, behavior });
  else target?.scrollIntoView?.({ behavior });
}

export default function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    // Bez miša (samo dodir) nema šta da se ublaži — ne učitava se petlja.
    if (window.matchMedia?.("(hover: none) and (pointer: coarse)").matches) return;
    let l = null;
    let cancelled = false;
    // Biblioteka se učitava tek ovde (ne usporava prvo učitavanje strane).
    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      l = new Lenis({
        lerp: 0.11,
        smoothWheel: true,
        wheelMultiplier: 1,
        autoRaf: true,
        anchors: true, // ciljevi imaju scroll-mt (razmak ispod zaglavlja)
        allowNestedScroll: true,
        stopInertiaOnNavigate: true,
        // Ćaskanje i polja sa sopstvenim skrolom skroluju se normalno.
        prevent: (node) => Boolean(node.closest?.("[data-lenis-prevent], .chat-panel, textarea, select")),
      });
      lenis = l;
    });
    return () => {
      cancelled = true;
      l?.destroy();
      if (lenis === l) lenis = null;
    };
  }, []);
  return null;
}
