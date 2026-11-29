// newsPhotos.js — fotografije vesti iz public/news. Uz originalni JPG postoje WebP verzije u ovim širinama,
// pa pregledač preuzima onu koja odgovara ekranu (kartica u mreži ne vuče fotografiju za ceo ekran).
// Nova fotografija bez WebP verzija i dalje radi: prikazuje se originalni JPG.
const WEBP = {
  "ambasada-pitanja": [640, 900],
  "au-pair": [640, 983],
  "australia": [640, 960, 1260],
  "avio-karta": [640, 960, 1280],
  "block-island": [640, 960, 1280],
  "cape-cod": [640, 960, 1280],
  "cv-i-intervju": [640, 960, 1280],
  "dokumenta-za-prijavu": [640, 960, 1280],
  "dovedi-prijatelja": [640, 960, 1280],
  "drugi-posao": [640, 960, 1280],
  "dual-diploma": [640, 900],
  "french-quarter": [640, 860],
  "godina-u-americkoj-srednjoj-skoli": [640, 960, 1280],
  "hawaii-luau": [640, 960, 1280],
  "high-school-regija": [640, 960, 1280],
  "high-school-usa-2027-28": [640, 960, 1280],
  "hollywood-walk-of-fame": [640, 860],
  "hospitality-trainee": [640, 960, 1200],
  "internship-training": [640, 960, 1260],
  "istina-o-work-and-travel": [640, 960, 1280],
  "izbor-paketa": [640, 960, 1280],
  "kulturni-sok": [640, 960, 1280],
  "lifeguard-obuka": [640, 960, 1280],
  "lifeguard-satnice": [640, 960, 1280],
  "metropolitan-museum": [640, 860],
  "nacini-placanja": [640, 960, 1280],
  "novac-nazad": [640, 960],
  "ocean-city": [640, 960, 1280],
  "old-orchard-beach": [640, 960, 1280],
  "online-internship": [640, 960, 1280],
  "osiguranje": [640, 960, 1280],
  "plate-i-napojnice": [640, 960, 1280],
  "platis-kad-zaradis": [640, 960, 1183],
  "povracaj-poreza": [640, 960, 1280],
  "pre-povratka": [640, 1059],
  "prvi-dani-u-americi": [640, 960, 1260],
  "smestaj": [640, 1023],
  "viza-servis": [640, 960, 1280],
  "wisconsin-dells": [640, 960, 1280],
  "work-and-travel-2027": [640, 960, 1280],
};

/** { src, srcSet } za fotografiju iz public/news, ili null ako za nju nema WebP verzija. */
export function newsPhoto(src) {
  const m = /^\/news\/([a-z0-9-]+)\.jpg$/.exec(src || "");
  const widths = m ? WEBP[m[1]] : null;
  if (!widths) return null;
  return {
    src: `/news/${m[1]}-${widths[widths.length - 1]}.webp`,
    srcSet: widths.map((w) => `/news/${m[1]}-${w}.webp ${w}w`).join(", "),
  };
}
