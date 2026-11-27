// decor.jsx — ukrasi javnog sajta: konfete i slike koje se otkrivaju krugom. Sve se gasi uz smanjen pokret.
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion, useInView } from "./motion";
import { cx } from "../components/ui";

/** Konfete iz tačke (jednom, kad se `fire` promeni). */
export function Confetti({ fire, className = "" }) {
  const [bursts, setBursts] = useState([]);
  useEffect(() => {
    if (!fire || prefersReducedMotion()) return;
    const key = Date.now();
    const parts = [...Array(34)].map((_, i) => {
      const a = (i / 34) * Math.PI * 2 + Math.random() * 0.4;
      const d = 120 + Math.random() * 220;
      return {
        x: Math.cos(a) * d,
        y: Math.sin(a) * d - 80,
        r: Math.random() * 540 - 270,
        s: 0.6 + Math.random() * 0.9,
        c: i % 3 === 0 ? "#231f20" : i % 3 === 1 ? "#fdd503" : "#ffffff",
        round: i % 2 === 0,
      };
    });
    setBursts((b) => [...b, { key, parts }]);
    const t = setTimeout(() => setBursts((b) => b.filter((x) => x.key !== key)), 1800);
    return () => clearTimeout(t);
  }, [fire]);
  return (
    <div className={cx("pointer-events-none absolute inset-0 overflow-visible", className)} aria-hidden="true">
      {bursts.map((b) =>
        b.parts.map((p, i) => (
          <span
            key={`${b.key}-${i}`}
            className={cx("confetti absolute left-1/2 top-1/2 h-3 w-2", p.round ? "rounded-full" : "rounded-[2px]")}
            style={{ background: p.c, "--x": `${p.x}px`, "--y": `${p.y}px`, "--r": `${p.r}deg`, "--s": p.s }}
          />
        ))
      )}
    </div>
  );
}

/** Slika koja se otkrije krugom iz sredine kad uđe u ekran. */
export function CircleReveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "0px 0px -8% 0px" });
  return (
    <div ref={ref} className={cx("circle-reveal", className)} data-in={inView} style={{ "--d": `${delay}ms` }}>
      {children}
    </div>
  );
}
