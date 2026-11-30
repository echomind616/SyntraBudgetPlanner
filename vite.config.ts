// Vite: zet TypeScript en Tailwind om naar gewone HTML, CSS en JavaScript (Roast & Co., stap 6)
// De broncode staat in src/. De gebouwde site komt in de hoofdmap, zodat
// Live Server en GitHub Pages gewoon index.html kunnen openen.
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss()],
  root: "src",
  publicDir: "../public",
  // Relatieve paden: werkt met Live Server én op GitHub Pages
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
