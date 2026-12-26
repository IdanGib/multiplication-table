import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { THEMES, themeStyle } from "./src/themes.ts";
import { languages } from "./vite.languages.ts";
import { licenses } from "./vite.licenses.ts";
import { offlineList } from "./vite.offline-list.ts";
import { themeLimits } from "./vite.theme-limits.ts";

export default defineConfig({
  plugins: [
    tailwindcss(),
    themeLimits(),
    languages(),
    {
      // Pages start in the default theme, and keep it without JavaScript.
      name: "default-theme",
      transformIndexHtml: html => html
        .replace("<html", `<html style="${themeStyle(THEMES[0])}"`)
        .replace("%GROUND%", THEMES[0].ground),
    },
    offlineList(),
    licenses(),
  ],
  // Relative asset URLs work on GitHub Pages (/multiplication-table/) and at any other path.
  base: "./",
  // The preview answers as GitHub Pages does. With Vite's own header for other sites (`Vary: Origin`), browsers don't
  // find the files that the worker saved, and the table doesn't open without internet.
  preview: { cors: false },
  build: {
    modulePreload: { polyfill: false }, // no page preloads a script
    rolldownOptions: {
      input: {
        main: fileURLToPath(new URL("./index.html", import.meta.url)),
        extension: fileURLToPath(new URL("./extension.html", import.meta.url)),
        privacy: fileURLToPath(new URL("./privacy.html", import.meta.url)),
        sw: fileURLToPath(new URL("./src/offline-worker.ts", import.meta.url)),
      },
      // The worker keeps one address, where browsers look for its updates.
      output: { entryFileNames: ({ name }) => name === "sw" ? "sw.js" : "assets/[name]-[hash].js" },
    },
  },
});
