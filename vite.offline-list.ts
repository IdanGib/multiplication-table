// Writes offline.json, the list that src/offline-worker.ts reads: the version of the table and the files it needs.
import { createHash } from "node:crypto";
import type { Plugin, Rolldown } from "vite";

/** A script of the page, with everything that it brings: other scripts, styles and fonts. */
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
      const page = bundle["index.html"] as Rolldown.OutputAsset;
      const html = String(page.source);
      // The page names its files, and their names change with their content. So a change anywhere changes the version.
      const version = createHash("sha256").update(html).digest("hex").slice(0, 12);
      page.source = html.replace("%VERSION%", version);
      const main = Object.values(bundle).find(file => file.type === "chunk" && file.name === "main")!;
      const files = [...new Set(filesOf(main.fileName, bundle))];
      this.emitFile({ type: "asset", fileName: "offline.json", source: JSON.stringify({ version, files }) });
    },
  },
});
