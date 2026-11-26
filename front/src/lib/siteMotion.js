// front/src/lib/siteMotion.js
// Animacije javnog sajta, bez biblioteka:
//  - elementi sekcija se pojavljuju dok skroluješ (naslovi, tekst, kartice, slike — redom, sa malim zakašnjenjem)
//  - brojke sa [data-count] odbrojavaju do svoje vrednosti
//  - tanka žuta traka na vrhu pokazuje koliko je strane pročitano
// Ništa od ovoga ne radi uz „prefers-reduced-motion"; bez JS-a sadržaj je odmah vidljiv.
import { useEffect } from "react";

const TARGETS = [
  "h2",
  "h3",
  "p",
  "ul > li",
  "ol > li",
  "article",
  "figure",
  "blockquote",
  "img",
  "form",
  "dl > div",
  "details",
  "[class*='grid'] > *",
].map((s) => `section :is(${s})`).join(",");

const reduced = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function kindOf(el) {
  if (el.matches("img, figure")) return "scale";
  if (el.matches("h2")) return "title";
  return "up";
}

function tag(root) {
  const fresh = [];
  root.querySelectorAll(TARGETS).forEach((el) => {
    if (el.dataset.reveal || el.closest("[data-no-reveal]")) return;
    // Hero ima svoju uvodnu animaciju; ugnježđeni elementi idu sa roditeljem.
    if (el.closest("[data-hero]")) return;
    if (el.parentElement?.closest("[data-reveal]")) return;
    el.dataset.reveal = kindOf(el);
    fresh.push(el);
  });
  // Zakašnjenje po redu među susedima: kartice u mreži ulaze jedna za drugom.
  const byParent = new Map();
  fresh.forEach((el) => {
    const list = byParent.get(el.parentElement) || [];
    list.push(el);
    byParent.set(el.parentElement, list);
  });
  byParent.forEach((list) => list.forEach((el, i) => el.style.setProperty("--reveal-delay", `${Math.min(i, 6) * 80}ms`)));
  return fresh;
}

function countUp(el) {
  const raw = el.dataset.count;
  const target = Number(String(raw).replace(/\D/g, ""));
  if (!target) return;
  const fmt = (n) => Math.round(n).toLocaleString("de-DE");
  const start = performance.now();
  const dur = 1400;
  const step = (now) => {
    const p = Math.min(1, (now - start) / dur);
    el.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = raw;
  };
  el.textContent = "0";
  requestAnimationFrame(step);
}

/** Uključuje animacije za javni sajt unutar `rootRef`. `pageKey` je trenutna strana. */
export function useSiteMotion(rootRef, pageKey) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced() || typeof IntersectionObserver === "undefined") return;
    document.documentElement.classList.add("motion-ready");

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target;
          if (el.dataset.count) countUp(el);
          else el.classList.add("is-in");
          io.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    const scan = () => {
      tag(root);
      // Prati sve što još nije prikazano (i elemente označene pre nego što se efekat ponovo pokrenuo).
      root.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => io.observe(el));
      root.querySelectorAll("[data-count]:not([data-counted])").forEach((el) => {
        el.dataset.counted = "1";
        io.observe(el);
      });
    };
    scan();
    // Sadržaj koji stiže kasnije (novosti, iskustva, lenjo učitane strane).
    let t;
    const mo = new MutationObserver(() => {
      clearTimeout(t);
      t = setTimeout(scan, 60);
    });
    mo.observe(root, { childList: true, subtree: true });

    // Traka napretka čitanja.
    const bar = document.getElementById("read-progress");
    const onScroll = () => {
      if (!bar) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      clearTimeout(t);
      window.removeEventListener("scroll", onScroll);
    };
  }, [rootRef, pageKey]);
}
