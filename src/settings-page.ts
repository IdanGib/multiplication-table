// The settings page: the elasticity switch, the way to the colors, the languages and the share button.
import droplet from "bootstrap-icons/icons/droplet-fill.svg?raw";
import { fill } from "./fill";
import type { Motion } from "./motion";
import { language } from "./page-language";
import { saveSettings, type Settings } from "./settings";
import template from "./settings-page.html?raw";
import { addShareButton } from "./share";

/** A link to the table in a language, called by its own name. The same ring marks the language of this page. */
const languageLink = ({ code, name, address }: typeof language.languages[number]) => `
  <a href="${address}" lang="${code}" hreflang="${code}" ${code === language.code ? 'aria-current="page"' : ""} class="grid h-12 place-items-center rounded-field bg-base-200 px-5 font-medium outline-offset-3 outline-base-content aria-[current=page]:outline-3 focus-visible:outline-5">${name}</a>`;

/** Adds the settings page to `app` and applies the saved elasticity. */
export function addSettingsPage(app: HTMLElement, motion: Motion, { elastic }: Settings) {
  app.insertAdjacentHTML("beforeend", fill(template, language));
  document.querySelector("#colors-icon")!.innerHTML = droplet;
  document.querySelector("#languages")!.innerHTML = language.languages.map(languageLink).join("");
  const form = document.querySelector<HTMLFormElement>("#settings form")!;
  const elasticity = form.elements.namedItem("elasticity") as HTMLInputElement;
  elasticity.checked = motion.elastic = elastic;
  elasticity.addEventListener("change", () => {
    motion.elastic = elasticity.checked;
    saveSettings({ elastic: elasticity.checked });
  });
  addShareButton(motion);

  const button = document.querySelector<HTMLAnchorElement>("#settings-button")!;
  const isOpen = () => ["#settings", "#colors"].includes(location.hash); // it leads back from the colors too
  const updateButton = () => {
    button.href = isOpen() ? "#" : "#settings";
    button.ariaLabel = button.title = isOpen() ? language.settings.back : language.settings.title;
    motion.turnSettingsIcon(isOpen());
  };
  updateButton();
  window.addEventListener("hashchange", updateButton);
  // Leaving takes the page's place in the history, so the browser's back button doesn't reopen it.
  button.addEventListener("click", event => {
    if (!isOpen()) return;
    event.preventDefault();
    location.replace("#");
  });
}
