// Puts the texts of src/languages into the website's pages, and writes the app's name for home screens.
import type { Plugin } from "vite";
import { fill, LANGUAGES, type Language } from "./src/languages/index.ts";
import { THEMES } from "./src/themes.ts";

/** What a phone or a computer reads when someone adds the table to the home screen or installs it. */
const webManifest = ({ app: { name, description }, code, direction }: Language) => ({
  id: "./",
  name,
  short_name: name,
  description,
  lang: code,
  dir: direction,
  start_url: "./",
  scope: "./",
  display: "standalone",
  background_color: THEMES[0].ground,
  theme_color: THEMES[0].ground,
  icons: [
    { src: "favicon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    { src: "icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
    { src: "icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
});

export const languages = (): Plugin => ({
  name: "languages",
  transformIndexHtml: { order: "pre", handler: html => fill(html, LANGUAGES[0]) },
  generateBundle() {
    this.emitFile({ type: "asset", fileName: "manifest.webmanifest", source: JSON.stringify(webManifest(LANGUAGES[0]), null, 2) });
  },
});
