// Chapters.jsx — dva poglavlja preko celog ekrana koja nose obećanje iz uvoda:
// „do četiri meseca rada u američkom letovalištu, pa još mesec dana putovanja".
// Natpis je iza spasilačke kule, odnosno iza stena Monument Valley-ja (dubina pri skrolu).
import { PhotoChapter } from "../parallax";

export function WorkChapter() {
  return (
    <PhotoChapter
      name="rad-kula"
      mask="/foto/rad-kula-maska.webp"
      label="Do četiri meseca rada"
      title="Do 4 meseca rada u američkom letovalištu"
      position="45% 50%"
      big={
        <>
          {/* Rečenica ide uz natpis, na mirnom nebu: na telefonu ispod njega, na desktopu iznad (ne preko stepenica). */}
          <span className="order-last mt-[0.5em] block max-w-[14ch] text-[clamp(1.7rem,6.2vw,2.6rem)] font-extrabold leading-[0.95] tracking-[-0.01em] lg:order-first lg:mb-[0.4em] lg:mt-0 lg:max-w-none lg:whitespace-nowrap lg:text-[clamp(1.9rem,min(3.3vw,5.2svh),3.5rem)]">
            Rad u američkom letovalištu
          </span>
          <span className="block">Do 4</span>
          <span className="block">meseca</span>
        </>
      }
      // Beli natpis. Telefon i tablet: na nebu, ispred kule. Desktop: iza stepenica kule (vidi se kroz ogradu).
      // Fotografija iza natpisa je blago zatamnjena (telefon odozgo, desktop sleva), kula ispred ostaje svetla.
      // Natpis počinje dovoljno daleko od ugla (gornja ivica i zaobljenje): telefon ~12 %, tablet ~13 % visine kartice.
      bigClassName="flex flex-col left-[8%] top-[16%] text-white text-[clamp(4.3rem,min(22vw,15svh),9rem)] [text-shadow:0_2px_30px_rgb(35_31_32/0.3)] sm:left-[7%] sm:top-[17%] lg:left-[4%] lg:top-[29%] lg:text-[clamp(5rem,min(15vw,26svh),17rem)]"
      veil="bg-[linear-gradient(180deg,rgb(35_31_32/0.5)_0%,rgb(35_31_32/0.34)_34%,transparent_60%)] lg:bg-[linear-gradient(90deg,rgb(35_31_32/0.6)_0%,rgb(35_31_32/0.34)_32%,rgb(35_31_32/0.08)_52%,transparent_64%)]"
      fgClassName="hidden lg:block"
    />
  );
}

export function TravelChapter() {
  return (
    <PhotoChapter
      name="put-dolina"
      mask="/foto/put-dolina-maska.svg"
      label="Mesec dana putovanja"
      title="Mesec dana putovanja posle sezone"
      position="62% 50%"
      big={
        <>
          <span className="block sm:inline">Mesec </span>
          <span className="block sm:inline">dana</span>
        </>
      }
      bigClassName="inset-x-0 top-[15%] text-center text-ink text-[clamp(5.5rem,30vw,10rem)] sm:top-[17%] sm:whitespace-nowrap sm:text-[clamp(5rem,min(15vw,30svh),17rem)]"
      line="Putovanje posle sezone"
      lineClassName="text-white"
      shade
      // ispod kartice beli razmak pre žute sekcije: kartica ne „ulazi" u sledeću sekciju
      className="pb-16 pt-2 sm:pb-24 sm:pt-4"
    />
  );
}
