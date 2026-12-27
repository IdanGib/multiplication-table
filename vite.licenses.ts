// Writes licenses.txt into the website and the extension: the licenses of the code, the icons and the font that they contain,
// which ask to come along with every copy.
import { readFileSync } from "node:fs";
import type { Plugin } from "vite";

const LICENSES = {
  "Tailwind CSS": "node_modules/tailwindcss/LICENSE",
  daisyUI: "node_modules/daisyui/LICENSE",
  "Bootstrap Icons": "node_modules/bootstrap-icons/LICENSE",
  Fredoka: "src/fonts/LICENSE",
};

export const licenses = (): Plugin => ({
  name: "licenses",
  apply: "build",
  generateBundle() {
    const source = Object.entries(LICENSES).map(([name, file]) => `=== ${name} ===\n\n${readFileSync(file, "utf8").trim()}\n`).join("\n\n");
    this.emitFile({ type: "asset", fileName: "licenses.txt", source });
  },
});
