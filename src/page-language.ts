// The language of the page. Every language has pages of its own, and the build puts its texts into them (vite.languages.ts).
import type { Language } from "./languages";

export interface PageLanguage extends Omit<Language, "extension" | "extensionPage"> {
  /** The full address of the website in this language, for links that leave the page. */
  address: string;
  /** The full address of privacy.html, at the part in this language. */
  privacy: string;
  /** Every language, this one too, and the way to the table in it from this page. */
  languages: { code: string; name: string; address: string }[];
}

export const language: PageLanguage = JSON.parse(document.querySelector("#language")!.textContent!);
