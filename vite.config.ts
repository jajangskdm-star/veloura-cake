import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const rootDir = fileURLToPath(new URL(".", import.meta.url));

function copyStaticStorefront(): Plugin {
  return {
    name: "copy-static-storefront",
    closeBundle() {
      const distDir = path.resolve(rootDir, "dist");
      for (const dir of ["assets", "styles", "scripts"]) {
        const src = path.resolve(rootDir, dir);
        const dest = path.resolve(distDir, dir);
        if (fs.existsSync(src)) {
          fs.cpSync(src, dest, { recursive: true, force: true });
        }
      }
      for (const file of ["katalog.html", "design-system.html"]) {
        const src = path.resolve(rootDir, file);
        const dest = path.resolve(distDir, file);
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, dest);
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), copyStaticStorefront()],
  resolve: {
    alias: {
      "@": path.resolve(rootDir, "src"),
    },
  },
  build: {
    assetsDir: "bundle",
  },
});
