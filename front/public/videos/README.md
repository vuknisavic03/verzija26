# Hero video

Video u krugu sunca na početnoj strani (`src/site/home/HomeHero.jsx`).

- **`hero.mp4`** — desktop, 1920×1080, 24 fps, H.264, bez zvuka, oko 5,2 MB.
- **`hero-mobile.mp4`** — telefon, uspravni isečak 720×1280, oko 2,4 MB (učitava se do 767 px širine).
- **`hero-poster.webp`** (1600×900) i **`hero-poster-m.webp`** (uspravni, 720×1280) — prvi kadar videa za
  desktop i telefon. Prikazuje se odmah, a video se preuzima tek kad je strana učitana (uz „uštedu podataka"
  i na sporoj mreži video se ne preuzima, ostaje samo slika; isto uz smanjen pokret).
- **`hero-poster.jpg`** — stariji prvi kadar (JPG), ostavljen kao rezerva; sajt ga više ne koristi.

Izvor: Pexels, „Drone Video of the Amusement Park on Santa Monica Pier at Sunset"
(autor: Grind 4K videos, video 14073520), Pexels licenca — besplatno za komercijalnu upotrebu, bez obaveznog navođenja autora.

Obrada: poslednja sekunda je pretopljena u prvu, pa se snimak vrti bez skoka (bešavni loop).
