import { readdirSync } from "node:fs";
import { basename } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { pagina } from "./src/pagina.js";

const paginas = readdirSync("projeto").map((arquivo) => `projeto/${arquivo}`);

export default defineConfig({
  plugins: [
    react(),
    {
      name: "paginas-de-projeto",
      transformIndexHtml: {
        order: "pre",
        handler: (html, { path }) => (path.includes("/projeto/") ? pagina(basename(path, ".html")) : html)
      }
    }
  ],
  base: "./",
  build: { rollupOptions: { input: ["index.html", ...paginas] } }
});
