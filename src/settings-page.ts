// The settings page: the elasticity switch, the way to the colors, the languages and the share button. And the round button that
// leads to it and back.
import droplet from "bootstrap-icons/icons/droplet-fill.svg?raw";
import { fill } from "./fill";
import { set, spring, type Motion } from "./motion";
import { language } from "./page-language";
import { saveSettings, type Settings } from "./settings";
import template from "./settings-page.html?raw";
import { clamp, headPath, shaftPath } from "./shapes";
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
  addSettingsButton(motion);
}

function addSettingsButton(motion: Motion) {
  const button = document.querySelector<HTMLAnchorElement>("#settings-button")!;
  const [icon, shaft, head] = ["#settings-icon", "#shaft", "#head"].map(part => button.querySelector<SVGElement>(part)!);
  // The dots whirl three quarters of a turn, in the colors of the column and the row until they meet as an arrow.
  const turned = spring("spin"), pressed = spring("squash");
  motion.add([turned, pressed], () => {
    const { position } = turned;
    set(shaft, "d", shaftPath(position));
    set(head, "d", headPath(position));
    set(icon, "transform", `rotate(${-270 * position})`);
    set(icon, "stroke-width", String(5.2 - 2.6 * position));
    icon.style.setProperty("--tint", `${clamp(4 * position * (1 - position), 0, 1) * 100}%`);
    button.style.scale = motion.squashed(pressed);
  });

  const isOpen = () => ["#settings", "#colors"].includes(location.hash); // it leads back from the colors too
  const update = () => {
    button.href = isOpen() ? "#" : "#settings";
    button.ariaLabel = button.title = isOpen() ? language.settings.back : language.settings.title;
    const target = isOpen() ? 1 : 0;
    if (turned.target === target) return;
    turned.target = target;
    pressed.velocity = 6;
    motion.wake();
  };
  update();
  window.addEventListener("hashchange", update);
  // Leaving takes the page's place in the history, so the browser's back button doesn't reopen it.
  button.addEventListener("click", event => {
    if (!isOpen()) return;
    event.preventDefault();
    location.replace("#");
  });
}
