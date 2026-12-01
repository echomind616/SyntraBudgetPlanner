// Vite: zet TypeScript en Tailwind om naar gewone HTML, CSS en JavaScript (Roast & Co., stap 6)
// De broncode staat in src/. De gebouwde site komt in de hoofdmap, zodat
// Live Server gewoon index.html kan openen. (Netlify bouwt de site zelf, zie netlify.toml.)
import { defineConfig, type Plugin } from "vite";
import tailwindcss from "@tailwindcss/vite";

/**
 * Zet achter de css en de js in index.html een versienummer, bv. index.css?v=1764580000000.
 * De bestandsnamen blijven dezelfde, maar na elke build is het adres nieuw. Zo haalt de browser
 * altijd de nieuwe bestanden op en combineert hij nooit een nieuwe pagina met een oude stijl.
 */
function versie(): Plugin {
  const stempel = Date.now();
  return {
    name: "versie",
    transformIndexHtml: {
      order: "post", // pas nadat Vite de links naar css en js in de pagina gezet heeft
      handler: (html) => html.replaceAll('.css"', `.css?v=${stempel}"`).replaceAll('.js"', `.js?v=${stempel}"`),
    },
  };
}

export default defineConfig({
  plugins: [tailwindcss(), versie()],
  root: "src",
  publicDir: "../public",
  // Relatieve paden: werkt met Live Server en op Netlify
  base: "./",
  build: {
    outDir: "..",
    // Niet de hele hoofdmap leegmaken: daar staat ook de rest van het project
    emptyOutDir: false,
    rollupOptions: {
      output: {
        // Vaste bestandsnamen: elke build overschrijft de vorige
        entryFileNames: "assets/moniva.js",
        chunkFileNames: "assets/[name].js",
        assetFileNames: "assets/[name][extname]",
      },
    },
  },
});
