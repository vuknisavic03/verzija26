import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Live preview: `npm run dev` -> http://localhost:5173
// Tailwind v4 se učitava preko Vite plugina (bez postcss.config.js).
//
// /api pozivi idu na backend. Podrazumevano lokalni (apps/platform na portu 3000);
// za rad bez lokalnog backenda: VITE_API_TARGET=https://<railway-adresa> npm run dev
const API_TARGET = (process.env.VITE_API_TARGET || "http://localhost:3000").replace(/\/$/, "");

// Natpisno pismo javnog sajta (naslov, uvod i dugmad prvog ekrana) kreće da se preuzima odmah uz HTML,
// a ne tek kad stigne CSS — spremno je pre prvog iscrtavanja, pa se tekst ne pomera kad font stigne.
// Onest (duži tekst) se ne učitava unapred: na prvom ekranu ga skoro nema, a delio bi mrežu sa kodom.
const PRELOAD_FONTS = ["big-shoulders-display-latin-wght-normal-", "big-shoulders-display-latin-ext-wght-normal-"];
function preloadFonts() {
  return {
    name: "aa-preload-fonts",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        return Object.keys(ctx.bundle)
          .filter((file) => file.endsWith(".woff2") && PRELOAD_FONTS.some((name) => file.split("/").pop().startsWith(name)))
          .map((file) => ({
            tag: "link",
            attrs: { rel: "preload", href: `/${file}`, as: "font", type: "font/woff2", crossorigin: "" },
            injectTo: "head",
          }));
      },
    },
  };
}

export default defineConfig({
  // Apsolutna bazna putanja za standardno SPA HTML5 routing rutiranje
  base: "/",
  plugins: [react(), tailwindcss(), preloadFonts()],
  server: {
    port: 5173,
    open: false,
    proxy: {
      "/api": {
        target: API_TARGET,
        changeOrigin: true,
        secure: true,
        headers: {
          Origin: new URL(API_TARGET).origin,
        },
      },
    },
  },
});
