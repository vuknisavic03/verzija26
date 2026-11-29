// parallax.jsx — fotografije i slojevi koji se pomeraju različitom brzinom dok skroluješ.
// Pokret radi CSS (animation-timeline: view()), pa ga izvršava grafička karta, bez JavaScript-a po frejmu.
// Pregledač bez te podrške ili uz smanjen pokret prikazuje isti raspored, samo miran.
import { useEffect, useRef, useState } from "react";
import { cx } from "../components/ui";
import { PHOTOS, srcOf, srcSet } from "./photos";

/**
 * Fotografija iz kompleta: pregledač bira širinu prema ekranu (srcset), podloga je prosečna boja
 * fotografije dok se učitava, a slika se meko pojavi.
 */
export function Photo({ name, sizes = "100vw", className = "", style, alt, eager = false, ...rest }) {
  const p = PHOTOS[name];
  const ref = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth > 0) setReady(true);
  }, []);
  return (
    <img
      ref={ref}
      src={srcOf(name)}
      srcSet={srcSet(name)}
      sizes={sizes}
      width={p.w}
      height={p.h}
      alt={alt ?? p.alt ?? ""}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={eager ? "high" : undefined}
      onLoad={() => setReady(true)}
      // Prva fotografija strane (eager) se prikazuje čim stigne; ostale se meko pojave.
      className={cx(!eager && "transition-opacity duration-700 ease-out", eager || ready ? "opacity-100" : "opacity-0", className)}
      style={style}
      {...rest}
    />
  );
}

/**
 * Okvir sa fotografijom koja u njemu klizi sporije od strane (dubina), uz blago „uvlačenje" pri ulasku.
 * py: koliko slika klizi (udeo visine), scale: rezerva da se ivice ne vide.
 */
export function ParallaxPhoto({
  name,
  className = "",
  imgClassName = "",
  sizes = "100vw",
  py = "7%",
  scale = 1.16,
  zoom = true,
  position,
  alt,
  eager = false,
  caption,
  children,
}) {
  const p = PHOTOS[name];
  const cap = caption === undefined ? p.caption : caption;
  return (
    <figure className={cx("px-scope relative isolate overflow-hidden", className)} style={{ backgroundColor: p.color }}>
      <div className={cx("absolute inset-0", zoom && "px-zoom")}>
        <div className="px-img absolute inset-0" style={{ "--py": py, "--ps": scale }}>
          <Photo name={name} sizes={sizes} alt={alt} eager={eager} className={cx("h-full w-full object-cover", imgClassName)} style={position ? { objectPosition: position } : undefined} />
        </div>
      </div>
      {children}
      {cap && (
        <figcaption className="absolute bottom-4 left-4 z-10 rounded-full bg-ink/55 px-3 py-1 text-[14px] font-medium text-white/90 backdrop-blur-sm sm:bottom-5 sm:left-5">
          {cap}
        </figcaption>
      )}
    </figure>
  );
}

/** Element koji „pluta": py > 0 — kreće se sporije od strane (dalje), py < 0 — brže (bliže).
 *  py={null}: hod se zadaje klasom (npr. „[--py:0px] md:[--py:-24px]") za različite ekrane. */
export function Drift({ as: Tag = "div", py = "40px", className = "", innerClassName = "", style, children, ...rest }) {
  return (
    <Tag className={cx("px-scope", className)} style={style} {...rest}>
      <div className={cx("px-y", innerClassName)} style={py == null ? undefined : { "--py": py }}>
        {children}
      </div>
    </Tag>
  );
}

/**
 * Poglavlje preko celog ekrana: fotografija, ogroman natpis IZA predmeta na fotografiji (kula, stene)
 * i kratka rečenica ispred. Predmet je ista fotografija sa maskom, pa se ne preuzima dvaput.
 * Natpis klizi brže od fotografije — predmet ga „prelazi" dok skroluješ. Okvir se pri ulasku širi
 * od zaobljene kartice do skoro celog ekrana.
 * big: natpis (može više redova), title: isti tekst za čitače ekrana, line: rečenica ispred fotografije
 * (ako je nema, rečenica može biti deo natpisa — tada se kreće zajedno sa njim).
 */
export function PhotoChapter({ name, mask, big, title, line, label, position = "50% 50%", bigClassName = "", lineClassName = "", fgClassName = "", shade = false, veil = "", className = "py-2 sm:py-4", id }) {
  const p = PHOTOS[name];
  const maskStyle = {
    objectPosition: position,
    WebkitMaskImage: `url(${mask})`,
    maskImage: `url(${mask})`,
    WebkitMaskSize: "cover",
    maskSize: "cover",
    WebkitMaskPosition: position,
    maskPosition: position,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
  };
  return (
    <section id={id} className={cx("site relative bg-white px-2 sm:px-4", className)} aria-label={label}>
      <div className="px-scope px-clip relative h-[88svh] min-h-[34rem] overflow-hidden rounded-[2.5rem] sm:h-[100svh] sm:rounded-[3.5rem]" style={{ backgroundColor: p.color }}>
        {/* fotografija + natpis + predmet ispred natpisa: grupa klizi sporije od strane */}
        <div className="px-y absolute inset-x-0 -inset-y-[6%]" style={{ "--py": "4%" }}>
          <Photo name={name} sizes="100vw" alt={p.alt} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: position }} />
          {/* zatamnjenje iza natpisa (predmet ispred natpisa ostaje svetao) */}
          {veil && <div className={cx("pointer-events-none absolute inset-0", veil)} aria-hidden="true" />}
          <div className="px-y absolute inset-0" style={{ "--py": "-12svh" }} aria-hidden="true">
            <p className={cx("font-poster absolute font-black leading-[0.8] tracking-[-0.02em]", bigClassName)}>{big}</p>
          </div>
          <Photo name={name} sizes="100vw" alt="" aria-hidden="true" className={cx("pointer-events-none absolute inset-0 h-full w-full object-cover", fgClassName)} style={maskStyle} />
        </div>
        {shade && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-linear-to-t from-ink/70 via-ink/25 to-transparent" aria-hidden="true" />}
        {/* rečenica ispred fotografije i mesto snimka */}
        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 p-6 sm:p-10 lg:p-14">
          {line ? <p className={cx("font-poster max-w-[15ch] text-[clamp(2.15rem,4.6vw,4.6rem)] font-extrabold leading-[0.92] tracking-[-0.01em]", lineClassName)}>{line}</p> : <span aria-hidden="true" />}
          {p.caption && <p className="shrink-0 rounded-full bg-ink/55 px-3 py-1 text-[14px] font-medium text-white/90 backdrop-blur-sm">{p.caption}</p>}
        </div>
        <h2 className="sr-only">{title}</h2>
      </div>
    </section>
  );
}
