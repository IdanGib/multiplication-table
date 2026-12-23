// The settings page: the elasticity switch and the color themes.
import { applyTheme, loadSettings, saveSettings, type Settings } from "./settings";
import template from "./settings-page.html?raw";
import { findTheme, THEMES } from "./themes";

/** A circle in the theme's row and answer colors, the two that tell the themes apart best. A ring marks the chosen one. */
const themeOption = ({ id, name, row, answer }: typeof THEMES[number]) => `
  <input type="radio" name="theme" value="${id}" aria-label="${name}" title="${name}" style="background-image: linear-gradient(90deg, ${row} 50%, ${answer} 50%)" class="size-12 cursor-pointer appearance-none rounded-full border border-neutral/15 bg-origin-border outline-offset-3 outline-neutral checked:outline-3 focus-visible:outline-5 forced-color-adjust-none forced-colors:outline-[CanvasText]" />`;

/** Adds the settings page to `app`, and calls `onChange` with the saved settings and after every change. */
export function addSettingsPage(app: HTMLElement, onChange: (settings: Settings) => void) {
  app.insertAdjacentHTML("beforeend", template);
  document.querySelector("#themes")!.innerHTML = THEMES.map(themeOption).join("");
  const form = document.querySelector<HTMLFormElement>("#settings form")!;
  const elastic = form.elements.namedItem("elastic") as HTMLInputElement;
  const theme = form.elements.namedItem("theme") as RadioNodeList;
  const browserBar = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]'); // not in the extension popup

  const apply = (settings: Settings) => {
    applyTheme(settings);
    if (browserBar) browserBar.content = findTheme(settings.theme).ground;
    onChange(settings);
  };

  const saved = loadSettings();
  elastic.checked = saved.elastic;
  theme.value = saved.theme;
  apply(saved);
  form.addEventListener("change", () => {
    const settings = { elastic: elastic.checked, theme: theme.value };
    saveSettings(settings);
    apply(settings);
  });

  // Leaving takes the page's place in the history, so the browser's back button doesn't reopen it.
  document.querySelector("#leave-settings")!.addEventListener("click", event => {
    event.preventDefault();
    location.replace("#");
  });
}
