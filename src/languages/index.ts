// Every text of the app comes from this folder. To change a text, edit it in the file of its language.
import { he } from "./he.ts";
import type { Language } from "./language.ts";

export type { Language };

export const LANGUAGES: Language[] = [he];

/** Puts the texts of a language into HTML, in place of names such as `%settings.title%`. */
export const fill = (html: string, language: Language) => html.replace(/%([a-z][\w.]*)%/g, (_, name: string) => {
  const text = name.split(".").reduce<unknown>((part, key) => (part as Record<string, unknown> | undefined)?.[key], language);
  if (typeof text !== "string") throw new Error(`The languages have no text called "${name}".`);
  return text.replace(/[&<"]/g, character => `&#${character.charCodeAt(0)};`);
});
