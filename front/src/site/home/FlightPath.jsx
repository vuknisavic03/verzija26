// FlightPath.jsx — „Od prijave do aviona" kao let preko tačkaste mape: avion polazi iz Beograda,
// prelazi Atlantik i sleće u Njujork. Svaka stanica na ruti je jedan korak; kamera prati avion, a iza
// njega se ruta pali žutim. Između stanica avion se „podigne" (veći je, senka mu se odvoji od mape),
// na stanici se spusti. Kad sleti, avion se povuče, kamera uokviri Ameriku i iz Njujorka se razlete
// linije do mesta na kojima naši studenti rade.
// Pokret je samo transform/opacity na nekoliko slojeva — mapa se ne crta ponovo dok avion leti.
// Uz smanjen pokret ili na niskom položenom ekranu: običan spisak koraka.
import { useLayoutEffect, useRef, useState } from "react";
import { useMedia, useReducedMotion, useScrollProgress } from "../motion";
import Airliner from "../Airliner";
import { Title, Wrap, cx } from "../ui";
import { BEOGRAD, DESTS, DOT_SIZE, DOTS, MAP_H, MAP_W, NJUJORK, ROUTE, STATION_T } from "./flightMap";

const STEPS = [
  { title: "Prijava", text: "Kratka prijava. Javljamo se sa procenom i objašnjavamo pakete." },
  { title: "Dokumenta", text: "Biografija, uverenje sa fakulteta i pasoš. Prevod je besplatan." },
  { title: "Posao", text: "Biraš ponudu i radiš intervju sa poslodavcem, online ili na sajmu." },
  { title: "Viza", text: "Sponzor izdaje DS-2019, a mi te pripremamo za ambasadu." },
  { title: "Let", text: "Orijentacija, avio karta i podrška dok si u Americi." },
];
// Uvod ispod naslova: dve kratke rečenice, svaka u svom redu (belo, natpisnim pismom — ranije sivo i sitno).
const LEAD = ["Pet stanica, kroz svaku te vodi isti tim.", "U Americi je uz tebe i sponzor."];
const Lead = () => LEAD.map((line) => <span key={line} className="block">{line}</span>);
const N = STEPS.length - 1;
const LAND = 0.86; // od ovog dela skrola avion je u Njujorku i počinje sletanje
const ease = (k) => k * k * (3 - 2 * k);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// Oznake mesta koja su blizu jedna drugoj malo se razmaknu po visini.
const LABEL_DY = { "Old Orchard Beach": -5, "Cape Cod": 5 };
// Oznaka prve stanice malo udesno (avion odlazi gore-levo), poslednje malo ulevo (avion dolazi odozgo-desno).
const PILL_DX = [16, 0, 0, 0, -16];
// Razmak između dva pravougaonika (negativan kad se preklapaju).
const gap = (a, b) => Math.max(b.x0 - a.x1, a.x0 - b.x1, b.y0 - a.y1, a.y0 - b.y1);
const fade = (g) => clamp((g + 2) / 14, 0, 1);

/** Skrol (0–1) → udeo rute, aktivni korak, stanica na kojoj avion stoji, „visina" leta i sletanje. */
function progressToRoute(p) {
  const q = clamp(p / LAND, 0, 1);
  const x = q * N;
  const i = Math.min(N - 1, Math.floor(x));
  const f = x - i;
  const k = f < 0.2 ? 0 : f > 0.82 ? 1 : ease((f - 0.2) / 0.62);
  return {
    t: STATION_T[i] + (STATION_T[i + 1] - STATION_T[i]) * k,
    idx: Math.round(i + k),
    at: k === 0 ? i : k === 1 ? i + 1 : -1,
    alt: Math.sin(Math.PI * k),
    land: clamp((p - LAND) / ((1 - LAND) * 0.55), 0, 1),
  };
}

// Srednja visina rute u jedinicama mape (od vrha luka do Njujorka) — oko nje se centrira kamera na telefonu.
const ROUTE_MID_Y = 290;

/** Veličina mape i tačka na ekranu u kojoj kamera drži avion. */
function sizeFor(vw, vh, titleBottom = vh * 0.3, cardTop = vh * 0.72) {
  const desktop = vw >= 1024;
  const mapW = desktop ? Math.max(vw * 1.7, 1500) : Math.max(vw * 3, 1000);
  const k = mapW / MAP_W;
  // Desktop: avion desno od sredine, da ruta ispred njega (ka zapadu) ima mesta levo i ne ide preko kartice.
  const fx = desktop ? vw * 0.7 : vw * 0.5;
  const fy = desktop ? Math.max(titleBottom + 90, vh * 0.58) : (titleBottom + cardTop) / 2 + 12;
  return { vw, vh, desktop, mapW, mapH: MAP_H * k, k, fx, fy };
}

/** Kamera koja drži tačku (px, py) u fokusu, a da mapa ne izađe iz kadra. */
function cameraAt(d, px, py) {
  const tx = clamp(d.fx - px, d.vw - d.mapW, 0);
  const ty = d.mapH > d.vh ? clamp(d.fy - py, d.vh - d.mapH, 0) : d.fy - ROUTE_MID_Y * d.k;
  return [tx, ty];
}

/**
 * Kadar posle sletanja: sva mesta (tačka, prsten, oznaka) u slobodnom prostoru.
 * Desktop: kamera ostaje, samo se podigne toliko da mesta iznad kartice ne dodiruju karticu.
 * Telefon: mesta se centriraju između naslova i kartice; ako ne staju po širini, izostave se najzapadnija.
 */
function landedCamera(d, titleBottom, box, widths) {
  const R = d.desktop ? 16 : 11;
  const [tx0, ty0] = cameraAt(d, NJUJORK.x * d.k, NJUJORK.y * d.k);
  const items = DESTS.map((dst, i) => ({ i, x: dst.x * d.k, y: dst.y * d.k + (LABEL_DY[dst.name] || 0), w: (widths[i] || 90) + 16 }));
  if (d.desktop) {
    let ty = ty0;
    for (const it of items) {
      const l = it.x + tx0 - R;
      const r = it.x + tx0 + R + it.w;
      if (r > box.left - 16 && l < box.right + 16) ty = Math.min(ty, box.top - 18 - R - it.y);
    }
    if (d.mapH > d.vh) ty = clamp(ty, d.vh - d.mapH, 0);
    return { tx: tx0, ty, hide: [] };
  }
  const set = [...items].sort((a, b) => a.x - b.x);
  const span = (s) => Math.max(...s.map((it) => it.x + R + it.w)) - Math.min(...s.map((it) => it.x - R));
  const hide = [];
  while (set.length > 3 && span(set) > d.vw - 20) hide.push(set.shift().i);
  const minX = Math.min(...set.map((it) => it.x - R));
  const minY = Math.min(...set.map((it) => it.y - R));
  const maxY = Math.max(...set.map((it) => it.y + R));
  const tx = clamp((d.vw - span(set)) / 2 - minX, d.vw - d.mapW, 0);
  const ty = (titleBottom + box.top) / 2 - (minY + maxY) / 2;
  return { tx, ty, hide };
}

export default function FlightPath() {
  const reducedMotion = useReducedMotion();
  // Telefon položen (nizak ekran): nema mesta za mapu, naslov i karticu — spisak je čitljiviji.
  const short = useMedia("(max-height: 520px) and (orientation: landscape)");
  const reduced = reducedMotion || short;

  const scene = useRef(null);
  const stage = useRef(null);
  const cam = useRef(null);
  const route = useRef(null);
  const trail = useRef(null);
  const glow = useRef(null);
  const plane = useRef(null);
  const shadow = useRef(null);
  const jet = useRef(null);
  const jetTimer = useRef(0);
  const lastT = useRef(-1);
  const lastP = useRef(-1);
  const head = useRef(null);
  const card = useRef(null);
  const labels = useRef([]);
  const pills = useRef([]);
  const city = useRef(null);
  const layout = useRef({ pills: [], blocks: [], top: 0 });
  const landCam = useRef(null);
  const shown = useRef({ active: 0, at: 0, landed: false });
  const [dims, setDims] = useState(() => sizeFor(1400, 900));
  const [stations, setStations] = useState([]);
  const [active, setActive] = useState(0);
  const [arrived, setArrived] = useState(0);
  const [landed, setLanded] = useState(false);
  const [hidden, setHidden] = useState([]);
  const total = useRef(0);

  // Veličina mape prema ekranu, položaj stanica na ruti (u jedinicama mape) i kadar posle sletanja.
  useLayoutEffect(() => {
    if (reduced) return;
    const measure = () => {
      const el = stage.current;
      if (!el) return;
      const vw = el.clientWidth;
      const vh = el.clientHeight;
      const titleBottom = head.current ? head.current.offsetTop + head.current.offsetHeight : vh * 0.3;
      const c = card.current;
      const box = c ? { top: c.offsetTop, left: c.offsetLeft, right: c.offsetLeft + c.offsetWidth } : { top: vh * 0.72, left: 0, right: vw };
      const d = sizeFor(vw, vh, titleBottom, box.top);
      const widths = DESTS.map((_, i) => labels.current[i]?.offsetWidth || 0);
      landCam.current = landedCamera(d, titleBottom, box, widths);
      // Gde su slova naslova i kartica: oznake stanica koje bi išle preko njih se utišaju.
      const st = el.getBoundingClientRect();
      const blocks = [];
      head.current?.querySelectorAll(".sr-word, p").forEach((w) => {
        if (w.offsetParent === null) return;
        const r = w.getBoundingClientRect();
        if (r.width > 0) blocks.push({ x0: r.left - st.left - 6, y0: r.top - st.top - 4, x1: r.right - st.left + 6, y1: r.bottom - st.top + 4 });
      });
      if (c) blocks.push({ x0: c.offsetLeft, y0: c.offsetTop, x1: c.offsetLeft + c.offsetWidth, y1: c.offsetTop + c.offsetHeight });
      const hdr = document.querySelector("header > *");
      const hb = hdr ? hdr.getBoundingClientRect() : null;
      layout.current = {
        pills: pills.current.map((pe) => (pe ? [pe.offsetWidth, pe.offsetHeight] : [84, 26])),
        city: city.current ? [city.current.offsetWidth, city.current.offsetHeight] : [60, 18],
        blocks,
        top: hb && hb.bottom > 0 && hb.bottom < vh * 0.3 ? hb.bottom + 6 : 6,
      };
      setHidden(landCam.current.hide);
      setDims(d);
    };
    measure();
    const path = route.current;
    if (path) {
      total.current = path.getTotalLength();
      setStations(
        STATION_T.map((t) => {
          const pt = path.getPointAtLength(t * total.current);
          return { x: pt.x, y: pt.y };
        })
      );
    }
    // Fontovi menjaju širinu oznaka i visinu naslova — izmeri ponovo kad se učitaju.
    document.fonts?.ready?.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [reduced]);

  const update = (p) => {
    const path = route.current;
    if (!path || !total.current) return;
    lastP.current = p;
    const d = dims;
    const { t, idx, at, alt, land } = progressToRoute(p);
    const len = t * total.current;
    const a = path.getPointAtLength(len);
    const b = path.getPointAtLength(Math.min(total.current, len + 1.5));
    const back = len > 1.5 ? path.getPointAtLength(len - 1.5) : a;
    const angle = (Math.atan2(b.y - back.y, b.x - back.x) * 180) / Math.PI;
    const px = a.x * d.k;
    const py = a.y * d.k;

    // Kamera prati avion; pri sletanju klizi u kadar sa svim mestima.
    let [tx, ty] = cameraAt(d, px, py);
    const lc = landCam.current;
    if (land > 0 && lc) {
      const e = ease(Math.min(1, land / 0.45));
      tx += (lc.tx - tx) * e;
      ty += (lc.ty - ty) * e;
    }
    if (cam.current) cam.current.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;

    // Avion: u letu malo veći (visina), senka se odvoji; pri sletanju se smanji i povuče.
    const lift = d.desktop ? 1 : 0.7;
    const scale = (1 + 0.16 * alt) * (1 - 0.4 * land);
    if (plane.current) {
      plane.current.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -50%) rotate(${angle}deg) scale(${scale})`;
      plane.current.style.opacity = String(clamp(1 - land * 2.4, 0, 1));
    }
    if (shadow.current) {
      const off = (5 + 20 * alt) * lift;
      shadow.current.style.transform = `translate3d(${px + off}px, ${py + off * 1.3}px, 0) translate(-50%, -50%) rotate(${angle}deg) scale(${(0.96 - 0.08 * alt) * (1 - 0.4 * land)})`;
      shadow.current.style.opacity = String((0.7 - 0.3 * alt) * clamp(1 - land * 2.4, 0, 1));
    }
    const L = layout.current;
    const pl = d.desktop ? 52 : 44;
    const away = clamp(1 - land * 2.2, 0, 1);
    // Avion preleće preko oznake → oznaka se na trenutak utiša (avion je uvek čitljiv iznad nje).
    const pr = (d.desktop ? 31 : 24) * scale;
    const pBox = { x0: px + tx - pr, x1: px + tx + pr, y0: py + ty - pr, y1: py + ty + pr };
    const visible = (bx) => {
      const edge = Math.min(bx.x0 - 6, d.vw - 6 - bx.x1, bx.y0 - L.top, d.vh - 6 - bx.y1);
      let o = fade(edge);
      for (const blk of L.blocks) o = Math.min(o, fade(gap(bx, blk)));
      return Math.min(o, clamp((gap(bx, pBox) + 2) / 6, 0, 1));
    };
    stations.forEach((st, i) => {
      const pe = pills.current[i];
      if (!pe) return;
      const [w, h] = L.pills[i] || [84, 26];
      const cx = st.x * d.k + tx + PILL_DX[i];
      const y1 = st.y * d.k + ty - pl;
      pe.style.opacity = String(visible({ x0: cx - w / 2, x1: cx + w / 2, y0: y1 - h, y1 }) * away);
    });
    if (city.current) {
      const [w, h] = L.city || [60, 18];
      const cx = BEOGRAD.x * d.k + tx;
      const y0 = BEOGRAD.y * d.k + ty + (d.desktop ? 40 : 32);
      city.current.style.opacity = String(visible({ x0: cx - w / 2, x1: cx + w / 2, y0, y1: y0 + h }) * away);
    }

    if (trail.current) trail.current.style.strokeDashoffset = String(1 - t);
    if (glow.current) glow.current.style.strokeDashoffset = String(1 - t);

    // Trag motora vidi se dok avion leti, pa se ugasi kad stane.
    if (jet.current && lastT.current >= 0 && Math.abs(t - lastT.current) > 0.0004) {
      jet.current.style.opacity = "1";
      clearTimeout(jetTimer.current);
      jetTimer.current = setTimeout(() => {
        if (jet.current) jet.current.style.opacity = "0";
      }, 160);
    }
    lastT.current = t;

    // Stanje za React menja se samo kad se zaista promeni (ne na svaki frejm).
    const s = shown.current;
    if (s.active !== idx) setActive((s.active = idx));
    if (at >= 0 && s.at !== at) setArrived((s.at = at));
    const isLanded = land > 0.45;
    if (s.landed !== isLanded) setLanded((s.landed = isLanded));
  };

  useScrollProgress(scene, update, { mode: "pin", enabled: !reduced && stations.length > 0 });

  // Nova veličina ekrana → ponovo postavi kameru i avion za trenutni skrol.
  useLayoutEffect(() => {
    if (!reduced && lastP.current >= 0) update(lastP.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dims, stations, reduced]);

  if (reduced) {
    return (
      <section className="site bg-ink py-24 text-white sm:py-32">
        <Wrap>
          <Title text="Od prijave do aviona" size="xl" />
          <p className="section-lead mt-6 max-w-[34rem] text-white">
            <Lead />
          </p>
          <ol className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-t-[3px] border-brand pt-5">
                <p className="font-poster text-5xl font-black leading-none text-brand">{i + 1}</p>
                <h3 className="font-poster mt-3 text-3xl font-extrabold leading-none">{s.title}</h3>
                <p className="mt-3 text-[16px] leading-relaxed text-white/75">{s.text}</p>
              </li>
            ))}
          </ol>
        </Wrap>
      </section>
    );
  }

  const { k, mapW, mapH, desktop } = dims;
  const step = STEPS[active];
  const view = `0 0 ${MAP_W} ${MAP_H}`;
  const pillLift = desktop ? 52 : 44; // oznaka stanice stoji iznad aviona, ne ispod njega
  const ring = desktop ? "h-8 w-8" : "h-[22px] w-[22px]";

  return (
    <section ref={scene} data-no-sticky className="site relative h-[540svh] bg-ink" aria-label="Od prijave do aviona">
      <div ref={stage} className="sticky top-0 h-[100svh] overflow-hidden bg-ink text-white">
        {/* blagi sjaj iza mape */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_62%_48%,rgba(253,213,3,0.08),transparent_70%)]" aria-hidden="true" />

        {/* Kamera: mapa, ruta, stanice i avion se pomeraju zajedno */}
        <div ref={cam} className="absolute left-0 top-0 will-change-transform" style={{ width: mapW, height: mapH }} aria-hidden="true">
          {/* tačke kopna: zaseban statičan sloj — ne crta se ponovo dok se trag rute pali */}
          <svg viewBox={view} width={mapW} height={mapH} className="absolute inset-0 will-change-transform">
            <path d={DOTS} fill="none" stroke="#fff" strokeOpacity="0.13" strokeWidth={DOT_SIZE} strokeLinecap="round" />
          </svg>

          {/* senka aviona pada na mapu (ispod rute i stanica) */}
          <div ref={shadow} className="absolute left-0 top-0 will-change-transform" style={{ opacity: 0 }}>
            <Airliner className="h-14 w-14 [filter:brightness(0)_blur(2.5px)] sm:h-[4.5rem] sm:w-[4.5rem]" />
          </div>

          <svg viewBox={view} width={mapW} height={mapH} className="absolute inset-0 overflow-visible">
            <path ref={route} d={ROUTE} fill="none" stroke="#fff" strokeOpacity="0.32" strokeWidth={1.6 / k} strokeDasharray={`${3 / k} ${9 / k}`} strokeLinecap="round" />
            {/* Trag: crtica dužine cele rute koja se pomera (pathLength=1); debljina u jedinicama mape */}
            <path ref={glow} d={ROUTE} fill="none" stroke="#fdd503" strokeOpacity="0.16" strokeWidth={12 / k} pathLength="1" strokeDasharray="1 1" strokeDashoffset="1" strokeLinecap="round" />
            <path ref={trail} d={ROUTE} fill="none" stroke="#fdd503" strokeWidth={2.6 / k} pathLength="1" strokeDasharray="1 1" strokeDashoffset="1" strokeLinecap="round" />
            {/* iz Njujorka do mesta: linije se iscrtaju kad avion sleti */}
            {DESTS.map((dst, i) => {
              const dx = dst.x - NJUJORK.x;
              const dy = dst.y - NJUJORK.y;
              const cx2 = (dst.x + NJUJORK.x) / 2 - dy * 0.25;
              const cy2 = (dst.y + NJUJORK.y) / 2 - Math.hypot(dx, dy) * 0.32;
              const on = landed && !hidden.includes(i);
              return (
                <path
                  key={dst.name}
                  d={`M${NJUJORK.x} ${NJUJORK.y}Q${cx2} ${cy2} ${dst.x} ${dst.y}`}
                  fill="none"
                  stroke="#fdd503"
                  strokeOpacity="0.7"
                  strokeWidth={1.3 / k}
                  pathLength="1"
                  strokeDasharray="1 1"
                  strokeLinecap="round"
                  style={{
                    strokeDashoffset: on ? 0 : 1,
                    transition: `stroke-dashoffset ${on ? 0.9 : 0.3}s cubic-bezier(0.16,1,0.3,1) ${on ? 120 + i * 110 : 0}ms`,
                  }}
                />
              );
            })}
            {/* Beograd */}
            <circle cx={BEOGRAD.x} cy={BEOGRAD.y} r={7 / k} fill="#fff" />
            {/* stanice */}
            {stations.map((s, i) => (
              <circle
                key={i}
                cx={s.x}
                cy={s.y}
                r={(i <= active ? 6 : 5) / k}
                fill={i <= active ? "#fdd503" : "#231f20"}
                stroke={i <= active ? "#fdd503" : "rgba(255,255,255,.55)"}
                strokeWidth={2 / k}
                style={{ transition: "fill .4s, stroke .4s" }}
              />
            ))}
            {/* mesta u SAD: pale se kad avion sleti */}
            {DESTS.map((dst, i) => {
              const on = landed && !hidden.includes(i);
              return (
                <circle
                  key={dst.name}
                  cx={dst.x}
                  cy={dst.y}
                  r={4.5 / k}
                  fill="#fdd503"
                  style={{ opacity: on ? 1 : 0, transition: `opacity .6s ease ${on ? 500 + i * 110 : 0}ms` }}
                />
              );
            })}
          </svg>

          {/* stanica na koju je avion upravo stigao: jedan talas */}
          {stations[arrived] && (
            <span
              key={arrived}
              className="absolute h-10 w-10 -translate-x-1/2 -translate-y-1/2 animate-[ping-soft_1.1s_ease-out_both] rounded-full ring-2 ring-brand"
              style={{ left: stations[arrived].x * k, top: stations[arrived].y * k }}
            />
          )}

          {/* pulsiranje mesta (CSS, samo kad je sleteo) */}
          {landed &&
            DESTS.map((dst, i) =>
              hidden.includes(i) ? null : (
                <span
                  key={dst.name}
                  className={cx("absolute -translate-x-1/2 -translate-y-1/2 animate-[ping-soft_2.2s_ease-out_infinite] rounded-full ring-2 ring-brand", ring)}
                  style={{ left: dst.x * k, top: dst.y * k, animationDelay: `${600 + i * 160}ms` }}
                />
              )
            )}

          {/* oznake */}
          <span ref={city} className="absolute -translate-x-1/2 whitespace-nowrap text-[13px] font-semibold text-white/80" style={{ left: BEOGRAD.x * k, top: BEOGRAD.y * k + (desktop ? 40 : 32) }}>
            Beograd
          </span>
          {stations.map((s, i) => (
            <span
              key={i}
              ref={(el) => (pills.current[i] = el)}
              data-fl="pill"
              className={cx(
                "absolute flex -translate-x-1/2 -translate-y-full items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[13px] font-semibold transition-[color,background-color] duration-500",
                i === active ? "bg-brand text-ink" : i < active ? "bg-white/12 text-white" : "bg-white/6 text-white/65"
              )}
              style={{ left: s.x * k + PILL_DX[i], top: s.y * k - pillLift }}
            >
              <span className="font-poster text-[15px] font-black leading-none">{i + 1}</span>
              {STEPS[i].title}
              {/* nožica do tačke na ruti */}
              <span
                className={cx("absolute top-full w-px", i === active ? "bg-brand/80" : "bg-white/20")}
                style={{ height: pillLift - 8, left: `calc(50% - ${PILL_DX[i]}px)` }}
                aria-hidden="true"
              />
            </span>
          ))}
          {DESTS.map((dst, i) => {
            const on = landed && !hidden.includes(i);
            return (
              <span
                key={dst.name}
                ref={(el) => (labels.current[i] = el)}
                data-fl="dest"
                className="absolute -translate-y-1/2 whitespace-nowrap rounded-full bg-ink/85 px-2 py-0.5 text-[12px] font-semibold leading-tight text-brand sm:text-[13px]"
                style={{
                  left: dst.x * k + (desktop ? 14 : 10),
                  top: dst.y * k + (LABEL_DY[dst.name] || 0),
                  opacity: on ? 1 : 0,
                  transition: `opacity .6s ease ${on ? 650 + i * 110 : 0}ms`,
                }}
              >
                {dst.name}
              </span>
            );
          })}

          {/* avion sa tragom motora */}
          <div ref={plane} data-fl="plane" className="absolute left-0 top-0 will-change-transform">
            <span
              ref={jet}
              className="pointer-events-none absolute right-[58%] top-1/2 h-[46%] w-[150%] -translate-y-1/2 opacity-0 transition-opacity duration-500"
              style={{
                background:
                  "linear-gradient(to left, rgba(255,255,255,.55), rgba(255,255,255,0)) 0 22% / 100% 1.5px no-repeat, linear-gradient(to left, rgba(255,255,255,.55), rgba(255,255,255,0)) 0 78% / 100% 1.5px no-repeat",
              }}
              aria-hidden="true"
            />
            <Airliner className="relative h-14 w-14 sm:h-[4.5rem] sm:w-[4.5rem]" />
          </div>
        </div>

        {/* tamni oreol iza naslova: ruta i tačke ne seku slova */}
        <div
          className="pointer-events-none absolute left-0 top-0 h-[46%] w-full bg-[radial-gradient(ellipse_62%_80%_at_0%_0%,rgba(35,31,32,0.94)_0%,rgba(35,31,32,0.72)_42%,transparent_72%)] lg:w-[62%]"
          aria-hidden="true"
        />

        {/* Naslov */}
        <Wrap ref={head} data-fl="head" className="pointer-events-none relative pt-24 sm:pt-28">
          <Title text="Od prijave do aviona" size="lg" className="max-w-[12ch] sm:max-w-none" />
          <p className="t-lead-sm mt-4 max-w-[30rem] text-white [@media(max-height:700px)]:hidden">
            <Lead />
          </p>
        </Wrap>

        {/* Kartica koraka */}
        <div ref={card} data-fl="card" className="absolute inset-x-4 bottom-4 sm:inset-x-auto sm:bottom-10 sm:left-8 sm:w-[24rem] lg:left-12" aria-live="polite">
          <div className="rounded-[1.75rem] bg-ink/90 p-6 ring-1 ring-white/10 sm:p-7">
            <ol className="flex gap-1.5" aria-label="Koraci">
              {STEPS.map((s, i) => (
                <li key={s.title} className={cx("h-1.5 flex-1 rounded-full transition-colors duration-500", i <= active ? "bg-brand" : "bg-white/15")}>
                  <span className="sr-only">{s.title}</span>
                </li>
              ))}
            </ol>
            <div key={active} className="animate-[quiz-in_.6s_cubic-bezier(0.16,1,0.3,1)_both]">
              <p className="mt-5 text-[14px] font-semibold text-white/65">
                Korak {active + 1} od {STEPS.length}
              </p>
              <h3 className="font-poster mt-1 text-[clamp(2.6rem,6vw,3.6rem)] font-black leading-[0.95]">{step.title}</h3>
              <p className="mt-3 min-h-[3.25em] text-[16px] leading-relaxed text-white/80 max-sm:pr-12 sm:text-[17px]">{step.text}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
