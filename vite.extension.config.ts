import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { cpSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { themeLimits } from "./vite.theme-limits.ts";

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// Builds the Chrome extension (popup + manifest + icons) into dist-extension/.
export default defineConfig({
  root: path("./extension"),
  base: "./",
  publicDir: path("./extension/public"),
  plugins: [
    tailwindcss(),
    themeLimits(),
    {
      name: "copy-extension-icons",
      apply: "build",
      writeBundle() {
        cpSync(path("./branding/chrome-extension/icons"), path("./dist-extension/icons"), { recursive: true });
      },
    },
  ],
  build: {
    outDir: path("./dist-extension"),
    emptyOutDir: true,
    rolldownOptions: { input: path("./extension/popup.html") },
  },
});
