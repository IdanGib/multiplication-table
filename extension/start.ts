// The first page of the popup. It goes on to the table in the language that was chosen in the settings, whose links lead here
// with the code of a language, such as start.html?en. Until someone chooses, that is the browser's language.

/** The codes of the app's languages, and of the one for people whose language isn't in the list. The build puts them here
    (vite.extension.config.ts), so this page doesn't load the texts. */
declare const LANGUAGES: string[], FALLBACK: string;
const STORAGE_KEY = "language";

/** The first of the browser's languages that the app has. English counts only when there is no other, since many people
    whose first language is another one have their browser in English. */
const ofBrowser = () => navigator.languages.map(tag => tag.split("-")[0])
  .find(code => code !== FALLBACK && LANGUAGES.includes(code)) ?? FALLBACK;

let chosen: string | null = location.search.slice(1);
// Browsers can block storage. A choice then lasts until the popup closes.
try {
  if (chosen) localStorage.setItem(STORAGE_KEY, chosen);
  else chosen = localStorage.getItem(STORAGE_KEY);
} catch {}

const language = LANGUAGES.find(code => code === chosen) ?? ofBrowser();
location.replace(`${language}/popup.html`);
