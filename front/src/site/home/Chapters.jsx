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
          <span className="order-last mt-[0.5em] block max-w-[14ch] text-[clamp(1.7rem,6.2vw,2.6rem)] font-extrabold leading-[0.95] tracking-[-0.01em] text-ink lg:order-first lg:mb-[0.4em] lg:mt-0 lg:max-w-none lg:whitespace-nowrap lg:text-[clamp(1.9rem,min(3.3vw,5.2svh),3.5rem)]">
            Rad u američkom letovalištu
          </span>
          <span className="block">Do 4</span>
          <span className="block">meseca</span>
        </>
      }
      // Telefon i tablet: natpis žut na nebu, ispred kule. Desktop: natpis iza stepenica kule (vidi se kroz ogradu).
      bigClassName="flex flex-col left-[6%] top-[8%] text-brand text-[clamp(4.6rem,min(24vw,16svh),9rem)] lg:left-[4%] lg:top-[29%] lg:text-ink lg:text-[clamp(5rem,min(15vw,26svh),17rem)]"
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
    />
  );
}
