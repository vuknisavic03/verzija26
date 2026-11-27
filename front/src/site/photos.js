// photos.js — fotografije za paralaksu: Pexels (slobodna licenca, bez obaveznog potpisa), obrađene istim
// toplim tonom (crna podignuta ka ink boji brenda) i snimljene kao WebP u više širina (/public/foto).
// pexels = broj fotografije na pexels.com/photo/<broj>.
export const PHOTOS = {
  "rad-kula": { w: 3000, h: 2000, widths: [2400, 1600, 960], color: "#7c8998", alt: "Spasilačka kula oslikana kao američka zastava na plaži", caption: "Miami Beach, Florida", pexels: 34650399 },
  "put-dolina": { w: 3000, h: 1654, widths: [2400, 1600, 960], color: "#bfa184", alt: "Put kroz Monument Valley između crvenih stena", caption: "Monument Valley, Juta", pexels: 27508767 },
  "programi": { w: 3000, h: 1996, widths: [2400, 1600, 960], color: "#938171", alt: "Prodavnica sladoleda i sendviča, prodavac se smeje gostima", caption: "", pexels: 15267103 },
  "akcije": { w: 3000, h: 1995, widths: [2400, 1600, 960], color: "#89939f", alt: "Društvo skače na plaži u sumrak", caption: "", pexels: 1387037 },
  "saradnja": { w: 3000, h: 2000, widths: [2400, 1600, 960], color: "#968874", alt: "Menhetn u zlatnom svetlu zalaska", caption: "Menhetn, Njujork", pexels: 24589244 },
  "iskustva": { w: 3000, h: 2000, widths: [2400, 1600, 960], color: "#a58b78", alt: "Troje prijatelja na plaži u zalazak sunca", caption: "", pexels: 34481715 },
  "novosti": { w: 2678, h: 1644, widths: [2400, 1600, 960], color: "#ab9689", alt: "Bruklinski most i Menhetn u zalazak", caption: "Bruklinski most, Njujork", pexels: 728456 },
  "kontakt": { w: 3000, h: 2000, widths: [2400, 1600, 960], color: "#585f6f", alt: "Svetionik na Kejp Kodu u izlazak sunca", caption: "Truro, Masačusets", pexels: 11369432 },
  "posao-sladoled": { w: 1590, h: 1987, widths: [900, 600], color: "#726656", alt: "Prodavac pruža kornet sladoleda", caption: "", pexels: 449730 },
  "posao-spasilac": { w: 1600, h: 2000, widths: [900, 600], color: "#bcbfb2", alt: "Spasilac na kuli na plaži", caption: "", pexels: 20696141 },
  "prijatelji-zalazak": { w: 1600, h: 2000, widths: [900, 600], color: "#a89a99", alt: "Četiri drugarice zagrljene gledaju zalazak", caption: "", pexels: 8393849 },
  "prijatelji-more": { w: 1800, h: 2250, widths: [900, 600], color: "#67513e", alt: "Dvoje prijatelja gleda zalazak nad morem", caption: "", pexels: 5458605 },
  "grad-zalazak": { w: 3000, h: 2000, widths: [2400, 1600, 960], color: "#ac814f", alt: "Obris Menhetna naspram narandžastog neba u zalazak", caption: "Menhetn, Njujork", pexels: 18905695 },
  "staza-dine": { w: 1600, h: 2000, widths: [1000, 700], color: "#918e7f", alt: "Peščana staza kroz dine do okeana", caption: "Truro, Masačusets", pexels: 27692595 },
};

const widest = (name) => Math.max(...PHOTOS[name].widths);
/** srcset za <img>: pregledač sam bira širinu prema ekranu. */
export const srcSet = (name) => PHOTOS[name].widths.map((w) => `/foto/${name}-${w}.webp ${w}w`).join(", ");
/** Podrazumevana (srednja) veličina, za pregledače bez srcset-a. */
export const srcOf = (name) => {
  const ws = [...PHOTOS[name].widths].sort((a, b) => a - b);
  return `/foto/${name}-${ws[Math.floor(ws.length / 2)] || widest(name)}.webp`;
};
