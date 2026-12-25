// The settings page: the elasticity slider, the way to the colors, the languages and the share button. And the round button that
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
export function addSettingsPage(app: HTMLElement, motion: Motion, { elasticity }: Settings) {
  app.insertAdjacentHTML("beforeend", fill(template, language));
  document.querySelector("#colors-icon")!.innerHTML = droplet;
  document.querySelector("#languages")!.innerHTML = language.languages.map(languageLink).join("");
  addElasticitySlider(motion, elasticity);
  addShareButton(motion);
  addSettingsButton(motion);
}

/** Places on the slider that catch the handle when a finger pulls it this close to them, in percent. The styles mark them. */
const ANCHORS = [25, 50, 75], CATCH = 4;

/** The slider's handle moves with the elasticity that it sets, so a finger feels it right there. */
function addElasticitySlider(motion: Motion, elasticity: number) {
  const slider = document.querySelector<HTMLElement>("#elasticity")!, input = slider.querySelector("input")!;
  const percent = document.querySelector<HTMLElement>("#elasticity-percent")!;
  const handle = spring("slide"); // along the slider as along a header of the table, from 0 to 10
  motion.add([handle], () => {
    const at = clamp(handle.position, 0, 10), pressed = clamp(Math.abs(handle.position - at) * 0.2, 0, 0.4); // against an end of the slider
    const longer = 1 + motion.stretch(handle.velocity) - pressed;
    slider.style.setProperty("--at", String(at / 10));
    slider.style.setProperty("--shape", `${longer} ${1 - (longer - 1) / 2}`);
  });
  const update = () => {
    motion.elasticity = input.valueAsNumber / 100;
    input.ariaValueText = percent.textContent = `${input.value}%`;
    handle.target = input.valueAsNumber / 10;
    motion.wake();
  };
  input.valueAsNumber = elasticity * 100;
  update();
  let pulled = false; // keys and screen readers go through every percent
  input.addEventListener("pointerdown", () => pulled = true);
  for (const type of ["keydown", "change"]) input.addEventListener(type, () => pulled = false);
  input.addEventListener("input", () => {
    const { valueAsNumber: value } = input;
    if (pulled) input.valueAsNumber = ANCHORS.find(anchor => Math.abs(anchor - value) <= CATCH) ?? value;
    update();
    saveSettings({ elastic: motion.elasticity });
  });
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
