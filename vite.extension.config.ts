import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { cpSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { FALLBACK, findLanguage, LANGUAGES } from "./src/languages/index.ts";
import { copies, translate } from "./vite.languages.ts";
import { licenses } from "./vite.licenses.ts";
import { themeLimits } from "./vite.theme-limits.ts";

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// Builds the Chrome extension (popup + manifest + icons) into dist-extension/.
export default defineConfig({
  root: path("./extension"),
  base: "./",
  publicDir: path("./extension/public"),
  define: { LANGUAGES: JSON.stringify(LANGUAGES.map(({ code }) => code)), FALLBACK: JSON.stringify(FALLBACK.code) },
  plugins: [
    tailwindcss(),
    themeLimits(),
    licenses(),
    {
      // A popup for each language, such as en/popup.html, and the names that manifest.json refers to. Chrome and its store
      // pick those by the browser's language.
      name: "extension-languages",
      ...copies(LANGUAGES.map(({ code }) => [`extension/${code}/popup.html`, "extension/popup.html"])),
      transformIndexHtml: {
        order: "pre",
        handler(html, { path: file }) {
          const language = findLanguage(file.split("/")[1]);
          return language && translate(html, language, other => `../start.html?${other.code}`);
        },
      },
      generateBundle() {
        for (const { code, app, extension } of LANGUAGES) {
          const messages = { name: { message: app.name }, description: { message: extension.description } };
          this.emitFile({ type: "asset", fileName: `_locales/${code}/messages.json`, source: JSON.stringify(messages, null, 2) });
        }
      },
    },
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
    modulePreload: { polyfill: false }, // Chrome needs none
    rolldownOptions: { input: { start: path("./extension/start.html") } },
  },
});
