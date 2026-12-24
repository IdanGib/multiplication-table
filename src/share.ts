// The share button on the settings page, and the ways to share that pop out of it.
import clipboardCheck from "bootstrap-icons/icons/clipboard-check-fill.svg?raw";
import clipboard from "bootstrap-icons/icons/clipboard-fill.svg?raw";
import envelope from "bootstrap-icons/icons/envelope-fill.svg?raw";
import facebook from "bootstrap-icons/icons/facebook.svg?raw";
import mortarboard from "bootstrap-icons/icons/mortarboard-fill.svg?raw";
import share from "bootstrap-icons/icons/share-fill.svg?raw";
import telegram from "bootstrap-icons/icons/telegram.svg?raw";
import threads from "bootstrap-icons/icons/threads.svg?raw";
import dots from "bootstrap-icons/icons/three-dots.svg?raw";
import x from "bootstrap-icons/icons/twitter-x.svg?raw";
import whatsapp from "bootstrap-icons/icons/whatsapp.svg?raw";
import type { Motion } from "./motion";

const LINK = "https://idangib.github.io/multiplication-table/extension"; // with a slash at the end there is no such page
const TITLE = "לוח הכפל";
const MESSAGE = "למה 7 כפול 8 זה 56? מושכים על הלוח ורואים.\nלוח כפל אינטראקטיבי לילדים, חינם ובלי הרשמה";
const MESSAGE_AND_LINK = `${MESSAGE}\n${LINK}`;

const link = encodeURIComponent(LINK), message = encodeURIComponent(MESSAGE), both = encodeURIComponent(MESSAGE_AND_LINK);

/** Each opens with the message ready to send, except Facebook and Classroom, which take only the link. */
const PAGES = [
  { name: "וואטסאפ", icon: whatsapp, address: `https://wa.me/?text=${both}` },
  { name: "טלגרם", icon: telegram, address: `https://t.me/share/url?url=${link}&text=${message}` },
  { name: "פייסבוק", icon: facebook, address: `https://www.facebook.com/sharer/sharer.php?u=${link}` },
  { name: "X", icon: x, address: `https://x.com/intent/tweet?text=${message}&url=${link}` },
  { name: "Threads", icon: threads, address: `https://www.threads.com/intent/post?text=${message}&url=${link}` },
  { name: "קלאסרום", icon: mortarboard, address: `https://classroom.google.com/share?url=${link}` },
  { name: "אימייל", icon: envelope, address: `mailto:?subject=${encodeURIComponent(TITLE)}&body=${both.replaceAll("%0A", "%0D%0A")}` },
];

/** A round icon over its name. */
const face = (icon: string, name: string) =>
  `<span class="grid size-12 place-items-center rounded-full bg-accent text-accent-content [&>svg]:size-5">${icon}</span>${name}`;

/** One of the ways to share: a link to a page, or a button. */
function choice<Tag extends "a" | "button">(tag: Tag, icon: string, name: string) {
  const element = document.createElement(tag);
  element.className = "grid cursor-pointer justify-items-center gap-1 rounded-field text-small outline-offset-2 outline-neutral focus-visible:outline-3";
  element.innerHTML = face(icon, name);
  return element;
}

function pageChoice({ name, icon, address }: typeof PAGES[number]) {
  const page = choice("a", icon, name);
  page.href = address;
  page.target = "_blank";
  page.rel = "noreferrer";
  return page;
}

/** Copies the message with the link, and says so for a moment. */
function copyChoice(status: HTMLElement) {
  const copy = choice("button", clipboard, "העתקה");
  copy.type = "button";
  copy.addEventListener("click", async () => {
    await navigator.clipboard.writeText(MESSAGE_AND_LINK);
    copy.innerHTML = face(clipboardCheck, "הועתק");
    status.textContent = "ההודעה והקישור הועתקו";
    setTimeout(() => {
      copy.innerHTML = face(clipboard, "העתקה");
      status.textContent = "";
    }, 2000);
  });
  return copy;
}

/** Opens the device's own list of apps. */
function moreChoice() {
  const more = choice("button", dots, "עוד");
  more.type = "button";
  more.addEventListener("click", () => {
    navigator.share({ title: TITLE, text: MESSAGE, url: LINK }).catch(() => {}); // closing the list without sharing is fine
  });
  return more;
}

// Some browsers have no such list. The extension's popup leaves it out, because a popup closes as soon as it loses the focus.
const hasShareSheet = "share" in navigator && location.protocol !== "chrome-extension:";

export function addShareButton(motion: Motion) {
  const button = document.querySelector<HTMLButtonElement>("#share-button")!;
  const choices = document.querySelector<HTMLElement>("#share-choices")!;
  document.querySelector("#share-icon")!.innerHTML = share;
  choices.append(...PAGES.map(pageChoice), copyChoice(document.querySelector<HTMLElement>("#share-status")!), ...(hasShareSheet ? [moreChoice()] : []));

  const show = (shown: boolean) => {
    button.ariaExpanded = String(shown);
    choices.inert = !shown;
    motion.popOut([...choices.children] as HTMLElement[], shown);
  };
  show(false);
  button.addEventListener("click", () => {
    show(choices.inert);
    if (!choices.inert) choices.scrollIntoView({ block: "nearest", behavior: motion.still ? "auto" : "smooth" });
  });
}
