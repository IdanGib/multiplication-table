// Writes offline.json, the list that src/offline-worker.ts reads: the version of the table, its page in every language
// and the files that these pages need.
import { createHash } from "node:crypto";
import type { Plugin, Rolldown } from "vite";
import { LANGUAGES } from "./src/languages/index.ts";
import { folderOf } from "./vite.languages.ts";

/** A script of a page, with everything that it brings: other scripts, styles and fonts. */
function filesOf(script: string, bundle: Rolldown.OutputBundle): string[] {
  const { imports, viteMetadata } = bundle[script] as Rolldown.OutputChunk;
  return [script, ...viteMetadata!.importedCss, ...viteMetadata!.importedAssets, ...imports.flatMap(name => filesOf(name, bundle))];
}

export const offlineList = (): Plugin => ({
  name: "offline-list",
  apply: "build",
  generateBundle: {
    order: "post", // once the pages are written
    handler(_, bundle) {
      const pages = LANGUAGES.map(folderOf);
      const tables = pages.map(folder => bundle[`${folder}index.html`] as Rolldown.OutputAsset);
      const html = tables.map(({ source }) => String(source)).join("");
      // The pages name their files, and those names change with their content. So a change anywhere changes the version.
      const version = createHash("sha256").update(html).digest("hex").slice(0, 12);
      for (const table of tables) table.source = String(table.source).replace("%VERSION%", version);
      const files = [...new Set(html.match(/assets\/[\w-]+\.js/g)!.flatMap(script => filesOf(script, bundle)))];
      this.emitFile({ type: "asset", fileName: "offline.json", source: JSON.stringify({ version, pages, files }) });
    },
  },
});
