// To add a language, copy en.ts, translate it and add it to the list. The pages, the settings and the extension follow.
import { en } from "./en.ts";
import { he, type Language } from "./he.ts";

export type { Language };

/** The first language is at the website's main address. Each of the others has a folder there. */
export const LANGUAGES: Language[] = [he, en];

/** For people whose language isn't in the list. */
export const FALLBACK = en;

/** The language with this code, if the app has it. */
export const findLanguage = (code: string | null) => LANGUAGES.find(language => language.code === code);
