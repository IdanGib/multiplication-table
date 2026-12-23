import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { THEMES, themeStyle } from "./src/themes.ts";
import { themeLimits } from "./vite.theme-limits.ts";

export default defineConfig({
  plugins: [
    tailwindcss(),
    themeLimits(),
    {
      // Pages start in the default theme, and keep it without JavaScript.
      name: "default-theme",
      transformIndexHtml: html => html
        .replace("<html", `<html style="${themeStyle(THEMES[0])}"`)
        .replace("%GROUND%", THEMES[0].ground),
    },
  ],
  // Relative asset URLs work on GitHub Pages (/multiplication-table/) and at any other path.
  base: "./",
  build: {
    rolldownOptions: {
      input: {
        main: fileURLToPath(new URL("./index.html", import.meta.url)),
        extension: fileURLToPath(new URL("./extension.html", import.meta.url)),
        privacy: fileURLToPath(new URL("./privacy.html", import.meta.url)),
      },
    },
  },
});
