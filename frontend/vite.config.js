import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  plugins: [tailwindcss()],
  server: { proxy: { "/api": "http://127.0.0.1:8765" } },
  build: {
    outDir: "../backend/public/build",
    emptyOutDir: true,
    assetsInlineLimit: 4000000,
  },
  base: "/build/",
});
