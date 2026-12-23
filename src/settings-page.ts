// The settings page: the elasticity switch and the color themes.
import { applyTheme, loadSettings, saveSettings, type Settings } from "./settings";
import template from "./settings-page.html?raw";
import { findTheme, THEMES, themeStyle } from "./themes";

/** A choice in its own colors, with a small equation like the one above the table. */
const themeOption = (theme: typeof THEMES[number]) => `
  <label data-theme="igtimetable" style="${themeStyle(theme)}" class="flex cursor-pointer items-center justify-between gap-3 rounded-box bg-neutral px-4 py-2 font-medium text-neutral-content outline-offset-2 outline-neutral has-checked:outline-3 has-focus-visible:outline-5">
    <input type="radio" name="theme" value="${theme.id}" class="sr-only" />
    ${theme.name}
    <span class="equation [--tile:1.75rem]" dir="ltr" aria-hidden="true">
      <span class="tile bg-primary text-primary-content">7</span><span class="sign">×</span>
      <span class="tile bg-secondary text-secondary-content">8</span><span class="sign">=</span>
      <span class="tile answer bg-accent text-accent-content">56</span>
    </span>
  </label>`;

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
