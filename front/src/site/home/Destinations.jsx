// Destinations.jsx — mesta kao visoki „lukovi" (oblik izlazećeg sunca).
// Na velikom ekranu sekcija se zakuca, a skrol nadole pomera traku ulevo. Na telefonu: prevlačenje.
import { useLayoutEffect, useRef, useState } from "react";
import { Reveal, useReducedMotion, useScrollProgress } from "../motion";
import { TLink, Title, cx } from "../ui";
import { CircleReveal } from "../decor";

const PLACES = [
  { name: "Ocean City", state: "Merilend", img: "/news/ocean-city.jpg", href: "/novosti/ocean-city-maryland" },
  { name: "Honolulu", state: "Havaji", img: "/news/hawaii-luau.jpg", href: "/novosti/hawaii-luau" },
  { name: "Cape Cod", state: "Masačusets", img: "/news/cape-cod.jpg", href: "/novosti/cape-cod-massachusetts" },
  { name: "Wisconsin Dells", state: "Viskonsin", img: "/news/wisconsin-dells.jpg", href: "/novosti/wisconsin-dells" },
  { name: "Block Island", state: "Roud Ajlend", img: "/news/block-island.jpg", href: "/novosti/block-island-rhode-island" },
  { name: "Old Orchard Beach", state: "Mejn", img: "/news/old-orchard-beach.jpg", href: "/novosti/old-orchard-beach-maine" },
];

const SHAPES = ["rounded-t-[999px] rounded-b-[1.75rem]", "rounded-[999px]", "rounded-t-[999px] rounded-b-[1.75rem]"];

function useIsDesktop() {
  const [desk, setDesk] = useState(() => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches);
  useLayoutEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setDesk(mq.matches);
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return desk;
}

export default function Destinations({ onNavigate }) {
  const go = (href) => (e) => onNavigate(e, href);
  const reduced = useReducedMotion();
  const desktop = useIsDesktop();
  const pinned = desktop && !reduced;

  const scene = useRef(null);
  const track = useRef(null);
  const bar = useRef(null);
  const par = useRef([]);
  const centers = useRef([]);
  const lastTx = useRef(0);
  const [height, setHeight] = useState(null);
  const dist = useRef(0);

  useLayoutEffect(() => {
    if (!pinned) {
      setHeight(null);
      return;
    }
    const measure = () => {
      const t = track.current;
      if (!t) return;
      dist.current = Math.max(0, t.scrollWidth - window.innerWidth);
      setHeight(dist.current + window.innerHeight);
      // Sredine lukova u traci (bez trenutnog pomeraja) — za paralaksu slika.
      centers.current = par.current.map((el) => {
        if (!el?.parentElement) return 0;
        const r = el.parentElement.getBoundingClientRect();
        return r.left + r.width / 2 - lastTx.current;
      });
    };
    measure();
    window.addEventListener("resize", measure);
    const imgs = track.current?.querySelectorAll("img") || [];
    imgs.forEach((img) => img.addEventListener("load", measure, { once: true }));
    return () => window.removeEventListener("resize", measure);
  }, [pinned]);

  useScrollProgress(
    scene,
    (p) => {
      const tx = -dist.current * p;
      lastTx.current = tx;
      if (track.current) track.current.style.transform = `translate3d(${tx}px, 0, 0)`;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      // Slika u luku zaostaje za lukom: što je luk dalje od sredine ekrana, to je slika više pomerena.
      const vw = window.innerWidth;
      par.current.forEach((el, i) => {
        if (!el) return;
        const o = Math.max(-1, Math.min(1, ((centers.current[i] || 0) + tx - vw / 2) / vw));
        el.style.transform = `translate3d(${(-o * 8).toFixed(2)}%, 0, 0) scale(1.2)`;
      });
    },
    { mode: "pin", enabled: pinned }
  );

  const intro = (
    <div className="flex w-[min(86vw,30rem)] shrink-0 flex-col justify-between pr-6 lg:w-[34rem] lg:pr-16">
      <div>
        <Title text={["Radiš tamo", "gde drugi", "letuju"]} size="xl" className="text-ink" />
        <Reveal delay={120}>
          <p className="mt-7 max-w-sm text-lg leading-relaxed text-ink/70">
            Letovališta, ostrva i zabavni parkovi: tamo leti fali ljudi. Šest mesta na koja studenti najčešće idu.
          </p>
        </Reveal>
      </div>
      <TLink href="/novosti" onClick={go("/novosti")} className="ln-static mt-8 self-start text-[17px] text-ink">
        Svi tekstovi o Americi
      </TLink>
    </div>
  );

  const cards = PLACES.map((p, i) => (
    <li key={p.name} className={cx("w-[68vw] shrink-0 snap-start sm:w-[22rem] lg:w-[min(21rem,36svh)]", i % 2 === 1 && "lg:mt-[min(5rem,9svh)]")}>
      <a href={p.href} onClick={go(p.href)} className="group block">
        <CircleReveal delay={(i % 3) * 90}>
        <span className={cx("relative block aspect-[3/4.4] overflow-hidden bg-ink/10", SHAPES[i % SHAPES.length])}>
          <span ref={(el) => (par.current[i] = el)} className={cx("block h-full w-full", pinned && "will-change-transform")} style={pinned ? { transform: "scale(1.2)" } : undefined}>
            <img src={p.img} alt="" loading={pinned ? "eager" : "lazy"} fetchPriority="low" decoding="async" className="h-full w-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.07]" />
          </span>
          <span className="absolute inset-0 bg-linear-to-t from-ink/55 via-transparent to-transparent" aria-hidden="true" />
          <span className="absolute bottom-5 left-1/2 flex h-12 w-12 -translate-x-1/2 scale-0 items-center justify-center rounded-full bg-brand text-ink transition-transform duration-500 group-hover:scale-100" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M7 17L17 7M9 7h8v8" />
            </svg>
          </span>
        </span>
        </CircleReveal>
        <span className="mt-4 block px-1">
          <span className="font-poster block text-[2.1rem] font-extrabold leading-none text-ink lg:text-[clamp(1.7rem,3.6svh,2.1rem)]">{p.name}</span>
          <span className="mt-1 block text-[15px] text-ink/65">{p.state}</span>
        </span>
      </a>
    </li>
  ));

  if (!pinned) {
    return (
      <section className="site overflow-hidden bg-white py-24 sm:py-32">
        <div className="px-5 sm:px-8">{intro}</div>
        <ul className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 sm:scroll-px-8 sm:gap-6 sm:px-8">
          {cards}
        </ul>
      </section>
    );
  }

  return (
    <section ref={scene} className="site relative bg-white" style={{ height: height ? `${height}px` : "300vh" }}>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <div ref={track} className="flex items-start pl-12 pr-[12vw] will-change-transform" style={{ paddingTop: "6vh" }}>
          {intro}
          <ul className="flex items-start gap-8">{cards}</ul>
        </div>
        <div className="absolute inset-x-12 bottom-10 h-[3px] overflow-hidden rounded-full bg-ink/10" aria-hidden="true">
          <span ref={bar} className="block h-full origin-left scale-x-0 bg-ink" />
        </div>
      </div>
    </section>
  );
}
