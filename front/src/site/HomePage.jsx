// HomePage.jsx — početna strana, redosled prati put studenta do odluke:
// mogu li ja → šta je aktuelno → [rad] → koliko zarađujem → gde → [putovanje] → šta me koči → kako ide → koliko košta →
// šta kažu drugi → drugi programi → pitanja → prijava.
import HomeHero from "./home/HomeHero";
import Eligibility from "./home/Eligibility";
import Offers from "./home/Offers";
import Earnings from "./home/Earnings";
import Destinations from "./home/Destinations";
import Objections from "./home/Objections";
import FlightPath from "./home/FlightPath";
import Pricing from "./home/Pricing";
import Voices from "./home/Voices";
import { TravelChapter, WorkChapter } from "./home/Chapters";
import { Faq, ProgramsStrip, StickyApply } from "./home/Closing";
import ClosingCta from "./ClosingCta";

export default function HomePage({ onNavigate }) {
  return (
    <>
      <HomeHero onNavigate={onNavigate} />
      <Eligibility onNavigate={onNavigate} />
      <Offers onNavigate={onNavigate} />
      <WorkChapter />
      <Earnings onNavigate={onNavigate} />
      <Destinations onNavigate={onNavigate} />
      <TravelChapter />
      <Objections />
      <FlightPath />
      <Pricing onNavigate={onNavigate} />
      <Voices onNavigate={onNavigate} />
      <ProgramsStrip onNavigate={onNavigate} />
      <Faq onNavigate={onNavigate} />
      <ClosingCta id="zavrsni-poziv" onNavigate={onNavigate} />
      <StickyApply onNavigate={onNavigate} />
    </>
  );
}
