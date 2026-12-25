// The settings page: the elasticity switch, the color themes, the languages and the share button.
import { fill } from "./fill";
import type { Motion } from "./motion";
import { language } from "./page-language";
import { applyTheme, loadSettings, saveSettings, type Choices, type Settings } from "./settings";
import template from "./settings-page.html?raw";
import { addShareButton } from "./share";
import type { Theme } from "./themes";

/** A circle in the theme's row and answer colors, the two that tell the themes apart best. A ring marks the chosen one. */
const themeOption = ({ id, row, answer }: Theme) => {
  const name = language.themes[id as keyof typeof language.themes];
  return `
  <input type="radio" name="theme" value="${id}" aria-label="${name}" title="${name}" style="background-image: linear-gradient(90deg, ${row} 50%, ${answer} 50%)" class="size-12 cursor-pointer appearance-none rounded-full border border-neutral/15 bg-origin-border outline-offset-3 outline-neutral checked:outline-3 focus-visible:outline-5 forced-color-adjust-none forced-colors:outline-[CanvasText]" />`;
};

/** A link to the table in a language, called by its own name. The same ring marks the language of this page. */
const languageLink = ({ code, name, address }: typeof language.languages[number]) => `
  <a href="${address}" lang="${code}" hreflang="${code}" ${code === language.code ? 'aria-current="page"' : ""} class="grid h-12 place-items-center rounded-field bg-base-200 px-5 font-medium outline-offset-3 outline-neutral aria-[current=page]:outline-3 focus-visible:outline-5">${name}</a>`;

/** Adds the settings page to `app` and applies the saved settings. */
export function addSettingsPage(app: HTMLElement, motion: Motion) {
  const saved = loadSettings(), { themes } = saved;
  app.insertAdjacentHTML("beforeend", fill(template, language));
  document.querySelector("#themes")!.innerHTML = themes.map(themeOption).join("");
  document.querySelector("#languages")!.innerHTML = language.languages.map(languageLink).join("");
  const form = document.querySelector<HTMLFormElement>("#settings form")!;
  const elasticity = form.elements.namedItem("elasticity") as HTMLInputElement;
  const theme = form.elements.namedItem("theme") as RadioNodeList;
  const browserBar = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]'); // not in the extension popup

  const apply = (settings: Settings) => {
    applyTheme(settings.theme);
    if (browserBar) browserBar.content = settings.theme.ground;
    motion.elastic = settings.elastic;
  };

  elasticity.checked = saved.elastic;
  theme.value = saved.theme.id;
  apply(saved);
  const choose = (choice: Partial<Choices>) => {
    saveSettings(choice);
    apply({ elastic: elasticity.checked, theme: themes.find(({ id }) => id === theme.value)! });
  };
  elasticity.addEventListener("change", () => choose({ elastic: elasticity.checked }));
  document.querySelector("#themes")!.addEventListener("change", () => choose({ theme: theme.value }));
  addShareButton(motion);

  const button = document.querySelector<HTMLAnchorElement>("#settings-button")!;
  const isOpen = () => location.hash === "#settings";
  const updateButton = () => {
    button.href = isOpen() ? "#" : "#settings";
    button.ariaLabel = button.title = isOpen() ? language.settings.back : language.settings.title;
    motion.turnSettingsIcon(isOpen());
  };
  updateButton();
  motion.settle(); // a page that loads on the settings starts with the arrow
  window.addEventListener("hashchange", updateButton);
  // Leaving takes the page's place in the history, so the browser's back button doesn't reopen it.
  button.addEventListener("click", event => {
    if (!isOpen()) return;
    event.preventDefault();
    location.replace("#");
  });
}
