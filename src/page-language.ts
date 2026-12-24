import { LANGUAGES } from "./languages";

/** The language of this page. */
export const language = LANGUAGES.find(({ code }) => code === document.documentElement.lang)!;
