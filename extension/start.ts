// The first page of the popup. It goes on to the table in the language that was chosen in the settings, whose links lead here
// with the code of a language, such as start.html?en. Until someone chooses, that is the browser's language.
import { FALLBACK, findLanguage } from "../src/languages";

const STORAGE_KEY = "language";

/** The first of the browser's languages that the app has. English counts only when there is no other, since many people
    whose first language is another one have their browser in English. */
const ofBrowser = () => navigator.languages.map(tag => findLanguage(tag.split("-")[0]))
  .find(language => language && language !== FALLBACK) ?? FALLBACK;

let chosen: string | null = location.search.slice(1);
// Browsers can block storage. A choice then lasts until the popup closes.
try {
  if (chosen) localStorage.setItem(STORAGE_KEY, chosen);
  else chosen = localStorage.getItem(STORAGE_KEY);
} catch {}

const { code } = findLanguage(chosen) ?? ofBrowser();
location.replace(`${code}/popup.html`);
