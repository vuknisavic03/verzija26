// HomePage.jsx — početna strana. Uvod (HomeHero) je u glavnom paketu i iscrtava se odmah;
// sve ispod njega (HomeBelow) je poseban paket koji se preuzima i iscrtava tek posle prvog prikaza,
// u delovima (startTransition), pa prvi ekran ne čeka kalkulator, mapu leta i ostale sekcije.
import { Suspense, lazy, startTransition, useEffect, useState } from "react";
import HomeHero from "./home/HomeHero";

export const loadHomeBelow = () => import("./home/HomeBelow");
const HomeBelow = lazy(loadHomeBelow);

export default function HomePage({ onNavigate }) {
  const [below, setBelow] = useState(false);
  useEffect(() => {
    // Posle prvog iscrtavanja uvoda (dva frejma), ne pre.
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => startTransition(() => setBelow(true)));
    });
    return () => cancelAnimationFrame(raf);
  }, []);
  // Rezerva visine dok deo ispod uvoda ne stigne — ispod uvoda, pa se ništa na ekranu ne pomera.
  const reserve = <div className="h-[300svh] bg-white" aria-hidden="true" />;
  return (
    <>
      <HomeHero onNavigate={onNavigate} />
      {below ? (
        <Suspense fallback={reserve}>
          <HomeBelow onNavigate={onNavigate} />
        </Suspense>
      ) : (
        reserve
      )}
    </>
  );
}
