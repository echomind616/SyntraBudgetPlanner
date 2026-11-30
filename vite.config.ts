// Vite: de ontwikkelserver en de build (Roast & Co., stap 6)
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss()],
  // Relatieve paden, zodat de build ook op GitHub Pages werkt
  base: "./",
  build: {
    // GitHub Pages kan de map docs/ op main publiceren
    outDir: "docs",
  },
});
