// Makes the website's pages in every language of src/languages, with an address for each.
// A page is written once. The build copies it into the folder of a language, such as en/index.html, and puts the texts in.
import { existsSync, readFileSync } from "node:fs";
import { basename, relative, resolve } from "node:path";
import type { Plugin } from "vite";
import { fill } from "./src/fill.ts";
import { FALLBACK, findLanguage, LANGUAGES, type Language } from "./src/languages/index.ts";
import type { PageLanguage } from "./src/page-language.ts";

const SITE = "https://idangib.github.io/multiplication-table/";
const PAGES = ["index.html", "extension.html"];
/** What a phone or a computer reads when someone adds the table to the home screen. Each language is an app of its own there. */
const MANIFEST = "manifest.webmanifest";
const FIRST = LANGUAGES[0];

/** The folder of a language on the website, and of its pictures in public/. */
export const folderOf = (language: Language) => language === FIRST ? "" : `${language.code}/`;

/** The way from the pages of a language to the folder of the whole site. */
const rootFrom = (language: Language) => language === FIRST ? "./" : "../";

/** One page in Hebrew and English, for every language. */
const privacyOf = (language: Language) => `privacy.html${language === FIRST ? "" : "#en"}`;

/** Lets Vite build pages that aren't files, out of the page that each of them copies. */
export function copies(pages: [copy: string, page: string][]): Pick<Plugin, "config" | "resolveId" | "load"> {
  const pageOf = new Map(pages.map(([copy, page]) => [resolve(copy), page]));
  return {
    config: () => ({ build: { rolldownOptions: { input: Object.fromEntries([...pageOf.keys()].map(copy => [relative("", copy).replaceAll("/", "-"), copy])) } } }),
    resolveId: file => pageOf.has(file) ? file : null,
    load: file => pageOf.has(file) ? readFileSync(pageOf.get(file)!, "utf8") : null,
  };
}

/** Puts the texts of a language into a page, and all of them together for src/page-language.ts.
 *  `linkTo` is the way from this page to the table in another language. `page` has the texts that only this page needs. */
export function translate(html: string, language: Language, linkTo: (other: Language) => string, page = {}) {
  const { extension, extensionPage, ...texts } = language; // only the build uses these two
  const ofPage: PageLanguage = {
    ...texts,
    address: SITE + folderOf(language),
    privacy: SITE + privacyOf(language),
    languages: LANGUAGES.map(other => ({ code: other.code, name: other.name, address: linkTo(other) })),
  };
  return fill(html, { ...language, page: { language: JSON.stringify(ofPage), ...page } });
}

/** What a file of the website says beside the texts of its language. `end` is the end of its address. */
function pageTexts(language: Language, end = "") {
  const folder = folderOf(language), root = rootFrom(language);
  const alternate = (code: string, to: Language) => `<link rel="alternate" hreflang="${code}" href="${SITE}${folderOf(to)}${end}" />`;
  return {
    folder,
    root,
    address: SITE + folder + end,
    /** A language without pictures of its own shows the English ones. */
    pictures: existsSync(`public/${folder}og-extension.jpg`) ? folder : folderOf(FALLBACK),
    privacy: root + privacyOf(language),
    /** The same page in the other languages, for people and for search engines. */
    links: LANGUAGES.filter(other => other !== language)
      .map(other => `<a class="link" lang="${other.code}" hreflang="${other.code}" href="${root}${folderOf(other)}${end}">${other.name}</a>`).join(" "),
    alternates: [...LANGUAGES.map(other => alternate(other.code, other)), alternate("x-default", FALLBACK)].join("\n  "),
  };
}

const manifestOf = (language: Language) => fill(readFileSync(MANIFEST, "utf8"), { ...language, page: pageTexts(language) });

/** The language whose folder an address is in. */
const languageAt = (address: string) => findLanguage(address.split("/")[1]) ?? FIRST;

export const languages = (): Plugin => ({
  name: "languages",
  ...copies(LANGUAGES.slice(1).flatMap(language => PAGES.map((page): [string, string] => [folderOf(language) + page, page]))),
  configureServer({ middlewares }) {
    // The development server has no copies: it opens the page itself, and the address still names the language.
    middlewares.use((request, response, next) => {
      const language = languageAt(request.url!), folder = `/${folderOf(language)}`;
      if (request.url === folder + MANIFEST) return response.end(manifestOf(language));
      if (request.url!.startsWith(folder)) request.url = request.url!.replace(folder, "/");
      next();
    });
  },
  transformIndexHtml: {
    order: "pre",
    handler(html, { path, originalUrl = path }) {
      const page = basename(path), language = languageAt(originalUrl);
      if (!PAGES.includes(page)) return;
      return translate(html, language, other => rootFrom(language) + folderOf(other), pageTexts(language, page === "index.html" ? "" : page));
    },
  },
  generateBundle() {
    for (const language of LANGUAGES) this.emitFile({ type: "asset", fileName: folderOf(language) + MANIFEST, source: manifestOf(language) });
  },
});
