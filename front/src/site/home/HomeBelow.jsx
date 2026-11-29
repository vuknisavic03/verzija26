// HomeBelow.jsx — sve na početnoj ispod uvoda. Poseban paket koda koji stiže posle prvog prikaza,
// a sekcije se dodaju u tri talasa (svaki kad pregledač odahne), pa nijedan korak ne zaključa stranu
// na duže vreme — skrol i dodir reaguju odmah i dok se ostatak strane slaže.
// Redosled prati put studenta do odluke:
// mogu li ja → šta je aktuelno → [rad] → koliko zarađujem → gde → [putovanje] → šta me koči → kako ide → koliko košta →
// šta kažu drugi → drugi programi → pitanja → prijava.
import { startTransition, useEffect, useState } from "react";
import Eligibility from "./Eligibility";
import Offers from "./Offers";
import Earnings from "./Earnings";
import Destinations from "./Destinations";
import Objections from "./Objections";
import FlightPath from "./FlightPath";
import Pricing from "./Pricing";
import Voices from "./Voices";
import { TravelChapter, WorkChapter } from "./Chapters";
import { Faq, ProgramsStrip, StickyApply } from "./Closing";
import ClosingCta from "../ClosingCta";

const whenIdle = (fn) => {
  if (window.requestIdleCallback) {
    const id = window.requestIdleCallback(fn, { timeout: 700 });
    return () => window.cancelIdleCallback(id);
  }
  const t = window.setTimeout(fn, 60);
  return () => window.clearTimeout(t);
};

export default function HomeBelow({ onNavigate }) {
  const [wave, setWave] = useState(1);
  useEffect(() => {
    if (wave >= 3) return;
    return whenIdle(() => startTransition(() => setWave((w) => w + 1)));
  }, [wave]);

  return (
    <>
      <Eligibility onNavigate={onNavigate} />
      <Offers onNavigate={onNavigate} />
      <WorkChapter />
      <Earnings onNavigate={onNavigate} />
      {wave >= 2 && (
        <>
          <Destinations onNavigate={onNavigate} />
          <TravelChapter />
          <Objections />
          <FlightPath />
        </>
      )}
      {wave >= 3 && (
        <>
          <Pricing onNavigate={onNavigate} />
          <Voices onNavigate={onNavigate} />
          <ProgramsStrip onNavigate={onNavigate} />
          <Faq onNavigate={onNavigate} />
          <ClosingCta id="zavrsni-poziv" onNavigate={onNavigate} />
          <StickyApply onNavigate={onNavigate} />
        </>
      )}
      {/* Rezerva visine za sekcije koje tek stižu (daleko ispod ekrana). */}
      {wave < 3 && <div className={wave === 1 ? "h-[400svh] bg-white" : "h-[200svh] bg-white"} aria-hidden="true" />}
    </>
  );
}
