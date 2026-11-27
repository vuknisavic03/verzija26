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
          <span className="block">Do 4</span>
          <span className="block">meseca</span>
        </>
      }
      // Telefon i tablet: natpis žut na nebu, ispred kule. Desktop: natpis iza stepenica kule (vidi se kroz ogradu).
      bigClassName="left-[6%] top-[8%] text-brand text-[clamp(4.6rem,min(24vw,16svh),9rem)] lg:left-[4%] lg:top-[37%] lg:text-ink lg:text-[clamp(5rem,min(15vw,26svh),17rem)]"
      fgClassName="hidden lg:block"
      line="rada u američkom letovalištu."
      lineClassName="text-ink"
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
      line="putovanja posle sezone."
      lineClassName="text-white"
      shade
    />
  );
}
